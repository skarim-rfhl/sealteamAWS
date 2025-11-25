# One Bank Rail – Unified International Transfers

**Enterprise-grade backend infrastructure for secure, scalable cross-territory payments processing.**

## For Hackathon Judges

This repository contains the **backend + infrastructure** for One Bank Rail. Key points for evaluation:

- **Sandbox Environment**: The deployed sandbox has a **Cognito User Pool authorizer** configured via AWS Console, requiring valid `Authorization: Bearer <token>` headers for all API requests
- **Sandbox URL**: `<SANDBOX_URL>` (configured with authentication)
- **Alternative**: Deploy your own stack from CDK, understanding that additional security hardening (like the authorizer) exists in the sandbox but not yet in CDK
- **Architecture**: Complete serverless backend with domain-driven design, smart routing, compliance-as-code, and reconciliation engine

One Bank Rail provides a comprehensive financial services platform for processing international transfers with advanced routing, compliance, and reconciliation capabilities. Built on AWS serverless architecture with domain-driven design principles.

## 🏗️ Architecture Overview

### Technology Stack
- **Backend**: AWS Lambda (Python 3.12) with domain-driven design
- **Infrastructure**: AWS CDK (TypeScript) - Infrastructure as Code
- **API**: AWS API Gateway (Regional REST) with HTTPS + TLS 1.2+
- **Database**: AWS DynamoDB (7 tables) with customer-managed KMS encryption
- **Events**: AWS EventBridge for event-driven architecture
- **Monitoring**: CloudWatch Logs + Metrics with structured logging
- **Frontend**: React + Vite + Tailwind CSS (operator dashboard)

### System Components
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
                       │  (Custom Bus)    │    │  (Structured JSON)  │
                       └──────────────────┘    └─────────────────────┘
```

## 📁 Project Structure

```
/
├── infra/                  # AWS CDK infrastructure (TypeScript)
│   ├── src/
│   │   ├── app.ts         # CDK app entry point
│   │   └── one-bank-rail-stack.ts  # Main infrastructure stack
│   ├── cdk.json           # CDK configuration
│   └── package.json       # Node.js dependencies
│
├── backend/                # Python Lambda handlers + domain logic
│   ├── handlers/          # API Gateway Lambda handlers
│   │   ├── create_transfer_handler.py    # POST /transfers
│   │   ├── get_transfer_handler.py       # GET /transfers/{id}
│   │   ├── metrics_handler.py            # GET /metrics/summary
│   │   └── run_reconciliation_handler.py # POST /reconciliation/run
│   ├── domain/            # Core business logic
│   │   ├── models.py      # Pydantic data models
│   │   ├── routing_engine.py      # Smart routing logic
│   │   ├── compliance_engine.py   # Regulatory compliance
│   │   ├── fx_engine.py           # Currency conversion
│   │   └── ledger_service.py      # Double-entry bookkeeping
│   ├── repositories/      # Data access layer
│   ├── shared/           # Common utilities
│   └── requirements.txt  # Python dependencies
│
├── frontend/              # React operator dashboard
│   ├── src/
│   └── package.json
│
├── tests/                 # Unit tests for domain logic
│   ├── test_*.py         # Pytest test files
│   └── requirements.txt  # Test dependencies
│
├── docs/                  # Enterprise documentation
│   ├── ARCHITECTURE_BACKEND.md    # System architecture
│   └── OPERATIONS_RUNBOOK.md      # Operational procedures
│
└── tools/                 # Development utilities
    └── loadgen.py        # Load testing tool
