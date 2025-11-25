# One Bank Rail - Front-End Implementation Proposal

## 📋 Current Project Structure Summary

### Routing Setup
- **Router**: React Router v6 with `HashRouter` (for Dataverse Web Resources compatibility)
- **Location**: `src/main.jsx` - All routes defined in `<Routes>` component
- **Pattern**: Routes wrapped in `<Layout>` component which provides app shell
- **Current Routes**:
  - `/` or `/dashboard` → Dashboard
  - `/entries` → Applications/Entries list
  - `/charts` → Interactive Charts
  - `/staff` → Staff Management (protected)
  - `/staff-workspace` → Staff Workspace
  - Plus CRUD routes for entries and staff

### Layout Shell
- **Main Layout**: `src/components/Layout/Layout.jsx`
  - Provides full app shell with sidebar, mobile header, notification bar
  - Handles loading states, RBAC filtering, responsive design
- **Sidebar**: `src/components/Sidebar/Sidebar.jsx`
  - Collapsible navigation with grouped items (Core, Management, Developer Tools)
  - Role-based navigation filtering
  - Mobile drawer support
- **Page Wrapper**: `src/components/PageWrapper/PageWrapper.jsx`
  - Standardized page layout with integrated header
  - Consistent structure across all pages
  - Supports title, subtitle, icon, badge, actions

### API Helper Utilities
- **Dataverse Integration**: `src/services/DataverseAPI.js`
  - Low-level Dataverse Web API wrapper
  - Uses `Xrm.WebApi` for Dataverse context
  - Handles pagination, error handling, transformation
- **Data Services**: `src/services/DataService.js`, `UnifiedDataService.js`
  - Higher-level data orchestration
  - Caching and performance optimization
- **Network Interceptor**: `src/net/intercept.ts`
  - Intercepts fetch requests for Dataverse compatibility
  - Handles metadata bypass patterns

**Note**: Current API utilities are Dataverse-focused. For REST API endpoints (like `/transfers`, `/metrics`), we'll need a new service layer.

---

## 🎯 Proposed: "One Bank Rail" Section

### UI/UX Description

