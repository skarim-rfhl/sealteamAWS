Got you. Let’s treat **Amazon Q as your AWS/backend engineer** and **Cursor as your front-end/portal engineer**.

Given time + the docs you already have (`IMPLEMENTATION_SUMMARY.md`, `DEPLOYMENT_GUIDE.md`, `API_EXAMPLES.md`), the best split is:

* **Amazon Q** → build infra + Lambdas + DynamoDB exactly as described in those docs.
* **Cursor** → take your existing RFHL React portal baseline, add the **One Bank Rail** area (pages + UI), and hook it to the API endpoints Amazon Q exposes.

Below are **ready-to-paste prompts** for each tool, in order.

---

## A. Step-by-step prompts for **Amazon Q**

Use these inside an **AWS-Q enabled IDE** (or the console) with the repo open and those three MD files at the root.

### Q – Step 1: Understand the spec and plan

> **Prompt 1 – “Read and plan”**
>
> You are my lead AWS architect and backend engineer for a hackathon.
>
> In this repository, carefully read:
>
> * `IMPLEMENTATION_SUMMARY.md`
> * `DEPLOYMENT_GUIDE.md`
> * `API_EXAMPLES.md`
>
> These files describe the target state of a system called **One Bank Rail – Unified International Transfers**.
>
> 1. Summarize the architecture, components, and data model in your own words.
> 2. Produce a concrete task breakdown to implement this system from scratch in this repo, using:
>
>    * AWS CDK (TypeScript) in `/infra`
>    * Python 3.12 Lambda code in `/backend`
>    * Pytest tests in `/tests`
> 3. For each task, specify:
>
>    * Files/directories you will create or modify
>    * AWS services involved
>    * Any assumptions you need to make
>
> Do not write any code yet. Just output the task list and proposed folder structure.

---

### Q – Step 2: Generate CDK infra skeleton

> **Prompt 2 – “Create infra skeleton”**
>
> Now implement the **CDK infrastructure skeleton** based on your task list.
>
> Requirements:
>
> * Create an `/infra` folder with a minimal CDK app in TypeScript.
> * Define a single stack (e.g. `OneBankRailStack`) that will eventually host:
>
>   * API Gateway REST API
>   * Lambda functions
>   * Seven DynamoDB tables:
>     `transfers`, `ledger_entries`, `territories`, `routing_rules`, `compliance_rules`, `fx_rates`, `reconciliation_records`
>   * EventBridge bus
>   * IAM roles / permissions
> * For this step:
>
>   * Set up the CDK app, stack, and empty resource placeholders.
>   * Export at least one dummy output (e.g. stack name) so I know it wires correctly.
>
> Show me all new/changed files in `/infra` and give me the exact `cdk` commands I should run to bootstrap and deploy.

---

### Q – Step 3: Implement DynamoDB tables + environment wiring

> **Prompt 3 – “DynamoDB tables & env vars”**
>
> Extend the CDK stack to fully implement the **7 DynamoDB tables** described in the markdown docs and in your summary:
>
> * transfers
> * ledger_entries
> * territories
> * routing_rules
> * compliance_rules
> * fx_rates
> * reconciliation_records
>
> Requirements:
>
> * Each table:
>
>   * Has a sensible partition key (string) and, where needed, a sort key.
>   * Is encrypted at rest with KMS.
>   * Has pay-per-request billing.
> * Add CDK outputs for each table name.
> * Prepare environment variables that Lambdas will receive:
>   `TRANSFERS_TABLE`, `LEDGER_ENTRIES_TABLE`, `TERRITORIES_TABLE`, `ROUTING_RULES_TABLE`, `COMPLIANCE_RULES_TABLE`, `FX_RATES_TABLE`, `RECONCILIATION_TABLE`.
>
> Update the CDK code only. Show all diffs and remind me of the `cdk deploy` command.

---

### Q – Step 4: Add Lambda functions & API Gateway

