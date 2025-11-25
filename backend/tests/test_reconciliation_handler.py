import unittest
from unittest.mock import Mock, patch
import json
from backend.handlers.run_reconciliation_handler import handler


class TestReconciliationHandler(unittest.TestCase):
    
    @patch('backend.handlers.run_reconciliation_handler.DynamoDBClient')
    @patch('backend.handlers.run_reconciliation_handler.get_logger')
    def test_reconciliation_handler_with_matches(self, mock_logger, mock_dynamodb_client):
        """Test reconciliation with matching records."""
        # Mock logger
        mock_logger.return_value = Mock()
        
        # Mock DynamoDB client
        mock_client = Mock()
        mock_dynamodb_client.return_value = mock_client
        
        # Mock transfers scan
        mock_client.scan.side_effect = [
            # First call - transfers
            {
                'Items': [
                    {
                        'id': 'transfer1',
                        'status': 'COMPLETED',
                        'sourceAmount': '1000.00',
                        'sourceCurrency': 'USD'
                    }
                ]
            },
            # Second call - external records
            {
                'Items': [
                    {
                        'id': 'ext1',
                        'transferId': 'transfer1',
                        'amount': '1000.00',
                        'currency': 'USD'
                    }
                ]
            }
        ]
        
        # Execute handler
        event = {}
        context = Mock()
        response = handler(event, context)
        
        # Verify response
        self.assertEqual(response['statusCode'], 200)
        
        body = json.loads(response['body'])
        self.assertEqual(body['summary']['totalRecords'], 1)
        self.assertEqual(body['summary']['matched'], 1)
        self.assertEqual(body['summary']['mismatched'], 0)
        self.assertIn('traceId', body['summary'])
        
        # Verify results
        self.assertEqual(len(body['results']), 1)
        self.assertEqual(body['results'][0]['status'], 'MATCHED')
        self.assertIsNone(body['results'][0]['mismatchReason'])
    
    @patch('backend.handlers.run_reconciliation_handler.DynamoDBClient')
    @patch('backend.handlers.run_reconciliation_handler.get_logger')
    def test_reconciliation_handler_with_mismatches(self, mock_logger, mock_dynamodb_client):
        """Test reconciliation with mismatched amounts."""
        # Mock logger
        mock_logger.return_value = Mock()
        
        # Mock DynamoDB client
        mock_client = Mock()
        mock_dynamodb_client.return_value = mock_client
        
        # Mock transfers scan
        mock_client.scan.side_effect = [
            # First call - transfers
            {
                'Items': [
                    {
                        'id': 'transfer1',
                        'status': 'COMPLETED',
                        'sourceAmount': '1000.00',
                        'sourceCurrency': 'USD'
                    }
                ]
            },
            # Second call - external records
            {
                'Items': [
                    {
                        'id': 'ext1',
                        'transferId': 'transfer1',
                        'amount': '1010.00',  # Different amount
                        'currency': 'USD'
                    }
                ]
            }
        ]
        
        # Execute handler
        event = {}
        context = Mock()
        response = handler(event, context)
        
        # Verify response
        self.assertEqual(response['statusCode'], 200)
        
        body = json.loads(response['body'])
        self.assertEqual(body['summary']['totalRecords'], 1)
        self.assertEqual(body['summary']['matched'], 0)
        self.assertEqual(body['summary']['mismatched'], 1)
        
        # Verify mismatch details
        self.assertEqual(body['results'][0]['status'], 'MISMATCHED')
        self.assertIn('Amount mismatch', body['results'][0]['mismatchReason'])


if __name__ == '__main__':
    unittest.main()