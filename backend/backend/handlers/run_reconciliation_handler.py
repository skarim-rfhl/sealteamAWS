"""Reconciliation Handler - External settlement matching endpoint.

This module handles POST /reconciliation/run requests for matching internal
transfer records with external settlement confirmations. Critical for
operational integrity and regulatory compliance.

**Key Features:**
- Automated matching of internal vs external records
- Amount validation and mismatch detection
- Simulated external data generation for demo purposes
- Batch processing with performance limits
- Detailed reconciliation status tracking

**Business Logic:**
- Matches transfers by ID and validates amounts
- Creates reconciliation records for audit trail
- Identifies discrepancies for manual review
"""

import json
import uuid
from typing import Dict, Any, List
from decimal import Decimal
from datetime import datetime

from domain.logger import get_logger
from shared.dynamodb_client import DynamoDBClient
from shared.error_handler import create_error_response, log_error


def handler(event: Dict[str, Any], context) -> Dict[str, Any]:
    """Lambda handler for POST /reconciliation/run - Execute reconciliation process.
    
    **Success Response (200):**
    ```json
    {
        "summary": {
            "totalRecords": 25,
            "matched": 20,
            "mismatched": 5,
            "reconciledAt": "2024-01-15T10:30:00Z",
            "traceId": "uuid"
        },
        "results": [
            {
                "id": "uuid",
                "transferId": "uuid", 
                "status": "MATCHED|MISMATCHED",
                "mismatchReason": "string or null",
                "reconciledAt": "ISO8601"
            }
        ]
    }
    ```
    
    **Reconciliation Logic:**
    1. Retrieve completed internal transfers (limited to 1000 most recent)
    2. Load external settlement records (or generate simulated data)
    3. Match records by transfer ID
    4. Validate amounts for exact matches
    5. Create reconciliation audit records
    6. Return summary and sample results
    
    **Performance Limits:**
    - Max 2000 transfers scanned
    - Top 1000 most recent transfers processed
    - First 10 results returned in response
    
    **Error Responses:**
    - 500: Internal server error
    
    Args:
        event: API Gateway event (no parameters required)
        context: Lambda context (unused)
        
    Returns:
        API Gateway response with reconciliation results or error
    """
    trace_id = str(uuid.uuid4())
    logger = get_logger(__name__, trace_id)
    
    try:
        logger.info("Reconciliation process started")
        
        # Initialize DynamoDB client
        dynamodb_client = DynamoDBClient()
        
        # Get all completed transfers
        transfers_response = dynamodb_client.scan(
            'one-bank-rail-transfers',
            FilterExpression='#status = :status',
            ExpressionAttributeNames={'#status': 'status'},
            ExpressionAttributeValues={':status': 'COMPLETED'},
            Limit=2000  # Cap for demo performance
        )
        
        transfers_list = transfers_response.get('Items', [])
        
        # Sort by createdAt to get most recent transfers first
        transfers_list.sort(key=lambda x: x.get('createdAt', ''), reverse=True)
        transfers_list = transfers_list[:1000]  # Keep top 1000 most recent
        
        internal_transfers = {t['id']: t for t in transfers_list}
        
        # Get external reconciliation records
        external_response = dynamodb_client.scan('one-bank-rail-reconciliation-records')
        external_records = external_response.get('Items', [])
        
        # If no external records exist, create some simulated ones
        if not external_records:
            external_records = _create_simulated_external_records(
                internal_transfers, dynamodb_client
            )
        
        # Perform reconciliation
        matched_count = 0
        mismatched_count = 0
        reconciliation_results = []
        
        for external_record in external_records:
            transfer_id = external_record.get('transferId')
            internal_transfer = internal_transfers.get(transfer_id)
            
            if not internal_transfer:
                # External record with no internal match
                result = {
                    'id': external_record['id'],
                    'transferId': transfer_id,
                    'status': 'MISMATCHED',
                    'mismatchReason': 'No internal transfer found',
                    'reconciledAt': datetime.utcnow().isoformat() + 'Z'
                }
                mismatched_count += 1
            else:
                # Compare amounts
                external_amount = Decimal(str(external_record.get('amount', 0)))
                internal_amount = Decimal(str(internal_transfer.get('sourceAmount', 0)))
                
                if external_amount == internal_amount:
                    result = {
                        'id': external_record['id'],
                        'transferId': transfer_id,
                        'status': 'MATCHED',
                        'mismatchReason': None,
                        'reconciledAt': datetime.utcnow().isoformat() + 'Z'
                    }
                    matched_count += 1
                else:
                    result = {
                        'id': external_record['id'],
                        'transferId': transfer_id,
                        'status': 'MISMATCHED',
                        'mismatchReason': f'Amount mismatch: external={external_amount}, internal={internal_amount}',
                        'reconciledAt': datetime.utcnow().isoformat() + 'Z'
                    }
                    mismatched_count += 1
            
            # Update reconciliation record
            dynamodb_client.put_item('one-bank-rail-reconciliation-records', result)
            reconciliation_results.append(result)
        
        # Build summary
        summary = {
            'totalRecords': len(external_records),
            'matched': matched_count,
            'mismatched': mismatched_count,
            'reconciledAt': datetime.utcnow().isoformat() + 'Z',
            'traceId': trace_id
        }
        
        # Build response
        response_data = {
            'summary': summary,
            'results': reconciliation_results[:10]  # Return first 10 for demo
        }
        
        logger.info(
            "Reconciliation completed",
            totalRecords=len(external_records),
            matched=matched_count,
            mismatched=mismatched_count
        )
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Credentials': 'false'
            },
            'body': json.dumps(response_data, default=str)
        }
        
    except Exception as e:
        log_error(logger, e)
        return create_error_response(500, "Internal server error", "An unexpected error occurred", trace_id)


