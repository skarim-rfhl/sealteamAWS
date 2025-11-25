"""Compliance Engine - Regulatory compliance evaluation for transfers.

This module implements automated compliance checking for cross-territory transfers,
evaluating transfers against configurable regulatory rules and policies.

**Key Features:**
- Pre/post-transaction compliance evaluation
- Configurable rule expressions with JSON-based conditions
- Severity-based actions (WARN vs BLOCK)
- Comprehensive audit trail of compliance decisions

**Rule Expression Format:**
Rules use JSON expressions with supported conditions:
- max_amount: Maximum allowed transfer amount
- blocked_territories: List of prohibited territory codes
- blocked_currencies: List of prohibited currency codes
- blocked_routes: List of prohibited territory pairs ("FROM->TO")

**Example Rule Expression:**
```json
{
    "max_amount": 10000.00,
    "blocked_territories": ["XX", "YY"],
    "blocked_currencies": ["ZZZ"],
    "blocked_routes": ["US->XX"]
}
```
"""

from typing import List, Dict, Any
from decimal import Decimal
from dataclasses import dataclass
from enum import Enum


class CompliancePhase(str, Enum):
    """Compliance rule execution phase.
    
    Defines when during the transfer lifecycle compliance rules are evaluated.
    """
    PRE_TXN = "PRE_TXN"    # Before transfer execution (blocking allowed)
    POST_TXN = "POST_TXN"  # After transfer completion (audit/reporting)


class ComplianceSeverity(str, Enum):
    """Compliance rule severity level.
    
    Determines the action taken when a compliance rule is triggered.
    """
    WARN = "WARN"    # Log warning, allow transfer to proceed
    BLOCK = "BLOCK"  # Block transfer, return error to client


class ComplianceStatus(str, Enum):
    """Compliance evaluation result status.
    
    Indicates the overall outcome of compliance rule evaluation.
    """
    PASSED = "PASSED"    # All compliance checks passed
    FLAGGED = "FLAGGED"  # Some warnings triggered, transfer allowed
    BLOCKED = "BLOCKED"  # Transfer blocked by compliance rules


@dataclass
class ComplianceRule:
    """Represents a configurable compliance rule.
    
    Defines a regulatory or business rule that transfers must comply with,
    including the evaluation logic and enforcement action.
    
    **Expression Examples:**
    - Amount limit: {"max_amount": 50000.00}
    - Territory block: {"blocked_territories": ["IR", "KP"]}
    - Currency restriction: {"blocked_currencies": ["BTC"]}
    - Route restriction: {"blocked_routes": ["US->IR"]}
    """
    id: str                        # Unique rule identifier
    name: str                      # Human-readable rule name
    phase: CompliancePhase         # When to evaluate (PRE_TXN/POST_TXN)
    expression: Dict[str, Any]     # JSON rule expression
    severity: ComplianceSeverity   # Action when triggered (WARN/BLOCK)
    active: bool = True            # Whether rule is currently enabled


@dataclass
class ComplianceResult:
    """Result of compliance evaluation.
    
    Contains the outcome of evaluating all applicable compliance rules
    against a transfer, including detailed reasons for any violations.
    """
    status: ComplianceStatus       # Overall compliance status
    reasons: List[str]             # Human-readable violation reasons
    blocked_rules: List[str]       # IDs of rules that blocked the transfer
    flagged_rules: List[str]       # IDs of rules that flagged the transfer


@dataclass
class TransferContext:
    """Context information for compliance evaluation.
    
    Contains all transfer details needed for compliance rule evaluation.
    This is the input to the compliance engine.
    """
    from_territory: str            # Source territory code
    to_territory: str              # Destination territory code
    source_currency: str           # Source currency code
    target_currency: str           # Target currency code
    source_amount: Decimal         # Transfer amount in source currency
    client_reference: str          # Client's business reference


