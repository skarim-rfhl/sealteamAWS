import json
from typing import Dict, Any

def handler(event: Dict[str, Any], context) -> Dict[str, Any]:
    transfer_id = event.get('pathParameters', {}).get('id', 'unknown')
    return {
        'statusCode': 200,
        'headers': {'Content-Type': 'application/json'},
        'body': json.dumps({'message': 'OK', 'handler': 'get_transfer', 'transferId': transfer_id})
    }