**Design Philosophy**: Clean, modern banking interface with focus on clarity and efficiency. Follows existing design system with light backgrounds (#f9fafb), dark text (#111827), and 2px borders.

**Visual Hierarchy**:
- **TransfersDashboard**: Session-based transfer list with manual ID lookup (no server-side list endpoint)
- **NewTransfer**: Multi-step form with validation, currency formatting, and real-time feedback
- **MetricsView**: Dashboard-style with KPI cards and visual metrics
- **ReconciliationView**: Action-oriented with trigger button and summary display

**Key UX Patterns**:
- Status badges: `pending` (yellow), `completed` (green), `failed` (red), `processing` (blue)
- Currency formatting: $1,234.56 with proper decimal handling
- Loading states: Skeleton loaders for tables, spinner for actions
- Empty states: Helpful messages with action buttons
- Error handling: Toast notifications for API errors
- Responsive: Mobile-friendly with collapsible filters

---

## 🛣️ Recommended Route Paths

```
/one-bank/transfers          → TransfersDashboard (list + filters)
/one-bank/transfers/new      → NewTransfer (create form)
/one-bank/metrics            → MetricsView (summary dashboard)
/one-bank/reconciliation      → ReconciliationView (trigger + summary)
```

**Route Structure**: All routes prefixed with `/one-bank/` for clear namespace separation.

---

## 📁 React Components & Folder Structure

### Pages (src/pages/)
```
src/pages/
  ├── oneBankRail/
  │   ├── TransfersDashboard.jsx      # Session transfers + ID lookup
  │   ├── NewTransfer.jsx              # Create transfer form
  │   ├── MetricsView.jsx              # Metrics summary dashboard
  │   └── ReconciliationView.jsx       # Reconciliation trigger & summary
```

### Context/State (src/context/)
```
src/context/
  └── oneBankRail/
      └── TransfersContext.jsx          # Session transfers state management
```

### Services (src/services/)
```
src/services/
  └── oneBankRailService.js            # REST API service (uses VITE_ONEBANK_API_BASE_URL)
```

### Components (src/components/) - If needed
```
src/components/
  ├── TransferStatusBadge/              # Reusable status badge component
  │   ├── TransferStatusBadge.jsx
  │   └── TransferStatusBadge.module.css
  └── TransferDetailsCard/             # Transfer details display component
      ├── TransferDetailsCard.jsx
      └── TransferDetailsCard.module.css
```

---

## 📄 Component Specifications

### 1. TransfersDashboard.jsx
**Purpose**: View transfers created during this session + manual lookup by ID

**⚠️ Backend Constraint**: No `GET /transfers` list endpoint exists. Dashboard uses:
- **Session Context**: Tracks transfers created during current session (stored in React context/state)
- **Manual Lookup**: Input field to query individual transfers by ID using `GET /transfers/{id}`
- **No Server Filtering**: All filtering/sorting done client-side on session transfers only

**Features**:
- **Session Transfers List**: Display transfers created in current session (from context/store)
- **Manual ID Lookup**: Input field + button to fetch transfer by ID
- **Client-Side Filtering**: Filter session transfers by status (All, Pending, Completed, Failed, Processing)
- **Transfer Details Card**: Show full transfer details when looked up or selected
- **Empty State**: Helpful message when no session transfers exist
- **Status Badges**: Visual status indicators
- **No Pagination**: Simple list (no pagination needed for session data)

**Data Sources**:
- Session transfers: React context/state (populated when transfers are created)
- Individual lookup: `GET /transfers/{id}`

**Layout**:
```jsx
<PageWrapper
  title="Transfers"
  subtitle="View transfers and lookup by ID"
  icon={<BankIcon />}
  actions={<Button onClick={navigateToNew}>New Transfer</Button>}
>
  {/* Manual ID Lookup Section */}
  <Card>
    <h3>Lookup Transfer by ID</h3>
    <div className="flex gap-2">
      <Input 
        placeholder="Enter Transfer ID"
        value={lookupId}
        onChange={(e) => setLookupId(e.target.value)}
      />
      <Button onClick={handleLookup} loading={isLookingUp}>
        Lookup
      </Button>
    </div>
  </Card>

  {/* Session Transfers Section */}
  <Card>
    <h3>Session Transfers ({sessionTransfers.length})</h3>
    {sessionTransfers.length > 0 ? (
      <>
        {/* Client-side status filter */}
        <FilterChips 
          options={['All', 'Pending', 'Completed', 'Failed', 'Processing']}
          selected={selectedStatus}
          onChange={setSelectedStatus}
        />
        {/* Simple list (no pagination) */}
        <TransferList transfers={filteredTransfers} />
      </>
    ) : (
      <EmptyState message="No transfers created in this session" />
    )}
  </Card>

  {/* Transfer Details (if looked up) */}
  {selectedTransfer && (
    <TransferDetailsCard transfer={selectedTransfer} />
  )}
</PageWrapper>
```

---

### 2. NewTransfer.jsx
**Purpose**: Form to create a new transfer

**Features**:
- Form fields: 
  - `clientReference` (required)
  - `idempotencyKey` (required, auto-generated or manual)
  - `fromTerritory` (required, dropdown: US, GB, EU, etc.)
  - `toTerritory` (required, dropdown)
  - `sourceCurrency` (required, dropdown: USD, GBP, EUR, etc.)
  - `targetCurrency` (required, dropdown)
  - `sourceAmount` (required, decimal input)
- Real-time validation
- Currency input with formatting
- Territory/currency dropdowns
- Submit button with loading state
- **On Success**: Add transfer to session context + redirect to TransfersDashboard
- Error handling with inline messages (403 for compliance blocks, 409 for idempotency violations)

**Data Source**: `POST /transfers`

**Response Handling**:
- 201 Created: Success, add to session context
- 200 OK: Idempotent request (existing transfer), add to session context
- 403 Forbidden: Compliance blocked (show `blockedRules`)
- 409 Conflict: Idempotency violation
- 422 Unprocessable: Processing error

**Layout**:
```jsx
<PageWrapper
  title="New Transfer"
  subtitle="Create a new bank transfer"
  icon={<PlusIcon />}
>
  <FormSection>
    <FormField label="From Account" required>
      <AccountSelect />
    </FormField>
    <FormField label="To Account" required>
      <AccountSelect />
    </FormField>
    <FormField label="Amount" required>
      <CurrencyInput />
    </FormField>
    {/* ... more fields ... */}
  </FormSection>
  <Button onClick={handleSubmit}>Submit Transfer</Button>
</PageWrapper>
```

---

### 3. MetricsView.jsx
**Purpose**: Display metrics summary from API

**Features**:
- KPI cards based on API response:
  - Total Transfers (`totalTransfers`)
  - Failed Transfers (`failedTransfers`)
  - Average Latency (`averageLatencyMs`)
  - Territory Breakdown (table/chart)
  - Currency Breakdown (table/chart)
- Auto-refresh every 30 seconds (optional)
- Loading skeleton
- **Note**: No time period selector (API doesn't support it)

**Data Source**: `GET /metrics/summary`

**API Response Structure**:
```json
{
  "totalTransfers": 5,
  "failedTransfers": 1,
  "averageLatencyMs": 1250.5,
  "territoryBreakdown": { "US->GB": 3, "GB->EU": 1, "EU->US": 1 },
  "currencyBreakdown": { "USD": 4, "EUR": 1 }
}
```

**Layout**:
```jsx
<PageWrapper
  title="Metrics"
  subtitle="Transfer metrics and analytics"
  icon={<ChartIcon />}
>
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <StatCard title="Total Transfers" value={metrics.totalTransfers} />
    <StatCard title="Total Volume" value={formatCurrency(metrics.totalVolume)} />
    <StatCard title="Success Rate" value={`${metrics.successRate}%`} />
    <StatCard title="Average Amount" value={formatCurrency(metrics.avgAmount)} />
  </div>
  {/* Optional: Charts section */}
</PageWrapper>
```

---

### 4. ReconciliationView.jsx (Optional)
**Purpose**: Trigger reconciliation and show summary

**Features**:
- "Run Reconciliation" button (triggers POST)
- Loading state during reconciliation
- Summary display after completion:
  - Total Records (`totalRecords`)
  - Matched (`matched`)
  - Mismatched (`mismatched`)
  - Reconciliation timestamp (`reconciledAt`)
  - Trace ID (`traceId`)
- Results table showing:
  - Transfer ID
  - Status (MATCHED/MISMATCHED)
  - Mismatch reason (if applicable)
  - Reconciled timestamp

**Data Source**: `POST /reconciliation/run`

**API Response Structure**:
```json
{
  "summary": {
    "totalRecords": 6,
    "matched": 5,
    "mismatched": 1,
    "reconciledAt": "2025-01-27T10:30:00Z",
    "traceId": "recon-trace-789"
  },
  "results": [...]
}
```

**Layout**:
```jsx
<PageWrapper
  title="Reconciliation"
  subtitle="Run transfer reconciliation"
  icon={<RefreshIcon />}
>
  <Card>
    <Button onClick={handleReconcile} loading={isRunning}>
      Run Reconciliation
    </Button>
    {summary && (
      <div className="mt-6">
        <h3>Reconciliation Summary</h3>
        <StatCard title="Matched" value={summary.matched} />
        <StatCard title="Unmatched" value={summary.unmatched} />
        <StatCard title="Errors" value={summary.errors} />
      </div>
    )}
  </Card>
</PageWrapper>
```

---

## 🔧 Service Layer: oneBankRailService.js

**Purpose**: Centralized REST API service for One Bank Rail endpoints

**Base URL**: Uses `VITE_ONEBANK_API_BASE_URL` environment variable

**Methods**:
```javascript
// Get transfer by ID (only individual lookup available)
async getTransferById(transferId) {
  // GET /transfers/{id}
  // Returns: { transfer: {...}, ledgerEntries: [...] }
}

// Create new transfer
async createTransfer(transferData) {
  // POST /transfers
  // Request: { clientReference, idempotencyKey, fromTerritory, toTerritory, 
  //            sourceCurrency, targetCurrency, sourceAmount }
  // Returns: Transfer object (201 Created) or existing transfer (200 OK)
}

// Get metrics summary
async getMetricsSummary() {
  // GET /metrics/summary
  // Returns: { totalTransfers, failedTransfers, averageLatencyMs, 
  //            territoryBreakdown, currencyBreakdown }
}

// Run reconciliation
async runReconciliation() {
  // POST /reconciliation/run
  // Returns: { summary: {...}, results: [...] }
}
```

**Error Handling**: 
- Standard try/catch with user-friendly error messages
- Handle specific error codes: 400 (validation), 403 (compliance), 404 (not found), 409 (idempotency), 422 (processing), 500 (server error)
- Extract error messages from response: `error.message` or `error.error`

**Note**: No `GET /transfers` list endpoint - only individual lookup by ID

---

## 🎨 Navigation Integration

**Sidebar Addition**: Add "One Bank Rail" group to navigation in `src/components/Layout/Layout.jsx`:

```javascript
{
  id: "oneBankRail",
  name: "One Bank Rail",
  icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
  items: [
    { path: "/one-bank/transfers", name: "Transfers", icon: "..." },
    { path: "/one-bank/metrics", name: "Metrics", icon: "..." },
    { path: "/one-bank/reconciliation", name: "Reconciliation", icon: "..." },
  ]
}
```

---

## ✅ Implementation Checklist

- [ ] Create `src/context/oneBankRail/TransfersContext.jsx` for session state
- [ ] Create `src/services/oneBankRailService.js` with REST API methods (uses `VITE_ONEBANK_API_BASE_URL`)
- [ ] Create `src/pages/oneBankRail/TransfersDashboard.jsx` (session transfers + ID lookup)
- [ ] Create `src/pages/oneBankRail/NewTransfer.jsx` (form with all required fields)
- [ ] Create `src/pages/oneBankRail/MetricsView.jsx` (metrics dashboard)
- [ ] Create `src/pages/oneBankRail/ReconciliationView.jsx` (optional)
- [ ] Create `TransferStatusBadge` component (reusable)
- [ ] Create `TransferDetailsCard` component (for lookup display)
- [ ] Add routes to `src/main.jsx`
- [ ] Add navigation group to `src/components/Layout/Layout.jsx`
- [ ] Set `VITE_ONEBANK_API_BASE_URL` in `.env` file
- [ ] Test all pages with mock data
- [ ] Integrate with backend API endpoints
- [ ] Test error handling (403, 409, 422, etc.)

---

## 📝 Notes

- **Backend Constraints**:
  - ✅ **No `GET /transfers` list endpoint** - Dashboard uses session context + manual ID lookup
  - ✅ **Only 4 endpoints**: `POST /transfers`, `GET /transfers/{id}`, `GET /metrics/summary`, `POST /reconciliation/run`
  - ✅ **API Base URL**: Use `VITE_ONEBANK_API_BASE_URL` environment variable
  - ✅ **No server-side filtering/pagination** - All done client-side on session data
- **Session State Management**: Use React Context to track transfers created during session
- **Idempotency**: `idempotencyKey` required for transfers (can auto-generate or allow manual input)
- **Error Handling**: 
  - 403 Forbidden: Show compliance block reasons
  - 409 Conflict: Show idempotency violation message
  - 422 Unprocessable: Show processing error details
- **Design System**: All components should follow existing design patterns (PageWrapper, FormField, Button, etc.)
- **Territories/Currencies**: Hardcode or add to config (US, GB, EU / USD, GBP, EUR, etc.)
- **Loading States**: Follow existing patterns (skeleton loaders, spinners)

---

**Ready for implementation!** 🚀

