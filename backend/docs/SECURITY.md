# Security Guidelines - One Bank Rail

## Overview

This document outlines the security architecture, best practices, and recommendations for the One Bank Rail backend infrastructure. The system implements defense-in-depth security principles with encryption, access controls, and audit logging.

## Current Security Implementation

### ✅ Implemented Security Controls

#### Data Protection
- **Encryption at Rest**: All DynamoDB tables encrypted with customer-managed KMS keys
- **Encryption in Transit**: HTTPS/TLS 1.2+ for all API communications
- **Key Management**: Automatic annual KMS key rotation enabled
- **Data Classification**: Logs avoid full account numbers and personal identifiers; they contain only non-sensitive business identifiers such as transfer IDs, territory/branch codes, and statuses

#### Access Control
- **IAM Least Privilege**: Function-specific roles with minimal required permissions
- **Resource-Based Policies**: DynamoDB table access restricted to specific Lambda functions
- **API Security**: CORS configured for legitimate frontend origins only
- **Authentication – Sandbox**: The sandbox API is protected by a **Cognito User Pool authorizer** configured in API Gateway via the console. Requests must include a valid Bearer token. This is an interim setup – the authorizer is not yet defined in CDK and should be moved into IaC for production.

#### Input Validation & Error Handling
- **Request Validation**: Comprehensive Pydantic model validation
- **SQL Injection Prevention**: NoSQL DynamoDB with parameterized queries
- **Error Handling**: Structured responses without stack traces or internal details
- **Rate Limiting**: API Gateway default throttling (10,000 RPS per region)

#### Audit & Monitoring
- **Structured Logging**: JSON format with trace IDs for correlation
- **CloudWatch Integration**: All Lambda functions log to CloudWatch
- **Event Tracking**: EventBridge events for transfer lifecycle
- **Retention Policies**: 1-week log retention for cost optimization

### 🔐 Secrets Management

#### Current Approach
```bash
# Environment variables (non-sensitive configuration)
TRANSFERS_TABLE=one-bank-rail-transfers
LEDGER_ENTRIES_TABLE=one-bank-rail-ledger-entries
# ... other table names
```

#### Production Recommendations
```bash
# Use AWS Secrets Manager for sensitive data
aws secretsmanager create-secret \
  --name "one-bank-rail/api-keys" \
  --description "External API keys for One Bank Rail" \
  --secret-string '{"fx_api_key":"<key>","bank_api_key":"<key>"}'

# Use SSM Parameter Store for configuration
aws ssm put-parameter \
  --name "/one-bank-rail/config/max-transfer-amount" \
  --value "1000000" \
  --type "String"
```

## Security Architecture

### Network Security
```
Internet → CloudFront → API Gateway → Lambda → DynamoDB
    ↓         ↓            ↓           ↓         ↓
   HTTPS    HTTPS      HTTPS      VPC      Encrypted
  TLS 1.2+  TLS 1.2+   TLS 1.2+  (Future)   (KMS)
```

### IAM Security Model

#### Lambda Execution Roles
Each Lambda function has a dedicated IAM role with minimal permissions:

**Create Transfer Function:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem", 
        "dynamodb:Query",
        "dynamodb:Scan"
      ],
      "Resource": [
        "arn:aws:dynamodb:*:*:table/one-bank-rail-*",
        "arn:aws:dynamodb:*:*:table/one-bank-rail-*/index/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["events:PutEvents"],
      "Resource": "arn:aws:events:*:*:event-bus/one-bank-rail-events"
    },
    {
      "Effect": "Allow", 
      "Action": ["kms:Decrypt", "kms:GenerateDataKey"],
      "Resource": "arn:aws:kms:*:*:key/*"
    }
  ]
}
```

**Get Transfer Function (Read-Only):**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:Query"],
      "Resource": [
        "arn:aws:dynamodb:*:*:table/one-bank-rail-transfers",
        "arn:aws:dynamodb:*:*:table/one-bank-rail-ledger-entries"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["kms:Decrypt"],
      "Resource": "arn:aws:kms:*:*:key/*"
    }
  ]
}
```

### Data Security

#### Sensitive Data Handling
- **Transfer Amounts**: Stored as encrypted Decimal values in DynamoDB
- **Client References**: Business identifiers only, no PII
- **Trace IDs**: UUID format for correlation without exposing sensitive data
- **Error Messages**: Generic messages to prevent information disclosure

#### Data Classification
| Data Type | Classification | Storage | Encryption |
|-----------|---------------|---------|------------|
| Transfer Records | Confidential | DynamoDB | KMS Customer-Managed |
| Ledger Entries | Confidential | DynamoDB | KMS Customer-Managed |
| Configuration | Internal | DynamoDB | KMS Customer-Managed |
| Logs | Internal | CloudWatch | AWS Managed |
| Metrics | Internal | CloudWatch | AWS Managed |

## Security Best Practices

### Development Security

