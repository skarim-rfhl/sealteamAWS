# One Bank Rail - Operations Runbook

## Overview

This runbook provides operational procedures for managing, monitoring, and troubleshooting the One Bank Rail backend infrastructure. It covers deployment, monitoring, incident response, and maintenance procedures.

**Important**: This runbook primarily describes operations for the **CDK-defined backend stack**. The hackathon sandbox also has **console-configured additions** (e.g., the Cognito authorizer, custom dashboards, enhanced monitoring). Re-deploying from CDK alone will not automatically recreate console-only configuration; for now, this is acceptable as a hackathon trade-off but should be resolved in production by moving all configuration into Infrastructure as Code.

## Prerequisites

**Note**: CLI examples in this runbook assume a POSIX-style shell (Linux/macOS). On Windows/PowerShell, the `date` command and some syntax may differ.

### Required Tools
- AWS CLI v2 configured with appropriate credentials
- Node.js 18+ for CDK operations
- Python 3.12 for local testing
- AWS CDK CLI (`npm install -g aws-cdk`)

### Required Permissions
- CloudFormation: Full access for stack operations
- Lambda: Read/write for function management
- DynamoDB: Read/write for data operations
- API Gateway: Read access for endpoint testing
- CloudWatch: Read access for logs and metrics
- KMS: Decrypt access for encrypted data

## Deployment Procedures

### Initial Deployment

1. **Install Dependencies**
   ```bash
   cd infra
   npm install
   
   cd ../backend
   pip install -r requirements.txt
   ```

2. **Configure Environment**
   ```bash
   # Set AWS region (optional, defaults to us-east-1)
   export CDK_DEFAULT_REGION=us-east-1
   
   # Verify AWS credentials
   aws sts get-caller-identity
   ```

3. **Deploy Infrastructure**
   ```bash
   cd infra
   
   # Synthesize CloudFormation template
   cdk synth
   
   # Deploy stack (first time requires bootstrap)
   cdk bootstrap  # Only needed once per account/region
   cdk deploy OneBankRailStack
   ```

4. **Verify Deployment**
   ```bash
   # Check stack status
   aws cloudformation describe-stacks --stack-name OneBankRailStack
   
   # Test API endpoint
   curl -X GET https://{api-id}.execute-api.{region}.amazonaws.com/prod/metrics/summary
   ```

### Update Deployment

1. **Code Changes**
   ```bash
   # After making code changes
   cd infra
   cdk diff  # Review changes
   cdk deploy OneBankRailStack
   ```

2. **Configuration Changes**
   ```bash
   # For infrastructure changes
   cdk synth
   cdk deploy OneBankRailStack --require-approval never
   ```

**Note**: Before major infrastructure changes, check for console-only configuration (authorizers, alarms, log retention overrides) that may need manual recreation after deployment.

### Rollback Procedures

1. **Lambda Function Rollback**
   ```bash
   # List function versions
   aws lambda list-versions-by-function --function-name OneBankRailStack-CreateTransferFunction
   
   # Update alias to previous version
   aws lambda update-alias \
     --function-name OneBankRailStack-CreateTransferFunction \
     --name LIVE \
     --function-version {previous-version}
   ```

2. **Full Stack Rollback**
   ```bash
   # Redeploy previous CDK version
   git checkout {previous-commit}
   cd infra
   cdk deploy OneBankRailStack
   ```

## Monitoring & Alerting

### CloudWatch Dashboards

**Operational Dashboard:**
- Transfer volume (requests/minute)
- Success rate (percentage)
- Average latency (milliseconds)
- Error rate by endpoint

**Technical Dashboard:**
- Lambda duration and errors
- DynamoDB read/write capacity
- API Gateway 4xx/5xx errors
- KMS key usage

### Key Metrics to Monitor

1. **Business Metrics**
   - `TransfersProcessed`: Total transfers created
   - `TransfersFailed`: Failed transfer attempts
   - `TransferLatency`: End-to-end processing time

2. **Technical Metrics**
   - Lambda duration > 10 seconds
   - DynamoDB throttled requests > 0
   - API Gateway 5xx errors > 1%
   - Lambda concurrent executions > 800

### Log Analysis

**CloudWatch Log Groups:**
- `/aws/lambda/OneBankRailStack-CreateTransferFunction`
- `/aws/lambda/OneBankRailStack-GetTransferFunction`
- `/aws/lambda/OneBankRailStack-MetricsFunction`
- `/aws/lambda/OneBankRailStack-ReconciliationFunction`

