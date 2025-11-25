import unittest
from decimal import Decimal
from backend.domain.routing_engine import RoutingEngine, RoutingRule, SelectedRoute


class TestRoutingEngine(unittest.TestCase):
    
    def setUp(self):
        """Set up test routing rules."""
        self.routing_rules = [
            RoutingRule(
                id="rule1",
                from_territory="US",
                to_territory="UK",
                currency="USD",
                max_amount=Decimal("10000"),
                cost_score=20,  # Lower is better
                speed_score=80,  # Higher is better
                compliance_score=90,  # Higher is better
                route_code="US_UK_SWIFT"
            ),
            RoutingRule(
                id="rule2",
                from_territory="US",
                to_territory="UK",
                currency="USD",
                max_amount=Decimal("5000"),
                cost_score=10,  # Better cost
                speed_score=60,  # Lower speed
                compliance_score=95,  # Better compliance
                route_code="US_UK_ACH"
            ),
            RoutingRule(
                id="rule3",
                from_territory="US",
                to_territory="EU",
                currency="USD",
                max_amount=Decimal("50000"),
                cost_score=30,
                speed_score=70,
                compliance_score=85,
                route_code="US_EU_WIRE"
            )
        ]
        self.engine = RoutingEngine(self.routing_rules)
    
    def test_select_route_basic(self):
        """Test basic route selection."""
        route = self.engine.select_route("US", "UK", "USD", Decimal("1000"))
        
        self.assertIsNotNone(route)
        self.assertIsInstance(route, SelectedRoute)
        # Should select rule1 (US_UK_SWIFT) due to higher speed score in default weighting
        self.assertEqual(route.route_code, "US_UK_SWIFT")
    
    def test_select_route_amount_limit(self):
        """Test route selection respects amount limits."""
        # Amount exceeds rule2 limit, should select rule1
        route = self.engine.select_route("US", "UK", "USD", Decimal("7000"))
        
        self.assertIsNotNone(route)
        self.assertEqual(route.route_code, "US_UK_SWIFT")
    
    def test_select_route_no_match(self):
        """Test route selection when no rules match."""
        route = self.engine.select_route("CA", "UK", "USD", Decimal("1000"))
        
        self.assertIsNone(route)
    
    def test_select_route_weighted_scoring(self):
        """Test route selection with custom weights."""
        # Prioritize speed over cost
        route = self.engine.select_route(
            "US", "UK", "USD", Decimal("1000"),
            cost_weight=0.1,
            speed_weight=0.8,
            compliance_weight=0.1
        )
        
        self.assertIsNotNone(route)
        # Should select rule1 due to higher speed score
        self.assertEqual(route.route_code, "US_UK_SWIFT")
    
    def test_get_eligible_rules(self):
        """Test filtering of eligible rules."""
        eligible = self.engine._get_eligible_rules("US", "UK", "USD", Decimal("1000"))
        
        self.assertEqual(len(eligible), 2)  # Both US->UK rules should match
        
        eligible = self.engine._get_eligible_rules("US", "UK", "USD", Decimal("7000"))
        
        self.assertEqual(len(eligible), 1)  # Only rule1 should match due to amount limit


if __name__ == '__main__':
    unittest.main()