> **Prompt 4 – “Wire Lambdas + API routes”**
>
> Now:
>
> * Create Lambda functions (Python 3.12) under `/backend/handlers` for:
>
>   * `create_transfer_handler`
>   * `get_transfer_handler`
>   * `metrics_handler`
>   * `run_reconciliation_handler`
> * In CDK:
>
>   * Create an API Gateway REST API.
>   * Add routes:
>
>     * `POST /transfers` → `create_transfer_handler`
>     * `GET /transfers/{id}` → `get_transfer_handler`
>     * `GET /metrics/summary` → `metrics_handler`
>     * `POST /reconciliation/run` → `run_reconciliation_handler`
> * Give each Lambda:
>
>   * Least-privilege IAM permissions to only the tables it needs.
>   * The environment variables for table names and an `EVENT_BUS_NAME` value.
>
> Generate:
>
> * The CDK changes.
> * Minimal Python handler stubs that return a simple JSON payload (`{"message": "OK"}`) so I can deploy and smoke-test the endpoints.
>
> Show all new/changed files.

---

### Q – Step 5: Implement domain modules (routing, compliance, FX, ledger, idempotency)

> **Prompt 5 – “Domain logic modules”**
>
> Create the domain layer under `/backend/domain` to match the design in `IMPLEMENTATION_SUMMARY.md`:
>
> * `idempotency_service.py`
> * `routing_engine.py`
> * `compliance_engine.py`
> * `fx_engine.py`
> * `ledger_service.py`
>
> Implement them as **pure Python modules** (no AWS SDK calls inside these files).
>
> Requirements:
>
> * Each module exposes clear functions/classes to:
>
>   * Idempotency: check + record idempotency keys.
>   * Routing: choose a routing rule given fromTerritory, toTerritory, currency, amount using cost/speed/compliance scores.
>   * Compliance: load rule definitions (passed in) and evaluate PRE and POST rules.
>   * FX: select FX rate and compute target amount.
>   * Ledger: given a transfer, produce debit + credit ledger entries.
> * Add type hints and docstrings.
> * Add basic unit tests under `/tests` for at least `routing_engine` and `compliance_engine`.
>
> Show all new files and test examples. Do not yet wire to DynamoDB – treat inputs as in-memory data structures.

---

### Q – Step 6: Integrate handlers with DynamoDB + domain logic

> **Prompt 6 – “Wire /transfers logic”**
>
> Now implement the full logic for:
>
> * `create_transfer_handler.py`
> * `get_transfer_handler.py`
>
> Behaviour must match `API_EXAMPLES.md`:
>
> * Validate request using Pydantic models.
> * Generate a `traceId` per request and include it in all logs and responses.
> * Enforce idempotency using a composite key (idempotencyKey + clientReference) with DynamoDB.
> * Load territories, routing rules, compliance rules, and FX rates from their tables.
> * Run pre-transaction compliance via `compliance_engine`.
> * Use `routing_engine` + `fx_engine` + `ledger_service` to:
>
>   * Compute the route, FX, target amount.
>   * Create `Transfer` record in `transfers` table.
>   * Create corresponding `ledger_entries` records.
> * Emit a `TransferCreated` event on EventBridge (bus name from env var).
> * Return responses shaped like the examples in `API_EXAMPLES.md`.
> * Use structured JSON logging and safe error messages (no stack traces).
>
> Update the handlers and any helper modules. Show me all diffs.

---

### Q – Step 7: Metrics + Reconciliation

> **Prompt 7 – “Metrics & reconciliation endpoints”**
>
> 1. Implement `metrics_handler.py` to support `GET /metrics/summary`:
>
>    * Aggregate from the `transfers` table:
>
>      * totalTransfers
>      * failedTransfers
>      * averageLatencyMs (approximate)
>      * basic territory and currency breakdowns
>    * Response shape should match `API_EXAMPLES.md`.
> 2. Implement `run_reconciliation_handler.py`:
>
>    * Read mock external settlement data from `reconciliation_records` table.
>    * Compare to internal transfers/ledger entries.
>    * Set each record to MATCHED/MISMATCHED with a mismatchReason.
>    * Return a summary and a sample of results, shaped like the example.
> 3. Add/update tests for these behaviours where feasible.
>
> Show all changed files and mention any DynamoDB indexes you needed.