**Common Log Queries:**
```bash
# Find errors in last hour
aws logs filter-log-events \
  --log-group-name /aws/lambda/OneBankRailStack-CreateTransferFunction \
  --start-time $(date -d '1 hour ago' +%s)000 \
  --filter-pattern "ERROR"

# Find transfers by trace ID
aws logs filter-log-events \
  --log-group-name /aws/lambda/OneBankRailStack-CreateTransferFunction \
  --filter-pattern "{ $.traceId = \"your-trace-id\" }"

# Monitor compliance blocks
aws logs filter-log-events \
  --log-group-name /aws/lambda/OneBankRailStack-CreateTransferFunction \
  --filter-pattern "\"Transfer blocked by compliance\""
```

## Environment Variables

### Lambda Function Environment Variables

All functions automatically receive these environment variables:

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

### Configuration Management

**DynamoDB Table Names:**
- Managed by CDK, automatically injected into Lambda functions
- No manual configuration required

**API Gateway URLs:**
- Output from CDK deployment
- Available in CloudFormation stack outputs

## Troubleshooting Guide

### Common Issues

#### 1. Transfer Creation Failures

**Symptoms:**
- HTTP 500 errors on POST /transfers
- "Internal server error" responses

**Diagnosis:**
```bash
# Check Lambda logs
aws logs tail /aws/lambda/OneBankRailStack-CreateTransferFunction --follow

# Check DynamoDB metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/DynamoDB \
  --metric-name ThrottledRequests \
  --dimensions Name=TableName,Value=one-bank-rail-transfers \
  --start-time $(date -d '1 hour ago' --iso-8601) \
  --end-time $(date --iso-8601) \
  --period 300 \
  --statistics Sum
```

**Common Causes:**
- DynamoDB throttling (increase capacity or use on-demand)
- Lambda timeout (increase timeout in CDK)
- Missing IAM permissions
- Invalid compliance rules

#### 2. Compliance Blocks

**Symptoms:**
- HTTP 403 errors with "Transfer blocked" message
- Transfers rejected for valid requests

**Diagnosis:**
```bash
# Check compliance rule configuration
aws dynamodb scan --table-name one-bank-rail-compliance-rules

# Review blocked transfers
aws logs filter-log-events \
  --log-group-name /aws/lambda/OneBankRailStack-CreateTransferFunction \
  --filter-pattern "\"blocked by compliance\""
```

**Resolution:**
- Review and update compliance rules
- Check territory/currency restrictions
- Verify amount limits

#### 3. Routing Failures

**Symptoms:**
- HTTP 422 errors with "No route found" message
- Valid territory pairs rejected

**Diagnosis:**
```bash
# Check routing rules
aws dynamodb scan --table-name one-bank-rail-routing-rules

# Verify territory configuration
aws dynamodb scan --table-name one-bank-rail-territories
```

**Resolution:**
- Add missing routing rules for territory pairs
- Verify territory codes match exactly
- Check currency support in routing rules

#### 4. FX Rate Issues

**Symptoms:**
- HTTP 422 errors with "FX rate not found"
- Currency conversion failures

**Diagnosis:**
```bash
# Check available FX rates
aws dynamodb scan --table-name one-bank-rail-fx-rates

# Look for specific currency pair
aws dynamodb get-item \
  --table-name one-bank-rail-fx-rates \
  --key '{"pair": {"S": "USD/EUR"}}'
```

**Resolution:**
- Add missing FX rates for currency pairs
- Update stale FX rates
- Verify currency pair format (SOURCE/TARGET)

### Performance Issues

#### High Latency

**Investigation Steps:**
1. Check Lambda duration metrics
2. Review DynamoDB response times
3. Analyze compliance rule complexity
4. Monitor concurrent execution limits

**Optimization:**
- Increase Lambda memory allocation
- Optimize DynamoDB queries
- Simplify compliance rules
- Implement caching for static data

#### Throttling

**DynamoDB Throttling:**
```bash
# Check throttle metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/DynamoDB \
  --metric-name ThrottledRequests \
  --dimensions Name=TableName,Value=one-bank-rail-transfers \
  --start-time $(date -d '1 hour ago' --iso-8601) \
  --end-time $(date --iso-8601) \
  --period 300 \
  --statistics Sum
```

**Lambda Throttling:**
```bash
# Check concurrent executions
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name ConcurrentExecutions \
  --start-time $(date -d '1 hour ago' --iso-8601) \
  --end-time $(date --iso-8601) \
  --period 300 \
  --statistics Maximum
```

