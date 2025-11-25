import unittest
from unittest.mock import Mock, patch
import json
from backend.handlers.metrics_handler import handler


class TestMetricsHandler(unittest.TestCase):
    
    @patch('backend.handlers.metrics_handler.DynamoDBClient')
    @patch('backend.handlers.metrics_handler.get_logger')
    def test_metrics_handler_success(self, mock_logger, mock_dynamodb_client):
        """Test successful metrics calculation."""
        # Mock logger
        mock_logger.return_value = Mock()
        
        # Mock DynamoDB response
        mock_client = Mock()
        mock_dynamodb_client.return_value = mock_client
        mock_client.scan.return_value = {
            'Items': [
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
                }
            ]
        }
        
        # Execute handler
        event = {}
        context = Mock()
        response = handler(event, context)
        
        # Verify response
        self.assertEqual(response['statusCode'], 200)
        
        body = json.loads(response['body'])
        self.assertEqual(body['totalTransfers'], 2)
        self.assertEqual(body['failedTransfers'], 1)
        self.assertIn('averageLatencyMs', body)
        self.assertEqual(body['territoryBreakdown']['US->GB'], 1)
        self.assertEqual(body['territoryBreakdown']['GB->EU'], 1)
        self.assertEqual(body['currencyBreakdown']['USD'], 1)
        self.assertEqual(body['currencyBreakdown']['EUR'], 1)
    
    @patch('backend.handlers.metrics_handler.DynamoDBClient')
    @patch('backend.handlers.metrics_handler.get_logger')
    def test_metrics_handler_empty_data(self, mock_logger, mock_dynamodb_client):
        """Test metrics with no transfers."""
        # Mock logger
        mock_logger.return_value = Mock()
        
        # Mock empty DynamoDB response
        mock_client = Mock()
        mock_dynamodb_client.return_value = mock_client
        mock_client.scan.return_value = {'Items': []}
        
        # Execute handler
        event = {}
        context = Mock()
        response = handler(event, context)
        
        # Verify response
        self.assertEqual(response['statusCode'], 200)
        
        body = json.loads(response['body'])
        self.assertEqual(body['totalTransfers'], 0)
        self.assertEqual(body['failedTransfers'], 0)
        self.assertEqual(body['averageLatencyMs'], 0)
        self.assertEqual(body['territoryBreakdown'], {})
        self.assertEqual(body['currencyBreakdown'], {})


if __name__ == '__main__':
    unittest.main()