---

### Q – Step 8: Seed data script

> **Prompt 8 – “Seed data”**
>
> Implement `backend/seed_data.py` that:
>
> * Uses `boto3` to connect to DynamoDB.
> * Inserts:
>
>   * A reasonable set of `territories` records (at least 4–6).
>   * Example `routing_rules`, `compliance_rules`, and `fx_rates` consistent with the markdown docs.
> * Is idempotent (re-running should not duplicate).
>
> Also:
>
> * Update `DEPLOYMENT_GUIDE.md` with exact commands for running this script after `cdk deploy`.
>
> Show me `seed_data.py` and the doc changes.

At this point you have a working backend/Q build that matches the spec.

---

## B. Step-by-step prompts for **Cursor** (front-end / portal)

Goal: take your **baseline RFHL React portal** (Vite + React + Tailwind) and add a **“One Bank Rail” section** that talks to the backend API described in `API_EXAMPLES.md`.

I’ll assume your baseline has routing + layout already.

### Cursor – Step 1: Understand current portal + hackathon spec

> **Prompt 1 – “Understand and propose UI structure”**
>
> You are my front-end lead for a hackathon.
> This repo is my baseline RFHL portal built with Vite + React + Tailwind.
>
> 1. Scan the existing project structure and summarize:
>
>    * Current routing setup (e.g. react-router)
>    * Layout shell (nav, sidebar, etc.)
>    * Any existing API helper utilities.
> 2. Then read these backend spec files in the root:
>
>    * `API_EXAMPLES.md`
>    * `IMPLEMENTATION_SUMMARY.md`
> 3. Propose a **minimal new front-end section** called **“One Bank Rail”** with:
>
>    * Pages:
>
>      * **TransfersDashboard** – list of recent transfers + filter by status.
>      * **NewTransfer** – form to create a transfer using `POST /transfers`.
>      * **MetricsView** – shows data from `GET /metrics/summary`.
>    * Optional: **ReconciliationView** to trigger `POST /reconciliation/run` and show the summary.
>
> Output:
>
> * A short UI/UX description.
> * The route paths you recommend (e.g. `/one-bank/transfers`, etc.).
> * The React components and folders you will create.

---

### Cursor – Step 2: Create routes and page shells

> **Prompt 2 – “Add routes and page shells”**
>
> Implement the UI structure you just proposed:
>
> * Add a top-level navigation entry **“One Bank Rail”**.
> * Create React pages/components:
>
>   * `pages/onebank/TransfersDashboard.tsx`
>   * `pages/onebank/NewTransfer.tsx`
>   * `pages/onebank/MetricsView.tsx`
>   * (optional) `pages/onebank/ReconciliationView.tsx`
> * Wire them into the existing router with the paths you suggested.
>
> For now, each page should:
>
> * Render a basic layout using existing layout components.
> * Contain placeholder content (e.g. headings and simple boxes).
>
> Show me the diff for all new/changed files.

---

### Cursor – Step 3: Implement API client + env config

> **Prompt 3 – “API client + env”**
>
> Implement a simple API client for the backend using `fetch` or `axios`:
>
> * Create `src/lib/apiClient.ts` (or equivalent) that:
>
>   * Reads a `VITE_ONEBANK_API_BASE_URL` from environment variables.
>   * Exposes typed functions:
>
>     * `createTransfer(payload)`
>     * `getTransfers(params?)` (for now you can call `GET /transfers/{id}` only after creation, or simulate a list from several calls)
>     * `getMetricsSummary()`
>     * `runReconciliation()`
> * Use TypeScript interfaces that match `API_EXAMPLES.md` request/response shapes.
> * Handle errors and return a clean typed result or throw a domain-level error.
>
> Update `.env.example` to include `VITE_ONEBANK_API_BASE_URL`.
>
> Show the new client file and any changes to config.