## Data Management

### Backup Procedures

**DynamoDB Backups:**
- Point-in-time recovery enabled automatically
- Manual backups for major changes:
```bash
aws dynamodb create-backup \
  --table-name one-bank-rail-transfers \
  --backup-name transfers-backup-$(date +%Y%m%d)
```

### Data Seeding

**Initial Configuration Data:**
```bash
cd backend
python seed_data.py
```

**Manual Data Entry:**
```bash
# Add territory
aws dynamodb put-item \
  --table-name one-bank-rail-territories \
  --item '{
    "code": {"S": "CA"},
    "name": {"S": "Canada"},
    "baseCurrency": {"S": "CAD"},
    "region": {"S": "North America"},
    "settlementAccountId": {"S": "CA-SETTLEMENT-001"},
    "active": {"BOOL": true}
  }'

# Add FX rate
aws dynamodb put-item \
  --table-name one-bank-rail-fx-rates \
  --item '{
    "pair": {"S": "USD/CAD"},
    "rate": {"N": "1.35"},
    "asOf": {"S": "2024-01-15T10:00:00Z"},
    "source": {"S": "MANUAL"}
  }'
```

## Security Operations

### Key Rotation

**KMS Key Rotation:**
- Automatic rotation enabled (annual)
- Manual rotation if needed:
```bash
aws kms enable-key-rotation --key-id {key-id}
```

### Access Review

**IAM Policy Audit:**
```bash
# List Lambda execution roles
aws iam list-roles --path-prefix /OneBankRailStack/

# Review role policies
aws iam list-attached-role-policies --role-name OneBankRailStack-CreateTransferRole
```

### Incident Response

**Security Incident:**
1. Identify affected resources
2. Review CloudTrail logs for unauthorized access
3. Rotate compromised credentials
4. Update security groups/policies
5. Document incident and remediation

**Data Breach Response:**
1. Isolate affected systems
2. Preserve evidence (logs, snapshots)
3. Notify stakeholders
4. Implement containment measures
5. Conduct forensic analysis

## Maintenance Procedures

### Regular Maintenance

**Weekly:**
- Review error logs and metrics
- Check backup completion
- Monitor resource utilization
- Update FX rates if needed

**Monthly:**
- Review and update compliance rules
- Analyze performance trends
- Update routing rules based on costs
- Security policy review

**Quarterly:**
- Disaster recovery testing
- Capacity planning review
- Security audit
- Documentation updates

### Capacity Planning

**Monitoring Growth:**
- Track transfer volume trends
- Monitor DynamoDB storage growth
- Analyze Lambda execution patterns
- Review API Gateway usage

**Scaling Triggers:**
- Transfer volume > 1000/hour: Consider reserved capacity
- Lambda duration > 15s: Optimize code or increase memory
- DynamoDB throttling: Switch to provisioned capacity
- Storage > 10GB: Implement data archival

## Known Limitations & TODOs

### Current Limitations

1. **Single Region:** No multi-region deployment
2. **Synchronous Processing:** No async/batch processing
3. **Limited Reconciliation:** Basic matching algorithm
4. **No Rate Limiting:** API Gateway throttling only
5. **Basic Monitoring:** No custom dashboards

### Production Hardening TODOs

1. **Security Enhancements:**
   - Implement API authentication (Cognito)
   - Add request signing
   - Enable AWS WAF
   - Implement secrets rotation

2. **Reliability Improvements:**
   - Add circuit breakers
   - Implement retry logic with exponential backoff
   - Add dead letter queues
   - Multi-AZ deployment

3. **Performance Optimizations:**
   - Implement caching layer (ElastiCache)
   - Add connection pooling
   - Optimize DynamoDB queries
   - Implement async processing

4. **Operational Enhancements:**
   - Custom CloudWatch dashboards
   - Automated alerting
   - Log aggregation and analysis
   - Performance baseline establishment

5. **Compliance & Audit:**
   - Comprehensive audit logging
   - Data retention policies
   - Regulatory compliance validation
   - Automated compliance reporting

## Emergency Contacts

**On-Call Escalation:**
- Level 1: Development Team
- Level 2: Platform Engineering
- Level 3: Architecture Team

**AWS Support:**
- Support Case Portal: AWS Console
- Phone Support: Available with Business/Enterprise support

**External Dependencies:**
- Banking Partners: Contact information in secure documentation
- Compliance Team: Internal escalation procedures
- Security Team: Incident response procedures