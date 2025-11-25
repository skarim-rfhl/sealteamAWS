# System Architecture

> **Purpose:** Explain how the RFHL Baseline is architected NOW (post-ADR-015)  
> **When to Use:** Understanding system design, data flow, deployment  
> **Key Concept:** Simple copy-and-customize, config-driven, single-app architecture

**📋 Quick Navigation:**
- [Overview](#overview)
- [Architecture Diagram](#architecture-diagram)
- [Folder Structure](#folder-structure)
- [Data Flow](#data-flow)
- [State Management](#state-management)
- [Build & Deployment](#build--deployment)

---

## ⚡ Quick Summary {#quick-summary}

**Simple single-app** → Config-driven → Vite build → Single-file Dataverse web resource

**NO monorepo, NO packages, NO npm publishing** (ADR-015)

---

## 📖 Overview {#overview}

RFHL Baseline is a **simple, self-contained React application** designed to be copied and customized for new Dataverse projects in 5 minutes.

### Key Characteristics:
- ✅ Single app (not a monorepo)
- ✅ All code in `src/` (no external packages)
- ✅ Config-driven (one config file to customize)
- ✅ Builds to single HTML file (Dataverse-ready)
- ✅ Copy-and-customize approach (not npm package)

### What This Is NOT:
- ❌ NOT a monorepo
- ❌ NOT a package system (`@rfhl/*` packages were removed in ADR-015)
- ❌ NOT published to npm
- ❌ NOT a framework or library

---

## 🏗️ Architecture Diagram {#architecture-diagram}

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    User's Browser                            │
│  ┌────────────────────────────────────────────────────────┐ │
│  │          Power Apps / Dataverse (iframe)               │ │
│  │  ┌──────────────────────────────────────────────────┐ │ │
│  │  │      LDC Portal (single HTML file)               │ │ │
│  │  │  ┌────────────────────────────────────────────┐ │ │ │
│  │  │  │  React 18 App (Vite bundled)               │ │ │ │
│  │  │  │  - Pages (Dashboard, Entries, Staff)       │ │ │ │
│  │  │  │  - Components (60+ reusable)               │ │ │ │
│  │  │  │  - Services (CentralizedDataManager)       │ │ │ │
│  │  │  │  - Context (Multi-context state)           │ │ │ │
│  │  │  │  - Config (all settings)                   │ │ │ │
│  │  │  └────────────────────────────────────────────┘ │ │ │
│  │  │                    ↓                             │ │ │
│  │  │              Xrm.WebApi                          │ │ │
│  │  │         (Dataverse Web API)                      │ │ │
│  │  └──────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  Dataverse Backend                           │
│  - Tables (ldc_staff_entry, ldc_audittrail, etc.)          │
│  - Choice Sets (ldc_territory, ldc_functiontype, etc.)     │
│  - Security Roles (Supervisor, Clerical, Developer)        │
│  - Business Rules & Workflows                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Folder Structure {#folder-structure}

### Project Root
```
RFHL_Portals_Baseline/
├── .cursor/            # AI rules & guidelines
│   ├── rules/          # 5 .mdc rule files
│   └── commands/       # Custom AI commands
├── .ai/                # Architecture & conventions docs (THIS FILE!)
├── .husky/             # Git hooks (pre-push build check)
├── configs/            # App configuration
│   ├── app.config.js   # Main config (change prefix here!)
│   └── schema/         # Field schemas
├── docs/               # All documentation
├── memory/             # Project memory (ADRs, glossary)
├── public/             # Static assets (logo)
├── scripts/            # Build & utility scripts
└── src/                # APPLICATION CODE
    ├── components/     # React components (60+)
    ├── context/        # State management (4 contexts)
    ├── hooks/          # Custom React hooks (11)
    ├── pages/          # Page components (12)
    ├── services/       # Data services (17)
    ├── theme/          # Theme & styling (3)
    ├── utils/          # Helper functions (12)
    ├── index.css       # Global styles
    └── main.jsx        # App entry point
```

### Key Folders Explained:

#### `configs/`
- **Purpose:** Single source of truth for ALL settings
- **Pattern:** Config-driven (NEVER hardcode!)
- **Example:** Change `PREFIX = "ldc_"` to `PREFIX = "myapp_"` → entire app updates

#### `src/services/`
- **Purpose:** All Dataverse interactions
- **Main Service:** `CentralizedDataManager` (CRUD operations)
- **Pattern:** Service layer abstracts Xrm.WebApi

#### `src/context/`
- **Purpose:** Global state management
- **Pattern:** Multi-context (4 separate contexts)
- **Contexts:**
  - `AuthContext` - User & authentication
  - `ThemeContext` - UI theme & branding
  - `NotificationContext` - Toast notifications
  - `DataContext` - Cached data & entries

#### `src/components/`
- **Purpose:** Reusable UI components
- **Pattern:** Folder per complex component (with CSS module)
- **Examples:** `SearchableDropdown/`, `LoadingScreen/`, `AuditTrailTab/`

#### `memory/`
- **Purpose:** Project memory system (NOT chat history!)
- **Files:**
  - `project.yml` - Project identity & status
  - `decisions.md` - Architecture Decision Records (ADRs)
  - `glossary.md` - Terms & definitions

---

## 🔄 Data Flow {#data-flow}

### Read Operation (Retrieve Data)

```
1. User opens page (e.g., Dashboard)
   ↓
2. React component mounts → useEffect()
   ↓
3. Call service layer
   CentralizedDataManager.getStaffEntries({ filter: "active" })
   ↓
4. Service calls Xrm.WebApi
   Xrm.WebApi.retrieveMultipleRecords(
     "ldc_staff_entry",
     "?$filter=ldc_status eq 1&$select=ldc_name,ldc_territory"
   )
   ↓
5. Dataverse returns data
   { value: [{ ldc_territory: 126480000, ... }] }
   ↓
6. Service transforms data
   Choice integers → Labels (126480000 → "North")
   Dates → Local timezone
   Null/undefined → "" (empty string)
   ↓
7. Component receives clean data
   [{ territory: "North", ... }]
   ↓
8. React renders UI
   <Table data={entries} />
```

### Write Operation (Create/Update)

```
1. User submits form
   ↓
2. Component validates data
   formData = { territory: "North", amount: "$1,500" }
   ↓
3. Service normalizes data
   Labels → Integers ("North" → 126480000)
   Currency → Numbers ("$1,500" → 1500)
   Empty → null ("" → null)
   ↓
4. Service calls Xrm.WebApi
   Xrm.WebApi.createRecord("ldc_staff_entry", {
     ldc_territory: 126480000,
     ldc_amount: 1500
   })
   ↓
5. Dataverse creates record
   Returns: { id: "guid-123..." }
   ↓
6. Audit trail logged
   AuditTrailService.logCreation(id, data)
   ↓
7. UI updates
   Optimistic update OR refetch data
   ↓
8. User sees success notification
```

---

## 🧠 State Management {#state-management}

### Multi-Context Architecture (ADR-016)

**Why Multiple Contexts?**
- ✅ Reduces unnecessary re-renders (70-95% improvement!)
- ✅ Better performance (components only subscribe to what they need)
- ✅ Easier to maintain (smaller, focused contexts)

### Context Structure

```javascript
// AppProvider.jsx - Composes all contexts
<AuthProvider>
  <ThemeProvider>
    <NotificationProvider>
      <DataProvider>
        <App />
      </DataProvider>
    </NotificationProvider>
  </ThemeProvider>
</AuthProvider>

// Usage in components
import { useAuth } from '../context/auth';
import { useTheme } from '../context/theme';
import { useNotification } from '../context/notifications';
import { useData } from '../context/data';

function MyComponent() {
  const { currentUser } = useAuth();       // Only re-renders on auth changes
  const { theme } = useTheme();            // Only re-renders on theme changes
  const { addNotification } = useNotification();
  const { staffEntries } = useData();
  
  // ...
}
```

### Backward Compatibility

For legacy code using `useAppContext()`:

```javascript
// Still works! (compatibility layer)
import { useAppContext } from '../hooks/useAppContext';

function LegacyComponent() {
  const { currentUser, theme, addNotification, staffEntries } = useAppContext();
  // Returns merged data from all 4 contexts
}
```

---

## 🏗️ Build & Deployment {#build--deployment}

### Development Build

```bash
pnpm dev
# → Vite dev server at http://localhost:5173
# → Hot Module Replacement (HMR)
# → Uses mock data (USE_MOCK_DATA = true)
```

### Production Build

```bash
pnpm build
# → Outputs to: dist/index.html (single file!)
# → Includes: HTML + CSS + JS (all inlined)
# → No external dependencies
# → Ready to upload to Dataverse
```

### Build Process Flow

```
1. Run: pnpm build
   ↓
2. Auto-increment version (bump-version.js)
   v1.0.305 → v1.0.306
   ↓
3. Vite builds app
   - Tree-shake unused code
   - Minify JS/CSS
   - Bundle all assets
   ↓
4. vite-plugin-singlefile
   - Inline all CSS
   - Inline all JS
   - Create single HTML file
   ↓
5. Output: dist/index.html (one file, ~800KB)
   ↓
6. Upload to Dataverse
   - As web resource: ldc_portal.html
   - Reference in Power Apps
```

### Deployment to Dataverse

**Manual Steps:**
1. Build: `pnpm build`
2. Open Power Apps (make.powerapps.com)
3. Navigate to solution
4. Add web resource (or update existing)
5. Upload `dist/index.html`
6. Publish customizations
7. Open form → Add web resource to form

**Automated (Future):**
- GitHub Actions CI/CD (planned)
- Automatic deployment on merge to main

---

## 🔐 Security Model {#security-model}

### Role-Based Access Control (RBAC)

**3 Levels of Protection:**

1. **Route-Level** (entire page)
```javascript
// Wrap entire page with HOC
const ProtectedStaffManagement = withRoleAccess(
  StaffManagement,
  ['Supervisor', 'Developer'] // Only these roles can access
);
```

2. **Component-Level** (UI elements)
```javascript
// Conditional rendering
{canAccessAdminPages(currentUser, staffData) && (
  <AdminPanel />
)}
```

3. **Action-Level** (operations)
```javascript
// Before dangerous operations
async function deleteEntry(id) {
  if (!canAccessAdminPages(currentUser, staffData)) {
    throw new Error('Insufficient permissions');
  }
  await CentralizedDataManager.deleteStaffEntry(id);
}
```

---

## 🎨 Styling System {#styling-system}

### CSS Architecture

```
index.css (571 lines)
├── CSS Variables (40+ variables)
│   --color-primary: #3b82f6
│   --color-bg: #f9fafb
│   --spacing-sm: 0.5rem
│   └── ...
├── Dark Mode Support
│   .dark { ... } (113 lines)
├── Global Resets
├── Tailwind Imports
└── Custom Animations
```

### Component Styling

**Pattern:** CSS Modules for complex components

```javascript
// SearchableDropdown/SearchableDropdown.jsx
import styles from './SearchableDropdown.module.css';

<div className={styles.dropdown}>
  <input className={styles.input} />
</div>
```

**Tailwind:** For simple/utility styling

```javascript
<button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded">
  Save
</button>
```

---

## 📊 Charts & Visualization {#charts--visualization}

### ECharts Theme

```javascript
// src/theme/charts.js
export const portalTheme = {
  color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
  backgroundColor: 'transparent',
  // ... 80+ lines of theme config
};

// Usage in components
import { portalTheme } from '../theme';

const chart = echarts.init(chartRef.current);
chart.setOption({ ...portalTheme, ...chartOptions });
```

---

## 🧪 Testing Strategy {#testing-strategy}

### Current State
- ✅ Manual testing in development
- ✅ Pre-push build check (Husky hook)
- ⚠️ Automated tests (planned)

### Planned Improvements
- Vitest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests

---

## ⚡ Performance Optimizations {#performance-optimizations}

### Implemented:
1. **Multi-context architecture** (70-95% fewer re-renders)
2. **Optimistic updates** (instant UI feedback)
3. **Lazy loading** (route-based code splitting - planned)
4. **Memoization** (`useMemo`, `useCallback` for expensive ops)
5. **Choice field caching** (load once, use everywhere)

### For Large Datasets (500k+ records):
1. **Server-side pagination** (fetch 25 at a time)
2. **Debounced search** (reduce API calls)
3. **Virtual scrolling** (render only visible rows)
4. **Incremental refresh** (update changed records only)

---

## 🚀 Getting Started (5-Minute Setup) {#getting-started}

### For New Project:

1. **Copy entire folder**
   ```bash
   cp -r RFHL_Portals_Baseline/ MyNewApp/
   cd MyNewApp/
   ```

2. **Update config** (ONE LINE!)
   ```javascript
   // configs/app.config.js
   export const PREFIX = "mynewapp_"; // Change this!
   ```

3. **Install dependencies**
   ```bash
   pnpm install
   ```

4. **Run dev server**
   ```bash
   pnpm dev
   ```

5. **Build for production**
   ```bash
   pnpm build
   # Upload dist/index.html to Dataverse
   ```

**That's it!** Entire app now uses `mynewapp_` prefix.

---

## 📚 Key Architectural Decisions {#key-decisions}

### ADR-015: Remove Packages System
- **Decision:** Simple copy-and-customize (not npm packages)
- **Why:** Simpler, faster, no versioning headaches
- **Impact:** Each app is self-contained

### ADR-016: Multi-Context Architecture
- **Decision:** Split into 4 focused contexts
- **Why:** Better performance (fewer re-renders)
- **Impact:** 70-95% reduction in unnecessary re-renders

### Config-Driven Development
- **Decision:** ALL settings in configs/app.config.js
- **Why:** Change prefix once, entire app updates
- **Impact:** 5-minute new project setup

### PAC-Free Approach
- **Decision:** Use Xrm.WebApi directly (no Power Apps CLI)
- **Why:** Simpler, fewer dependencies, easier to understand
- **Impact:** All Dataverse calls in services/

---

## 🔄 Data Transformation Patterns {#data-transformation}

### Choice Fields (Critical!)

```javascript
// Dataverse stores integers
{ ldc_territory: 126480000 }

// UI uses labels
{ territory: "North" }

// Conversion happens in services/
// Read: integer → label
// Write: label → integer
```

### Date Handling

```javascript
// Dataverse: UTC ISO string
"2025-10-11T18:30:00Z"

// UI: Local timezone
"Oct 11, 2025 2:30 PM"
```

### Empty Values

```javascript
// UI: Empty string
formData = { name: "" }

// Dataverse: null
dataverseData = { ldc_name: null }
```

---

## 🛠️ Development Workflow {#development-workflow}

### 1. Start Development
```bash
pnpm dev
```

### 2. Make Changes
- Edit components in `src/components/`
- Edit pages in `src/pages/`
- Edit services in `src/services/`

### 3. Build Check
```bash
pnpm build
# Pre-push hook automatically runs this!
```

### 4. Commit
```bash
git add .
git commit -m "feat: add new feature"
# Husky pre-push hook runs build automatically
```

### 5. Deploy
```bash
pnpm build
# Upload dist/index.html to Dataverse
```

---

## 📖 Additional Resources {#resources}

### Within This Project:
- [Conventions & Patterns](.ai/conventions.md) - Naming, patterns, standards
- [Cursor Rules](.cursor/rules/) - AI behavior guidelines
- [Memory System](../memory/) - Project context & decisions
- [Documentation](../docs/) - Detailed guides & analyses

### External:
- [React 18 Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)
- [Dataverse Web API](https://learn.microsoft.com/power-apps/developer/data-platform/webapi/overview)
- [ECharts Docs](https://echarts.apache.org/)

---

## 🎯 Summary {#summary}

### What This System Is:
- ✅ Simple, self-contained React app
- ✅ Config-driven (change one line, entire app updates)
- ✅ Copy-and-customize approach (5 minutes to new project)
- ✅ Builds to single HTML file (Dataverse-ready)
- ✅ Multi-context state (optimized performance)
- ✅ Comprehensive audit trail
- ✅ Role-based access control
- ✅ Mock data for local development

### What This System Is NOT:
- ❌ NOT a monorepo
- ❌ NOT an npm package system
- ❌ NOT a framework or library
- ❌ NOT using `@rfhl/*` packages (removed in ADR-015)

### Key Principles:
1. **Config-driven** - NEVER hardcode values
2. **Audit everything** - Comprehensive logging
3. **RBAC everywhere** - Security-first
4. **AI-optimized** - Clear structure, Cursor rules
5. **PAC-free** - Xrm.WebApi only
6. **Simple** - Copy & customize, not packages

---

**Last Updated:** October 11, 2025  
**Version:** 1.0.306  
**Status:** 98% Complete - Production Ready

