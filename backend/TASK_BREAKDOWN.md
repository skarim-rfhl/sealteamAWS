# Project Task Breakdown

## Phase 1: Infrastructure Setup (CDK) - ~2 hours

### 1.1 CDK App Structure
- [ ] Initialize CDK app with TypeScript
- [ ] Configure CDK context and environment
- [ ] Set up CDK stack for all resources

### 1.2 DynamoDB Tables
- [ ] `transfers` table (PK: id, GSI: idempotencyKey-index, clientReference-index)
- [ ] `ledger_entries` table (PK: id, GSI: transferId-index, territory-index)
- [ ] `territories` table (PK: code)
- [ ] `routing_rules` table (PK: id, GSI: fromTerritory-toTerritory-index)
- [ ] `compliance_rules` table (PK: id, GSI: phase-index)
- [ ] `fx_rates` table (PK: pair, GSI: asOf-index)
- [ ] `reconciliation_records` table (PK: id, GSI: transferId-index)
- [ ] Enable encryption at rest (KMS) for all tables
- [ ] Configure TTL where applicable

### 1.3 API Gateway
- [ ] Create REST API with HTTPS enforcement
- [ ] Configure CORS for frontend
- [ ] Set up API routes:
  - POST /transfers
  - GET /transfers/{id}
  - GET /metrics/summary
  - POST /reconciliation/run
- [ ] Configure request validation
- [ ] Set up API keys or Cognito authorizer

### 1.4 Lambda Functions
- [ ] `create_transfer_handler` - POST /transfers
- [ ] `get_transfer_handler` - GET /transfers/{id}
- [ ] `metrics_handler` - GET /metrics/summary
- [ ] `run_reconciliation_handler` - POST /reconciliation/run
- [ ] Configure environment variables
- [ ] Set up IAM roles with least privilege
- [ ] Configure CloudWatch Logs retention
- [ ] Set up Lambda layers for shared code (if needed)

### 1.5 EventBridge
- [ ] Create custom event bus (optional)
- [ ] Define event schemas:
  - TransferCreated
  - TransferSettled
  - ComplianceFailed
  - ReconciliationCompleted

### 1.6 Secrets & Configuration
- [ ] Set up SSM Parameter Store for configuration
- [ ] Create KMS key for DynamoDB encryption
- [ ] Configure secrets rotation (if time allows)

### 1.7 CloudWatch Metrics
- [ ] Define custom metrics:
  - transfers_total
  - transfers_failed
  - transfer_latency_ms
- [ ] Set up metric filters/alarms (optional)

## Phase 2: Backend Domain Logic - ~3 hours

### 2.1 Domain Modules (`/backend/domain/`)
- [ ] `idempotency_service.py` - Replay protection & idempotency checks
- [ ] `routing_engine.py` - Route selection based on rules
- [ ] `fx_engine.py` - FX rate lookup and conversion
- [ ] `compliance_engine.py` - Rule evaluation engine
- [ ] `ledger_service.py` - Double-entry bookkeeping
- [ ] `models.py` - Pydantic models for validation
- [ ] `exceptions.py` - Custom exception classes
- [ ] `logger.py` - Structured logging utility

### 2.2 Lambda Handlers (`/backend/handlers/`)
- [ ] `create_transfer_handler.py` - Full transfer flow
- [ ] `get_transfer_handler.py` - Retrieve transfer details
- [ ] `metrics_handler.py` - Aggregate metrics endpoint
- [ ] `run_reconciliation_handler.py` - Reconciliation process
- [ ] `shared/` - Shared utilities (DynamoDB client, auth, etc.)

### 2.3 Data Access Layer
- [ ] `repositories/transfer_repository.py`
- [ ] `repositories/ledger_repository.py`
- [ ] `repositories/territory_repository.py`
- [ ] `repositories/routing_repository.py`
- [ ] `repositories/compliance_repository.py`
- [ ] `repositories/fx_repository.py`
- [ ] `repositories/reconciliation_repository.py`

### 2.4 Input Validation
- [ ] Pydantic models for all API requests
- [ ] Sanitization functions
- [ ] Error response formatting (no stack traces)