class ComplianceEngine:
    """Pure Python compliance engine for regulatory rule evaluation.
    
    Evaluates transfers against configurable compliance rules to ensure
    regulatory compliance and risk management requirements are met.
    
    **Thread Safety:** This class is thread-safe for read operations.
    **Performance:** O(n) where n is the number of active compliance rules.
    
    **Usage Example:**
    ```python
    engine = ComplianceEngine(compliance_rules)
    context = TransferContext(...)
    result = engine.evaluate_pre_transaction(context)
    if result.status == ComplianceStatus.BLOCKED:
        # Handle blocked transfer
    ```
    """
    
    def __init__(self, compliance_rules: List[ComplianceRule]):
        """Initialize compliance engine with rule configuration.
        
        Args:
            compliance_rules: List of compliance rules to evaluate
        """
        self.compliance_rules = compliance_rules
    
    def evaluate_pre_transaction(self, context: TransferContext) -> ComplianceResult:
        """Evaluate pre-transaction compliance rules.
        
        Checks all active PRE_TXN compliance rules against the transfer context.
        This is typically called before executing a transfer to ensure it meets
        all regulatory and business requirements.
        
        **Blocking Behavior:**
        - If any BLOCK severity rule is triggered, the transfer is blocked
        - WARN severity rules generate flags but allow the transfer to proceed
        - All rule violations are logged for audit purposes
        
        Args:
            context: Transfer context containing all relevant transfer details
            
        Returns:
            ComplianceResult with overall status and detailed violation information
        """
        return self._evaluate_rules(context, CompliancePhase.PRE_TXN)
    
    def evaluate_post_transaction(self, context: TransferContext) -> ComplianceResult:
        """Evaluate post-transaction compliance rules.
        
        Checks all active POST_TXN compliance rules against the completed transfer.
        This is typically used for audit reporting and regulatory compliance
        monitoring after a transfer has been executed.
        
        **Note:** POST_TXN rules cannot block transfers (already completed),
        but violations are recorded for compliance reporting and investigation.
        
        Args:
            context: Transfer context containing all relevant transfer details
            
        Returns:
            ComplianceResult with evaluation outcome for audit purposes
        """
        return self._evaluate_rules(context, CompliancePhase.POST_TXN)
    
    def _evaluate_rules(self, context: TransferContext, phase: CompliancePhase) -> ComplianceResult:
        """Evaluate all applicable compliance rules for a specific phase.
        
        Filters rules by phase and active status, then evaluates each rule
        against the transfer context to determine compliance violations.
        
        Args:
            context: Transfer context to evaluate
            phase: Compliance phase to evaluate (PRE_TXN or POST_TXN)
            
        Returns:
            ComplianceResult with aggregated evaluation outcome
        """
        # Filter rules by phase and active status
        applicable_rules = [
            rule for rule in self.compliance_rules
            if rule.active and rule.phase == phase
        ]
        
        blocked_rules = []
        flagged_rules = []
        reasons = []
        
        # Evaluate each applicable rule
        for rule in applicable_rules:
            if self._evaluate_rule(rule, context):
                if rule.severity == ComplianceSeverity.BLOCK:
                    blocked_rules.append(rule.id)
                    reasons.append(f"Rule {rule.name} blocked the transfer")
                else:  # ComplianceSeverity.WARN
                    flagged_rules.append(rule.id)
                    reasons.append(f"Rule {rule.name} flagged the transfer")
        
        # Determine overall compliance status
        if blocked_rules:
            status = ComplianceStatus.BLOCKED
        elif flagged_rules:
            status = ComplianceStatus.FLAGGED
        else:
            status = ComplianceStatus.PASSED
        
        return ComplianceResult(
            status=status,
            reasons=reasons,
            blocked_rules=blocked_rules,
            flagged_rules=flagged_rules
        )
    
    def _evaluate_rule(self, rule: ComplianceRule, context: TransferContext) -> bool:
        """Evaluate a single compliance rule against the transfer context.
        
        Processes the rule's JSON expression to determine if the transfer
        violates any of the specified conditions.
        
        **Supported Expression Types:**
        - max_amount: Decimal value for maximum transfer amount
        - blocked_territories: List of prohibited territory codes
        - blocked_currencies: List of prohibited currency codes  
        - blocked_routes: List of prohibited routes ("FROM->TO" format)
        
        **Evaluation Logic:**
        - Returns True if ANY condition in the expression is violated
        - Returns False if ALL conditions pass or no applicable conditions exist
        - Multiple conditions in one rule are OR'd together
        
        Args:
            rule: Compliance rule to evaluate
            context: Transfer context to check against
            
        Returns:
            True if rule is triggered (violation found), False otherwise
        """
        expression = rule.expression
        
        # Check maximum amount limit
        if "max_amount" in expression:
            max_allowed = Decimal(str(expression["max_amount"]))
            if context.source_amount > max_allowed:
                return True
        
        # Check blocked territories (source or destination)
        if "blocked_territories" in expression:
            blocked_territories = expression["blocked_territories"]
            if (context.from_territory in blocked_territories or 
                context.to_territory in blocked_territories):
                return True
        
        # Check blocked currencies (source or target)
        if "blocked_currencies" in expression:
            blocked_currencies = expression["blocked_currencies"]
            if (context.source_currency in blocked_currencies or 
                context.target_currency in blocked_currencies):
                return True
        
        # Check blocked routes (specific territory pairs)
        if "blocked_routes" in expression:
            current_route = f"{context.from_territory}->{context.to_territory}"
            if current_route in expression["blocked_routes"]:
                return True
        
        # No violations found
        return False