```

## 🔒 Security Features

### ✅ Implemented Security Controls
- **Encryption**: All DynamoDB tables encrypted with customer-managed KMS keys
- **Network Security**: HTTPS + TLS 1.2+ for all API communications
- **IAM Security**: Least-privilege roles per Lambda function
- **Input Validation**: Comprehensive Pydantic model validation
- **Error Handling**: Structured responses without stack traces
- **Audit Logging**: Structured JSON logs with trace IDs
- **Key Management**: Automatic annual KMS key rotation

### 🔐 Secrets Management
**Current Implementation:**
- Environment variables for table names and configuration
- KMS encryption for sensitive data at rest
- No hardcoded secrets in source code

**Production Recommendations:**
- AWS Secrets Manager for API keys and credentials
- SSM Parameter Store for configuration values
- IAM roles for service-to-service authentication

## 🚀 Core Features

### 💰 Unified Payment & Settlement Layer
- **Idempotent Processing**: Duplicate prevention via client-provided keys
- **Double-Entry Ledger**: Automated bookkeeping for financial integrity
- **Multi-Currency Support**: Real-time FX conversion with rate tracking
- **Status Tracking**: Complete transfer lifecycle management

### 🧭 Smart Routing Engine
- **Multi-Criteria Optimization**: Cost (30%) + Speed (40%) + Compliance (30%)
- **Territory-Based Routing**: Configurable rules per country pair
- **Dynamic Route Selection**: Real-time optimization based on current conditions
- **Route Configuration**: Code-driven routing rules with scoring algorithms

### ⚖️ Compliance-as-Code
- **Pre/Post-Transaction Checks**: Automated regulatory compliance
- **Configurable Rules**: JSON-based rule expressions
- **Severity Levels**: Warning vs. blocking compliance violations
- **Audit Trail**: Complete compliance decision logging

### 🔄 Reconciliation Engine
- **Automated Matching**: Internal vs. external settlement records
- **Discrepancy Detection**: Amount and reference validation
- **Batch Processing**: Efficient handling of large datasets
- **Audit Records**: Complete reconciliation history

### 🌍 Territory Management
- **Configuration-Driven**: Easy addition of new territories
- **Settlement Accounts**: Territory-specific account management
- **Currency Mapping**: Base currency configuration per territory
- **Regional Grouping**: Logical territory organization

## 🛠️ Development Setup

### Prerequisites

**Required Software:**
- **Node.js 18+** - For CDK and frontend development
- **Python 3.12** - For Lambda functions and testing
- **AWS CLI v2** - For AWS service interaction
- **AWS CDK CLI** - For infrastructure deployment

**Installation:**
```bash
# Install AWS CDK CLI globally
npm install -g aws-cdk

# Verify installations
node --version    # Should be 18+
python --version  # Should be 3.12+
aws --version     # Should be aws-cli/2.x
cdk --version     # Should be 2.x
```

**AWS Configuration:**
```bash
# Configure AWS credentials
aws configure
# Enter: Access Key ID, Secret Access Key, Region, Output format

# Verify configuration
aws sts get-caller-identity
```

### Local Development Setup

1. **Clone and Install Dependencies**
   ```bash
   git clone <repository-url>
   cd HACKATHON_2025
   
   # Install CDK dependencies
   cd infra
   npm install
   
   # Install Python backend dependencies
   cd ../backend
   pip install -r requirements.txt
   
   # Install test dependencies
   cd ../tests
   pip install -r requirements.txt
   
   # Install frontend dependencies (optional)
   cd ../frontend
   npm install
   ```

2. **Environment Configuration**
   ```bash
   # Set AWS region (optional, defaults to us-east-1)
   export CDK_DEFAULT_REGION=us-east-1
   export CDK_DEFAULT_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
   ```

## 🚀 Deployment Guide

### Initial Deployment

1. **Bootstrap CDK (First Time Only)**
   ```bash
   cd infra
   cdk bootstrap
   ```

2. **Deploy Infrastructure**
   ```bash
   # Review changes before deployment
   cdk synth
   cdk diff
   
   # Deploy the stack
   cdk deploy OneBankRailStack
   
   # Note the API Gateway URL from outputs
   ```

3. **Verify Deployment**
   ```bash
   # Test the API endpoint
   curl -X GET https://{api-id}.execute-api.{region}.amazonaws.com/prod/metrics/summary
   ```

### Update Deployment

```bash
cd infra

# Review changes
cdk diff OneBankRailStack

# Deploy updates
cdk deploy OneBankRailStack
```

### Rollback Deployment

```bash
# Rollback to previous version
git checkout {previous-commit}
cd infra
cdk deploy OneBankRailStack
```

## 🧪 Testing

### Unit Tests

```bash
# Run all tests
cd tests
pytest

# Run with coverage
pytest --cov=../backend --cov-report=html

# Run specific test file
pytest test_routing_engine.py -v
```

### Integration Testing

```bash
# Load test data
cd backend
python seed_data.py

