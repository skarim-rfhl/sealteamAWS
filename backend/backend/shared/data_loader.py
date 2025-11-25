"""
Data loader for domain services.
"""
import os
from typing import List, Dict
from decimal import Decimal
from datetime import datetime
from shared.dynamodb_client import DynamoDBClient
from domain.routing_engine import RoutingRule
from domain.compliance_engine import ComplianceRule, CompliancePhase, ComplianceSeverity
from domain.fx_engine import FxRate
from domain.ledger_service import Territory


class DataLoader:
    """Loads configuration data from DynamoDB for domain services."""
    
    def __init__(self, dynamodb_client: DynamoDBClient):
        self.dynamodb = dynamodb_client
    
    def load_territories(self) -> Dict[str, Territory]:
        """Load territories from DynamoDB."""
        response = self.dynamodb.scan(os.environ['TERRITORIES_TABLE'])
        territories = {}
        
        for item in response.get('Items', []):
            territory = Territory(
                code=item['code'],
                name=item['name'],
                base_currency=item['baseCurrency'],
                region=item['region'],
                settlement_account_id=item['settlementAccountId'],
                active=item.get('active', True)
            )
            territories[territory.code] = territory
        
        return territories
    
    def load_routing_rules(self) -> List[RoutingRule]:
        """Load routing rules from DynamoDB."""
        response = self.dynamodb.scan(os.environ['ROUTING_RULES_TABLE'])
        rules = []
        
        for item in response.get('Items', []):
            if item.get('active', True):
                rule = RoutingRule(
                    id=item['id'],
                    from_territory=item['fromTerritory'],
                    to_territory=item['toTerritory'],
                    currency=item['currency'],
                    max_amount=Decimal(str(item['maxAmount'])),
                    cost_score=int(item['costScore']),
                    speed_score=int(item['speedScore']),
                    compliance_score=int(item['complianceScore']),
                    route_code=item['routeCode'],
                    active=item.get('active', True)
                )
                rules.append(rule)
        
        return rules
    
    def load_compliance_rules(self) -> List[ComplianceRule]:
        """Load compliance rules from DynamoDB."""
        response = self.dynamodb.scan(os.environ['COMPLIANCE_RULES_TABLE'])
        rules = []
        
        for item in response.get('Items', []):
            if item.get('active', True):
                rule = ComplianceRule(
                    id=item['id'],
                    name=item['name'],
                    phase=CompliancePhase(item['phase']),
                    expression=item['expression'],
                    severity=ComplianceSeverity(item['severity']),
                    active=item.get('active', True)
                )
                rules.append(rule)
        
        return rules
    
    def load_fx_rates(self) -> Dict[str, FxRate]:
        """Load FX rates from DynamoDB."""
        response = self.dynamodb.scan(os.environ['FX_RATES_TABLE'])
        rates = {}
        
        for item in response.get('Items', []):
            rate = FxRate(
                pair=item['pair'],
                rate=Decimal(str(item['rate'])),
                as_of=datetime.fromisoformat(item['asOf'].replace('Z', '+00:00')),
                source=item.get('source', 'UNKNOWN')
            )
            rates[rate.pair] = rate
        
        return rates