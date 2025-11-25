"""
Repository for transfer operations.
"""
import os
from typing import Optional, Dict, Any
from decimal import Decimal
from datetime import datetime
from shared.dynamodb_client import DynamoDBClient
from domain.models import Transfer, TransferStatus, ComplianceStatus


class TransferRepository:
    """Repository for transfer data operations."""
    
    def __init__(self, dynamodb_client: DynamoDBClient):
        self.dynamodb = dynamodb_client
        self.table_name = os.environ['TRANSFERS_TABLE']
    
    def get_by_id(self, transfer_id: str) -> Optional[Transfer]:
        """Get transfer by ID."""
        item = self.dynamodb.get_item(self.table_name, {'id': transfer_id})
        if not item:
            return None
        
        return Transfer(
            id=item['id'],
            clientReference=item['clientReference'],
            idempotencyKey=item['idempotencyKey'],
            fromTerritory=item['fromTerritory'],
            toTerritory=item['toTerritory'],
            sourceCurrency=item['sourceCurrency'],
            targetCurrency=item['targetCurrency'],
            sourceAmount=Decimal(str(item['sourceAmount'])),
            targetAmount=Decimal(str(item['targetAmount'])),
            fxRate=Decimal(str(item['fxRate'])),
            routeCode=item['routeCode'],
            status=TransferStatus(item['status']),
            traceId=item['traceId'],
            createdAt=datetime.fromisoformat(item['createdAt'].replace('Z', '+00:00')),
            updatedAt=datetime.fromisoformat(item['updatedAt'].replace('Z', '+00:00')),
            complianceStatus=ComplianceStatus(item.get('complianceStatus', 'PASSED')),
            failureReason=item.get('failureReason')
        )
    
    def get_by_idempotency_key(self, idempotency_key: str) -> Optional[Transfer]:
        """Get transfer by idempotency key."""
        response = self.dynamodb.query(
            self.table_name,
            IndexName='idempotency-index',
            KeyConditionExpression='idempotencyKey = :key',
            ExpressionAttributeValues={':key': idempotency_key}
        )
        
        items = response.get('Items', [])
        if not items:
            return None
        
        item = items[0]
        return self.get_by_id(item['id'])
    
    def save(self, transfer: Transfer) -> None:
        """Save transfer to DynamoDB."""
        item = {
            'id': transfer.id,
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
        
        if transfer.failureReason:
            item['failureReason'] = transfer.failureReason
        
        self.dynamodb.put_item(self.table_name, item)