---

### Cursor – Step 4: Implement **NewTransfer** page (form + API call)

> **Prompt 4 – “Build NewTransfer form”**
>
> In `NewTransfer.tsx`:
>
> * Create a form with the fields from `POST /transfers`:
>
>   * clientReference
>   * idempotencyKey
>   * fromTerritory
>   * toTerritory
>   * sourceCurrency
>   * targetCurrency
>   * sourceAmount
> * Use Tailwind and existing form components to make it clean and compact.
> * On submit:
>
>   * Call `createTransfer` from the API client.
>   * Show loading state.
>   * On success, show a success toast and a summary card with key fields from the response (IDs, FX, amounts, routeCode, complianceStatus).
>   * On error, show a clean error message (using the error JSON from the API where possible).
>
> Also:
>
> * If the response is an idempotent “already exists” case, indicate that clearly to the user.
>
> Show me the updated file with full implementation.

---

### Cursor – Step 5: Implement **TransfersDashboard**

> **Prompt 5 – “Build Transfers dashboard (simple)”**
>
> For the hackathon, we don’t need a perfect listing API; a simple approach is fine.
>
> Update `TransfersDashboard.tsx` to:
>
> * Display:
>
>   * A list/table of the **most recently created transfers in this session**.
>   * We can keep them in local state or context when created from `NewTransfer`.
> * Include:
>
>   * Columns: transferId, clientReference, from→to, currencies, amount, status, complianceStatus, createdAt.
>   * A badge or color indicator for status (`COMPLETED`, `FAILED`, etc.).
> * Add a detail view:
>
>   * Clicking a row opens a side panel or modal that shows the full transfer object shaped like the response in `API_EXAMPLES.md`.
>
> If needed, create a lightweight React context (e.g. `TransferSessionContext`) to store recent transfers created via the UI.

---

### Cursor – Step 6: Implement **MetricsView** and optional **ReconciliationView**

> **Prompt 6 – “Metrics + reconciliation UI”**
>
> 1. In `MetricsView.tsx`:
>
>    * On mount, call `getMetricsSummary()` from the API client.
>    * Display:
>
>      * totalTransfers
>      * failedTransfers
>      * averageLatencyMs
>      * territoryBreakdown (as a simple list or small chart if fast).
>    * Add a “Refresh” button.
> 2. In `ReconciliationView.tsx` (if created):
>
>    * Button: “Run Reconciliation”.
>    * On click, call `runReconciliation()`.
>    * Show:
>
>      * Summary (totalRecords, matched, mismatched, reconciledAt).
>      * A small table of the first 5–10 result entries.
>
> Use existing design tokens/components so the look matches the rest of the portal.

---

### Cursor – Step 7: Polish, constraints, and “judge friendly” bits

> **Prompt 7 – “Polish for demo”**
>
> Now:
>
> * Add a short **intro panel** at the top of the One Bank Rail section explaining what this prototype does in 3–4 bullet points.
> * Ensure all pages:
>
>   * Handle loading and error states gracefully.
>   * Use consistent spacing and typography with the rest of the portal.
> * Add very small labels or tooltips that tie the UI back to hackathon rubric terms:
>
>   * “Routing-as-Code”
>   * “Compliance-as-Code”
>   * “Idempotent Settlement”
>   * “Reconciliation Engine”
>
> Finally, generate a short “Demo Script” markdown file at the root, `DEMO_SCRIPT.md`, with a step-by-step narrative I can follow during judging to show off the system end-to-end.
> Show all diffs.

---

✅ TASK 1 — Create API Service: oneBankRailService.js

Please implement the REST API client for the backend.
Use VITE_ONEBANK_API_BASE_URL as the base URL.

Create this file:

src/services/oneBankRailService.js


