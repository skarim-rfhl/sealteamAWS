"""Get Transfer Handler - Transfer retrieval endpoint.

This module handles GET /transfers/{id} requests for retrieving transfer details.
Provides complete transfer information including ledger entries and status.

**Key Features:**
- Transfer lookup by ID
- Associated ledger entries retrieval
- Structured error handling for not found cases
- Read-only operations with minimal permissions
"""

import json
import uuid
from typing import Dict, Any

from domain.logger import get_logger
from domain.exceptions import TransferNotFoundException
from shared.dynamodb_client import DynamoDBClient
from shared.error_handler import create_error_response, log_error
from repositories.transfer_repository import TransferRepository
from repositories.ledger_repository import LedgerRepository


def handler(event: Dict[str, Any], context) -> Dict[str, Any]:
    """Lambda handler for GET /transfers/{id} - Retrieve transfer details.
    
    **Path Parameters:**
    - id: Transfer UUID
    
    **Success Response (200):**
    ```json
    {
        "transferId": "uuid",
        "clientReference": "string",
        "idempotencyKey": "string",
        "fromTerritory": "string",
        "toTerritory": "string", 
        "sourceCurrency": "string",
        "targetCurrency": "string",
        "sourceAmount": "decimal",
        "targetAmount": "decimal",
        "fxRate": "decimal",
        "routeCode": "string",
        "status": "COMPLETED|FAILED|PENDING",
        "traceId": "uuid",
        "createdAt": "ISO8601",
        "updatedAt": "ISO8601",
        "complianceStatus": "PASSED|FLAGGED|BLOCKED"
    }
    ```
    
    **Error Responses:**
    - 404: Transfer not found
    - 500: Internal server error
    
    Args:
        event: API Gateway event with path parameters
        context: Lambda context (unused)
        
    Returns:
        API Gateway response with transfer details or error
    """
    trace_id = str(uuid.uuid4())
    logger = get_logger(__name__, trace_id)
    
    try:
        transfer_id = event['pathParameters']['id']
        
        logger.info("Transfer retrieval request", transferId=transfer_id)
        
        # Initialize services
        dynamodb_client = DynamoDBClient()
        transfer_repo = TransferRepository(dynamodb_client)
        ledger_repo = LedgerRepository(dynamodb_client)
        
        # Get transfer
        transfer = transfer_repo.get_by_id(transfer_id)
        if not transfer:
            raise TransferNotFoundException(f"Transfer {transfer_id} not found")
        
        # Get ledger entries
        ledger_entries = ledger_repo.get_by_transfer_id(transfer_id)
        
        # Build response - return transfer details directly (not nested)
        response_data = _transfer_to_dict(transfer)
        
        logger.info(
            "Transfer retrieved successfully",
            transferId=transfer_id,
            status=transfer.status.value,
            ledgerEntriesCount=len(ledger_entries)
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
        
    except TransferNotFoundException as e:
        log_error(logger, e)
        return create_error_response(404, "Transfer not found", str(e), trace_id)
    
    except Exception as e:
        log_error(logger, e, {'transferId': transfer_id if 'transfer_id' in locals() else None})
        return create_error_response(500, "Internal server error", "An unexpected error occurred", trace_id)


def _transfer_to_dict(transfer) -> Dict[str, Any]:
    """Convert Transfer model to complete API response format.
    
    Provides full transfer details for GET requests including all financial
    and routing information.
    
    Args:
        transfer: Transfer domain model
        
    Returns:
        Dictionary with complete transfer details for API response
    """
    return {
        'transferId': transfer.id,
        'clientReference': transfer.clientReference,
        'idempotencyKey': transfer.idempotencyKey,
        'fromTerritory': transfer.fromTerritory,
        'toTerritory': transfer.toTerritory,
        'sourceCurrency': transfer.sourceCurrency,
        'targetCurrency': transfer.targetCurrency,
        'sourceAmount': str(transfer.sourceAmount),
        'targetAmount': str(transfer.targetAmount),
        'fxRate': str(transfer.fxRate),
        'routeCode': transfer.routeCode,
        'status': transfer.status.value,
        'traceId': transfer.traceId,
        'createdAt': transfer.createdAt.isoformat() + 'Z',
        'updatedAt': transfer.updatedAt.isoformat() + 'Z',
        'complianceStatus': transfer.complianceStatus.value if transfer.complianceStatus else 'PASSED'
    }


def _ledger_entry_to_dict(entry) -> Dict[str, Any]:
    """Convert LedgerEntry model to API response format.
    
    Transforms ledger entry domain model to JSON-serializable format
    for API responses. Currently unused but available for future
    ledger entry endpoints.
    
    Args:
        entry: LedgerEntry domain model
        
    Returns:
        Dictionary with ledger entry details for API response
    """
    return {
        'id': entry.id,
        'transferId': entry.transferId,
        'territory': entry.territory,
        'currency': entry.currency,
        'amount': str(entry.amount),
        'entryType': entry.entryType.value,
        'accountId': entry.accountId,
        'createdAt': entry.createdAt.isoformat() + 'Z',
        'traceId': entry.traceId
    }

