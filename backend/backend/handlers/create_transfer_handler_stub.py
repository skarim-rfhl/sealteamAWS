import json
from typing import Dict, Any

def handler(event: Dict[str, Any], context) -> Dict[str, Any]:
    return {
        'statusCode': 201,
        'headers': {'Content-Type': 'application/json'},
        'body': json.dumps({'message': 'OK', 'handler': 'create_transfer'})
    }