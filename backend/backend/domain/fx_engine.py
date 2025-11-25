from typing import Dict, Optional, Tuple
from decimal import Decimal
from datetime import datetime
from dataclasses import dataclass


@dataclass
class FxRate:
    """Represents an FX rate."""
    pair: str  # e.g., "USD/EUR"
    rate: Decimal
    as_of: datetime
    source: str = "SIMULATED"


class FxEngine:
    """Pure Python FX engine for currency conversion."""
    
    def __init__(self, fx_rates: Dict[str, FxRate]):
        self.fx_rates = fx_rates
    
    def get_rate(self, from_currency: str, to_currency: str) -> Optional[FxRate]:
        """
        Get FX rate for currency pair.
        
        Args:
            from_currency: Source currency code
            to_currency: Target currency code
            
        Returns:
            FxRate if found, None otherwise
        """
        if from_currency == to_currency:
            return FxRate(
                pair=f"{from_currency}/{to_currency}",
                rate=Decimal("1.0"),
                as_of=datetime.utcnow(),
                source="IDENTITY"
            )
        
        # Try direct pair
        direct_pair = f"{from_currency}/{to_currency}"
        if direct_pair in self.fx_rates:
            return self.fx_rates[direct_pair]
        
        # Try inverse pair
        inverse_pair = f"{to_currency}/{from_currency}"
        if inverse_pair in self.fx_rates:
            inverse_rate = self.fx_rates[inverse_pair]
            return FxRate(
                pair=direct_pair,
                rate=Decimal("1") / inverse_rate.rate,
                as_of=inverse_rate.as_of,
                source=inverse_rate.source
            )
        
        return None
    
    def convert_amount(
        self, 
        amount: Decimal, 
        from_currency: str, 
        to_currency: str
    ) -> Tuple[Decimal, FxRate]:
        """
        Convert amount from one currency to another.
        
        Args:
            amount: Amount to convert
            from_currency: Source currency code
            to_currency: Target currency code
            
        Returns:
            Tuple of (converted_amount, fx_rate_used)
            
        Raises:
            ValueError: If no FX rate is available
        """
        fx_rate = self.get_rate(from_currency, to_currency)
        
        if not fx_rate:
            raise ValueError(f"No FX rate available for {from_currency}/{to_currency}")
        
        converted_amount = amount * fx_rate.rate
        
        # Round to 2 decimal places for currency
        converted_amount = converted_amount.quantize(Decimal("0.01"))
        
        return converted_amount, fx_rate
    
    def add_rate(self, pair: str, rate: Decimal, as_of: datetime = None, source: str = "MANUAL") -> None:
        """
        Add or update an FX rate.
        
        Args:
            pair: Currency pair (e.g., "USD/EUR")
            rate: Exchange rate
            as_of: Rate timestamp (defaults to now)
            source: Rate source identifier
        """
        if as_of is None:
            as_of = datetime.utcnow()
        
        self.fx_rates[pair] = FxRate(
            pair=pair,
            rate=rate,
            as_of=as_of,
            source=source
        )