#### Code Security
```python
# ✅ Good: Use Pydantic for validation
from pydantic import BaseModel, Field

class CreateTransferRequest(BaseModel):
    sourceAmount: Decimal = Field(..., gt=0, le=1000000)
    
# ❌ Bad: Direct string concatenation
query = f"SELECT * FROM transfers WHERE id = {user_input}"

# ✅ Good: Parameterized queries (DynamoDB)
response = dynamodb.get_item(
    TableName='transfers',
    Key={'id': {'S': transfer_id}}
)
```

#### Error Handling
```python
# ✅ Good: Generic error messages
try:
    process_transfer()
except Exception as e:
    logger.error("Transfer processing failed", error=str(e))
    return {"error": "Internal server error", "traceId": trace_id}

# ❌ Bad: Exposing internal details
except Exception as e:
    return {"error": str(e), "stackTrace": traceback.format_exc()}
```

#### Logging Security
```python
# ✅ Good: Structured logging without sensitive data
logger.info("Transfer created", 
           transferId=transfer.id,
           fromTerritory=transfer.fromTerritory,
           status=transfer.status)

# ❌ Bad: Logging sensitive information
logger.info(f"Transfer: {transfer.sourceAmount} from account {account_number}")
```

### Deployment Security

#### Infrastructure as Code
```typescript
// ✅ Good: Customer-managed KMS keys
const kmsKey = new kms.Key(this, 'OneBankRailKey', {
  enableKeyRotation: true,
  description: 'One Bank Rail encryption key'
});

// ✅ Good: Least-privilege IAM
const lambdaRole = new iam.Role(this, 'LambdaRole', {
  assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
  inlinePolicies: {
    DynamoDBAccess: new iam.PolicyDocument({
      statements: [/* specific permissions only */]
    })
  }
});
```

#### Environment Configuration
```bash
# ✅ Good: Use environment-specific configurations
export CDK_DEFAULT_REGION=us-east-1
export ENVIRONMENT=production

# ❌ Bad: Hardcoded values in code
const API_KEY = "hardcoded-secret-key";
```

## Future Enhancements

### Infrastructure as Code Consolidation
- **Move Console Configuration to CDK**: Migrate all security-critical console-only configuration (e.g., Cognito authorizer, WAF rules, custom alarms) into CDK to eliminate configuration drift between code and deployed sandbox
- **Environment Parity**: Ensure development, staging, and production environments are fully reproducible from CDK alone
- **Configuration Validation**: Implement automated checks to detect configuration drift between CDK and deployed resources

## Production Security Hardening

### 🚀 Immediate Improvements (High Priority)

#### 1. Authentication & Authorization
```typescript
// Add Cognito User Pool
const userPool = new cognito.UserPool(this, 'OneBankRailUserPool', {
  userPoolName: 'one-bank-rail-users',
  selfSignUpEnabled: false, // Admin-managed users only
  mfa: cognito.Mfa.REQUIRED,
  passwordPolicy: {
    minLength: 12,
    requireLowercase: true,
    requireUppercase: true,
    requireDigits: true,
    requireSymbols: true
  }
});

// Add API Gateway Authorizer
const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'Authorizer', {
  cognitoUserPools: [userPool]
});

// Protect all endpoints
transfersResource.addMethod('POST', lambdaIntegration, {
  authorizer: authorizer,
  authorizationType: apigateway.AuthorizationType.COGNITO
});
```

#### 2. Network Security
```typescript
// Add VPC for Lambda functions
const vpc = new ec2.Vpc(this, 'OneBankRailVPC', {
  maxAzs: 2,
  natGateways: 1,
  subnetConfiguration: [
    {
      cidrMask: 24,
      name: 'Private',
      subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS
    }
  ]
});

// Deploy Lambda in VPC
const createTransferFunction = new lambda.Function(this, 'CreateTransferFunction', {
  vpc: vpc,
  vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS },
  // ... other configuration
});
```

#### 3. WAF Protection
```typescript
// Add AWS WAF
const webAcl = new wafv2.CfnWebACL(this, 'OneBankRailWAF', {
  scope: 'REGIONAL',
  defaultAction: { allow: {} },
  rules: [
    {
      name: 'RateLimitRule',
      priority: 1,
      statement: {
        rateBasedStatement: {
          limit: 2000, // requests per 5 minutes
          aggregateKeyType: 'IP'
        }
      },
      action: { block: {} },
      visibilityConfig: {
        sampledRequestsEnabled: true,
        cloudWatchMetricsEnabled: true,
        metricName: 'RateLimitRule'
      }
    }
  ]
});
```

### 🔒 Advanced Security (Medium Priority)

#### 1. Secrets Management
```python
# Use AWS Secrets Manager
import boto3

def get_secret(secret_name: str) -> dict:
    client = boto3.client('secretsmanager')
    response = client.get_secret_value(SecretId=secret_name)
    return json.loads(response['SecretString'])

# Usage in Lambda
fx_config = get_secret('one-bank-rail/fx-api-config')
api_key = fx_config['api_key']
```

