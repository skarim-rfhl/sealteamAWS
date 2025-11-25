import unittest
from decimal import Decimal
from backend.domain.compliance_engine import (
    ComplianceEngine, ComplianceRule, CompliancePhase, 
    ComplianceSeverity, ComplianceStatus, TransferContext
)


class TestComplianceEngine(unittest.TestCase):
    
    def setUp(self):
        """Set up test compliance rules."""
        self.compliance_rules = [
            ComplianceRule(
                id="rule1",
                name="Max Amount Limit",
                phase=CompliancePhase.PRE_TXN,
                expression={"max_amount": "10000"},
                severity=ComplianceSeverity.BLOCK
            ),
            ComplianceRule(
                id="rule2",
                name="Blocked Territories",
                phase=CompliancePhase.PRE_TXN,
                expression={"blocked_territories": ["XX", "YY"]},
                severity=ComplianceSeverity.BLOCK
            ),
            ComplianceRule(
                id="rule3",
                name="High Value Warning",
                phase=CompliancePhase.PRE_TXN,
                expression={"max_amount": "5000"},
                severity=ComplianceSeverity.WARN
            ),
            ComplianceRule(
                id="rule4",
                name="Post Transaction Check",
                phase=CompliancePhase.POST_TXN,
                expression={"blocked_currencies": ["ZZZ"]},
                severity=ComplianceSeverity.BLOCK
            )
        ]
        self.engine = ComplianceEngine(self.compliance_rules)
    
    def test_evaluate_pre_transaction_pass(self):
        """Test pre-transaction evaluation that passes."""
        context = TransferContext(
            from_territory="US",
            to_territory="UK",
            source_currency="USD",
            target_currency="GBP",
            source_amount=Decimal("1000"),
            client_reference="TEST123"
        )
        
        result = self.engine.evaluate_pre_transaction(context)
        
        self.assertEqual(result.status, ComplianceStatus.PASSED)
        self.assertEqual(len(result.blocked_rules), 0)
        self.assertEqual(len(result.flagged_rules), 0)
    
    def test_evaluate_pre_transaction_blocked(self):
        """Test pre-transaction evaluation that blocks."""
        context = TransferContext(
            from_territory="US",
            to_territory="UK",
            source_currency="USD",
            target_currency="GBP",
            source_amount=Decimal("15000"),  # Exceeds max_amount
            client_reference="TEST123"
        )
        
        result = self.engine.evaluate_pre_transaction(context)
        
        self.assertEqual(result.status, ComplianceStatus.BLOCKED)
        self.assertIn("rule1", result.blocked_rules)
        self.assertIn("Max Amount Limit", result.reasons[0])
    
    def test_evaluate_pre_transaction_flagged(self):
        """Test pre-transaction evaluation that flags."""
        context = TransferContext(
            from_territory="US",
            to_territory="UK",
            source_currency="USD",
            target_currency="GBP",
            source_amount=Decimal("7000"),  # Exceeds warning threshold
            client_reference="TEST123"
        )
        
        result = self.engine.evaluate_pre_transaction(context)
        
        self.assertEqual(result.status, ComplianceStatus.FLAGGED)
        self.assertIn("rule3", result.flagged_rules)
        self.assertIn("High Value Warning", result.reasons[0])
    
    def test_evaluate_blocked_territory(self):
        """Test blocked territory evaluation."""
        context = TransferContext(
            from_territory="XX",  # Blocked territory
            to_territory="UK",
            source_currency="USD",
            target_currency="GBP",
            source_amount=Decimal("1000"),
            client_reference="TEST123"
        )
        
        result = self.engine.evaluate_pre_transaction(context)
        
        self.assertEqual(result.status, ComplianceStatus.BLOCKED)
        self.assertIn("rule2", result.blocked_rules)
    
    def test_evaluate_post_transaction(self):
        """Test post-transaction evaluation."""
        context = TransferContext(
            from_territory="US",
            to_territory="UK",
            source_currency="ZZZ",  # Blocked currency
            target_currency="GBP",
            source_amount=Decimal("1000"),
            client_reference="TEST123"
        )
        
        result = self.engine.evaluate_post_transaction(context)
        
        self.assertEqual(result.status, ComplianceStatus.BLOCKED)
        self.assertIn("rule4", result.blocked_rules)
    
    def test_evaluate_rule_max_amount(self):
        """Test individual rule evaluation for max amount."""
        rule = self.compliance_rules[0]  # Max amount rule
        context = TransferContext(
            from_territory="US",
            to_territory="UK",
            source_currency="USD",
            target_currency="GBP",
            source_amount=Decimal("15000"),
            client_reference="TEST123"
        )
        
        result = self.engine._evaluate_rule(rule, context)
        self.assertTrue(result)
        
        context.source_amount = Decimal("5000")
        result = self.engine._evaluate_rule(rule, context)
        self.assertFalse(result)


if __name__ == '__main__':
    unittest.main()

