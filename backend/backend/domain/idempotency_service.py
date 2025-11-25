from typing import Dict, Optional
from dataclasses import dataclass


@dataclass
class IdempotencyRecord:
    """Represents an idempotency record."""
    key: str
    client_reference: str
    transfer_id: Optional[str] = None


class IdempotencyService:
    """Pure Python service for handling idempotency checks."""
    
    def __init__(self):
        self._records: Dict[str, IdempotencyRecord] = {}
    
    def check_idempotency(self, idempotency_key: str, client_reference: str) -> Optional[str]:
        """
        Check if an idempotency key already exists.
        
        Args:
            idempotency_key: Unique key for the operation
            client_reference: Client's reference for the transfer
            
        Returns:
            transfer_id if key exists, None otherwise
            
        Raises:
            ValueError: If key exists with different client_reference
        """
        if idempotency_key in self._records:
            record = self._records[idempotency_key]
            if record.client_reference != client_reference:
                raise ValueError(f"Idempotency key {idempotency_key} exists with different client reference")
            return record.transfer_id
        return None
    
    def record_idempotency(self, idempotency_key: str, client_reference: str, transfer_id: str) -> None:
        """
        Record an idempotency key with its associated transfer.
        
        Args:
            idempotency_key: Unique key for the operation
            client_reference: Client's reference for the transfer
            transfer_id: ID of the created transfer
        """
        self._records[idempotency_key] = IdempotencyRecord(
            key=idempotency_key,
            client_reference=client_reference,
            transfer_id=transfer_id
        )

