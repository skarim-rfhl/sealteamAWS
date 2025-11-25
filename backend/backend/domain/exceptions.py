"""
Custom exceptions for the application.
"""


class OneBankRailException(Exception):
    """Base exception for One Bank Rail application."""
    pass


class ValidationException(OneBankRailException):
    """Raised when request validation fails."""
    pass


class IdempotencyViolationException(OneBankRailException):
    """Raised when idempotency key is reused with different data."""
    pass


class ComplianceBlockedException(OneBankRailException):
    """Raised when transfer is blocked by compliance rules."""
    
    def __init__(self, message: str, blocked_rules: list = None):
        super().__init__(message)
        self.blocked_rules = blocked_rules or []


class RoutingException(OneBankRailException):
    """Raised when no routing rule is found."""
    pass


class FxRateNotFoundException(OneBankRailException):
    """Raised when FX rate is not available."""
    pass


class TransferNotFoundException(OneBankRailException):
    """Raised when transfer is not found."""
    pass

