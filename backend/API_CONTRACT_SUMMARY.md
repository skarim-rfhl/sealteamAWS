# API Contract Summary - UI ↔ AWS

## ✅ Locked-in API Endpoints

### POST /transfers
**Request:**
```json
{
  "clientReference": "PR14-TEST-001",
  "idempotencyKey": "rbl-20251119-abc12345", 
  "fromTerritory": "RBLTT",
  "toTerritory": "RBLSX",
  "sourceCurrency": "TTD",
  "targetCurrency": "USD",
  "sourceAmount": 1000.00
}
```

**Response (201):**
```json
{
  "transferId": "tx_01JFZ8X8EMK9N3YP1V9J9MZ4JN",
  "status": "PENDING",
  "idempotencyKey": "rbl-20251119-abc12345",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031", 
  "createdAt": "2025-11-19T12:34:56.789Z"
}
```

### GET /transfers/{id}
**Response (200):**
```json
{
  "transferId": "tx_01JFZ8X8EMK9N3YP1V9J9MZ4JN",
  "clientReference": "PR14-TEST-001",
  "idempotencyKey": "rbl-20251119-abc12345",
  "fromTerritory": "RBLTT",
  "toTerritory": "RBLSX", 
  "sourceCurrency": "TTD",
  "targetCurrency": "USD",
  "sourceAmount": "1000.00",
  "targetAmount": "148.15",
  "fxRate": "0.14815",
  "routeCode": "DIRECT_SWIFT",
  "status": "COMPLETED",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031",
  "createdAt": "2025-11-19T12:34:56.789Z",
  "updatedAt": "2025-11-19T12:35:02.123Z",
  "complianceStatus": "PASSED"
}
```

### GET /metrics/summary
**Response (200):**
```json
{
  "totalTransfers": 42,
  "failedTransfers": 3,
  "averageLatencyMs": 120,
  "successRate": 92.9,
  "territoryBreakdown": [
    { "territory": "RBLTT", "count": 25 },
    { "territory": "RBLSX", "count": 17 }
  ],
  "currencyBreakdown": [
    { "pair": "TTD→USD", "count": 30 },
    { "pair": "USD→TTD", "count": 12 }
  ]
}
```

## ✅ Implementation Status

### Backend Changes Made:
- ✅ Updated `create_transfer_handler.py` to return minimal response format
- ✅ Updated `get_transfer_handler.py` to return full transfer details with `transferId` field
- ✅ Updated `metrics_handler.py` to match exact format with `successRate` and array breakdowns
- ✅ Updated `error_handler.py` to include `traceId` in all error responses
- ✅ All error responses now include trace IDs for debugging

### Frontend Assets Created:
- ✅ `frontend/src/types/api.ts` - TypeScript interfaces for all API contracts
- ✅ `frontend/src/services/apiClient.ts` - Type-safe API client service
- ✅ Complete error handling with proper status codes

### Error Response Format:
```json
{
  "error": "Error Type",
  "message": "Human-readable description", 
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031",
  "details": {} // Optional context
}
```

## ✅ Key Differences from Original Lambda Responses:

1. **POST /transfers** now returns minimal response (5 fields) instead of full transfer details
2. **Field name change**: `id` → `transferId` for consistency
3. **Metrics format**: Territory/currency breakdowns now use array format instead of objects
4. **Added `successRate`** to metrics response
5. **All errors include `traceId`** for debugging
6. **Currency pairs use arrow notation**: `TTD→USD` instead of `TTD/USD`

## ✅ Frontend Integration Ready:

```typescript
import apiClient from './services/apiClient';

// Create transfer
const response = await apiClient.createTransfer({
  clientReference: "PR14-TEST-001",
  idempotencyKey: "rbl-20251119-abc12345",
  fromTerritory: "RBLTT", 
  toTerritory: "RBLSX",
  sourceCurrency: "TTD",
  targetCurrency: "USD",
  sourceAmount: 1000.00
});

if (response.error) {
  console.error('Transfer failed:', response.error.message);
} else {
  console.log('Transfer created:', response.data?.transferId);
}
```

The API contract is now locked and aligned between backend Lambda functions and frontend TypeScript interfaces.