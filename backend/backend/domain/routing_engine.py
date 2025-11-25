"""Routing Engine - Smart route selection with multi-criteria optimization.

This module implements intelligent routing logic for cross-territory transfers,
selecting optimal routes based on cost, speed, and compliance factors.

**Key Features:**
- Multi-criteria decision analysis with configurable weights
- Territory pair and currency filtering
- Amount-based eligibility checking
- Normalized scoring for fair comparison

**Scoring Algorithm:**
Routes are scored using weighted criteria:
- Cost Score: Lower values are better (inverted for calculation)
- Speed Score: Higher values are better
- Compliance Score: Higher values are better

Total Score = (normalized_cost * cost_weight) + 
              (normalized_speed * speed_weight) + 
              (normalized_compliance * compliance_weight)
"""

from typing import List, Optional
from decimal import Decimal
from dataclasses import dataclass


@dataclass
class RoutingRule:
    """Represents a routing rule configuration.
    
    Defines the parameters for a specific route between territories,
    including eligibility criteria and optimization scores.
    
    **Scoring Guidelines:**
    - cost_score: 1-100 (1=cheapest, 100=most expensive)
    - speed_score: 1-100 (1=slowest, 100=fastest)
    - compliance_score: 1-100 (1=high risk, 100=fully compliant)
    """
    id: str                    # Unique rule identifier
    from_territory: str        # Source territory code (e.g., "US")
    to_territory: str          # Destination territory code (e.g., "UK")
    currency: str              # Supported currency (e.g., "USD")
    max_amount: Decimal        # Maximum transfer amount for this route
    cost_score: int            # Cost optimization score (1-100, lower is better)
    speed_score: int           # Speed optimization score (1-100, higher is better)
    compliance_score: int      # Compliance score (1-100, higher is better)
    route_code: str            # Route identifier for tracking
    active: bool = True        # Whether this rule is currently active


@dataclass
class SelectedRoute:
    """Represents the result of route selection.
    
    Contains the selected route details and calculated scores
    for audit and optimization tracking.
    """
    route_code: str            # Selected route identifier
    cost_score: int            # Original cost score from rule
    speed_score: int           # Original speed score from rule
    compliance_score: int      # Original compliance score from rule
    total_score: float         # Calculated weighted total score (0-1)


class RoutingEngine:
    """Pure Python routing engine for selecting optimal transfer routes.
    
    Implements multi-criteria decision analysis to select the best route
    for a given transfer based on configurable optimization weights.
    
    **Thread Safety:** This class is thread-safe for read operations.
    **Performance:** O(n) where n is the number of routing rules.
    """
    
    def __init__(self, routing_rules: List[RoutingRule]):
        """Initialize routing engine with configuration rules.
        
        Args:
            routing_rules: List of available routing rules
        """
        self.routing_rules = routing_rules
    
    def select_route(
        self, 
        from_territory: str, 
        to_territory: str, 
        currency: str, 
        amount: Decimal,
        cost_weight: float = 0.3,
        speed_weight: float = 0.4,
        compliance_weight: float = 0.3
    ) -> Optional[SelectedRoute]:
        """Select the optimal routing rule using multi-criteria optimization.
        
        Evaluates all eligible routing rules and selects the one with the
        highest weighted score based on cost, speed, and compliance factors.
        
        **Algorithm:**
        1. Filter rules by territory pair, currency, and amount eligibility
        2. Normalize scores to 0-1 range (cost is inverted)
        3. Calculate weighted total score for each eligible rule
        4. Return rule with highest total score
        
        **Default Weights:**
        - Cost: 30% (operational efficiency)
        - Speed: 40% (customer experience priority)
        - Compliance: 30% (regulatory requirements)
        
        Args:
            from_territory: Source territory code (e.g., "US")
            to_territory: Destination territory code (e.g., "UK")
            currency: Currency code (e.g., "USD")
            amount: Transfer amount for eligibility checking
            cost_weight: Weight for cost optimization (0-1, default 0.3)
            speed_weight: Weight for speed optimization (0-1, default 0.4)
            compliance_weight: Weight for compliance optimization (0-1, default 0.3)
            
        Returns:
            SelectedRoute with highest score, or None if no eligible routes
            
        Raises:
            ValueError: If weights don't sum to approximately 1.0
        """
        # Validate weights sum to 1.0 (allow small floating point variance)
        total_weight = cost_weight + speed_weight + compliance_weight
        if abs(total_weight - 1.0) > 0.01:
            raise ValueError(f"Weights must sum to 1.0, got {total_weight}")
        eligible_rules = self._get_eligible_rules(from_territory, to_territory, currency, amount)
        
        if not eligible_rules:
            return None
        
        best_rule = None
        best_score = -1
        
        for rule in eligible_rules:
            # Normalize scores (cost is inverted since lower is better)
            normalized_cost = (100 - rule.cost_score) / 100
            normalized_speed = rule.speed_score / 100
            normalized_compliance = rule.compliance_score / 100
            
            # Calculate weighted score
            total_score = (
                normalized_cost * cost_weight +
                normalized_speed * speed_weight +
                normalized_compliance * compliance_weight
            )
            
            if total_score > best_score:
                best_score = total_score
                best_rule = rule
        
        if best_rule:
            return SelectedRoute(
                route_code=best_rule.route_code,
                cost_score=best_rule.cost_score,
                speed_score=best_rule.speed_score,
                compliance_score=best_rule.compliance_score,
                total_score=best_score
            )
        
        return None
    
    def _get_eligible_rules(
        self, 
        from_territory: str, 
        to_territory: str, 
        currency: str, 
        amount: Decimal
    ) -> List[RoutingRule]:
        """Filter routing rules based on transfer criteria.
        
        Applies multiple filters to find rules that can handle the transfer:
        - Active status (rule must be enabled)
        - Territory pair match (exact match required)
        - Currency support (exact match required)
        - Amount eligibility (transfer amount <= rule max_amount)
        
        Args:
            from_territory: Source territory to match
            to_territory: Destination territory to match
            currency: Currency to match
            amount: Transfer amount to check against limits
            
        Returns:
            List of eligible routing rules (may be empty)
        """
        return [
            rule for rule in self.routing_rules
            if (rule.active and
                rule.from_territory == from_territory and
                rule.to_territory == to_territory and
                rule.currency == currency and
                amount <= rule.max_amount)
        ]

