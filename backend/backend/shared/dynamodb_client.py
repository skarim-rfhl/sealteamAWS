"""
DynamoDB client wrapper with connection pooling.
"""
import boto3
from typing import Dict, Any, Optional
from botocore.exceptions import ClientError


class DynamoDBClient:
    """Wrapper for DynamoDB operations."""
    
    def __init__(self):
        self.dynamodb = boto3.resource('dynamodb')
    
    def get_table(self, table_name: str):
        """Get DynamoDB table resource."""
        return self.dynamodb.Table(table_name)
    
    def put_item(self, table_name: str, item: Dict[str, Any]) -> None:
        """Put item into DynamoDB table."""
        table = self.get_table(table_name)
        table.put_item(Item=item)
    
    def get_item(self, table_name: str, key: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Get item from DynamoDB table."""
        table = self.get_table(table_name)
        response = table.get_item(Key=key)
        return response.get('Item')
    
    def query(self, table_name: str, **kwargs) -> Dict[str, Any]:
        """Query DynamoDB table."""
        table = self.get_table(table_name)
        return table.query(**kwargs)
    
    def scan(self, table_name: str, **kwargs) -> Dict[str, Any]:
        """Scan DynamoDB table."""
        table = self.get_table(table_name)
        return table.scan(**kwargs)

