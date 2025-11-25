"""
Structured JSON logging utilities.
"""
import json
import logging
import sys
from typing import Any, Dict, Optional


class StructuredLogger:
    """Structured JSON logger."""
    
    def __init__(self, name: str, trace_id: Optional[str] = None):
        self.logger = logging.getLogger(name)
        self.logger.setLevel(logging.INFO)
        
        if not self.logger.handlers:
            handler = logging.StreamHandler(sys.stdout)
            handler.setFormatter(logging.Formatter('%(message)s'))
            self.logger.addHandler(handler)
        
        self.trace_id = trace_id
    
    def _log(self, level: str, message: str, **kwargs) -> None:
        """Log structured message."""
        log_data = {
            'level': level,
            'message': message,
            'timestamp': self._get_timestamp()
        }
        
        if self.trace_id:
            log_data['traceId'] = self.trace_id
        
        log_data.update(kwargs)
        
        self.logger.info(json.dumps(log_data, default=str))
    
    def info(self, message: str, **kwargs) -> None:
        """Log info message."""
        self._log('INFO', message, **kwargs)
    
    def error(self, message: str, **kwargs) -> None:
        """Log error message."""
        self._log('ERROR', message, **kwargs)
    
    def warning(self, message: str, **kwargs) -> None:
        """Log warning message."""
        self._log('WARNING', message, **kwargs)
    
    def _get_timestamp(self) -> str:
        """Get current timestamp."""
        from datetime import datetime
        return datetime.utcnow().isoformat() + 'Z'


def get_logger(name: str, trace_id: Optional[str] = None) -> StructuredLogger:
    """Get structured logger instance."""
    return StructuredLogger(name, trace_id)