# Run load tests
cd ../tools
python loadgen.py --endpoint https://{api-url} --requests 100
```

### API Testing

```bash
# Test transfer creation
curl -X POST https://{api-url}/transfers \
  -H "Content-Type: application/json" \
  -d '{
    "clientReference": "TEST-001",
    "idempotencyKey": "test-key-001",
    "fromTerritory": "US",
    "toTerritory": "UK",
    "sourceCurrency": "USD",
    "targetCurrency": "GBP",
    "sourceAmount": "1000.00"
  }'

# Test transfer retrieval
curl -X GET https://{api-url}/transfers/{transfer-id}

# Test metrics
curl -X GET https://{api-url}/metrics/summary
```

## 📊 Monitoring & Operations

### CloudWatch Dashboards
- **Operational Metrics**: Transfer volume, success rate, latency
- **Technical Metrics**: Lambda performance, DynamoDB metrics
- **Business Metrics**: Territory breakdown, currency pairs

### Key Metrics
- `TransfersProcessed`: Total transfers created
- `TransfersFailed`: Failed transfer attempts  
- `TransferLatency`: End-to-end processing time
- `ComplianceBlocks`: Transfers blocked by compliance

### Log Analysis
```bash
# View recent logs
aws logs tail /aws/lambda/OneBankRailStack-CreateTransferFunction --follow

# Search for errors
aws logs filter-log-events \
  --log-group-name /aws/lambda/OneBankRailStack-CreateTransferFunction \
  --filter-pattern "ERROR"
```

## 📚 Documentation

- **[Backend Architecture](docs/ARCHITECTURE_BACKEND.md)**: Detailed system design and data models
- **[Operations Runbook](docs/OPERATIONS_RUNBOOK.md)**: Deployment, monitoring, and troubleshooting
- **[API Documentation](API_CONTRACT.md)**: Complete API reference with examples

## 🔧 Configuration

### Environment Variables
All Lambda functions automatically receive:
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

### Data Seeding
```bash
# Initialize configuration data
cd backend
python seed_data.py
```

## 🚨 Known Limitations

### Current Scope
- **Single Region**: No multi-region deployment
- **Synchronous Processing**: No async/batch processing for high volume
- **Authentication Status**: The hackathon sandbox **does enforce** authentication via a Cognito authorizer configured in the AWS Console, but the current CDK stack does not yet model this authorizer
- **Simulated Data**: FX rates and external reconciliation data are mocked

### Production Readiness TODOs
1. **Authentication**: Move existing Cognito authorizer from console into CDK
2. **Multi-Region**: Deploy across multiple AWS regions
3. **Async Processing**: Add SQS for high-volume transfers
4. **Real Integrations**: Connect to actual FX providers and banking partners
5. **Advanced Monitoring**: Custom dashboards and alerting
6. **Data Archival**: Implement lifecycle policies for old data

## 🤝 Contributing

### Development Workflow
1. Create feature branch from main
2. Implement changes with tests
3. Run full test suite
4. Deploy to development environment
5. Create pull request with documentation updates

### Code Standards
- **Python**: Follow PEP 8, use type hints
- **TypeScript**: Follow AWS CDK best practices
- **Documentation**: Update relevant docs with changes
- **Testing**: Maintain >80% test coverage

## Configuration Drift: CDK vs Console

**Important**: The CDK stack defines the core architecture (API Gateway, Lambda functions, DynamoDB tables, EventBridge, CloudWatch logging), but the hackathon sandbox environment has additional console-configured features:

### Console-Only Configuration (Sandbox)
- **Cognito User Pool Authorizer**: Attached to API Gateway routes, requires Bearer tokens
- **Additional CloudWatch Dashboards**: Custom metrics and monitoring setup
- **Enhanced Alarms**: Console-configured alerting beyond CDK defaults

### Configuration Drift Implications
- These console-only settings are **NOT represented in CDK** and could be lost on a full redeploy
- This is acceptable as a hackathon trade-off for rapid prototyping
- **Production Recommendation**: Move all security-critical configuration into CDK to eliminate drift

### Deployment Behavior
- `cdk deploy` will create the core infrastructure but won't recreate console-only features
- For full environment reproduction, additional manual configuration steps would be required
- Future work will consolidate all configuration into Infrastructure as Code

## 📄 License

**Hackathon Project - 2025**

This project was developed for educational and demonstration purposes. Not intended for production use without additional security hardening and compliance validation.



