FULL AWS ARCHITECTURE PLAN

Phase 1 — Web Application Hosting (Frontend Deployment)

Deploy the React app using one of these:

Option A — S3 + CloudFront (best for hackathon)

lightning-fast CDN

custom domain optional

automatic HTTPS

cheap and easy

integrates perfectly with API Gateway

Option B — Static Site Hosting on Amplify

CI/CD

automatic cache invalidation

built-in environment management

Recommended for speed: S3 + CloudFront.

What we will create:

s3://onebankrail-frontend

CloudFront distribution → points to S3 bucket

CloudFront behavior for /one-bank/api → proxy to API Gateway in production

Proper CORS, caching rules

OIDC/Cognito integration later

Phase 2 — Authentication & Security Layer (Enterprise-grade)
Add Cognito User Pool

User registration (internal + external)

Login + MFA

Token-based authentication

Groups (Retail, Corporate, Ops)

Attribute-based access control

Add API Gateway Cognito JWT Authorizer

Secures ALL endpoints (except maybe /health)

Requires valid JWT token in Authorization: Bearer <token> header

Enforces TLS 1.2+

Zero hardcoded secrets (all env vars)

Audit trail requirements:

From your team:

“Secure identity: tokens or mTLS”

“End-to-end audit trail”

“Respect Data Residency Mesh”

“Observability: tracing, metrics, latency tracking”

We will add:

CloudWatch Structured Logs

X-Ray tracing (end-to-end)

Audit table in DynamoDB (or OpenSearch, optional)

Encrypted storage (AES-256 KMS)

Phase 3 — Observability Suite (Enterprise-architecture level)
Add Amazon X-Ray:

Service map

End-to-end trace IDs

Latency analytics

Auto-injected into Lambda

CloudWatch Dashboards:

Transfer throughput

Routing performance

FX rate lookup failures

Compliance rule failures

DynamoDB read/write capacity

Reconciliation timing

Error heatmaps

Metric filters for:

Security events

Denied transfers

Suspicious patterns

This aligns with your uploaded API Monitoring section:

“Custom metrics: TransfersProcessed, TransfersFailed, TransferLatency”


We will enhance it with more metrics.

Phase 4 — Dataverse Integration (Optional but HUGE)

This will blow the judges away.

We unify both worlds:

AWS version pulls:

Transfers

Metrics

Reconciliation status

Dataverse version pushes:

Transfer requests (case → transfer)

User context

Audit logs

We create:

Power Automate Flow → API Gateway

API Gateway → Lambda → DynamoDB → Dataverse

This achieves:

“Unified Data Model”

“Cross-platform workflows”

“Real bank-ready infrastructure”