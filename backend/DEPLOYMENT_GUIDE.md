# One Bank Rail - Deployment Guide

## Prerequisites

- Node.js 18+
- Python 3.12
- AWS CLI configured with appropriate permissions
- AWS CDK CLI installed (`npm install -g aws-cdk`)

## Step 1: Deploy Infrastructure

```bash
# Navigate to infra directory
cd infra

# Install CDK dependencies
npm install

# Bootstrap CDK (first time only)
cdk bootstrap

# Deploy the stack
cdk deploy

# Note the API Gateway URL from the output
```

## Step 2: Seed Test Data

**Important**: Run this after CDK deployment is complete.

```bash
# Navigate to backend directory
cd ../backend

# Install Python dependencies (if not already done)
pip install -r requirements.txt

# Ensure AWS credentials are configured
aws sts get-caller-identity

# Run idempotent seed data script
python seed_data.py
```

**What gets seeded:**
- 6 territories: US, GB, EU, CA, AU, SG
- 7 routing rules covering major currency corridors
- 6 compliance rules (amount limits, blocked territories/currencies)
- 14 FX rates for major currency pairs
- 3 sample transfers for testing metrics

**Note**: The script is idempotent - re-running won't create duplicates.

## Step 3: Test the API

### Create a Transfer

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

### Get Transfer Details

```bash
curl https://YOUR_API_URL/transfers/{TRANSFER_ID}
```

### Get Metrics Summary

```bash
curl https://YOUR_API_URL/metrics/summary
```

### Run Reconciliation

```bash
curl -X POST https://YOUR_API_URL/reconciliation/run
```

## Step 4: Run Tests

```bash
cd ../tests
pip install -r requirements.txt
pytest
```

## Environment Variables

The Lambda functions use these environment variables (automatically set by CDK):

- `TRANSFERS_TABLE`: DynamoDB table for transfers
- `LEDGER_ENTRIES_TABLE`: DynamoDB table for ledger entries
- `TERRITORIES_TABLE`: DynamoDB table for territories
- `ROUTING_RULES_TABLE`: DynamoDB table for routing rules
- `COMPLIANCE_RULES_TABLE`: DynamoDB table for compliance rules
- `FX_RATES_TABLE`: DynamoDB table for FX rates
- `RECONCILIATION_TABLE`: DynamoDB table for reconciliation records
- `EVENT_BUS_NAME`: EventBridge bus name

## Monitoring

- CloudWatch Logs: `/aws/lambda/OneBankRailStack-*`
- CloudWatch Metrics: `OneBankRail` namespace
- Custom metrics: `TransfersProcessed`, `TransfersFailed`, `TransferLatency`

## Security Features

✅ All APIs behind HTTPS + TLS 1.2+  
✅ DynamoDB encrypted at rest with KMS  
✅ Lambda functions encrypted at rest  
✅ Least privilege IAM roles  
✅ No secrets in code  
✅ Input validation with Pydantic  
✅ Structured logging without sensitive data  

## Troubleshooting

### Seed Data Issues

If `python seed_data.py` fails:

```bash
# Check AWS credentials
aws sts get-caller-identity

# Verify CDK stack is deployed
aws cloudformation describe-stacks --stack-name OneBankRailStack

# Check DynamoDB tables exist
aws dynamodb list-tables --query 'TableNames[?contains(@, `one-bank-rail`)]'
```

### API Testing Issues

- Replace `YOUR_API_URL` with the actual API Gateway URL from CDK output
- Ensure the API Gateway is deployed and accessible
- Check CloudWatch logs for Lambda errors: `/aws/lambda/OneBankRailStack-*`

### Common Errors

- **"Table not found"**: CDK deployment incomplete or failed
- **"Access denied"**: AWS credentials lack DynamoDB permissions
- **"Validation error"**: Check request payload format matches examples

## Cleanup

```bash
cd infra
cdk destroy
```