Implement the following methods based on the backend’s actual endpoints:

async createTransfer(data)   // POST /transfers
async getTransferById(id)    // GET /transfers/{id}
async getMetricsSummary()    // GET /metrics/summary
async runReconciliation()    // POST /reconciliation/run


Notes:

Use fetch with JSON request/response.

Throw meaningful errors:

400 validation error

403 compliance block (include blockedRules)

404 not found

409 idempotency issue

422 processing error

500 fallback error

Parse responses exactly as shaped in API_EXAMPLES.md.

✅ TASK 2 — Create Transfers Session Context

Create:

src/context/oneBankRail/TransfersContext.jsx


This context must:

Store a list of session transfers created during this React session.

Provide:

const { sessionTransfers, addTransfer, clearTransfers } = useTransfers();


Make it easy for the Dashboard to show transfers created in this session.

Wrap the entire app by modifying src/main.jsx (wrap Layout with provider).

Output:

All added files + diffs.

Confirm the context provider is wired properly.

Do not implement UI inside components yet.

📌 Why this is the next step

Your pages rely on:

A clean API client

A consistent session-wide transfer store

These two layers prevent duplication across pages and guarantee smooth wiring later.

Once Cursor completes this, you can proceed to full UI logic.


Cursor Prompt 4 – Implement Full NewTransfer.jsx (Form + API + Context)

Now implement the full transfer creation UI.

✅ Requirements for NewTransfer.jsx
1. Form Fields (based on backend spec)

Create a clean, well-validated form with these fields:

Field	Type	Notes
clientReference	text	required
idempotencyKey	text	required, auto-generate button optional
fromTerritory	dropdown	required
toTerritory	dropdown	required
sourceCurrency	dropdown	required
targetCurrency	dropdown	required
sourceAmount	decimal input	required

Use existing form components (FormField, Input, Select, etc.) and keep styling consistent with the portal.

Hardcode simple dropdown values:

Territories:

US, GB, EU, TT


Currencies:

USD, GBP, EUR, TTD

2. Behavior

On submit:

Disable the button + show loading state

Call:

oneBankRailService.createTransfer(formData)


Handle responses exactly as per API:

Status	Meaning	UI behavior
201 Created	New transfer	add to session context + redirect
200 OK	Idempotent result (transfer already exists)	add to session context + show “Idempotent: Existing transfer returned”
403 Forbidden	Compliance failure	show compliance block + do not redirect
409 Conflict	Idempotency violation	show error message
422 Unprocessable	Processing error	show message
500	General error	toast + keep on page

On success →

call addTransfer(transfer) from context

navigate to /one-bank/transfers

Add clean UI:

inline errors under fields

toast notifications on success/error

show API traceId in debug panel (optional)

3. Auto-generate Idempotency Key

Add a small button next to the input:

[ Idempotency Key: _________ ] [Generate]


Use crypto.randomUUID().

4. Example Layout (Cursor should generate code):
<PageWrapper
  title="New Transfer"
  subtitle="Create a new bank transfer"
>
  <Card className="p-6 space-y-6">
    <FormField label="Client Reference" required>
      <Input ... />
    </FormField>

    <FormField label="Idempotency Key" required>
      <div className="flex gap-2">
        <Input ... />
        <Button onClick={generateKey}>Generate</Button>
      </div>
    </FormField>

    <FormField label="From Territory" required>
      <Select ... />
    </FormField>

    <FormField label="To Territory" required>
      <Select ... />
    </FormField>

    <FormField label="Source Amount" required>
      <CurrencyInput ... />
    </FormField>

    <Button onClick={handleSubmit} loading={loading}>
      Submit Transfer
    </Button>

    {apiError && <ErrorBanner message={apiError} />}
  </Card>
</PageWrapper>

🔥 Deliverables

Full implementation of NewTransfer.jsx

Any helper components created

Automatic idempotency key generation

Full error handling for all backend responses

Integration with:

oneBankRailService.js

useTransfers() context

