# One Bank Rail - Demo Script

## Introduction

**One Bank Rail** is a unified international transfer system prototype that demonstrates enterprise-grade payment infrastructure. This demo showcases idempotent transfer creation, compliance-aware processing, real-time observability, and automated reconciliation capabilities.

The system is designed to handle cross-border transfers with integrity-first principles, ensuring no duplicate transactions, comprehensive audit trails, and automated compliance checking.

---

## Demo Flow

### 1. Create a New Transfer

**Navigate to:** `/one-bank/transfers/new`

**What to demonstrate:**
- **Form Fields:** Explain the required fields (client reference, idempotency key, territories, currencies, amount)
- **Idempotency Key:** 
  - Show the "Generate" button that creates a UUID
  - Explain: "This ensures if the same request is sent twice, we get the same result—no duplicate transfers"
- **Territory & Currency Selection:** Show the dropdowns (US, GB, EU, TT / USD, GBP, EUR, TTD)
- **Submit Transfer:**
  - Click "Submit Transfer"
  - Show loading state
  - On success: "Notice the transfer was created and automatically added to our session ledger"

**Key Points:**
- Idempotent settlement (same key = same result)
- Compliance-as-Code (backend checks rules automatically)
- Routing-as-Code (system finds best route automatically)

---

### 2. View Transfers Dashboard

**Navigate to:** `/one-bank/transfers`

**What to demonstrate:**

**A. Session Transfers:**
- Point out: "The transfer we just created appears here in the session ledger"
- Show the transfer card with:
  - Transfer ID (truncated)
  - Status badge (COMPLETED, PENDING, etc.)
  - Route (US → GB)
  - Currency pair (USD → GBP)
  - Amounts (source → target)
  - Created timestamp

**B. Status Filtering:**
- Click filter chips: "We can filter by status—All, Pending, Completed, Failed, Processing"
- Show client-side filtering in action

**C. Manual Lookup:**
- In the "Lookup Transfer by ID" section:
  - Enter a transfer ID (or use one from the session list)
  - Click "Lookup"
  - Show: "This calls the backend's GET /transfers/{id} endpoint"
  - When found: "The TransferDetailsCard shows full information including trace ID for audit purposes"

**D. Transfer Details:**
- Click on a session transfer card
- Show the detailed card with:
  - Full transfer ID
  - FX rate
  - Route code
  - Compliance status
  - Trace ID (explain: "Every operation has a trace ID for audit trails")
  - Ledger entries (if available from lookup)

**Key Points:**
- Session Ledger View (no full list API needed)
- Manual Lookup (query individual transfers)
- Audit-Friendly Trace IDs (every operation traceable)

---

### 3. View Metrics Dashboard

**Navigate to:** `/one-bank/metrics`

**What to demonstrate:**

**A. KPI Cards:**
- **Total Transfers:** "Shows aggregate volume"
- **Failed Transfers:** "Red indicator for failures—critical for reliability"
- **Average Latency:** "Performance metric—shows system speed"
- **Success Rate:** "Derived metric—(total - failed) / total. Shows system reliability"

**B. Breakdown Tables:**
- **Territory Breakdown:** "Shows which routes are most used (US→GB, GB→EU, etc.)"
- **Currency Breakdown:** "Shows currency distribution (USD, GBP, EUR, etc.)"
- Both sorted by count (descending)

**C. Auto-Refresh:**
- Mention: "Metrics auto-refresh every 30 seconds"
- Show the "Refresh" button for manual updates

**Key Points:**
- Observability (real-time metrics)
- Latency & Failure Metrics (performance and reliability tracking)

---

### 4. Run Reconciliation

**Navigate to:** `/one-bank/reconciliation`

**What to demonstrate:**

**A. Run Reconciliation:**
- Explain: "This compares our internal transfer records against external system records"
- Click "Run Reconciliation"
- Show loading state: "Running..."
- Wait for response

**B. Summary KPIs:**
- **Total Records:** "How many transfers were checked"
- **Matched:** "Green—transfers that match external records"
- **Mismatched:** "Red—transfers with discrepancies"
- **Match Rate:** "Percentage of successful matches"

**C. Results Table:**
- Show the table with columns:
  - Transfer ID
  - Status (MATCHED in green, MISMATCHED in red)
  - Mismatch Reason (if any)
  - Reconciled At timestamp
- Point out: "We show the first 20 results—if there are more, we indicate that"

**D. Re-run:**
- Click "Run Reconciliation" again
- Explain: "Idempotent operation—can be run multiple times safely"

**Key Points:**
- Reconciliation Engine (automated matching)
- Auto-Match vs Mismatch (identifies discrepancies automatically)

---

## How This Aligns with the Hackathon Rubric

### ✅ Unified Payment & Settlement Layer
- **Demonstrated by:** Single API for creating transfers across multiple territories and currencies
- **Evidence:** Form supports US, GB, EU, TT territories with USD, GBP, EUR, TTD currencies
- **Value:** One system handles all international transfers, not separate systems per route

### ✅ Idempotency and Replay Protection
- **Demonstrated by:** Idempotency key field with auto-generation
- **Evidence:** Same idempotency key returns same transfer (200 OK vs 201 Created)
- **Value:** Prevents duplicate transfers if network retries occur

### ✅ Compliance-as-Code
- **Demonstrated by:** Backend automatically blocks non-compliant transfers
- **Evidence:** 403 Forbidden response with `blockedRules` array when compliance fails
- **Value:** Rules enforced automatically, not manually reviewed

### ✅ Observability & Metrics
- **Demonstrated by:** Real-time metrics dashboard with KPIs and breakdowns
- **Evidence:** Total transfers, failed transfers, average latency, success rate, territory/currency breakdowns
- **Value:** Operations team can monitor system health and performance in real-time

### ✅ Reconciliation Engine & Back-Office Automation
- **Demonstrated by:** One-click reconciliation with automated matching
- **Evidence:** Summary shows matched vs mismatched, detailed results table with status badges
- **Value:** Reduces manual reconciliation work, identifies discrepancies automatically

---

## Technical Highlights for Judges

1. **No Full List Endpoint:** Dashboard uses session context + manual lookup—demonstrates efficient API design
2. **Error Handling:** Comprehensive error handling for 400, 403, 404, 409, 422, 500 with user-friendly messages
3. **Trace IDs:** Every operation includes trace ID for audit trails
4. **Status Badges:** Visual indicators for transfer status (PENDING, COMPLETED, FAILED, PROCESSING)
5. **Responsive Design:** Works on mobile, tablet, and desktop
6. **Dark Mode:** Full dark mode support throughout
7. **Loading States:** Proper loading indicators during API calls
8. **Toast Notifications:** User feedback for all actions

---

## Quick Demo Tips

- **Start with New Transfer:** Most impressive feature, shows idempotency
- **Show Dashboard:** Demonstrates session tracking and lookup
- **Metrics:** Quick visual impact, shows observability
- **Reconciliation:** Shows back-office automation
- **Total Time:** ~5-7 minutes for full demo

---

**Ready to demo!** 🚀

