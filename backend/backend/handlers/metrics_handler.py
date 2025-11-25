"""Metrics Handler - System analytics and reporting endpoint.

This module handles GET /metrics/summary requests for retrieving system-wide
transfer metrics and analytics. Provides operational insights for monitoring
and business intelligence.

**Key Features:**
- Transfer volume and success rate calculation
- Territory and currency pair breakdowns
- Average processing latency metrics
- Real-time data aggregation from transfers table

**Performance Notes:**
- Uses DynamoDB scan operations (suitable for demo/small datasets)
- Production systems should use pre-aggregated metrics or streaming analytics
"""

import json
import uuid
from typing import Dict, Any
from collections import defaultdict
from datetime import datetime

from domain.logger import get_logger
from shared.dynamodb_client import DynamoDBClient
from shared.error_handler import create_error_response, log_error


def handler(event: Dict[str, Any], context) -> Dict[str, Any]:
    """Lambda handler for GET /metrics/summary - Retrieve system metrics.
    
    **Success Response (200):**
    ```json
    {
        "totalTransfers": 150,
        "failedTransfers": 5,
        "averageLatencyMs": 245.7,
        "successRate": 96.7,
        "territoryBreakdown": [
            {"territory": "US", "count": 75},
            {"territory": "UK", "count": 50}
        ],
        "currencyBreakdown": [
            {"pair": "USD→GBP", "count": 45},
            {"pair": "EUR→USD", "count": 30}
        ]
    }
    ```
    
    **Metrics Calculated:**
    - Total transfer count
    - Failed transfer count and success rate
    - Average processing latency (created to updated time)
    - Territory participation (source and destination)
    - Currency pair usage patterns
    
    **Error Responses:**
    - 500: Internal server error
    
    Args:
        event: API Gateway event (no parameters required)
        context: Lambda context (unused)
        
    Returns:
        API Gateway response with metrics summary or error
    """
    trace_id = str(uuid.uuid4())
    logger = get_logger(__name__, trace_id)
    
    try:
        logger.info("Metrics summary request")
        
        # Initialize DynamoDB client
        dynamodb_client = DynamoDBClient()
        
        # Scan transfers table
        response = dynamodb_client.scan('one-bank-rail-transfers')
        transfers = response.get('Items', [])
        
        # Calculate metrics
        total_transfers = len(transfers)
        failed_transfers = len([t for t in transfers if t.get('status') == 'FAILED'])
        
        # Territory and currency breakdowns
        territory_counts = defaultdict(int)
        currency_pair_counts = defaultdict(int)
        
        # Calculate processing latency from transfer timestamps
        total_latency = 0
        latency_count = 0
        
        for transfer in transfers:
            # Territory breakdown - count participation by individual territory
            # Each transfer contributes to both source and destination territory counts
            from_territory = transfer.get('fromTerritory', 'UNKNOWN')
            to_territory = transfer.get('toTerritory', 'UNKNOWN')
            territory_counts[from_territory] += 1
            territory_counts[to_territory] += 1
            
            # Currency breakdown - count by directional currency pairs
            # Format: "SOURCE→TARGET" to show conversion direction
            source_currency = transfer.get('sourceCurrency', 'UNKNOWN')
            target_currency = transfer.get('targetCurrency', 'UNKNOWN')
            currency_pair = f"{source_currency}→{target_currency}"
            currency_pair_counts[currency_pair] += 1
            
            # Latency calculation - processing time from creation to completion
            # Measures end-to-end transfer processing performance
            if 'createdAt' in transfer and 'updatedAt' in transfer:
                try:
                    created = datetime.fromisoformat(transfer['createdAt'].replace('Z', '+00:00'))
                    updated = datetime.fromisoformat(transfer['updatedAt'].replace('Z', '+00:00'))
                    latency_ms = (updated - created).total_seconds() * 1000
                    total_latency += latency_ms
                    latency_count += 1
                except Exception:
                    # Skip invalid timestamp formats
                    pass
        
        average_latency = total_latency / latency_count if latency_count > 0 else 0
        success_rate = ((total_transfers - failed_transfers) / total_transfers * 100) if total_transfers > 0 else 100.0
        
        # Build response
        metrics = {
            'totalTransfers': total_transfers,
            'failedTransfers': failed_transfers,
            'averageLatencyMs': round(average_latency, 1),
            'successRate': round(success_rate, 1),
            'territoryBreakdown': [{'territory': territory, 'count': count} for territory, count in territory_counts.items()],
            'currencyBreakdown': [{'pair': pair, 'count': count} for pair, count in currency_pair_counts.items()]
        }
        
        logger.info(
            "Metrics calculated",
            totalTransfers=total_transfers,
            failedTransfers=failed_transfers,
            averageLatencyMs=average_latency
        )
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Credentials': 'false'
            },
            'body': json.dumps(metrics, default=str)
        }
        
    except Exception as e:
        log_error(logger, e)
        return create_error_response(500, "Internal server error", "An unexpected error occurred", trace_id)