def _create_simulated_external_records(
    internal_transfers: Dict, dynamodb_client: DynamoDBClient
) -> List[Dict]:
    """Create simulated external settlement records for demo purposes.
    
    Generates mock external bank settlement records to demonstrate
    reconciliation functionality. In production, these would come
    from actual banking partners or settlement networks.
    
    **Simulation Strategy:**
    - Creates matching records for first 5 transfers (perfect matches)
    - Creates 1 intentional mismatch (amount difference) for testing
    - Stores records in reconciliation table for processing
    
    Args:
        internal_transfers: Dictionary of internal transfer records
        dynamodb_client: DynamoDB client for data persistence
        
    Returns:
        List of simulated external settlement records
    """
    external_records = []
    
    # Create matching records for first 5 transfers
    for transfer_id, transfer in list(internal_transfers.items())[:5]:
        record = {
            'id': str(uuid.uuid4()),
            'transferId': transfer_id,
            'amount': transfer['sourceAmount'],
            'currency': transfer['sourceCurrency'],
            'settlementDate': datetime.utcnow().isoformat() + 'Z',
            'externalReference': f"EXT_{transfer_id[:8]}",
            'source': 'SIMULATED_BANK'
        }
        dynamodb_client.put_item('one-bank-rail-reconciliation-records', record)
        external_records.append(record)
    
    # Create one mismatched record
    if internal_transfers:
        first_transfer = list(internal_transfers.values())[0]
        mismatched_record = {
            'id': str(uuid.uuid4()),
            'transferId': first_transfer['id'],
            'amount': str(Decimal(str(first_transfer['sourceAmount'])) + Decimal('10.00')),
            'currency': first_transfer['sourceCurrency'],
            'settlementDate': datetime.utcnow().isoformat() + 'Z',
            'externalReference': f"EXT_MISMATCH_{first_transfer['id'][:8]}",
            'source': 'SIMULATED_BANK'
        }
        dynamodb_client.put_item('one-bank-rail-reconciliation-records', mismatched_record)
        external_records.append(mismatched_record)
    
    return external_records

