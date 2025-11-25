# Project Structure

```
HACKATHON_2025/
├── README.md                          # Project overview and setup instructions
├── TASK_BREAKDOWN.md                  # Detailed task breakdown by phase
├── PROJECT_STRUCTURE.md               # This file - directory structure reference
├── .gitignore                        # Git ignore rules
│
├── infra/                            # AWS CDK Infrastructure (TypeScript)
│   ├── package.json                  # Node.js dependencies
│   ├── tsconfig.json                 # TypeScript configuration
│   ├── cdk.json                      # CDK configuration
│   └── src/
│       ├── app.ts                    # CDK app entry point
│       └── one-bank-rail-stack.ts   # Main CDK stack definition
│
├── backend/                           # Python Lambda Functions
│   ├── requirements.txt              # Python dependencies
│   │
│   ├── domain/                       # Pure Python business logic (no AWS deps)
│   │   ├── __init__.py
│   │   ├── idempotency_service.py    # Replay protection & idempotency
│   │   ├── routing_engine.py        # Route selection logic
│   │   ├── fx_engine.py             # FX rate lookup & conversion
│   │   ├── compliance_engine.py     # Compliance rule evaluation
│   │   ├── ledger_service.py        # Double-entry bookkeeping
│   │   ├── models.py                # Pydantic models
│   │   ├── exceptions.py            # Custom exceptions
│   │   └── logger.py                # Structured logging
│   │
│   ├── handlers/                    # Lambda handler functions
│   │   ├── __init__.py
│   │   ├── create_transfer_handler.py    # POST /transfers
│   │   ├── get_transfer_handler.py      # GET /transfers/{id}
│   │   ├── metrics_handler.py           # GET /metrics/summary
│   │   └── run_reconciliation_handler.py # POST /reconciliation/run
│   │
│   ├── repositories/                # Data access layer
│   │   ├── __init__.py
│   │   ├── transfer_repository.py
│   │   ├── ledger_repository.py
│   │   ├── territory_repository.py
│   │   ├── routing_repository.py
│   │   ├── compliance_repository.py
│   │   ├── fx_repository.py
│   │   └── reconciliation_repository.py
│   │
│   └── shared/                      # Shared utilities
│       ├── __init__.py
│       ├── dynamodb_client.py        # DynamoDB client wrapper
│       ├── auth.py                   # JWT/API key validation
│       ├── error_handler.py          # Error sanitization
│       └── metrics.py                # CloudWatch metrics
│
├── frontend/                         # React + Vite + Tailwind Dashboard
│   ├── package.json                  # Node.js dependencies
│   ├── vite.config.ts               # Vite configuration
│   ├── tsconfig.json                # TypeScript configuration
│   ├── tailwind.config.js           # Tailwind CSS configuration
│   ├── postcss.config.js            # PostCSS configuration
│   ├── index.html                   # HTML entry point
│   │
│   └── src/
│       ├── main.tsx                 # React entry point
│       ├── App.tsx                  # Main app component
│       ├── index.css                # Global styles (Tailwind)
│       │
│       ├── pages/                   # Page components
│       │   ├── CreateTransfer.tsx
│       │   ├── ViewTransfers.tsx
│       │   ├── Metrics.tsx
│       │   └── Territories.tsx
│       │
│       ├── components/              # Reusable UI components
│       │
│       ├── services/                # API clients
│       │   └── api.ts
│       │
│       └── utils/                   # Utility functions
│
└── tests/                           # Unit tests
    ├── __init__.py
    ├── pytest.ini                   # Pytest configuration
    ├── requirements.txt             # Test dependencies
    ├── test_compliance_engine.py
    ├── test_routing_engine.py
    ├── test_fx_engine.py
    ├── test_ledger_service.py
    └── test_idempotency_service.py
```

## Key Design Principles

### Separation of Concerns
- **Domain Layer**: Pure Python business logic, no AWS dependencies. Testable in isolation.
- **Handlers**: Thin Lambda wrappers that orchestrate domain services.
- **Repositories**: Data access abstraction, can be swapped (DynamoDB, SQL, etc.)

### Security First
- All secrets via SSM Parameter Store (no hardcoded values)
- Input validation at API Gateway and Pydantic models
- Error responses sanitized (no stack traces)
- IAM roles with least privilege

### Observability
- Structured JSON logging with traceId
- CloudWatch custom metrics
- End-to-end audit trail

### Territory Onboarding
- Configuration-driven: Add row to `territories` + `routing_rules` tables
- No code changes required for new territories