Redirect after success

Show all diffs.


Cursor Prompt — Implement TransfersDashboard.jsx

Now implement the full functionality for:

src/pages/oneBankRail/TransfersDashboard.jsx

📌 BACKEND CONSTRAINT

There is NO GET /transfers list endpoint.
Only:

GET /transfers/{id}

Therefore, this dashboard must use:

Session context for transfers created during this session

Manual lookup for loading a transfer by ID

No pagination, no backend filtering.

✅ Requirements for TransfersDashboard
1. Session Transfers Section

Source: sessionTransfers from useTransfers().

Display:

Transfer ID

from → to

currency pair

sourceAmount → targetAmount (if available)

status (use a status badge component)

createdAt (formatted)

Filters:

Client-side only

Filter by status:
All, Pending, Completed, Failed, Processing

Filter UX:
Use selectable chips/pills.

2. Manual Lookup Section

At the top of the page:

Input: “Lookup Transfer by ID”

Button: “Lookup”

Spinner while loading

If found → show TransferDetailsCard

If not found → show inline red error message

Handle 404 and other codes gracefully.

API call:
oneBankRailService.getTransferById(id)

3. TransferDetailsCard Component

Create this:

src/components/TransferDetailsCard/TransferDetailsCard.jsx


Use a clean layout showing:

Transfer ID

clientReference

fromTerritory → toTerritory

sourceCurrency → targetCurrency

sourceAmount → targetAmount

fxRate details (if available)

routeCode

complianceStatus + blockedRules (if applicable)

traceId

createdAt, settledAt

Make it visually neat — judges love clarity.

Also create:

TransferDetailsCard.module.css


Or use Tailwind classes inline.

4. TransferStatusBadge Component

Create:

src/components/TransferStatusBadge/TransferStatusBadge.jsx


Take a status prop and render:

Status	Color
PENDING	yellow
COMPLETED	green
FAILED	red
PROCESSING	blue
BLOCKED	red

Use pill shape with Tailwind styling.

5. Empty State

If no session transfers exist:

Show:

No transfers created in this session.
[Create Transfer]


Button links to /one-bank/transfers/new.

6. Page Layout

Implement using existing app components:

<PageWrapper
  title="Transfers"
  subtitle="View transfers and lookup by ID"
>
  {/* Lookup Section */}
  <Card className="mb-6 p-4">...</Card>

  {/* Session Transfers Section */}
  <Card className="p-4">...</Card>

  {/* Selected Transfer Details */}
  {selectedTransfer && (
    <TransferDetailsCard transfer={selectedTransfer} />
  )}
</PageWrapper>

7. Deliverables

Implement full TransfersDashboard.jsx

Add TransferDetailsCard (new)

Add TransferStatusBadge (new)

Add any small helper components needed

Show all diffs for newly created files

Please ensure:

Uses useTransfers() for session transfers

Uses oneBankRailService.getTransferById for lookup

Handles errors cleanly

Renders a good-looking, hackathon-ready UI

Cursor Prompt — Implement MetricsView.jsx (Metrics Dashboard)

Please implement the full UI for:

src/pages/oneBankRail/MetricsView.jsx

✅ Functional Requirements
1. Data Source

Call:

oneBankRailService.getMetricsSummary()


API returns:

{
  "totalTransfers": 5,
  "failedTransfers": 1,
  "averageLatencyMs": 1250.5,
  "territoryBreakdown": { "US->GB": 3, "GB->EU": 1, "EU->US": 1 },
  "currencyBreakdown": { "USD": 4, "EUR": 1 }
}

2. UI Requirements

Use PageWrapper and Card components.

Section A — KPI Cards (Top Grid)

Create a responsive grid like:

Total Transfers        (big number)
Failed Transfers       (red or badge)
Average Latency (ms)   (formatted number)
Success Rate %         (derived: success = total - failed)


Derived metric:

successRate = (totalTransfers - failedTransfers) / totalTransfers * 100


