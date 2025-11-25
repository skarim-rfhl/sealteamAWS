"""
Idempotent seed data script to populate DynamoDB tables with test data.
"""
import boto3
import json
from decimal import Decimal
from datetime import datetime
from botocore.exceptions import ClientError


def get_table_name(base_name: str) -> str:
    """Get full table name with prefix."""
    return f"one-bank-rail-{base_name}"


def item_exists(table, key: dict) -> bool:
    """Check if item exists in table."""
    try:
        response = table.get_item(Key=key)
        return 'Item' in response
    except ClientError:
        return False


def seed_territories():
    """Seed territories table."""
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table(get_table_name('territories'))
    
    territories = [
        {'code': 'RBLTT', 'name': 'Trinidad and Tobago', 'baseCurrency': 'TTD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLTT_001', 'active': True},
        {'code': 'RBLSX', 'name': 'St Maarten', 'baseCurrency': 'USD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLSX_001', 'active': True},
        {'code': 'RBLUS', 'name': 'United States', 'baseCurrency': 'USD', 'region': 'North America', 'settlementAccountId': 'ACC_RBLUS_001', 'active': True},
        {'code': 'RBLGB', 'name': 'United Kingdom', 'baseCurrency': 'GBP', 'region': 'Europe', 'settlementAccountId': 'ACC_RBLGB_001', 'active': True},
        {'code': 'RBLEU', 'name': 'European Union', 'baseCurrency': 'EUR', 'region': 'Europe', 'settlementAccountId': 'ACC_RBLEU_001', 'active': True},
        {'code': 'RBLAG', 'name': 'Anguilla', 'baseCurrency': 'XCD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLAG_001', 'active': True},
        {'code': 'RBLVG', 'name': 'British Virgin Islands', 'baseCurrency': 'USD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLVG_001', 'active': True},
        {'code': 'RBLDM', 'name': 'Dominica', 'baseCurrency': 'XCD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLDM_001', 'active': True},
        {'code': 'RBLGD', 'name': 'Grenada', 'baseCurrency': 'XCD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLGD_001', 'active': True},
        {'code': 'RBLKN', 'name': 'St Kitts and Nevis', 'baseCurrency': 'XCD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLKN_001', 'active': True},
        {'code': 'RBLLC', 'name': 'St Lucia', 'baseCurrency': 'XCD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLLC_001', 'active': True},
        {'code': 'RBLVC', 'name': 'St Vincent and the Grenadines', 'baseCurrency': 'XCD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLVC_001', 'active': True},
        {'code': 'RBLBB', 'name': 'Barbados', 'baseCurrency': 'USD', 'region': 'Caribbean', 'settlementAccountId': 'ACC_RBLBB_001', 'active': True}
    ]
    
    count = 0
    for territory in territories:
        if not item_exists(table, {'code': territory['code']}):
            table.put_item(Item=territory)
            count += 1
    
    print(f"Seeded {count} new territories (total: {len(territories)})")


