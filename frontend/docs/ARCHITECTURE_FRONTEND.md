# Frontend Architecture

**Purpose:** Complete technical overview of the frontend architecture  
**For:** Judges, developers, AI systems  
**Last Updated:** 2025-01-21  
**Status:** ✅ Production-Ready Reference

---

## For Hackathon Judges

**This is the operator UI for One Bank Rail** - a payments transfer system demonstrating AWS serverless architecture integration.

**Main Hackathon Flows:**
- `/one-bank/transfers` - Transfers dashboard (view session transfers, manual lookup)
- `/one-bank/transfers/new` - Create new transfer (with validation and compliance checks)
- `/one-bank/metrics` - Real-time metrics dashboard (volume, success rates, territory breakdown)
- `/one-bank/reconciliation` - Reconciliation engine (match/mismatch analysis)

**Note:** The generic Dataverse-style dashboards (`/dashboard`, `/entries`, `/staff`, etc.) are part of a reusable baseline framework and are **not required for judging the hackathon scenario**. These demonstrate the config-driven architecture that allows rapid portal creation, but the core hackathon value is in the One Bank Rail integration.

---

## Table of Contents

- [High-Level Structure](#high-level-structure)
- [Routing](#routing)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Error Handling](#error-handling)
- [Loading States](#loading-states)
- [Performance Considerations](#performance-considerations)
- [Component Architecture](#component-architecture)

---

## High-Level Structure

### Entry Point

**File:** `src/main.jsx`

- React application entry point
- Configures HashRouter (for Dataverse Web Resources compatibility)
- Wraps app with context providers (Auth, App, Transfers)
- Defines all routes (Dataverse portal + One Bank Rail)

### Application Shell

**File:** `src/components/Layout/Layout.jsx`

- Main app shell with:
  - Sidebar navigation
  - Mobile header (responsive)
  - Notification bar (toast notifications)
  - Main content area (routes)

### Feature Sets

The application contains two distinct feature sets:

1. **Dataverse Portal** (Baseline)
   - Staff management
   - Entry management
   - Charts and analytics
   - Choice fields management
   - Field relationships

2. **One Bank Rail** (Hackathon)
   - Transfers dashboard
   - New transfer creation
   - Metrics view
   - Reconciliation view

---

## Routing

### Router Type

**HashRouter** (from `react-router-dom`)

- Required for Dataverse Web Resources (no server-side routing)
- URLs format: `/#/one-bank/transfers`
- All routes are client-side only

### Route Structure

```javascript
// Main routes
/ → Redirects to /one-bank/transfers
/dashboard → Dashboard (KPIs)
/entries → Entries list
/staff → Staff management (protected)
/one-bank/transfers → Transfers dashboard (protected)
/one-bank/transfers/new → New transfer form (protected)
/one-bank/metrics → Metrics view (protected)
/one-bank/reconciliation → Reconciliation view (protected)
/login → Login page
```

### Protected Routes

**Component:** `src/components/ProtectedRoute/ProtectedRoute.jsx`

- Checks authentication status
- Redirects to `/login` if not authenticated
- Used for all One Bank Rail routes

**RBAC Protection:** `src/components/withRoleAccess.jsx`

- Role-based access control HOC
- Blocks specific roles (e.g., Clerical users)
- Used for Dataverse portal admin pages

---

## State Management

### Multi-Context Pattern

The application uses a **modern multi-context pattern** with 4 separate contexts:

```
<AuthProvider>          ← User authentication (AWS Cognito)
  <ThemeProvider>       ← Theme switching (light/dark)
    <NotificationProvider>   ← Toast notifications
      <DataProvider>    ← Business data (Dataverse)
        <TransfersProvider>  ← Session transfers (One Bank Rail)
          <App />
        </TransfersProvider>
      </DataProvider>
    </NotificationProvider>
  </ThemeProvider>
</AuthProvider>
```

### Context Details

#### 1. AuthContext (`src/context/auth/AuthContext.jsx`)

**Purpose:** AWS Cognito authentication via `react-oidc-context`

**State:**
- `isAuthenticated` - Boolean
- `userInfo` - User profile object
- `accessToken` - OAuth access token
- `idToken` - OAuth ID token (used for API Gateway)
- `isLoading` - Loading state

**Methods:**
- `login()` - Redirect to Cognito Hosted UI
- `logout()` - Sign out and redirect

**Token Management:**
- ID token automatically synced to `authTokenAccessor` for API calls
- Token expires → redirects to login (no silent renew for demo)

#### 2. ThemeContext (`src/context/theme/ThemeContext.jsx`)

**Purpose:** Light/dark mode switching

**State:**
- `theme` - 'light' | 'dark'

**Methods:**
- `toggleTheme()` - Switch theme

#### 3. NotificationContext (`src/context/notifications/NotificationContext.jsx`)

**Purpose:** Toast notification system

**State:**
- `notifications` - Array of notification objects

**Methods:**
- `addNotification(message, type)` - Show toast
  - Types: 'success', 'error', 'warning', 'info'

#### 4. DataContext (`src/context/data/DataContext.jsx`)

**Purpose:** Dataverse business data (staff, entries, choice fields)

**State:**
- `staffData` - Array of staff records
- `staffEntries` - Array of entry records
- Choice field arrays (statusChoices, branchChoices, etc.)

**Methods:**
- `fetchData()` - Reload all data
- `addStaffEntry()` - Add entry
- `updateStaffEntry()` - Update entry

#### 5. TransfersContext (`src/context/oneBankRail/TransfersContext.jsx`)

**Purpose:** Session transfers for One Bank Rail (client-side only)

**State:**
- `sessionTransfers` - Array of transfers created in current session

**Methods:**
- `addTransfer(transfer)` - Add transfer to session list
- `clearTransfers()` - Clear all session transfers

**Note:** Backend doesn't provide GET /transfers list, so we track session transfers client-side.

### Legacy Context

**File:** `src/context/AppContext.jsx`

- **Status:** DEPRECATED (maintained for backward compatibility)
- **Replacement:** Use individual contexts (useAuth, useTheme, useNotification, useData)
- **Hook:** `useAppContext()` - Merges all 4 contexts (still works, but not recommended)

---

## API Integration

### One Bank Rail Service

**File:** `src/services/oneBankRailService.js`

**Base URL:**
- Development: `/one-bank/api` (Vite proxy → API Gateway)
- Production: `https://05c3z52cid.execute-api.us-east-1.amazonaws.com/prod`

**Configuration:**
- Uses `VITE_API_BASE_URL` environment variable if set
- Falls back to proxy in dev, direct URL in prod

**Authentication:**
- Automatically includes `Authorization: Bearer <ID_TOKEN>` header
- Token retrieved from `authTokenAccessor` (synced from AuthContext)
- Optional API key via `VITE_ONEBANK_API_KEY` env var

**API Methods:**

1. **`createTransfer(payload, options)`**
   - POST `/transfers`
   - Creates new transfer with idempotency
   - Auto-retries once on 500/502/503 errors
   - Returns: `{ transferId, status, idempotencyKey, traceId, createdAt }`

2. **`getTransferById(id)`**
   - GET `/transfers/{id}`
   - Retrieves transfer by UUID
   - Returns: `{ transfer, ledgerEntries }`

3. **`getMetricsSummary()`**
   - GET `/metrics/summary`
   - Retrieves aggregated metrics
   - Returns: `{ totalTransfers, failedTransfers, averageLatencyMs, territoryBreakdown, currencyBreakdown }`

4. **`runReconciliation()`**
   - POST `/reconciliation/run`
   - Triggers reconciliation process
   - Returns: `{ summary: {...}, results: [...] }`

**Error Classes:**

- `ValidationError` (400) - Invalid request data
- `ComplianceBlockError` (403) - Transfer blocked by compliance rules
- `NotFoundError` (404) - Resource not found
- `IdempotencyError` (409) - Idempotency key violation
- `ProcessingError` (422) - Processing failed
- `ServerError` (500) - Server error

### Dataverse Services

**Files:** `src/services/DataService.js`, `src/services/CentralizedDataManager.js`, etc.

- Handles Dataverse Web API calls
- Power Apps integration
- Choice field management
- Audit trail logging

---

## Error Handling

### API Error Handling

**Pattern:** Custom error classes with status codes

```javascript
try {
  const transfer = await oneBankRailService.createTransfer(payload);
} catch (err) {
  if (err instanceof ComplianceBlockError) {
    // Show compliance block message
    addNotification(err.message, 'error');
    // Display blocked rules
    console.log('Blocked rules:', err.blockedRules);
  } else if (err instanceof ValidationError) {
    // Show validation errors
    addNotification(err.message, 'error');
  } else {
    // Generic error
    addNotification('An unexpected error occurred', 'error');
  }
}
```

### User Feedback

**Notification System:**
- Success: Green toast with checkmark
- Error: Red toast with error icon
- Warning: Yellow toast with warning icon
- Info: Blue toast with info icon

**Error Display Patterns:**

1. **Toast Notifications** (transient)
   - Used for: API errors, validation errors, success messages
   - Auto-dismiss after 5 seconds
   - Stackable (multiple toasts can show)

2. **Inline Error Messages** (persistent)
   - Used for: Form validation errors, field-level errors
   - Displayed below input fields
   - Red text with error icon

3. **Error Banners** (persistent)
   - Used for: Critical errors, page-level errors
   - Displayed at top of page
   - Red background with dismiss button

4. **Empty States**
   - Used for: No data, no results
   - Friendly message with icon
   - Optional action button

### Retry Logic

**Automatic Retry:**
- `createTransfer()` automatically retries once on 500/502/503 errors
- Uses same payload + idempotencyKey (safe due to idempotency)
- Logs retry attempt in console

**Manual Retry:**
- "Retry" buttons on error states
- Calls same API method again
- Shows loading state during retry

---

## Loading States

### Loading Patterns

1. **Button Loading State**
   ```javascript
   <Button loading={isSubmitting} disabled={isSubmitting}>
     {isSubmitting ? 'Creating...' : 'Create Transfer'}
   </Button>
   ```

2. **Page Loading State**
   ```javascript
   {loading ? (
     <LoadingScreen message="Loading metrics..." />
   ) : (
     <MetricsContent />
   )}
   ```

3. **Skeleton Loading** (not currently used, but pattern exists)
   - Show skeleton UI while data loads
   - Better UX than blank screen

4. **Optimistic Updates**
   - Add transfer to session list immediately
   - Update UI before API response
   - Rollback on error

### Loading Indicators

- **Spinner:** Circular spinner for buttons
- **LoadingScreen:** Full-page loading with message
- **Skeleton:** Placeholder UI (future enhancement)

---

## Performance Considerations

### Memoization

**React.useMemo:**
- Used for: Derived data, filtered lists, computed values
- Example: `matchRate` in ReconciliationView

**React.useCallback:**
- Used for: Event handlers passed to child components
- Example: `fetchMetrics` in MetricsView

### Code Splitting

**Current:** Single-file bundle (Vite single-file plugin)
- All code in one file: `dist/index.html`
- Size: ~2MB (gzipped: ~550KB)
- Fast initial load, no code splitting

**Future Enhancement:**
- Route-based code splitting
- Lazy load One Bank Rail pages
- Reduce initial bundle size

### API Optimization

1. **Request Batching:**
   - Not currently implemented
   - Could batch multiple transfers in one request

2. **Caching:**
   - Session transfers cached in context (client-side only)
   - Metrics not cached (always fresh data)
   - Reconciliation results not cached

3. **Pagination:**
   - Not needed (session transfers are limited)
   - Backend metrics are aggregated (no pagination)

### Build Optimization

**Vite Configuration:**
- Single-file output (for Dataverse Web Resources)
- Inline all assets (JS, CSS, images)
- No code splitting
- Target: ES2018

**Version Bumping:**
- Auto-increment version on each build
- Ensures Dataverse cache busting
- Version in `package.json` and console log

---

## Component Architecture

### Component Structure

**Pattern:** `ComponentName/ComponentName.jsx` + `ComponentName.module.css` + `index.js`

**Example:**
```
Button/
  Button.jsx          ← Component code
  Button.module.css   ← Component styles
  index.js            ← Barrel export
```

### Component Categories

1. **UI Primitives** (Button, Card, Input, Select, etc.)
   - Reusable, styled components
   - Props-based configuration
   - CSS Modules for styling

2. **Layout Components** (PageWrapper, Layout, Sidebar, etc.)
   - Structure and navigation
   - Responsive design
   - Theme-aware

3. **Data Components** (DataTable, AdvancedDataGrid, etc.)
   - Display and manipulate data
   - Sorting, filtering, pagination
   - Accessible (keyboard navigation)

4. **Form Components** (FormField, FormSection, FormGrid, etc.)
   - Form layout and validation
   - Field relationships
   - Auto-population

5. **Chart Components** (ECharts integration)
   - Interactive charts
   - Config-driven
   - Export capabilities

6. **One Bank Rail Components** (LoadGenerator, TransferDetailsCard, etc.)
   - Hackathon-specific components
   - AWS integration
   - Real-time updates

### Component Patterns

**Presentational Components:**
- Receive props, render UI
- No business logic
- Example: `TransferStatusBadge`

**Container Components:**
- Manage state and API calls
- Pass data to presentational components
- Example: `TransfersDashboard`

**Custom Hooks:**
- Extract reusable logic
- Example: `useAppContext`, `useFormState`, `useTableState`

---

## File Organization

```
src/
├── components/        # 60+ reusable UI components
│   ├── Button/
│   ├── Card/
│   ├── Layout/
│   └── ...
├── pages/            # Page components (routes)
│   ├── oneBankRail/  # Hackathon pages
│   └── ...
├── services/         # API clients and data services
│   ├── oneBankRailService.js
│   └── ...
├── context/          # React context providers
│   ├── auth/
│   ├── theme/
│   ├── notifications/
│   ├── data/
│   └── oneBankRail/
├── hooks/            # Custom React hooks
├── utils/            # Utility functions
├── config/           # Configuration (auth, etc.)
└── main.jsx          # Entry point
```

---

## Development Workflow

### Local Development

1. **Start dev server:** `pnpm dev`
2. **Access:** `http://localhost:5173`
3. **Proxy:** `/one-bank/api` → API Gateway (configured in `vite.config.js`)
4. **Hot reload:** Changes reflect immediately

### Environment Variables

**Optional (for local dev):**
- `VITE_API_BASE_URL` - Override API base URL
- `VITE_ONEBANK_API_KEY` - API Gateway key (if required)

**Note:** Proxy handles routing in dev, so env vars are optional.

### Build Process

1. **Build:** `pnpm build`
2. **Output:** `dist/index.html` (single file)
3. **Version:** Auto-incremented
4. **Deploy:** Upload to S3/CloudFront or Dataverse Web Resource

---

## Security

### Authentication

- **AWS Cognito Hosted UI** for login
- **OIDC/OAuth 2.0** flow
- **ID Token** used for API Gateway authentication
- **No refresh tokens** (forces re-login on expiry for demo)

### API Security

- **Bearer token** in Authorization header
- **TLS 1.2+** for all API calls
- **No secrets** in client code
- **API key** optional (via env var)

**Cognito User Pool Authorizer:**

In the current hackathon sandbox, API Gateway methods are protected by a Cognito User Pool authorizer configured in the AWS Console. Requests to the One Bank Rail API require a valid `Authorization: Bearer <ID_TOKEN>` header from Cognito. The ID token is automatically obtained via the OIDC/OAuth 2.0 flow and included in all API requests.

**Note:** The backend CDK stack does not yet model this authorizer, and this is documented as configuration drift on the backend side. The authorizer was configured manually in the AWS Console to enable the hackathon demo.

### CORS

- **Development:** Vite proxy handles CORS
- **Production:** API Gateway configured for CloudFront domain

---

## Testing

### Current State

- **No unit tests** (hackathon speed)
- **Manual testing** only
- **Build verification:** `pnpm build` must pass

### Future Enhancements

- Unit tests for services
- Integration tests for API calls
- E2E tests for critical flows
- Visual regression tests

---

## Troubleshooting

### Common Issues

1. **"fetchOptions is not defined"**
   - Fixed: All API calls use `apiRequest()` helper

2. **"Cannot destructure property 'isAuthenticated'"**
   - Fixed: AuthContext provides safe defaults

3. **"invalid_grant" error from Cognito**
   - Fixed: `onSigninCallback` handles URL cleanup

4. **Duplicate API calls**
   - Fixed: Guard in `handleSubmit` prevents double submission

5. **CORS errors**
   - Development: Use Vite proxy (`/one-bank/api`)
   - Production: Ensure API Gateway allows CloudFront domain

---

## References

- [Frontend Decisions](FRONTEND_DECISIONS.md) - Design decisions & trade-offs
- [AWS Capabilities](../What%20We%20Have%20Working%20in%20AWS%20Right%20Now.md) - Backend architecture
- [Cognito Setup](../COGNITO_SETUP.md) - Authentication configuration
- [State Management Guide](reference/STATE-MANAGEMENT-GUIDE.md) - Context usage
- [React Patterns Guide](guides/technical/react-patterns.md) - Component patterns

---

**Last Updated:** 2025-01-21  
**Maintained By:** RFHL Development Team

