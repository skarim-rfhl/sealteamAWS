Minimal Architecture

Core components

    API Gateway

        Public HTTPS entry for internal clients / your React UI

        Routes:

        POST /transfers – create a transfer

        GET /transfers/{id}

        GET /metrics/summary

        (Optional) POST /reconciliation/run

    Lambda functions (Python)

        create_transfer_handler

        get_transfer_handler

        run_reconciliation_handler

        (Optional) ingest_fx_rates_handler, metrics_handler

        All share a domain layer package (pure Python) with:

        routing_engine.py

        fx_engine.py

        compliance_engine.py

        ledger_service.py

        idempotency_service.py

    Data layer

        DynamoDB tables (or a single table with GSIs – but multiple tables is easier for hackathon):

        Transfers

        LedgerEntries

        Territories

        RoutingRules

        ComplianceRules

        FXRates

        ReconciliationRecords

        AuditLogs (or just structured logs in CloudWatch + some summary table)

    Events & async

        EventBridge or SNS for events like:

            TransferCreated

            TransferSettled

            (Optional) ComplianceFailed, ReconciliationCompleted

        These events feed other Lambdas in the future; for the hack you can just log them.

    Security & Secrets

        Cognito (or API keys) for client auth

        Secrets Manager for any API keys / DB passwords

        IAM roles with least privilege to DynamoDB, Logs, Events

    Observability

        CloudWatch Logs (structured JSON logs per Lambda)

        CloudWatch Metrics (custom metrics: transfers count, failed transfers, latency)

        (Optional) X-Ray tracing for end-to-end traces

    UI

        Vite + React + Tailwind dashboard:

        Create new transfer (talks to /transfers)

        Show list of transfers + statuses

        Show basic metrics: total transfers, avg latency, success rate

        Show territories & routing rules (read-only or simple CRUD)