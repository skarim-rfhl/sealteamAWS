# AWS Rail – Current Capabilities (Dimitri's Build)

## Architecture

**Serverless rail in AWS:** API Gateway → Lambda (Python) → DynamoDB.

### Exposed Endpoints

- **POST /transfers** – Idempotent transfer creation with routing + FX + compliance checks.
- **GET /metrics/summary** – Aggregates total transfers, failures, success rate, and territory breakdown.
- **POST /reconciliation/run** – Reconciliation simulation between internal transfers and an external ledger.

**Base URL:** `https://05c3z52cid.execute-api.us-east-1.amazonaws.com/prod`

All traffic over TLS 1.2+ via API Gateway; no hardcoded secrets in the React client.

## Security & Ops

- **Authenticated OneBankRail Portal frontend;** rail is not open/anonymous.
- **AWS Cognito Hosted UI** for authentication (OIDC/OAuth 2.0 flow).
- **Bearer token authentication** – ID token sent as `Authorization: Bearer <ID_TOKEN>` to API Gateway.
- **Least-privilege IAM roles** for each Lambda (only allowed to read/write specific Dynamo tables).
- **Central logging/monitoring** via CloudWatch plus an in-app "Watchtower" view to observe API health and errors.

## Frontend Integration

**React + Vite + TypeScript frontend** with:

- **Transfers page** – Creates transfers using the AWS rail.
- **Metrics page** – Calls `/metrics/summary` and visualizes volume, success rates, territory breakdown.
- **Reconciliation page** – Invokes `/reconciliation/run` and surfaces match/mismatch results.

### Development & Production

**Local dev** uses a Vite proxy (`/one-bank/api` → API Gateway) to avoid CORS and keep the same URLs across dev/production.

**Production** makes direct calls to API Gateway with Cognito-authenticated requests.

## Load & Simulation

A **load generator script (Python)** can fire 1k–10k transfers against the same `/transfers` API.

This lets us show:

- **High volume** through the rail.
- **Mix of successful and failed transfers** (e.g. invalid routes, missing FX config, blocked by rules).
- **Live updates** on the Metrics and Transfers dashboards.

## Positioning

**The Dataverse version** is a good starting point for internal users.

**The AWS rail** shows how the same business logic can scale beyond Dataverse limits, with proper observability, routing as code, and compliance as code.

**For the hackathon** we're demoing mainly through the portal, but the AWS rail is ready to be the "always-on, high-volume" backbone.

---

## Technical Details

### Enterprise-Ready Architecture

- Serverless runtime allows for infinite scale
- API throttling, WAF, and IAM separation
- No state on servers, which enables event-driven execution
- Idempotency enforcement ensures compliance and safety

### Cloud-Native Rail Design

- Territory-agnostic setup
- Currency rules and routing as code
- Internal and external transfer flows
- Eventually ready for ACH, SWIFT, and SCH orchestration

### Performance & Observability

- Metrics computed dynamically
- Territory and currency breakdowns
- Reconciliation engine
- Trace IDs and audit logs

### Integration Strategy

**Dataverse Version:**
- Polished UI
- OneBankRail branding
- Internal UX that is demo-friendly
- Handle entries, display data, and provide interactive dashboards

**AWS Version:**
- High-scale business logic
- Full backend architecture
- Production-grade infrastructure
- Layout ready for multi-region and multi-tenant use

**Final Demo Strategy:**
- OneBankRail UI for a polished internal experience
- AWS backend for a scalable external experience
- Show both with the same workflows and data model
- Demonstrate how Dataverse can publish to AWS
- Explain the difference between the UI layer and Core Rail Engine

This will score very high for:
- Enterprise architecture
- Technical complexity
- Cross-platform integration
- Scalability
- Security model