def seed_routing_rules():
    """Seed routing rules table."""
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table(get_table_name('routing-rules'))
    
    rules = [
        # Major USD corridors
        {'id': 'rbltt-rblus-usd', 'fromTerritory': 'RBLTT', 'toTerritory': 'RBLUS', 'currency': 'USD', 'maxAmount': '100000.00', 'costScore': 20, 'speedScore': 85, 'complianceScore': 90, 'routeCode': 'SWIFT', 'active': True},
        {'id': 'rblus-rbltt-usd', 'fromTerritory': 'RBLUS', 'toTerritory': 'RBLTT', 'currency': 'USD', 'maxAmount': '100000.00', 'costScore': 20, 'speedScore': 85, 'complianceScore': 90, 'routeCode': 'SWIFT', 'active': True},
        {'id': 'rbltt-rblbb-usd', 'fromTerritory': 'RBLTT', 'toTerritory': 'RBLBB', 'currency': 'USD', 'maxAmount': '50000.00', 'costScore': 15, 'speedScore': 90, 'complianceScore': 95, 'routeCode': 'CARIB_NET', 'active': True},
        {'id': 'rblbb-rbltt-usd', 'fromTerritory': 'RBLBB', 'toTerritory': 'RBLTT', 'currency': 'USD', 'maxAmount': '50000.00', 'costScore': 15, 'speedScore': 90, 'complianceScore': 95, 'routeCode': 'CARIB_NET', 'active': True},
        {'id': 'rblus-rblgb-usd', 'fromTerritory': 'RBLUS', 'toTerritory': 'RBLGB', 'currency': 'USD', 'maxAmount': '200000.00', 'costScore': 25, 'speedScore': 80, 'complianceScore': 85, 'routeCode': 'SWIFT', 'active': True},
        {'id': 'rblgb-rblus-usd', 'fromTerritory': 'RBLGB', 'toTerritory': 'RBLUS', 'currency': 'USD', 'maxAmount': '200000.00', 'costScore': 25, 'speedScore': 80, 'complianceScore': 85, 'routeCode': 'SWIFT', 'active': True},
        
        # TTD corridors
        {'id': 'rbltt-rblbb-ttd', 'fromTerritory': 'RBLTT', 'toTerritory': 'RBLBB', 'currency': 'TTD', 'maxAmount': '300000.00', 'costScore': 10, 'speedScore': 95, 'complianceScore': 98, 'routeCode': 'CARIB_NET', 'active': True},
        {'id': 'rblbb-rbltt-ttd', 'fromTerritory': 'RBLBB', 'toTerritory': 'RBLTT', 'currency': 'TTD', 'maxAmount': '300000.00', 'costScore': 10, 'speedScore': 95, 'complianceScore': 98, 'routeCode': 'CARIB_NET', 'active': True},
        
        # GBP corridors
        {'id': 'rblgb-rbleu-gbp', 'fromTerritory': 'RBLGB', 'toTerritory': 'RBLEU', 'currency': 'GBP', 'maxAmount': '150000.00', 'costScore': 18, 'speedScore': 88, 'complianceScore': 92, 'routeCode': 'SEPA', 'active': True},
        {'id': 'rbleu-rblgb-gbp', 'fromTerritory': 'RBLEU', 'toTerritory': 'RBLGB', 'currency': 'GBP', 'maxAmount': '150000.00', 'costScore': 18, 'speedScore': 88, 'complianceScore': 92, 'routeCode': 'SEPA', 'active': True},
        
        # EUR corridors
        {'id': 'rbleu-rblgb-eur', 'fromTerritory': 'RBLEU', 'toTerritory': 'RBLGB', 'currency': 'EUR', 'maxAmount': '180000.00', 'costScore': 15, 'speedScore': 90, 'complianceScore': 95, 'routeCode': 'SEPA', 'active': True},
        {'id': 'rblgb-rbleu-eur', 'fromTerritory': 'RBLGB', 'toTerritory': 'RBLEU', 'currency': 'EUR', 'maxAmount': '180000.00', 'costScore': 15, 'speedScore': 90, 'complianceScore': 95, 'routeCode': 'SEPA', 'active': True},
        
        # XCD corridors (Eastern Caribbean)
        {'id': 'rblag-rblkn-xcd', 'fromTerritory': 'RBLAG', 'toTerritory': 'RBLKN', 'currency': 'XCD', 'maxAmount': '75000.00', 'costScore': 8, 'speedScore': 98, 'complianceScore': 99, 'routeCode': 'ECCB_NET', 'active': True},
        {'id': 'rblkn-rblag-xcd', 'fromTerritory': 'RBLKN', 'toTerritory': 'RBLAG', 'currency': 'XCD', 'maxAmount': '75000.00', 'costScore': 8, 'speedScore': 98, 'complianceScore': 99, 'routeCode': 'ECCB_NET', 'active': True},
        {'id': 'rblag-rbllc-xcd', 'fromTerritory': 'RBLAG', 'toTerritory': 'RBLLC', 'currency': 'XCD', 'maxAmount': '75000.00', 'costScore': 8, 'speedScore': 98, 'complianceScore': 99, 'routeCode': 'ECCB_NET', 'active': True},
        {'id': 'rbllc-rblag-xcd', 'fromTerritory': 'RBLLC', 'toTerritory': 'RBLAG', 'currency': 'XCD', 'maxAmount': '75000.00', 'costScore': 8, 'speedScore': 98, 'complianceScore': 99, 'routeCode': 'ECCB_NET', 'active': True},
        {'id': 'rblkn-rbllc-xcd', 'fromTerritory': 'RBLKN', 'toTerritory': 'RBLLC', 'currency': 'XCD', 'maxAmount': '75000.00', 'costScore': 8, 'speedScore': 98, 'complianceScore': 99, 'routeCode': 'ECCB_NET', 'active': True},
        {'id': 'rbllc-rblkn-xcd', 'fromTerritory': 'RBLLC', 'toTerritory': 'RBLKN', 'currency': 'XCD', 'maxAmount': '75000.00', 'costScore': 8, 'speedScore': 98, 'complianceScore': 99, 'routeCode': 'ECCB_NET', 'active': True}
    ]
    
    count = 0
    for rule in rules:
        if not item_exists(table, {'id': rule['id']}):
            table.put_item(Item=rule)
            count += 1
    
    print(f"Seeded {count} new routing rules (total: {len(rules)})")


