"""
Error handling utilities - sanitizes errors, prevents stack trace leakage.
"""
import json
import logging
from typing import Dict, Any


def create_error_response(status_code: int, error: str, message: str, trace_id: str = None, **kwargs) -> Dict[str, Any]:
    """Create standardized error response."""
    response_body = {
        'error': error,
        'message': message
    }
    if trace_id:
        response_body['traceId'] = trace_id
    response_body.update(kwargs)
    
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Credentials': 'false'
        },
        'body': json.dumps(response_body)
    }


def log_error(logger: logging.Logger, error: Exception, context: Dict[str, Any] = None) -> None:
    """Log error with context without exposing stack traces."""
    error_context = {
        'error_type': type(error).__name__,
        'error_message': str(error)
    }
    if context:
        error_context.update(context)
    
    logger.error("Request failed", **error_context)