If totalTransfers = 0, successRate = 0.

Section B — Territory Breakdown

Use a table or simple list:

Route	Count
US→GB	3
GB→EU	1
EU→US	1
Section C — Currency Breakdown

Same as above.

Behavior:

Loading skeleton while fetching

Error state with inline message + Retry button

"Refresh" button in top-right corner

Auto-refresh every 30 seconds (optional but preferred)

UX Notes:

Use existing Card styling

For numbers:

Format with commas

Show “No data available” if empty

For territory or currency breakdown:

Sorted descending by count

Deliverables

Complete implementation of MetricsView.jsx

Any helper components created (StatCard, BreakdownTable, etc.)

Show all diffs


Nice. You’ve basically got an **internal console** now: create → view → metrics. 🧱
Time for the **last big page** + some polish.

I’ll give you:

1. **Prompt 7 – ReconciliationView**
2. **Prompt 8 – Final polish + DEMO_SCRIPT.md**

You can feed them to Cursor in that order.

---

## 🚀 CURSOR PROMPT 7 — Implement ReconciliationView (POST /reconciliation/run)

Paste this into Cursor:

---

### **Cursor Prompt — Implement ReconciliationView.jsx**

Please implement the full UI for:

```txt
src/pages/oneBankRail/ReconciliationView.jsx
```

### ✅ Backend & API

Use:

```js
oneBankRailService.runReconciliation()
```

Response shape (approx):

```json
{
  "summary": {
    "totalRecords": 6,
    "matched": 5,
    "mismatched": 1,
    "reconciledAt": "2025-01-27T10:30:00Z",
    "traceId": "recon-trace-789"
  },
  "results": [
    {
      "transferId": "txn-123",
      "status": "MATCHED",
      "mismatchReason": null,
      "reconciledAt": "2025-01-27T10:30:00Z"
    },
    ...
  ]
}
```

Adjust field names to match the actual API if needed, but keep this structure.

---

### 🧩 UI Requirements

Use `PageWrapper`, `Card`, `Button`, any table/list components you’ve already used.

**Layout:**

```jsx
<PageWrapper
  title="Reconciliation"
  subtitle="Run transfer reconciliation against external records"
>
  {/* Action + Summary */}
  <Card className="mb-6 p-4">...</Card>

  {/* Results table */}
  <Card className="p-4">...</Card>
</PageWrapper>
```

#### 1. Action Section

Inside the top Card:

* Title: “Run Reconciliation”
* Description: one short sentence explaining what this does.
* Primary button: **Run Reconciliation**

  * Calls `runReconciliation()`
  * Shows loading state (`loading` prop) while request in-flight.
* Show last run info if available:

  * `Reconciled at` (formatted datetime)
  * `Trace ID` (monospace, copyable button if easy)

#### 2. Summary Section

Below the button (in the same Card), show KPI-style stats when `summary` exists:

* Total Records
* Matched
* Mismatched
* Match Rate % = `matched / totalRecords * 100` (0 if totalRecords is 0)

Use either existing `StatCard` or simple flex boxes.

#### 3. Results Table

In the second Card:

* If no run yet → show an empty state:

  > “No reconciliation run yet. Click ‘Run Reconciliation’ to begin.”

* If there are results:

  Table columns:

  | Column          | Value                                |
  | --------------- | ------------------------------------ |
  | Transfer ID     | `transferId`                         |
  | Status          | `MATCHED` / `MISMATCHED` (use badge) |
  | Mismatch Reason | `mismatchReason` or “—”              |
  | Reconciled At   | formatted datetime                   |

  * Use a small badge style for status:

    * MATCHED → green
    * MISMATCHED → red

  * If there are many results, it’s fine to just show the first 20 and say “showing first 20 of N”.

---

### ⚠️ Behaviour & States

* **Loading state**:

  * Disable button
  * Show spinner text (“Running…”)

* **Error handling**:

  * Show an error banner in the top Card if `runReconciliation` throws.
  * Also use `addNotification` to show a toast.