def seed_compliance_rules():
    """Seed compliance rules table."""
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table(get_table_name('compliance-rules'))
    
    rules = [
        {
            'id': 'max-transaction-amount',
            'name': 'Maximum Transaction Amount',
            'phase': 'PRE_TXN',
            'expression': {'max_amount': '1000000'},
            'severity': 'BLOCK',
            'active': True
        },
        {
            'id': 'high-value-warning',
            'name': 'High Value Transaction Warning',
            'phase': 'PRE_TXN',
            'expression': {'max_amount': '100000'},
            'severity': 'WARN',
            'active': True
        },
        {
            'id': 'blocked-territories',
            'name': 'Blocked Territory Check',
            'phase': 'PRE_TXN',
            'expression': {'blocked_territories': ['XX', 'YY', 'ZZ']},
            'severity': 'BLOCK',
            'active': True
        },
        {
            'id': 'blocked-currencies',
            'name': 'Blocked Currency Check',
            'phase': 'PRE_TXN',
            'expression': {'blocked_currencies': ['XXX', 'YYY']},
            'severity': 'BLOCK',
            'active': True
        },
        {
            'id': 'suspicious-routes',
            'name': 'Suspicious Route Check',
            'phase': 'PRE_TXN',
            'expression': {'blocked_routes': ['XX->YY', 'ZZ->XX']},
            'severity': 'WARN',
            'active': True
        },
        {
            'id': 'post-settlement-check',
            'name': 'Post Settlement Verification',
            'phase': 'POST_TXN',
            'expression': {'max_amount': '500000'},
            'severity': 'WARN',
            'active': True
        }
    ]
    
    count = 0
    for rule in rules:
        if not item_exists(table, {'id': rule['id']}):
            table.put_item(Item=rule)
            count += 1
    
    print(f"Seeded {count} new compliance rules (total: {len(rules)})")


def seed_fx_rates():
    """Seed FX rates table."""
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table(get_table_name('fx-rates'))
    
    # Current timestamp for all rates
    now = datetime.utcnow().isoformat() + 'Z'
    
    rates = [
        # USD pairs
        {'pair': 'USD/TTD', 'rate': '6.7500', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'TTD/USD', 'rate': '0.1481', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'USD/GBP', 'rate': '0.7850', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'GBP/USD', 'rate': '1.2739', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'USD/EUR', 'rate': '0.8520', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'EUR/USD', 'rate': '1.1737', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'USD/XCD', 'rate': '2.7000', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'XCD/USD', 'rate': '0.3704', 'asOf': now, 'source': 'MARKET_DATA'},
        
        # TTD pairs
        {'pair': 'TTD/GBP', 'rate': '0.1162', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'GBP/TTD', 'rate': '8.6056', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'TTD/EUR', 'rate': '0.1262', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'EUR/TTD', 'rate': '7.9225', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'TTD/XCD', 'rate': '0.4000', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'XCD/TTD', 'rate': '2.5000', 'asOf': now, 'source': 'MARKET_DATA'},
        
        # GBP/EUR pairs
        {'pair': 'GBP/EUR', 'rate': '1.1850', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'EUR/GBP', 'rate': '0.8439', 'asOf': now, 'source': 'MARKET_DATA'},
        
        # XCD pairs
        {'pair': 'XCD/GBP', 'rate': '0.2908', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'GBP/XCD', 'rate': '3.4395', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'XCD/EUR', 'rate': '0.3156', 'asOf': now, 'source': 'MARKET_DATA'},
        {'pair': 'EUR/XCD', 'rate': '3.1690', 'asOf': now, 'source': 'MARKET_DATA'}
    ]
    
    count = 0
    for rate in rates:
        if not item_exists(table, {'pair': rate['pair']}):
            table.put_item(Item=rate)
            count += 1
    
    print(f"Seeded {count} new FX rates (total: {len(rates)})")