## Phase 3: Frontend Dashboard - ~2 hours

### 3.1 Project Setup
- [ ] Initialize Vite + React + TypeScript
- [ ] Configure Tailwind CSS
- [ ] Set up routing (React Router)
- [ ] Configure API client

### 3.2 Pages
- [ ] Create Transfer page (form with validation)
- [ ] View Transfers page (list with filters)
- [ ] Metrics Dashboard page
- [ ] Territories & Routing Rules page (read-only)
- [ ] Transfer Details page

### 3.3 Components
- [ ] Transfer form component
- [ ] Transfer list component
- [ ] Metrics cards/charts
- [ ] Territory table component
- [ ] Routing rules table component
- [ ] Loading states
- [ ] Error handling UI

### 3.4 Styling
- [ ] Responsive design
- [ ] Modern UI with Tailwind
- [ ] Dark mode (optional)

## Phase 4: Testing - ~1 hour

### 4.1 Unit Tests (`/tests/`)
- [ ] `test_compliance_engine.py`
- [ ] `test_routing_engine.py`
- [ ] `test_fx_engine.py`
- [ ] `test_ledger_service.py`
- [ ] `test_idempotency_service.py`
- [ ] `test_models.py`

### 4.2 Integration Tests (optional)
- [ ] End-to-end transfer flow
- [ ] Idempotency scenarios
- [ ] Compliance failure scenarios

## Phase 5: Seed Data & Configuration - ~1 hour

### 5.1 Seed Scripts
- [ ] Seed 14 territories
- [ ] Seed routing rules for all territory pairs
- [ ] Seed compliance rules (pre/post transaction)
- [ ] Seed FX rates for common pairs
- [ ] Create sample reconciliation records

### 5.2 Configuration
- [ ] Environment-specific configs
- [ ] Default settlement accounts per territory
- [ ] Route codes and rail mappings

## Phase 6: Observability & Audit - ~1 hour

### 6.1 Logging
- [ ] Structured JSON logging in all Lambdas
- [ ] TraceId propagation
- [ ] Log levels configuration
- [ ] CloudWatch Log Insights queries

### 6.2 Metrics
- [ ] Custom metrics emission
- [ ] Metrics aggregation endpoint
- [ ] Frontend metrics visualization

### 6.3 Audit Trail
- [ ] Audit log structure
- [ ] End-to-end traceability
- [ ] Transfer lifecycle events

## Phase 7: Security Hardening - ~1 hour

### 7.1 Authentication
- [ ] JWT validation middleware
- [ ] API key validation (service-to-service)
- [ ] Cognito integration (if time allows)

### 7.2 Authorization
- [ ] IAM role verification
- [ ] Resource-level permissions
- [ ] Least privilege validation

### 7.3 Input Security
- [ ] SQL injection prevention (DynamoDB is safe, but validate)
- [ ] XSS prevention (frontend)
- [ ] CSRF protection
- [ ] Rate limiting (API Gateway)

## Phase 8: Documentation & Polish - ~1 hour

### 8.1 Documentation
- [ ] API documentation (OpenAPI/Swagger)
- [ ] Architecture diagrams
- [ ] Deployment guide
- [ ] Developer setup guide

### 8.2 Code Quality
- [ ] Linting (pylint, eslint)
- [ ] Code formatting (black, prettier)
- [ ] Type hints (Python)
- [ ] TypeScript strict mode

## Total Estimated Time: ~12 hours

## Critical Path Items (Must Have)

1. ✅ CDK infrastructure with all tables
2. ✅ POST /transfers endpoint with full flow
3. ✅ Idempotency & replay protection
4. ✅ Double-entry ledger
5. ✅ Routing engine
6. ✅ Compliance engine
7. ✅ Basic React dashboard
8. ✅ Structured logging with traceId
9. ✅ Metrics endpoint

## Nice to Have (If Time Permits)

- Reconciliation engine UI
- Real-time metrics dashboard
- Territory management UI (CRUD)
- Advanced compliance rules
- EventBridge integration with other services
- X-Ray tracing
- Automated testing pipeline