* **Success notification**:

  * Toast on successful run: “Reconciliation completed — X matched, Y mismatched”.

* **Idempotency (UX)**:

  * If user clicks Run again, just re-run and overwrite previous summary/results in state.

---

### 🔁 State Model

Inside `ReconciliationView`:

```js
const [summary, setSummary] = useState(null);
const [results, setResults] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
```

On click:

1. `setError(null); setLoading(true);`
2. Call `runReconciliation()`
3. `setSummary(response.summary); setResults(response.results || []);`
4. `setLoading(false);`

---

### ✅ Deliverables

* Full implementation of `ReconciliationView.jsx` with:

  * Run button
  * Summary KPIs
  * Results table
  * Error handling + notifications
  * Clean empty state

Show all diffs.

---

## CURSOR PROMPT 8 — Final UI Polish + DEMO Script

Once ReconciliationView is done and working, use this to finish everything nicely:

---

### **Cursor Prompt — Final Polish + DEMO_SCRIPT.md**

Now that NewTransfer, TransfersDashboard, MetricsView, and ReconciliationView are implemented, please:

---

### 1. Add a Short Intro Panel on TransfersDashboard

At the top of `TransfersDashboard.jsx`, above the lookup Card, add a small intro panel that explains, in 3–4 bullet points, what this prototype demonstrates, for example:

* Idempotent, integrity-first transfer creation
* Session-based view of transfers (no full ledger API)
* Compliance-aware responses and error handling
* Designed to match the “One Bank Rail – Unified International Transfers” hackathon rubric

Use a subtle Card with an “info” icon.

---

### 2. Add Small Rubric-Hint Labels

On each page:

* **NewTransfer**: somewhere near the form header, add a tiny muted label like:

  > “Idempotent Settlement • Compliance-as-Code • Routing-as-Code”

* **TransfersDashboard**:

  > “Session Ledger View • Manual Lookup • Audit-Friendly Trace IDs”

* **MetricsView**:

  > “Observability • Latency & Failure Metrics”

* **ReconciliationView**:

  > “Reconciliation Engine • Auto-Match vs Mismatch”

Make them visually small and tasteful — think `<span className="text-xs text-gray-500 uppercase tracking-wide">...</span>`.

---

### 3. Quick Visual Consistency Check

* Ensure:

  * All four One Bank Rail pages use `PageWrapper` with consistent titles/subtitles.
  * Buttons (primary/secondary) match the existing design system.
  * Loading states and error messages look consistent.
  * Dark mode classes are present where needed (as used elsewhere in the app).

If you find obvious inconsistencies, fix them.

---

### 4. Generate a DEMO Script

Create a new markdown file at the repo root:

```txt
DEMO_SCRIPT_ONE_BANK_RAIL.md
```

Contents:

* A short intro paragraph (what One Bank Rail is).

* A step-by-step demo flow the presenter can follow, for example:

  1. Open New Transfer, explain fields & idempotency, create a transfer.
  2. Show Transfers Dashboard:

     * Session transfer appears
     * Manual lookup by ID
     * Show details card + traceId.
  3. Go to Metrics:

     * Explain KPIs and how they relate to reliability and speed.
  4. Run Reconciliation:

     * Show summary and results
     * Explain auto-match vs mismatch.

* One section at the end:

  > “How this aligns with the hackathon rubric”
  > Brief bullets matching:

  * Unified payment & settlement layer
  * Idempotency and replay protection
  * Compliance-as-Code
  * Observability & metrics
  * Reconciliation engine & back-office automation

Use concise, presenter-friendly wording.

---

### Deliverables

* Updated pages (small labels and intro panel).
* New `DEMO_SCRIPT_ONE_BANK_RAIL.md` at repo root.
* Show all diffs.

---

Once you’ve run these two prompts, you’ll have:

* Backend (Q) ✅
* Frontend (Cursor) ✅
* Clear story for judges ✅