def seed_sample_transfers():
    """Seed sample transfers for testing metrics."""
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table(get_table_name('transfers'))
    
    now = datetime.utcnow()
    
    transfers = [
        {
            'id': 'demo-transfer-001',
            'clientReference': 'DEMO-CLIENT-001',
            'idempotencyKey': 'DEMO-IDEM-001',
            'fromTerritory': 'US',
            'toTerritory': 'GB',
            'sourceCurrency': 'USD',
            'targetCurrency': 'GBP',
            'sourceAmount': '5000.00',
            'targetAmount': '3925.00',
            'fxRate': '0.7850',
            'routeCode': 'SWIFT',
            'status': 'COMPLETED',
            'traceId': 'demo-trace-001',
            'createdAt': now.isoformat() + 'Z',
            'updatedAt': now.isoformat() + 'Z',
            'complianceStatus': 'PASSED'
        },
        {
            'id': 'demo-transfer-002',
            'clientReference': 'DEMO-CLIENT-002',
            'idempotencyKey': 'DEMO-IDEM-002',
            'fromTerritory': 'GB',
            'toTerritory': 'EU',
            'sourceCurrency': 'GBP',
            'targetCurrency': 'EUR',
            'sourceAmount': '2500.00',
            'targetAmount': '2962.50',
            'fxRate': '1.1850',
            'routeCode': 'SEPA',
            'status': 'COMPLETED',
            'traceId': 'demo-trace-002',
            'createdAt': now.isoformat() + 'Z',
            'updatedAt': now.isoformat() + 'Z',
            'complianceStatus': 'FLAGGED'
        },
        {
            'id': 'demo-transfer-003',
            'clientReference': 'DEMO-CLIENT-003',
            'idempotencyKey': 'DEMO-IDEM-003',
            'fromTerritory': 'US',
            'toTerritory': 'CA',
            'sourceCurrency': 'USD',
            'targetCurrency': 'CAD',
            'sourceAmount': '1000.00',
            'targetAmount': '1275.00',
            'fxRate': '1.2750',
            'routeCode': 'EFT',
            'status': 'FAILED',
            'traceId': 'demo-trace-003',
            'createdAt': now.isoformat() + 'Z',
            'updatedAt': now.isoformat() + 'Z',
            'complianceStatus': 'PASSED',
            'failureReason': 'Insufficient funds in settlement account'
        }
    ]
    
    count = 0
    for transfer in transfers:
        if not item_exists(table, {'id': transfer['id']}):
            table.put_item(Item=transfer)
            count += 1
    
    print(f"Seeded {count} new sample transfers (total: {len(transfers)})")


def main():
    """Main seeding function."""
    print("Starting One Bank Rail data seeding...")
    print("=" * 50)
    
    try:
        # Test DynamoDB connection
        dynamodb = boto3.resource('dynamodb')
        
        # Seed all tables
        seed_territories()
        seed_routing_rules()
        seed_compliance_rules()
        seed_fx_rates()
        seed_sample_transfers()
        
        print("=" * 50)
        print("Data seeding completed successfully!")
        print("\nYou can now test the API endpoints:")
        print("   • POST /transfers - Create new transfers")
        print("   • GET /transfers/{id} - Get transfer details")
        print("   • GET /metrics/summary - View metrics")
        print("   • POST /reconciliation/run - Run reconciliation")
        
    except ClientError as e:
        print(f"AWS Error: {e}")
        print("Make sure:")
        print("   • AWS credentials are configured")
        print("   • CDK stack has been deployed")
        print("   • DynamoDB tables exist")
        exit(1)
    except Exception as e:
        print(f"Unexpected error: {e}")
        exit(1)


if __name__ == '__main__':
    main()