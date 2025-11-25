"""
Repository for ledger entry operations.
"""
import os
from typing import List, Dict, Any
from decimal import Decimal
from datetime import datetime
from shared.dynamodb_client import DynamoDBClient
from domain.models import LedgerEntry, LedgerEntryType


class LedgerRepository:
    """Repository for ledger entry data operations."""
    
    def __init__(self, dynamodb_client: DynamoDBClient):
        self.dynamodb = dynamodb_client
        self.table_name = os.environ['LEDGER_ENTRIES_TABLE']
    
    def get_by_transfer_id(self, transfer_id: str) -> List[LedgerEntry]:
        """Get ledger entries by transfer ID."""
        response = self.dynamodb.query(
            self.table_name,
            IndexName='transfer-index',
            KeyConditionExpression='transferId = :transfer_id',
            ExpressionAttributeValues={':transfer_id': transfer_id}
        )
        
        entries = []
        for item in response.get('Items', []):
            entries.append(LedgerEntry(
                id=item['id'],
                transferId=item['transferId'],
                territory=item['territory'],
                currency=item['currency'],
                amount=Decimal(str(item['amount'])),
                entryType=LedgerEntryType(item['entryType']),
                accountId=item['accountId'],
                createdAt=datetime.fromisoformat(item['createdAt'].replace('Z', '+00:00')),
                traceId=item['traceId']
            ))
        
        return entries
    
    def save_entries(self, entries: List[LedgerEntry]) -> None:
        """Save multiple ledger entries."""
        for entry in entries:
            item = {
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
            self.dynamodb.put_item(self.table_name, item)

