Requirement Checklist

Security (No exceptions)

 All APIs behind HTTPS + TLS 1.2+ (API Gateway will give you this)

 Auth via JWT / Cognito or signed API key (at least service-to-service tokens)

 Least privilege IAM roles for Lambdas/DynamoDB/etc.

 No secrets in code – use Secrets Manager/SSM Parameter Store

 Data at rest encrypted (KMS on DynamoDB/RDS/S3)

 All external input validated/sanitized

 Error responses don’t leak stack traces or internals

Data & Ops

 Unified, consistent data model for transfers + ledger

 End-to-end audit trail for a transfer (creation → routing → FX → settlement → reconciliation)

 Basic observability:

 Structured logging with a traceId per transfer

 CloudWatch metrics: count, errors, latency per endpoint

 Simple view/endpoint for metrics or a dashboard mock

Core engine

 Unified Payment & Settlement Layer service that:

 Accepts a CreateTransfer request

 Applies FX

 Writes double-entry ledger postings

 Marks transfer as final / settled (even if settlement is simulated)

 Global, multi-currency ledger with debits+credits linking back to transfers

 Engine is idempotent (same request can’t settle twice)

 Replay protection (reject replays based on idempotency key / signature)

Pillars

FX & Liquidity

 FX rate table or service

 FX applied consistently (source → target currency)

 FX source + timestamp stored

Smart Router

 Rules-based “routing-as-code” module

 Chooses route based on:

From/to territory

Currency

Optional cost/speed/compliance scores

Compliance-as-Code

 Pre-transaction checks (e.g. sanction list mock, high-risk flag)

 Post-transaction checks (e.g. amount thresholds)

 Rules represented in code or config (not hard-coded in random places)

 Result stored on transfer (complianceStatus, reasons)

Reconciliation Engine

 Process that takes external records (simulated file / table)

 Compares against internal transfers/ledger

 Marks matches, mismatches, and produces an exceptions list

New Territory Onboarding

 TerritoryConfig table with:

Territory code, currency, rails, region, default settlement account

 Adding a record + routing rule is enough to enable a new route, no code change