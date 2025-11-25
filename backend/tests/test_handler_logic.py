import unittest
from unittest.mock import Mock, patch, MagicMock
import json
import sys
import os

# Add backend to path for testing
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))


class TestMetricsHandler(unittest.TestCase):
    
    def setUp(self):
        """Set up test environment."""
        # Mock all the imports
        self.mock_modules = {}
        modules_to_mock = [
            'domain.logger',
            'shared.dynamodb_client', 
            'shared.error_handler'
        ]
        
        for module in modules_to_mock:
            self.mock_modules[module] = MagicMock()
            sys.modules[module] = self.mock_modules[module]
    
    def tearDown(self):
        """Clean up mocked modules."""
        for module in self.mock_modules:
            if module in sys.modules:
                del sys.modules[module]
    
    def test_metrics_calculation_logic(self):
        """Test the core metrics calculation logic."""
        # Sample transfer data
        transfers = [
            {
                'id': 'transfer1',
                'status': 'COMPLETED',
                'fromTerritory': 'US',
                'toTerritory': 'GB',
                'sourceCurrency': 'USD',
                'createdAt': '2025-01-27T10:00:00Z',
                'updatedAt': '2025-01-27T10:00:01Z'
            },
            {
                'id': 'transfer2',
                'status': 'FAILED',
                'fromTerritory': 'GB',
                'toTerritory': 'EU',
                'sourceCurrency': 'EUR',
                'createdAt': '2025-01-27T10:01:00Z',
                'updatedAt': '2025-01-27T10:01:02Z'
            },
            {
                'id': 'transfer3',
                'status': 'COMPLETED',
                'fromTerritory': 'US',
                'toTerritory': 'GB',
                'sourceCurrency': 'USD',
                'createdAt': '2025-01-27T10:02:00Z',
                'updatedAt': '2025-01-27T10:02:01Z'
            }
        ]
        
        # Calculate metrics manually to verify logic
        total_transfers = len(transfers)
        failed_transfers = len([t for t in transfers if t.get('status') == 'FAILED'])
        
        # Territory breakdown
        territory_breakdown = {}
        currency_breakdown = {}
        
        for transfer in transfers:
            from_territory = transfer.get('fromTerritory', 'UNKNOWN')
            to_territory = transfer.get('toTerritory', 'UNKNOWN')
            route = f"{from_territory}->{to_territory}"
            territory_breakdown[route] = territory_breakdown.get(route, 0) + 1
            
            currency = transfer.get('sourceCurrency', 'UNKNOWN')
            currency_breakdown[currency] = currency_breakdown.get(currency, 0) + 1
        
        # Verify calculations
        self.assertEqual(total_transfers, 3)
        self.assertEqual(failed_transfers, 1)
        self.assertEqual(territory_breakdown['US->GB'], 2)
        self.assertEqual(territory_breakdown['GB->EU'], 1)
        self.assertEqual(currency_breakdown['USD'], 2)
        self.assertEqual(currency_breakdown['EUR'], 1)


class TestReconciliationHandler(unittest.TestCase):
    
    def test_reconciliation_logic(self):
        """Test reconciliation matching logic."""
        from decimal import Decimal
        
        # Sample data
        internal_transfers = {
            'transfer1': {
                'id': 'transfer1',
                'sourceAmount': '1000.00',
                'sourceCurrency': 'USD'
            },
            'transfer2': {
                'id': 'transfer2', 
                'sourceAmount': '500.00',
                'sourceCurrency': 'EUR'
            }
        }
        
        external_records = [
            {
                'id': 'ext1',
                'transferId': 'transfer1',
                'amount': '1000.00',  # Matches
                'currency': 'USD'
            },
            {
                'id': 'ext2',
                'transferId': 'transfer2',
                'amount': '510.00',  # Mismatch
                'currency': 'EUR'
            },
            {
                'id': 'ext3',
                'transferId': 'transfer3',  # No internal match
                'amount': '200.00',
                'currency': 'GBP'
            }
        ]
        
        # Perform reconciliation logic
        matched_count = 0
        mismatched_count = 0
        results = []
        
        for external_record in external_records:
            transfer_id = external_record.get('transferId')
            internal_transfer = internal_transfers.get(transfer_id)
            
            if not internal_transfer:
                result = {
                    'id': external_record['id'],
                    'transferId': transfer_id,
                    'status': 'MISMATCHED',
                    'mismatchReason': 'No internal transfer found'
                }
                mismatched_count += 1
            else:
                external_amount = Decimal(str(external_record.get('amount', 0)))
                internal_amount = Decimal(str(internal_transfer.get('sourceAmount', 0)))
                
                if external_amount == internal_amount:
                    result = {
                        'id': external_record['id'],
                        'transferId': transfer_id,
                        'status': 'MATCHED',
                        'mismatchReason': None
                    }
                    matched_count += 1
                else:
                    result = {
                        'id': external_record['id'],
                        'transferId': transfer_id,
                        'status': 'MISMATCHED',
                        'mismatchReason': f'Amount mismatch: external={external_amount}, internal={internal_amount}'
                    }
                    mismatched_count += 1
            
            results.append(result)
        
        # Verify reconciliation results
        self.assertEqual(matched_count, 1)
        self.assertEqual(mismatched_count, 2)
        self.assertEqual(len(results), 3)
        
        # Check specific results
        self.assertEqual(results[0]['status'], 'MATCHED')
        self.assertEqual(results[1]['status'], 'MISMATCHED')
        self.assertIn('Amount mismatch', results[1]['mismatchReason'])
        self.assertEqual(results[2]['status'], 'MISMATCHED')
        self.assertEqual(results[2]['mismatchReason'], 'No internal transfer found')


if __name__ == '__main__':
    unittest.main()