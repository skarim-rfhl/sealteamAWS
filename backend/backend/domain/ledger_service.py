from typing import List, Dict
from decimal import Decimal
from datetime import datetime
from dataclasses import dataclass
from enum import Enum
import uuid


class LedgerEntryType(str, Enum):
    DEBIT = "DEBIT"
    CREDIT = "CREDIT"


@dataclass
class Territory:
    """Represents a territory configuration."""
    code: str
    name: str
    base_currency: str
    region: str
    settlement_account_id: str
    active: bool = True


@dataclass
class Transfer:
    """Represents a transfer for ledger processing."""
    id: str
    from_territory: str
    to_territory: str
    source_currency: str
    target_currency: str
    source_amount: Decimal
    target_amount: Decimal
    trace_id: str


@dataclass
class LedgerEntry:
    """Represents a ledger entry."""
    id: str
    transfer_id: str
    territory: str
    currency: str
    amount: Decimal
    entry_type: LedgerEntryType
    account_id: str
    created_at: datetime
    trace_id: str


class LedgerService:
    """Pure Python ledger service for double-entry bookkeeping."""
    
    def __init__(self, territories: Dict[str, Territory]):
        self.territories = territories
    
    def create_ledger_entries(self, transfer: Transfer) -> List[LedgerEntry]:
        """
        Create double-entry ledger entries for a transfer.
        
        Args:
            transfer: Transfer to create entries for
            
        Returns:
            List of LedgerEntry objects (debit and credit)
            
        Raises:
            ValueError: If territory configuration is missing
        """
        from_territory = self.territories.get(transfer.from_territory)
        to_territory = self.territories.get(transfer.to_territory)
        
        if not from_territory:
            raise ValueError(f"Territory {transfer.from_territory} not found")
        if not to_territory:
            raise ValueError(f"Territory {transfer.to_territory} not found")
        
        entries = []
        now = datetime.utcnow()
        
        # Debit entry (outgoing from source territory)
        debit_entry = LedgerEntry(
            id=str(uuid.uuid4()),
            transfer_id=transfer.id,
            territory=transfer.from_territory,
            currency=transfer.source_currency,
            amount=transfer.source_amount,
            entry_type=LedgerEntryType.DEBIT,
            account_id=from_territory.settlement_account_id,
            created_at=now,
            trace_id=transfer.trace_id
        )
        entries.append(debit_entry)
        
        # Credit entry (incoming to destination territory)
        credit_entry = LedgerEntry(
            id=str(uuid.uuid4()),
            transfer_id=transfer.id,
            territory=transfer.to_territory,
            currency=transfer.target_currency,
            amount=transfer.target_amount,
            entry_type=LedgerEntryType.CREDIT,
            account_id=to_territory.settlement_account_id,
            created_at=now,
            trace_id=transfer.trace_id
        )
        entries.append(credit_entry)
        
        return entries
    
    def validate_balance(self, entries: List[LedgerEntry]) -> bool:
        """
        Validate that ledger entries balance (for same currency transfers).
        
        Args:
            entries: List of ledger entries to validate
            
        Returns:
            True if entries balance, False otherwise
        """
        if len(entries) != 2:
            return False
        
        debit_entry = next((e for e in entries if e.entry_type == LedgerEntryType.DEBIT), None)
        credit_entry = next((e for e in entries if e.entry_type == LedgerEntryType.CREDIT), None)
        
        if not debit_entry or not credit_entry:
            return False
        
        # For same currency transfers, amounts should match
        if debit_entry.currency == credit_entry.currency:
            return debit_entry.amount == credit_entry.amount
        
        # For cross-currency transfers, we can't validate without FX rate
        # This would be handled by the calling service
        return True
    
    def get_territory_balance(self, territory_code: str, entries: List[LedgerEntry]) -> Dict[str, Decimal]:
        """
        Calculate territory balance by currency from ledger entries.
        
        Args:
            territory_code: Territory to calculate balance for
            entries: All ledger entries to consider
            
        Returns:
            Dictionary of currency -> balance
        """
        balances: Dict[str, Decimal] = {}
        
        for entry in entries:
            if entry.territory != territory_code:
                continue
            
            if entry.currency not in balances:
                balances[entry.currency] = Decimal("0")
            
            if entry.entry_type == LedgerEntryType.CREDIT:
                balances[entry.currency] += entry.amount
            else:  # DEBIT
                balances[entry.currency] -= entry.amount
        
        return balances

