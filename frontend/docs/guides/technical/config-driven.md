# Config-Driven Development

## Core Principle
**NEVER hardcode app-specific values in code. Use config files.**

---

## 📚 Need More Details?

**This guide gives you the pattern. For deeper info:**
- **Complete config system** → `docs/reference/configuration-system.md`
- **Schema-driven approach** → `docs/reference/schema-driven.md`
- **Field inventory** → `docs/reference/complete-field-inventory.md`

---

## What Goes in Config Files

### Required Settings
```javascript
export default {
  // App Identity
  appName: "LDC Portal",
  appDescription: "Loan Documentation Center - Rejections Tracking",
  appVersion: "1.0.0",
  
  // Dataverse
  publisherPrefix: "ldc_",
  solutionName: "LDCPortalSolution",
  
  // Branding
  branding: {
    primaryColor: "#3b82f6",
    accentColor: "#8b5cf6",
    logo: "/assets/ldc-logo.png",
    favicon: "/assets/ldc-favicon.ico",
    darkMode: true, // Enable dark mode toggle
  },
  
  // Tables (maps logical names to Dataverse tables)
  tables: {
    staffEntry: "ldc_staff_entry",
    auditTrail: "ldc_audittrail",
    staffManagement: "sk_staff_management", // Shared table
  },
  
  // Features (toggle functionality)
  features: {
    audit: true,
    rbac: true,
    export: true,
    charts: true,
    backgroundRefresh: true,
    refreshInterval: 300000, // 5 minutes in ms
  },
  
  // Routes (define navigation)
  routes: [
    { path: "/", component: "Dashboard", label: "Dashboard", roles: ["all"] },
    { path: "/entries", component: "Entries", label: "Entries", roles: ["all"] },
    { path: "/staff", component: "StaffManagement", label: "Staff", roles: ["Supervisor", "Developer"] },
    { path: "/charts", component: "Charts", label: "Charts", roles: ["all"] },
  ],
  
  // RBAC (role definitions)
  rbac: {
    roles: ["Clerical", "Supervisor", "Developer"],
    adminRoles: ["Supervisor", "Developer"],
    restrictedRoles: ["Clerical"], // Can't access staff management
  },
};
```

---

## Config File Locations

### Global Configs
```
configs/
├── ldc.config.js       # LDC Portal settings
├── ats.config.js       # ATS Scripts settings
├── ccu.config.js       # CCU settings
└── template.config.js  # Template for new apps
```

### App Config Loader
```javascript
// apps/ldc-portal/src/config.js
import ldcConfig from '../../../configs/ldc.config.js';
export default ldcConfig;

// Usage in app
import config from './config';
console.log(config.appName); // "LDC Portal"
```

---

## Using Config in Code

### ✅ CORRECT: Always use config
```javascript
import config from '@/config';

// App name
document.title = config.appName;

// Table names
const tableName = config.tables.staffEntry; // "ldc_staff_entry"
const result = await Xrm.WebApi.retrieveRecord(tableName, id);

// Branding
<div style={{ color: config.branding.primaryColor }}>
  {config.appName}
</div>

// Feature flags
{config.features.charts && <ChartsPage />}

// Routes
const routes = config.routes.map(route => (
  <Route key={route.path} path={route.path} element={<route.component />} />
));

// Publisher prefix (dynamic table names)
const fullTableName = `${config.publisherPrefix}staff_entry`;
```

### ❌ WRONG: Never hardcode
```javascript
// ❌ Hardcoded app name
document.title = "LDC Portal";

// ❌ Hardcoded table name
const result = await Xrm.WebApi.retrieveRecord("ldc_staff_entry", id);

// ❌ Hardcoded colors
<div style={{ color: "#3b82f6" }}>LDC Portal</div>

// ❌ Hardcoded feature check
{true && <ChartsPage />} // Should check config.features.charts

// ❌ Hardcoded routes
<Route path="/staff" element={<StaffManagement />} />
```

---

## Dynamic Table Names

