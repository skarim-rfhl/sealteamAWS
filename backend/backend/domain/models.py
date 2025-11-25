"""Domain Models - Core data structures for One Bank Rail.

This module defines the primary domain entities and value objects used throughout
the transfer processing system. All models use Pydantic for validation and
serialization, ensuring data integrity and type safety.

**Key Entities:**
- Transfer: Core transfer record with full lifecycle data
- LedgerEntry: Double-entry bookkeeping records
- Territory: Geographic region configuration
- RoutingRule: Smart routing configuration
- ComplianceRule: Regulatory compliance policies
- FxRate: Foreign exchange rate data

**Design Principles:**
- Immutable value objects where possible
- Comprehensive validation using Pydantic
- Clear separation of concerns between entities
- Enum-based status and type definitions for consistency
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from decimal import Decimal
from datetime import datetime
from enum import Enum

class TransferStatus(str, Enum):
    """Transfer lifecycle status enumeration.
    
    Represents the current state of a transfer through its processing lifecycle.
    Status transitions: PENDING → PROCESSING → COMPLETED/FAILED/CANCELLED
    """
    PENDING = "PENDING"        # Initial state, awaiting processing
    PROCESSING = "PROCESSING"  # Currently being processed
    COMPLETED = "COMPLETED"    # Successfully completed
    FAILED = "FAILED"          # Processing failed
    CANCELLED = "CANCELLED"    # Cancelled by user or system

class CompliancePhase(str, Enum):
    """Compliance rule execution phase.
    
    Defines when compliance rules should be evaluated during transfer processing.
    """
    PRE_TXN = "PRE_TXN"    # Before transfer execution
    POST_TXN = "POST_TXN"  # After transfer completion

class ComplianceSeverity(str, Enum):
    """Compliance rule severity level.
    
    Determines the action taken when a compliance rule is triggered.
    """
    WARN = "WARN"    # Log warning, allow transfer to proceed
    BLOCK = "BLOCK"  # Block transfer, return error to client

class ComplianceStatus(str, Enum):
    """Compliance evaluation result status.
    
    Indicates the outcome of compliance rule evaluation for a transfer.
    """
    PASSED = "PASSED"    # All compliance checks passed
    FLAGGED = "FLAGGED"  # Some warnings triggered, transfer allowed
    BLOCKED = "BLOCKED"  # Transfer blocked by compliance rules

class LedgerEntryType(str, Enum):
    """Double-entry bookkeeping entry type.
    
    Defines whether a ledger entry represents a debit or credit transaction.
    """
    DEBIT = "DEBIT"    # Debit entry (money leaving account)
    CREDIT = "CREDIT"  # Credit entry (money entering account)

class CreateTransferRequest(BaseModel):
    """Request model for creating new transfers.
    
    Validates and structures incoming transfer creation requests from clients.
    Enforces business rules and data constraints at the API boundary.
    
    **Validation Rules:**
    - Client reference: 1-100 characters (business identifier)
    - Idempotency key: 1-100 characters (must be unique per client)
    - Territory codes: 2-10 characters (ISO country codes)
    - Currency codes: 3 characters (ISO 4217 currency codes)
    - Source amount: Positive decimal value
    """
    clientReference: str = Field(..., min_length=1, max_length=100, 
                                description="Client's business reference for the transfer")
    idempotencyKey: str = Field(..., min_length=1, max_length=100,
                               description="Unique key to prevent duplicate transfers")
    fromTerritory: str = Field(..., min_length=2, max_length=10,
                              description="Source territory code (e.g., 'US', 'UK')")
    toTerritory: str = Field(..., min_length=2, max_length=10,
                            description="Destination territory code")
    sourceCurrency: str = Field(..., min_length=3, max_length=3,
                               description="Source currency code (ISO 4217)")
    targetCurrency: str = Field(..., min_length=3, max_length=3,
                               description="Target currency code (ISO 4217)")
    sourceAmount: Decimal = Field(..., gt=0,
                                 description="Transfer amount in source currency")
    
    @validator('sourceAmount')
    def validate_amount(cls, v):
        """Ensure transfer amount is positive and reasonable."""
        if v <= 0:
            raise ValueError('Amount must be positive')
        return v

class Transfer(BaseModel):
    """Core transfer entity representing a complete cross-territory payment.
    
    This is the primary aggregate root in the transfer domain, containing
    all information about a transfer's lifecycle, routing, compliance,
    and financial details.
    
    **Key Relationships:**
    - Has associated LedgerEntry records for double-entry bookkeeping
    - References Territory entities for source/destination
    - Uses RoutingRule for route selection
    - Evaluated against ComplianceRule policies
    - Uses FxRate for currency conversion
    """
    id: str                                    # Unique transfer identifier (UUID)
    clientReference: str                       # Client's business reference
    idempotencyKey: str                       # Duplicate prevention key
    fromTerritory: str                        # Source territory code
    toTerritory: str                          # Destination territory code
    sourceCurrency: str                       # Source currency (ISO 4217)
    targetCurrency: str                       # Target currency (ISO 4217)
    sourceAmount: Decimal                     # Amount in source currency
    targetAmount: Decimal                     # Converted amount in target currency
    fxRate: Decimal                          # Exchange rate used for conversion
    routeCode: str                           # Selected routing rule identifier
    status: TransferStatus                   # Current transfer status
    traceId: str                             # Distributed tracing identifier
    createdAt: datetime                      # Transfer creation timestamp
    updatedAt: datetime                      # Last modification timestamp
    complianceStatus: Optional[ComplianceStatus] = None  # Compliance evaluation result
    failureReason: Optional[str] = None      # Error details if status is FAILED

class LedgerEntry(BaseModel):
    id: str
    transferId: str
    territory: str
    currency: str
    amount: Decimal
    entryType: LedgerEntryType
    accountId: str
    createdAt: datetime
    traceId: str

class Territory(BaseModel):
    code: str
    name: str
    baseCurrency: str
    region: str
    settlementAccountId: str
    active: bool = True

class RoutingRule(BaseModel):
    id: str
    fromTerritory: str
    toTerritory: str
    currency: str
    maxAmount: Decimal
    costScore: int
    speedScore: int
    complianceScore: int
    routeCode: str
    active: bool = True

class ComplianceRule(BaseModel):
    id: str
    name: str
    phase: CompliancePhase
    expression: Dict[str, Any]
    severity: ComplianceSeverity
    active: bool = True

class FxRate(BaseModel):
    pair: str  # e.g., "USD/EUR"
    rate: Decimal
    asOf: datetime
    source: str = "SIMULATED"

class ComplianceResult(BaseModel):
    status: ComplianceStatus
    reasons: List[str] = []
    blockedRules: List[str] = []
    flaggedRules: List[str] = []

class MetricsSummary(BaseModel):
    """System metrics and analytics summary.
    
    Aggregated operational metrics for monitoring system health,
    performance, and business intelligence reporting.
    
    **Metrics Included:**
    - Volume metrics: Total and failed transfer counts
    - Performance metrics: Average processing latency
    - Business metrics: Territory and currency distribution
    """
    totalTransfers: int                       # Total number of transfers processed
    failedTransfers: int                      # Number of failed transfers
    averageLatencyMs: float                   # Average processing time in milliseconds
    territoryBreakdown: Dict[str, int]        # Transfer count by territory
    currencyBreakdown: Dict[str, int]         # Transfer count by currency pair