#### 2. Enhanced Monitoring
```typescript
// Add security monitoring
const securityAlarm = new cloudwatch.Alarm(this, 'SecurityAlarm', {
  metric: api.metricClientError(),
  threshold: 10,
  evaluationPeriods: 2,
  treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING
});

// Add X-Ray tracing
const createTransferFunction = new lambda.Function(this, 'CreateTransferFunction', {
  tracing: lambda.Tracing.ACTIVE,
  // ... other configuration
});
```

#### 3. Data Loss Prevention
```python
# Implement field-level encryption for sensitive data
import boto3
from cryptography.fernet import Fernet

class FieldEncryption:
    def __init__(self, kms_key_id: str):
        self.kms = boto3.client('kms')
        self.key_id = kms_key_id
    
    def encrypt_field(self, plaintext: str) -> str:
        # Use KMS to generate data key
        response = self.kms.generate_data_key(
            KeyId=self.key_id,
            KeySpec='AES_256'
        )
        # Encrypt with Fernet
        f = Fernet(base64.urlsafe_b64encode(response['Plaintext'][:32]))
        return f.encrypt(plaintext.encode()).decode()
```

## Incident Response

### Security Incident Classification

#### Severity Levels
- **Critical**: Data breach, unauthorized access to production systems
- **High**: Compliance violation, service disruption
- **Medium**: Security policy violation, suspicious activity
- **Low**: Security configuration drift, minor policy violations

#### Response Procedures

**Immediate Response (0-1 hour):**
1. Identify and isolate affected systems
2. Preserve evidence (logs, snapshots)
3. Notify security team and stakeholders
4. Implement containment measures

**Investigation (1-24 hours):**
1. Analyze CloudTrail logs for unauthorized access
2. Review application logs for suspicious patterns
3. Check DynamoDB access patterns
4. Validate data integrity

**Recovery (24-72 hours):**
1. Implement fixes and security patches
2. Rotate compromised credentials
3. Update security policies
4. Conduct post-incident review

### Forensic Data Sources

#### AWS CloudTrail
```bash
# Query API calls
aws logs filter-log-events \
  --log-group-name CloudTrail/OneBankRailAudit \
  --start-time $(date -d '24 hours ago' +%s)000 \
  --filter-pattern '{ $.eventName = "GetItem" || $.eventName = "PutItem" }'
```

#### Application Logs
```bash
# Search for security events
aws logs filter-log-events \
  --log-group-name /aws/lambda/OneBankRailStack-CreateTransferFunction \
  --filter-pattern '{ $.level = "ERROR" || $.message = "*blocked*" }'
```

#### DynamoDB Access Patterns
```bash
# Monitor unusual access patterns
aws cloudwatch get-metric-statistics \
  --namespace AWS/DynamoDB \
  --metric-name ConsumedReadCapacityUnits \
  --dimensions Name=TableName,Value=one-bank-rail-transfers \
  --start-time $(date -d '1 hour ago' --iso-8601) \
  --end-time $(date --iso-8601) \
  --period 300 \
  --statistics Sum
```

## Compliance & Audit

### Regulatory Requirements

#### Data Residency
- **Current**: Single region deployment (configurable)
- **Compliance**: Ensure data stays within required jurisdictions
- **Implementation**: Region-specific deployments per regulatory requirements

#### Audit Trail
- **Requirement**: Complete audit trail of all transfer operations
- **Implementation**: CloudWatch logs + EventBridge events
- **Retention**: Configurable retention periods per compliance requirements

#### Data Protection
- **Requirement**: Encryption of sensitive financial data
- **Implementation**: KMS encryption for DynamoDB tables
- **Key Management**: Customer-managed keys with rotation

### Audit Checklist

#### Monthly Security Review
- [ ] Review IAM policies for least privilege
- [ ] Check KMS key rotation status
- [ ] Analyze CloudTrail logs for anomalies
- [ ] Validate backup and recovery procedures
- [ ] Review security group configurations
- [ ] Check for unused resources and permissions

#### Quarterly Security Assessment
- [ ] Penetration testing of API endpoints
- [ ] Code security review
- [ ] Dependency vulnerability scanning
- [ ] Compliance gap analysis
- [ ] Incident response plan testing
- [ ] Security training for development team

## Security Contacts

### Internal Escalation
- **Security Team**: security@company.com
- **Compliance Team**: compliance@company.com
- **On-Call Engineer**: oncall@company.com

### External Resources
- **AWS Security**: AWS Support Case
- **Regulatory Bodies**: As required by jurisdiction
- **Incident Response Partner**: [If applicable]

---

**Document Version**: 1.0  
**Last Updated**: 2025-01-15  
**Next Review**: 2025-04-15  
**Owner**: Platform Security Team