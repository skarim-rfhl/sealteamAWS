# One Bank Rail API Contract

## Base URL
`https://{api-gateway-url}/`

## Authentication
All endpoints require JWT authentication via `Authorization: Bearer {token}` header.

## Content Type
All requests/responses use `Content-Type: application/json`

---

## POST /transfers

Create a new transfer request.

### Request Body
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

### Request Schema
- `clientReference` (string, required): Client's unique reference for the transfer (1-100 chars)
- `idempotencyKey` (string, required): Unique key to prevent duplicate processing (1-100 chars)
- `fromTerritory` (string, required): Source territory code (2-3 chars)
- `toTerritory` (string, required): Destination territory code (2-3 chars)
- `sourceCurrency` (string, required): Source currency code (3 chars, ISO 4217)
- `targetCurrency` (string, required): Target currency code (3 chars, ISO 4217)
- `sourceAmount` (number, required): Amount to transfer (positive decimal)

### Success Response (201 Created)
```json
{
  "transferId": "tx_01JFZ8X8EMK9N3YP1V9J9MZ4JN",
  "status": "PENDING",
  "idempotencyKey": "rbl-20251119-abc12345",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031",
  "createdAt": "2025-11-19T12:34:56.789Z"
}
```

### Response Schema
- `transferId` (string): Unique transfer identifier
- `status` (string): Transfer status (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `CANCELLED`)
- `idempotencyKey` (string): Echo of request idempotency key
- `traceId` (string): Unique trace identifier for debugging
- `createdAt` (string): ISO 8601 timestamp with timezone

### Error Responses

#### 400 Bad Request - Validation Error
```json
{
  "error": "Validation failed",
  "message": "sourceAmount must be positive",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031"
}
```

#### 409 Conflict - Idempotency Violation
```json
{
  "error": "Idempotency violation",
  "message": "Idempotency key already used with different client reference",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031"
}
```

#### 403 Forbidden - Compliance Block
```json
{
  "error": "Transfer blocked",
  "message": "Transfer blocked by compliance rules",
  "blockedRules": ["LARGE_AMOUNT_CHECK", "TERRITORY_SANCTIONS"],
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031"
}
```

#### 422 Unprocessable Entity - Processing Error
```json
{
  "error": "Processing failed",
  "message": "No route found for RBLTT -> RBLSX TTD 1000.00",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031"
}
```

---

## GET /transfers/{id}

Retrieve transfer details by ID.

### Path Parameters
- `id` (string, required): Transfer ID

### Success Response (200 OK)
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

### Error Response (404 Not Found)
```json
{
  "error": "Transfer not found",
  "message": "Transfer with ID tx_invalid not found",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031"
}
```

---

## GET /metrics/summary

Retrieve system metrics and statistics.

### Success Response (200 OK)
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

### Response Schema
- `totalTransfers` (number): Total number of transfers processed
- `failedTransfers` (number): Number of failed transfers
- `averageLatencyMs` (number): Average processing latency in milliseconds
- `successRate` (number): Success rate as percentage (0-100)
- `territoryBreakdown` (array): Transfer counts by territory
  - `territory` (string): Territory code
  - `count` (number): Number of transfers
- `currencyBreakdown` (array): Transfer counts by currency pair
  - `pair` (string): Currency pair in format "FROM→TO"
  - `count` (number): Number of transfers

---

## POST /reconciliation/run

Trigger reconciliation process (admin endpoint).

### Request Body
```json
{
  "dateRange": {
    "from": "2025-11-19T00:00:00.000Z",
    "to": "2025-11-19T23:59:59.999Z"
  }
}
```

### Success Response (202 Accepted)
```json
{
  "reconciliationId": "recon_01JFZ8X8EMK9N3YP1V9J9MZ4JN",
  "status": "STARTED",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031",
  "startedAt": "2025-11-19T12:34:56.789Z"
}
```

---

## Common Error Response Format

All error responses follow this structure:

```json
{
  "error": "Error Type",
  "message": "Human-readable error description",
  "traceId": "79691372-f754-4faa-a334-8b6e39e78031",
  "details": {} // Optional additional context
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `202` - Accepted
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid auth)
- `403` - Forbidden (compliance blocks)
- `404` - Not Found
- `409` - Conflict (idempotency violations)
- `422` - Unprocessable Entity (business logic errors)
- `500` - Internal Server Error

### Rate Limiting
- 100 requests per minute per API key
- 429 status code when exceeded

### CORS Headers
All endpoints support CORS with:
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, POST, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type, Authorization`