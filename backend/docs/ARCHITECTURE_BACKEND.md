# One Bank Rail - Backend Architecture

## System Overview

One Bank Rail is a scalable, secure backend infrastructure for processing cross-territory international transfers. The system implements a domain-driven design with event-driven architecture, providing enterprise-grade capabilities for financial institutions.

## High-Level Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────────┐
│   React Client  │───▶│   API Gateway    │───▶│  Lambda Functions   │
│   (Frontend)    │    │  (Regional REST) │    │   (Python 3.12)    │
└─────────────────┘    └──────────────────┘    └─────────────────────┘
                                │                          │
                                │                          ▼
                                │                ┌─────────────────────┐
                                │                │   DynamoDB Tables   │
                                │                │  (7 Tables + KMS)   │
                                │                └─────────────────────┘
                                │                          │
                                ▼                          ▼
                       ┌──────────────────┐    ┌─────────────────────┐
                       │   EventBridge    │    │   CloudWatch Logs   │
                       │  (Custom Bus)    │    │  (1 Week Retention) │
                       └──────────────────┘    └─────────────────────┘
```

## API Endpoints

### Transfer Management
| Method | Endpoint | Handler | Description |
|--------|----------|---------|-------------|
| POST | `/transfers` | `create_transfer_handler.py` | Create new cross-territory transfer |
| GET | `/transfers/{id}` | `get_transfer_handler.py` | Retrieve transfer details and status |

### Operations & Analytics  
| Method | Endpoint | Handler | Description |
|--------|----------|---------|-------------|
| GET | `/metrics/summary` | `metrics_handler.py` | System metrics and analytics |
| POST | `/reconciliation/run` | `run_reconciliation_handler.py` | Execute reconciliation process |

## Data Model

### Core Tables

#### 1. Transfers Table (`one-bank-rail-transfers`)
**Purpose:** Primary transfer records with complete lifecycle data
- **Partition Key:** `id` (UUID)
- **GSI:** `idempotency-index` on `idempotencyKey` for duplicate detection
- **Key Fields:** clientReference, fromTerritory, toTerritory, amounts, status, compliance

#### 2. Ledger Entries Table (`one-bank-rail-ledger-entries`)
**Purpose:** Double-entry bookkeeping records for financial integrity
- **Partition Key:** `id` (UUID)  
- **GSI:** `transfer-index` on `transferId` for querying by transfer
- **Key Fields:** transferId, territory, currency, amount, entryType (DEBIT/CREDIT)

#### 3. Territories Table (`one-bank-rail-territories`)
**Purpose:** Geographic region configuration and settlement accounts
- **Partition Key:** `code` (Territory code, e.g., "US", "UK")
- **Key Fields:** name, baseCurrency, region, settlementAccountId, active

#### 4. Routing Rules Table (`one-bank-rail-routing-rules`)
**Purpose:** Smart routing configuration with cost/speed/compliance scoring
- **Partition Key:** `id` (UUID)
- **GSI:** `route-index` on `fromTerritory` + `toTerritory` for route lookup
- **Key Fields:** currency, maxAmount, costScore, speedScore, complianceScore, routeCode

#### 5. Compliance Rules Table (`one-bank-rail-compliance-rules`)
**Purpose:** Regulatory compliance policies and validation rules
- **Partition Key:** `id` (UUID)
- **GSI:** `phase-index` on `phase` (PRE_TXN/POST_TXN) for rule evaluation
- **Key Fields:** name, expression (JSON), severity (WARN/BLOCK), active

#### 6. FX Rates Table (`one-bank-rail-fx-rates`)
**Purpose:** Foreign exchange rates for currency conversion
- **Partition Key:** `pair` (Currency pair, e.g., "USD/EUR")
- **Key Fields:** rate, asOf (timestamp), source

#### 7. Reconciliation Table (`one-bank-rail-reconciliation-records`)
**Purpose:** External settlement matching and audit trail
- **Partition Key:** `id` (UUID)
- **Key Fields:** transferId, amount, currency, settlementDate, status, mismatchReason

## Domain Services

### 1. Routing Engine (`routing_engine.py`)
**Purpose:** Intelligent route selection with multi-criteria optimization

**Key Features:**
- Weighted scoring algorithm (cost 30%, speed 40%, compliance 30%)
- Territory pair and currency filtering
- Amount-based eligibility checking
- Configurable optimization weights

**Algorithm:**
```python
total_score = (normalized_cost * 0.3) + 
              (normalized_speed * 0.4) + 
              (normalized_compliance * 0.3)