### Pattern: Use Publisher Prefix
```javascript
import config from '@/config';

// ✅ CORRECT: Build table name from config
const getTableName = (logicalName) => {
  return config.tables[logicalName] || `${config.publisherPrefix}${logicalName}`;
};

// Usage
const staffEntryTable = getTableName('staffEntry'); // "ldc_staff_entry"
const auditTable = getTableName('auditTrail'); // "ldc_audittrail"

// In service
class DataService {
  constructor() {
    this.tableName = config.tables.staffEntry;
  }
  
  async getEntry(id) {
    return await Xrm.WebApi.retrieveRecord(this.tableName, id);
  }
}
```

---

## Feature Flags

### Toggle Features via Config
```javascript
import config from '@/config';

// ✅ CORRECT: Check feature flags
function App() {
  return (
    <div>
      {config.features.audit && <AuditTrail />}
      {config.features.charts && <ChartsPage />}
      {config.features.export && <ExportButton />}
    </div>
  );
}

// Background refresh
useEffect(() => {
  if (!config.features.backgroundRefresh) return;
  
  const interval = setInterval(() => {
    refreshData();
  }, config.features.refreshInterval);
  
  return () => clearInterval(interval);
}, []);
```

---

## RBAC via Config

### Define Roles in Config
```javascript
import config from '@/config';

// ✅ CORRECT: Use config roles
const isAdmin = config.rbac.adminRoles.includes(userRole);
const isRestricted = config.rbac.restrictedRoles.includes(userRole);

// Route protection
const ProtectedRoute = ({ children, requiredRoles }) => {
  const { currentUser } = useAppContext();
  
  const hasAccess = requiredRoles.includes('all') || 
                    requiredRoles.includes(currentUser.role);
  
  return hasAccess ? children : <AccessDenied />;
};

// Usage with config routes
{config.routes.map(route => (
  <Route
    key={route.path}
    path={route.path}
    element={
      <ProtectedRoute requiredRoles={route.roles}>
        <route.component />
      </ProtectedRoute>
    }
  />
))}
```

---

## Branding via Config

### Colors, Logos, Themes
```javascript
import config from '@/config';

// ✅ CORRECT: Use config branding
function Header() {
  return (
    <header style={{ backgroundColor: config.branding.primaryColor }}>
      <img src={config.branding.logo} alt={config.appName} />
      <h1>{config.appName}</h1>
    </header>
  );
}

// Tailwind config (generate from app config)
// tailwind.config.js
import config from './src/config';

export default {
  theme: {
    extend: {
      colors: {
        primary: config.branding.primaryColor,
        accent: config.branding.accentColor,
      },
    },
  },
};
```

---

## Environment-Specific Config

### Development vs Production
```javascript
// config.js
const isDev = import.meta.env.DEV;

export default {
  appName: "LDC Portal",
  
  // Environment-specific settings
  debug: isDev,
  apiTimeout: isDev ? 30000 : 10000,
  
  // Feature flags (can differ by env)
  features: {
    audit: true,
    debugPanel: isDev, // Only in dev
  },
};
```

---

## Config Validation

### Ensure Required Fields Exist
```javascript
// utils/validateConfig.js
export function validateConfig(config) {
  const required = [
    'appName',
    'publisherPrefix',
    'tables',
    'branding',
    'routes',
  ];
  
  for (const field of required) {
    if (!config[field]) {
      throw new Error(`Config missing required field: ${field}`);
    }
  }
  
  console.log('✅ Config validated');
}

// In main.jsx
import config from './config';
import { validateConfig } from './utils/validateConfig';

validateConfig(config);
```

---

## Creating New Apps

### Copy Template Config
```bash
# Copy template
cp configs/template.config.js configs/myapp.config.js

# Edit settings
# - Change appName
# - Change publisherPrefix
# - Update tables
# - Customize branding
# - Define routes

# Create app loader
# apps/myapp/src/config.js
import myappConfig from '../../../configs/myapp.config.js';
export default myappConfig;
```

---

## Summary

### DO:
- ✅ Put all app-specific values in config
- ✅ Import config in every file that needs it
- ✅ Use feature flags for optional functionality
- ✅ Define routes in config
- ✅ Use publisher prefix for table names

### DON'T:
- ❌ Hardcode app names, table names, colors
- ❌ Skip feature flag checks
- ❌ Hardcode routes in JSX
- ❌ Duplicate config values across files
- ❌ Forget to validate config on startup


