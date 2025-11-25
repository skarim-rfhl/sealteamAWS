# API Examples

## Base URL
Replace `YOUR_API_URL` with the actual API Gateway URL from CDK deployment output.

## 1. Create Transfer

### Request
```bash
curl -X POST https://YOUR_API_URL/transfers \
  -H "Content-Type: application/json" \
  -d '{
    "clientReference": "CLIENT-001",
    "idempotencyKey": "IDEM-001",
    "fromTerritory": "US",
    "toTerritory": "GB",
    "sourceCurrency": "USD",
    "targetCurrency": "GBP",
    "sourceAmount": "1000.00"
  }'
```

### Response (201 Created)
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "clientReference": "CLIENT-001",
  "idempotencyKey": "IDEM-001",
  "fromTerritory": "US",
  "toTerritory": "GB",
  "sourceCurrency": "USD",
  "targetCurrency": "GBP",
  "sourceAmount": "1000.00",
  "targetAmount": "790.00",
  "fxRate": "0.79",
  "routeCode": "SWIFT",
  "status": "COMPLETED",
  "traceId": "trace-123-456",
  "createdAt": "2025-01-27T10:00:00Z",
  "updatedAt": "2025-01-27T10:00:01Z",
  "complianceStatus": "PASSED"
}
```

## 2. Idempotent Request (Same Key)

### Request
```bash
curl -X POST https://YOUR_API_URL/transfers \
  -H "Content-Type: application/json" \
  -d '{
    "clientReference": "CLIENT-001",
    "idempotencyKey": "IDEM-001",
    "fromTerritory": "US",
    "toTerritory": "GB",
    "sourceCurrency": "USD",
    "targetCurrency": "GBP",
    "sourceAmount": "1000.00"
  }'
```

### Response (200 OK - Returns existing transfer)
Same as above response.

## 3. Get Transfer Details

### Request
```bash
curl https://YOUR_API_URL/transfers/550e8400-e29b-41d4-a716-446655440000
```

### Response (200 OK)
```json
{
  "transfer": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "clientReference": "CLIENT-001",
    "idempotencyKey": "IDEM-001",
    "fromTerritory": "US",
    "toTerritory": "GB",
    "sourceCurrency": "USD",
    "targetCurrency": "GBP",
    "sourceAmount": "1000.00",
    "targetAmount": "790.00",
    "fxRate": "0.79",
    "routeCode": "SWIFT",
    "status": "COMPLETED",
    "traceId": "trace-123-456",
    "createdAt": "2025-01-27T10:00:00Z",
    "updatedAt": "2025-01-27T10:00:01Z",
    "complianceStatus": "PASSED"
  },
  "ledgerEntries": [
    {
      "id": "ledger-001",
      "transferId": "550e8400-e29b-41d4-a716-446655440000",
      "territory": "US",
      "currency": "USD",
      "amount": "1000.00",
      "entryType": "DEBIT",
      "accountId": "ACC_US_001",
      "createdAt": "2025-01-27T10:00:00Z",
      "traceId": "trace-123-456"
    },
    {
      "id": "ledger-002",
      "transferId": "550e8400-e29b-41d4-a716-446655440000",
      "territory": "GB",
      "currency": "GBP",
      "amount": "790.00",
      "entryType": "CREDIT",
      "accountId": "ACC_GB_001",
      "createdAt": "2025-01-27T10:00:00Z",
      "traceId": "trace-123-456"
    }
  ]
}
```

## 4. Compliance Blocked Transfer

### Request
```bash
curl -X POST https://YOUR_API_URL/transfers \
  -H "Content-Type: application/json" \
  -d '{
    "clientReference": "CLIENT-002",
    "idempotencyKey": "IDEM-002",
    "fromTerritory": "US",
    "toTerritory": "GB",
    "sourceCurrency": "USD",
    "targetCurrency": "GBP",
    "sourceAmount": "600000.00"
  }'
```

### Response (403 Forbidden)
```json
{
  "error": "Transfer blocked",
  "message": "Transfer blocked by compliance rules",
  "blockedRules": ["Max Transaction Amount"]
}
```

## 5. Get Metrics Summary

### Request
```bash
curl https://YOUR_API_URL/metrics/summary
```

### Response (200 OK)
```json
{
  "totalTransfers": 5,
  "failedTransfers": 1,
  "averageLatencyMs": 1250.5,
  "territoryBreakdown": {
    "US->GB": 3,
    "GB->EU": 1,
    "EU->US": 1
  },
  "currencyBreakdown": {
    "USD": 4,
    "EUR": 1
  }
}
```

## 6. Run Reconciliation

### Request
```bash
curl -X POST https://YOUR_API_URL/reconciliation/run
```

### Response (200 OK)
```json
{
  "summary": {
    "totalRecords": 6,
    "matched": 5,
    "mismatched": 1,
    "reconciledAt": "2025-01-27T10:30:00Z",
    "traceId": "recon-trace-789"
  },
  "results": [
    {
      "id": "recon-001",
      "transferId": "550e8400-e29b-41d4-a716-446655440000",
      "status": "MATCHED",
      "mismatchReason": null,
      "reconciledAt": "2025-01-27T10:30:00Z"
    },
    {
      "id": "recon-002",
      "transferId": "550e8400-e29b-41d4-a716-446655440001",
      "status": "MISMATCHED",
      "mismatchReason": "Amount mismatch: external=1010.00, internal=1000.00",
      "reconciledAt": "2025-01-27T10:30:00Z"
    }
  ]
}
```

## Error Responses

### 400 Bad Request - Validation Error
```json
{
  "error": "Validation failed",
  "message": "sourceAmount must be positive"
}
```

### 404 Not Found - Transfer Not Found
```json
{
  "error": "Transfer not found",
  "message": "Transfer 123-456-789 not found"
}
```

### 409 Conflict - Idempotency Violation
```json
{
  "error": "Idempotency violation",
  "message": "Idempotency key IDEM-001 already used with different client reference"
}
```

### 422 Unprocessable Entity - Processing Error
```json
{
  "error": "Processing failed",
  "message": "No route found for US -> XX USD 1000.00"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

## Postman Collection

You can import these examples into Postman by creating a new collection and adding the requests above. Set the `{{baseUrl}}` variable to your API Gateway URL.