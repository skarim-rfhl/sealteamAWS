import unittest
from decimal import Decimal
from datetime import datetime
from backend.domain.fx_engine import FxEngine, FxRate


class TestFxEngine(unittest.TestCase):
    
    def setUp(self):
        """Set up test FX rates."""
        self.fx_rates = {
            "USD/EUR": FxRate("USD/EUR", Decimal("0.85"), datetime.utcnow()),
            "GBP/USD": FxRate("GBP/USD", Decimal("1.25"), datetime.utcnow()),
        }
        self.engine = FxEngine(self.fx_rates)
    
    def test_get_rate_direct(self):
        """Test getting direct FX rate."""
        rate = self.engine.get_rate("USD", "EUR")
        
        self.assertIsNotNone(rate)
        self.assertEqual(rate.rate, Decimal("0.85"))
    
    def test_get_rate_inverse(self):
        """Test getting inverse FX rate."""
        rate = self.engine.get_rate("USD", "GBP")
        
        self.assertIsNotNone(rate)
        self.assertEqual(rate.rate, Decimal("0.8"))  # 1/1.25
    
    def test_get_rate_same_currency(self):
        """Test getting rate for same currency."""
        rate = self.engine.get_rate("USD", "USD")
        
        self.assertIsNotNone(rate)
        self.assertEqual(rate.rate, Decimal("1.0"))
    
    def test_convert_amount(self):
        """Test amount conversion."""
        amount, rate = self.engine.convert_amount(Decimal("100"), "USD", "EUR")
        
        self.assertEqual(amount, Decimal("85.00"))
        self.assertEqual(rate.rate, Decimal("0.85"))
    
    def test_convert_amount_no_rate(self):
        """Test conversion when no rate available."""
        with self.assertRaises(ValueError):
            self.engine.convert_amount(Decimal("100"), "USD", "JPY")


if __name__ == '__main__':
    unittest.main()