```

### 2. Compliance Engine (`compliance_engine.py`)
**Purpose:** Pre/post-transaction regulatory compliance evaluation

**Rule Types:**
- Amount limits (`max_amount`)
- Territory restrictions (`blocked_territories`)
- Currency restrictions (`blocked_currencies`) 
- Route restrictions (`blocked_routes`)

**Evaluation Flow:**
1. Load applicable rules by phase (PRE_TXN/POST_TXN)
2. Evaluate each rule against transfer context
3. Aggregate results by severity (WARN/BLOCK)
4. Return overall status (PASSED/FLAGGED/BLOCKED)

### 3. FX Engine (`fx_engine.py`)
**Purpose:** Multi-currency conversion with rate lookup

**Features:**
- Real-time rate lookup by currency pair
- Decimal precision for financial calculations
- Rate source tracking and timestamps
- Conversion amount calculation

### 4. Ledger Service (`ledger_service.py`)
**Purpose:** Double-entry bookkeeping for financial integrity

**Accounting Rules:**
- Every transfer creates balanced debit/credit entries
- Source territory: DEBIT (money leaving)
- Destination territory: CREDIT (money entering)
- Territory settlement accounts used for entries

## Security Architecture

### Encryption
- **Data at Rest:** All DynamoDB tables encrypted with customer-managed KMS keys
- **Data in Transit:** HTTPS/TLS 1.2+ for all API communications
- **Key Management:** Automatic annual key rotation enabled

### IAM Security Model
**Principle:** Least-privilege access per Lambda function

#### Create Transfer Function
- **DynamoDB:** Read/write access to all tables + GSI
- **EventBridge:** Publish events to custom bus
- **CloudWatch:** Put custom metrics
- **KMS:** Decrypt/encrypt with customer key

#### Get Transfer Function  
- **DynamoDB:** Read-only access to transfers and ledger tables
- **KMS:** Decrypt only

#### Metrics Function
- **DynamoDB:** Scan access to transfers table only
- **KMS:** Decrypt only

#### Reconciliation Function
- **DynamoDB:** Scan transfers, read/write reconciliation table
- **KMS:** Decrypt/encrypt

### Sandbox Authentication (Hackathon)

The hackathon sandbox environment includes authentication features configured via the AWS Console:

- **Cognito User Pool Authorizer**: Attached to all API Gateway routes
- **Bearer Token Requirement**: All API requests must include `Authorization: Bearer <token>` header
- **Configuration Location**: Currently exists only in AWS Console, **not yet modeled in CDK**
- **Production Note**: This authorizer configuration should be moved into CDK for full Infrastructure as Code compliance

### Input Validation
- **Pydantic Models:** Comprehensive request validation
- **Field Constraints:** Length limits, format validation, business rules
- **Error Handling:** Structured responses without stack traces

## Error Handling Strategy

### HTTP Status Codes
- **200:** Successful retrieval
- **201:** Successful creation
- **400:** Validation failed (malformed request)
- **403:** Transfer blocked by compliance
- **404:** Resource not found
- **409:** Idempotency key conflict
- **422:** Processing failed (routing/FX issues)
- **500:** Internal server error

### Error Response Format
```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Request validation failed",
    "details": "Amount must be positive",
    "traceId": "uuid",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

### Logging Strategy
- **Structured Logging:** JSON format with consistent fields
- **Trace IDs:** End-to-end request correlation
- **Security:** No sensitive data in logs (amounts, account numbers)
- **Retention:** 1 week CloudWatch log retention

## Performance Characteristics

### Lambda Configuration
- **Runtime:** Python 3.12
- **Memory:** Default (128MB, auto-scaling)
- **Timeout:** 15-60s based on function complexity
- **Concurrency:** Default (1000 concurrent executions)

### DynamoDB Configuration
- **Billing:** Pay-per-request (on-demand)
- **Consistency:** Eventually consistent reads (sufficient for use case)
- **Backup:** Point-in-time recovery enabled
- **Encryption:** Customer-managed KMS keys

### Expected Latency
- **Create Transfer:** 200-500ms (includes compliance, routing, FX, ledger)
- **Get Transfer:** 50-100ms (simple read operation)
- **Metrics:** 1-3s (table scan operation)
- **Reconciliation:** 5-15s (batch processing)

## Event-Driven Architecture

### EventBridge Integration
**Custom Bus:** `one-bank-rail-events`

**Events Published:**
```json
{
  "Source": "one-bank-rail",
  "DetailType": "TransferCreated",
  "Detail": {
    "transferId": "uuid",
    "traceId": "uuid", 
    "fromTerritory": "US",
    "toTerritory": "UK",
    "amount": "1000.00",
    "currency": "USD"
  }
}
```

**Future Integrations:**
- Notification services (email, SMS)
- Audit logging systems
- Business intelligence pipelines
- External partner webhooks

## Deployment Architecture

### Infrastructure as Code
- **CDK Stack:** `OneBankRailStack` (TypeScript)
- **Environment:** Single region deployment
- **Outputs:** API URL, table names, EventBridge ARN
- **Console Configuration**: The sandbox environment may have additional console-configured features (authorizers, monitoring tweaks, custom dashboards) that go beyond what the CDK template alone describes

### Environment Variables
All Lambda functions receive:
```bash
TRANSFERS_TABLE=one-bank-rail-transfers
LEDGER_ENTRIES_TABLE=one-bank-rail-ledger-entries
TERRITORIES_TABLE=one-bank-rail-territories
ROUTING_RULES_TABLE=one-bank-rail-routing-rules
COMPLIANCE_RULES_TABLE=one-bank-rail-compliance-rules
FX_RATES_TABLE=one-bank-rail-fx-rates
RECONCILIATION_TABLE=one-bank-rail-reconciliation-records
EVENT_BUS_NAME=one-bank-rail-events
```

## Scalability Considerations

### Current Limits
- **Lambda:** 1000 concurrent executions per region
- **DynamoDB:** 40,000 RCU/WCU per table (on-demand)
- **API Gateway:** 10,000 requests per second per region

### Scaling Strategies
1. **Horizontal:** Multi-region deployment
2. **Caching:** ElastiCache for FX rates and routing rules
3. **Async Processing:** SQS for high-volume transfers
4. **Data Partitioning:** Shard large tables by date/territory

## Monitoring & Observability

### CloudWatch Metrics
- **Custom Metrics:** TransfersProcessed, TransfersFailed, TransferLatency
- **AWS Metrics:** Lambda duration, DynamoDB throttles, API Gateway 4xx/5xx
- **Alarms:** Error rate thresholds, latency SLA violations

### Logging
- **Application Logs:** Structured JSON with trace IDs
- **Access Logs:** API Gateway request/response logging
- **Audit Trail:** All transfer state changes logged

### Recommended Dashboards
1. **Operational:** Transfer volume, success rate, latency
2. **Business:** Territory breakdown, currency pairs, amounts
3. **Technical:** Lambda performance, DynamoDB metrics, error rates