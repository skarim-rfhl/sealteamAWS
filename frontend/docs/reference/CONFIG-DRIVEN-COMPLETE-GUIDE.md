# Config-Driven Architecture - Complete Guide

**Purpose:** Comprehensive guide to the config-driven baseline architecture  
**For:** AI systems, developers building new portals from this baseline  
**Last Updated:** 2025-10-11  
**Status:** ✅ Production-Ready Reference

---

## 🎯 THE PRIMARY GOAL

**This is a BASELINE PROJECT for creating new Dataverse portals in 5 minutes.**

**Can you copy this folder, change ONE config line, and have a working portal?**

**EVERYTHING must be config-driven:**
- ✅ Table names → config
- ✅ Field names → config
- ✅ Colors, branding → config
- ✅ Features, routes → config
- ✅ Page sizes, defaults → config
- ✅ Messages, labels → config
- ❌ **NEVER hardcode anything that varies between apps!**

---

## Quick Navigation

- [Core Concept](#core-concept)
- [Configuration Structure](#configuration-structure)
- [How to Rebrand in 5 Minutes](#how-to-rebrand-in-5-minutes)
- [Config Categories](#config-categories-deep-dive)
- [Common Patterns](#common-patterns--best-practices)
- [Troubleshooting](#troubleshooting)
- [Checklist](#before-committing-checklist)

---

## Core Concept

### What is Config-Driven Architecture?

**Definition:** ALL app-specific values live in `configs/` folder, NOT in code.

**Why:**
1. ✅ **Rebrand in minutes** - Change config, not code
2. ✅ **No code changes needed** - Non-developers can rebrand
3. ✅ **Consistent** - One source of truth
4. ✅ **Testable** - Swap configs for testing
5. ✅ **Maintainable** - Update one place, affects everywhere

### The Pattern

```
WRONG (Hardcoded):              CORRECT (Config-Driven):
─────────────────────           ────────────────────────
function getStaffTable() {      import config from '../configs';
  return 'sk_staff_entries';    
}                               function getStaffTable() {
                                  return config.tables.staffEntry;
                                }

Entries page:                   Entries page:
const PAGE_SIZE = 25;           import config from '../configs';
                                const PAGE_SIZE = config.visual.pagination.defaultPageSize;
```

---

## Configuration Structure

### Folder Organization

```
configs/
├─ index.js                    ← MAIN ENTRY POINT (exports everything)
├─ core/                       ← App identity & environment
│  ├─ company.js              ← Company info (name, domain, contact)
│  ├─ environment.js          ← Environment config (dev/prod)
│  └─ identity.js             ← App identity (name, prefix, version)
├─ business/                   ← Business logic configuration
│  ├─ audit.js                ← Audit trail settings
│  ├─ autoPopulate.js         ← Auto-population rules
│  ├─ dateFiltering.js        ← Date filter presets
│  ├─ features.js             ← Feature flags
│  └─ rbac.js                 ← Role-based access control
├─ schema/                     ← Dataverse schema
│  ├─ dataverseSchema.js      ← Complete schema
│  ├─ fields/                 ← Field definitions
│  │  ├─ auditTrail.js
│  │  ├─ staffEntry.js
│  │  └─ staffManagement.js
│  ├─ relationships.js        ← Entity relationships
│  └─ tables.js               ← Table names
├─ visual/                     ← UI/UX configuration
│  ├─ branding.js             ← Colors, logo, theme
│  ├─ colors.js               ← Color palette
│  ├─ kpi.js                  ← KPI card colors
│  ├─ pagination.js           ← Page sizes
│  ├─ messages.js             ← UI messages
│  └─ chartDefaults.js        ← Chart configuration
├─ integration/                ← External integrations
│  ├─ powerApps.js            ← Power Apps config
│  └─ routes.js               ← Application routes
└─ forms/                      ← Form configurations
   ├─ staffEntryForm.js       ← Entry form structure
   └─ staffManagementForm.js  ← Staff form structure
```

### The Main Export (`configs/index.js`)

**This is the SINGLE import point for all config:**

```javascript
import config from '../configs';

// Access ANY config:
config.appName                    // "LDC Portal"
config.tables.staffEntry          // "sk_staff_entries"
config.colors.primary             // "#3b82f6"
config.visual.pagination.defaultPageSize  // 25
config.features.audit             // true
```

**NEVER import individual config files - always use `configs/index.js`!**

---

## How to Rebrand in 5 Minutes

### Example: Copy Baseline → Create ATS Portal

```bash
# 1. Copy the baseline
cp -r RFHL_Portals_Baseline My_ATS_Portal
cd My_ATS_Portal

# 2. Edit configs/core/identity.js (ONE FILE!)
```

```javascript
// configs/core/identity.js
export default {
  // Change these 4 values:
  appName: 'ATS Portal',                    // Was: "LDC Portal"
  appDescription: 'Applicant Tracking System',  // Was: "Loan Documentation Center"
  prefix: 'ats_',                           // Was: "sk_"
  version: '1.0.0'
};
```

```bash
# 3. Update table names (configs/schema/tables.js)
```

```javascript
// configs/schema/tables.js
export default {
  staffEntry: 'ats_applications',       // Was: 'sk_staff_entries'
  staffManagement: 'ats_recruiters',    // Was: 'sk_staff_management'
  auditTrail: 'ats_audittrail'         // Was: 'sk_ldcaudittrail'
};
```

```bash
# 4. Update branding (configs/visual/branding.js)
```

```javascript
// configs/visual/branding.js
export default {
  primaryColor: '#10b981',   // Green for ATS
  companyName: 'HR Solutions Inc.',
  logo: '/assets/ats-logo.svg'
};
```

```bash
# 5. Done! Run it:
pnpm install
pnpm dev
```

**Result:** Fully branded ATS portal in 5 minutes! 🎉

---

## Config Categories (Deep Dive)

### 1. Core Configuration

**Location:** `configs/core/`

#### `identity.js` - App Identity

```javascript
export default {
  appName: 'LDC Portal',                    // Display name
  appDescription: 'Loan Documentation Center',
  prefix: 'sk_',                            // Dataverse prefix
  version: '1.0.306',                       // SemVer
  
  // Used for:
  // - Page titles
  // - Dataverse table/field prefix validation
  // - About page
  // - Browser tab title
};
```

**When to change:**
- Creating new portal from baseline
- Rebranding for new client
- Updating app version

#### `company.js` - Company Information

```javascript
export default {
  name: 'RFHL',
  fullName: 'Republic Financial Holdings Limited',
  emailDomain: 'rfhl.com',
  website: 'https://www.rfhl.com',
  supportEmail: 'support@rfhl.com',
  
  // Used for:
  // - Footer
  // - Email generation (for staff without email)
  // - Support links
};
```

#### `environment.js` - Environment Config

```javascript
export default {
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  apiBaseUrl: import.meta.env.VITE_API_URL,
  
  // Feature flags per environment
  devOnlyFeatures: {
    showDebugInfo: true,
    mockDataToggle: true
  }
};
```

---

### 2. Schema Configuration

**Location:** `configs/schema/`

**⚠️ CRITICAL:** This is how Dataverse fields are mapped to app fields!

#### `tables.js` - Table Name Mapping

```javascript
export default {
  staffEntry: 'sk_staff_entries',
  staffManagement: 'sk_staff_management',
  auditTrail: 'sk_ldcaudittrail'
};
```

**Used everywhere data is fetched/saved!**

#### `fields/staffEntry.js` - Field Mappings

```javascript
export default {
  // Maps app field name → Dataverse field name
  id: 'sk_staff_entryid',
  staffName: 'sk_Staff_Name',           // Lookup field
  date: 'sk_date',
  function: 'sk_function',              // Choice field
  territory: 'sk_territory',            // Choice field
  customerName: 'sk_customername',
  amount: 'sk_amount',
  
  // Used by:
  // - EntryDataManager (CRUD operations)
  // - DataTransformers (data mapping)
  // - All pages displaying entry data
};
```

**⚠️ If you add a Dataverse field, add it here FIRST!**

#### `relationships.js` - Entity Relationships

```javascript
export default {
  staffEntry: {
    staffManagement: {
      field: 'sk_Staff_Name',                    // Lookup field
      referencedTable: 'sk_staff_management',
      referencedField: 'sk_staff_managementid',
      type: 'N:1'  // Many entries → One staff member
    }
  }
};
```

---

### 3. Business Logic Configuration

**Location:** `configs/business/`

#### `features.js` - Feature Flags

```javascript
export default {
  audit: true,              // Enable audit trail
  rbac: true,               // Role-based access control
  darkMode: true,           // Dark mode toggle
  charts: true,             // Dashboard charts
  exportData: false,        // CSV/Excel export (coming soon)
  advancedSearch: false,    // Advanced search filters (coming soon)
  
  // Toggle features without code changes!
  // Wrap features in code:
  // if (config.features.audit) { ... }
};
```

#### `rbac.js` - Role Definitions

```javascript
export default {
  roles: {
    admin: {
      label: 'Administrator',
      value: 126480000,
      permissions: ['read', 'create', 'update', 'delete', 'audit']
    },
    manager: {
      label: 'Manager',
      value: 126480001,
      permissions: ['read', 'create', 'update', 'audit']
    },
    clerical: {
      label: 'Clerical',
      value: 126480002,
      permissions: ['read', 'create']  // Cannot edit/delete
    }
  },
  
  // Used by:
  // - withRoleAccess HOC
  // - Route guards
  // - Button visibility
};
```

#### `dateFiltering.js` - Date Filter Presets

```javascript
export default {
  defaultDateField: 'date',  // User input date (NOT 'createdOn'!)
  
  presets: {
    today: {
      label: 'Today',
      getValue: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return { start: today, end: new Date() };
      }
    },
    thisMonth: {
      label: 'This Month',
      getValue: () => { /* ... */ }
    }
    // ... more presets
  }
};
```

---

### 4. Visual Configuration

**Location:** `configs/visual/`

#### `branding.js` - Brand Colors & Assets

```javascript
export default {
  primaryColor: '#3b82f6',      // Blue
  accentColor: '#8b5cf6',       // Purple
  successColor: '#10b981',      // Green
  warningColor: '#f59e0b',      // Amber
  dangerColor: '#ef4444',       // Red
  
  logo: '/rfhl_logo.svg',
  favicon: '/rfhl_logo.svg',
  
  // Used by:
  // - Tailwind config
  // - Theme system
  // - Component colors
};
```

#### `pagination.js` - Pagination Defaults

```javascript
export default {
  defaultPageSize: 25,
  pageSizeOptions: [10, 25, 50, 100],
  
  // Used by:
  // - DataTable component
  // - Entries page
  // - Staff Management page
};
```

#### `messages.js` - UI Messages

```javascript
export default {
  emptyStates: {
    noEntries: 'No entries found',
    noStaff: 'No staff members found',
    noResults: 'No results match your search'
  },
  
  loading: {
    entries: 'Loading entries...',
    staff: 'Loading staff...'
  },
  
  errors: {
    loadFailed: 'Failed to load data',
    saveFailed: 'Failed to save changes'
  }
  
  // Used by:
  // - EmptyState component
  // - LoadingScreen component
  // - Error boundaries
};
```

#### `chartDefaults.js` - Chart Configuration

```javascript
export default {
  showDataZoom: true,
  fontSize: 16,
  labelRotation: 45,
  colors: ['#3b82f6', '#8b5cf6', '#10b981'],
  
  // Used by:
  // - BaseChart component
  // - All chart components
};
```

---

### 5. Form Configuration

**Location:** `configs/forms/`

#### `staffEntryForm.js` - Entry Form Structure

**Purpose:** Define form fields once, use in Add & Edit pages

```javascript
export default {
  sections: [
    {
      title: 'Basic Information',
      fields: [
        {
          name: 'staffName',
          label: 'Staff Member',
          type: 'searchableDropdown',
          required: true,
          source: 'staffData'  // Where to get options
        },
        {
          name: 'date',
          label: 'Date',
          type: 'date',
          required: true,
          disabled: false  // Can override per page
        }
      ]
    },
    {
      title: 'Work Classification',
      fields: [
        {
          name: 'function',
          label: 'Function',
          type: 'searchableDropdown',
          required: true,
          source: 'functionChoices'
        }
        // ... more fields
      ]
    }
  ],
  
  // Used by:
  // - AddEntry page
  // - EditEntry page
  // - Form validation
};
```

**Benefits:**
- ✅ Change form structure once, updates both Add & Edit
- ✅ Consistent validation rules
- ✅ Easy to add/remove fields
- ✅ No code changes needed for form updates

---

## Common Patterns & Best Practices

### Pattern 1: Accessing Config

```javascript
// ❌ WRONG - Import individual config
import tables from '../configs/schema/tables.js';
const table = tables.staffEntry;

// ✅ CORRECT - Import from index
import config from '../configs';
const table = config.tables.staffEntry;
```

**Why:** Single import, cleaner code, easier refactoring

---

### Pattern 2: Adding New Config Value

**Example:** Add a new pagination option

```javascript
// 1. Add to config file
// configs/visual/pagination.js
export default {
  defaultPageSize: 25,
  pageSizeOptions: [10, 25, 50, 100, 200],  // ← Added 200
  maxRecordsPerPage: 200  // ← New config
};

// 2. Update index.js (if new config file)
// configs/index.js
import pagination from './visual/pagination.js';
export default {
  // ... other config
  visual: {
    pagination,
    // ... other visual config
  }
};

// 3. Use in code
import config from '../configs';
const maxRecords = config.visual.pagination.maxRecordsPerPage;
```

---

### Pattern 3: Feature Flags

```javascript
// Wrap features behind flags
import config from '../configs';

function MyComponent() {
  return (
    <div>
      {/* Always visible */}
      <BasicFeature />
      
      {/* Conditional feature */}
      {config.features.advancedSearch && (
        <AdvancedSearchPanel />
      )}
      
      {/* Environment-specific */}
      {config.environment.isDevelopment && (
        <DebugPanel />
      )}
    </div>
  );
}
```

---

### Pattern 4: Form Configuration

```javascript
// ❌ WRONG - Duplicate form structure in Add & Edit pages
// AddEntry.jsx - 200 lines of form fields
// EditEntry.jsx - 200 lines of SAME form fields

// ✅ CORRECT - Define once, use twice
import config from '../configs';

function AddEntry() {
  return (
    <Form>
      {config.forms.staffEntry.sections.map(section => (
        <FormSection key={section.title} title={section.title}>
          {section.fields.map(field => (
            <FormField key={field.name} {...field} />
          ))}
        </FormSection>
      ))}
    </Form>
  );
}

// EditEntry.jsx - Same structure, just different submit handler!
```

---

## Troubleshooting

### Issue: Config value undefined

**Symptom:**
```javascript
console.log(config.tables.staffEntry);  // undefined
```

**Causes & Fixes:**

**1. Config not exported from index.js**
```javascript
// configs/index.js
import tables from './schema/tables.js';

export default {
  // ❌ Missing 'tables' export
  company: companyConfig,
  // ...
};

// ✅ FIX: Add to export
export default {
  tables,  // ← Add this
  company: companyConfig,
};
```

**2. Wrong import path**
```javascript
// ❌ WRONG
import config from './configs/index.js';  // Relative path wrong

// ✅ CORRECT
import config from '../configs/index.js';  // or
import config from '../../configs/index.js';  // Depends on file location
```

**3. Circular dependency**
```javascript
// ❌ Config file importing from code that imports config
// configs/myConfig.js
import { myFunction } from '../src/utils/helpers.js';
// BUT helpers.js imports config → CIRCULAR!

// ✅ FIX: Move function to config or break dependency
```

---

### Issue: Changes not reflecting

**Symptom:** Changed config value but app still shows old value

**Causes & Fixes:**

**1. Cached in browser**
```bash
# Clear browser cache (Ctrl + Shift + R)
# Or hard refresh (Ctrl + F5)
```

**2. Dev server not reloaded**
```bash
# Restart dev server
pnpm dev
```

**3. Config imported once and cached**
```javascript
// ❌ BAD - Config cached at module load
const PAGE_SIZE = config.visual.pagination.defaultPageSize;

export function MyComponent() {
  return <div>{PAGE_SIZE}</div>;  // Won't update!
}

// ✅ GOOD - Read config when needed
export function MyComponent() {
  const pageSize = config.visual.pagination.defaultPageSize;
  return <div>{pageSize}</div>;  // Updates dynamically
}
```

---

### Issue: Hardcoded values found in code

**How to find:**
```bash
# Search for common hardcoded patterns
grep -r "sk_staff" src/         # Dataverse field names
grep -r "126480" src/           # Choice field values
grep -r "#3b82f6" src/          # Color codes
grep -r "25" src/pages/         # Magic numbers (page sizes)
```

**How to fix:**
1. Add value to appropriate config file
2. Update `configs/index.js` if new file
3. Replace hardcoded value with `config.x.y.z`
4. Test thoroughly
5. Commit with message: "refactor: move X to config"

---

## Before Committing Checklist

### Adding Config-Driven Fields

**For adding new fields that are config-driven:**

- **Complete Guide:** `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`
- **Quick Reference:** `docs/reference/FIELD-ADDITION-QUICK-REF.md`

**Ensure fields are config-driven:**
- [ ] Field defined in `configs/schema/fields/[entity].js`
- [ ] Field mapped in `configs/schema/dataverseSchema.js`
- [ ] Field accessed via `config.fields.[entity].[fieldName]`
- [ ] No hardcoded field names in components
- [ ] Field follows naming conventions
- [ ] Field has proper metadata (displayName, type, etc.)

**Example:**
```javascript
// ✅ CORRECT - Config-driven
const fieldConfig = config.fields.staffEntry.supervisor1Name;
const fieldValue = entry[fieldConfig.logicalName];

// ❌ WRONG - Hardcoded
const fieldValue = entry.sk_sup1name;
```

### Adding New Feature

- [ ] No hardcoded table names (use `config.tables.x`)
- [ ] No hardcoded field names (use `config.fields.x.y`)
- [ ] No hardcoded colors (use `config.colors.x`)
- [ ] No hardcoded messages (use `config.messages.x`)
- [ ] No magic numbers (use `config.visual.x`)
- [ ] Feature flag added if optional (use `config.features.x`)
- [ ] Config exported from `configs/index.js`
- [ ] Tested with different config values

### Creating New Portal from Baseline

- [ ] Updated `configs/core/identity.js`
- [ ] Updated `configs/core/company.js`
- [ ] Updated `configs/schema/tables.js`
- [ ] Updated `configs/visual/branding.js`
- [ ] Tested all pages load
- [ ] Tested CRUD operations work
- [ ] Tested with real Dataverse data

### Reviewing PR

- [ ] Grep for hardcoded values (patterns above)
- [ ] Check all new config in `configs/index.js`
- [ ] Verify config not duplicated
- [ ] Check for circular dependencies
- [ ] Test config changes don't break existing features

---

## Quick Reference

### Config Import Cheatsheet

```javascript
import config from '../configs';

// Core
config.appName
config.prefix
config.version
config.company.name
config.company.emailDomain

// Schema
config.tables.staffEntry
config.tables.staffManagement
config.fields.staffEntry.customerName
config.fields.staffManagement.position

// Business
config.features.audit
config.features.rbac
config.rbac.roles.admin.permissions
config.dateFiltering.defaultDateField

// Visual
config.colors.primary
config.colors.success
config.visual.pagination.defaultPageSize
config.visual.messages.emptyStates.noEntries
config.kpi.completed.iconBg

// Integration
config.routes.home
config.routes.entries
config.powerApps.hideNavBar
```

### Files to Check

| Config Type | File Path | What It Contains |
|-------------|-----------|------------------|
| App identity | `configs/core/identity.js` | Name, prefix, version |
| Company info | `configs/core/company.js` | Company details |
| Table names | `configs/schema/tables.js` | Dataverse table mappings |
| Field names | `configs/schema/fields/*.js` | Dataverse field mappings |
| Features | `configs/business/features.js` | Feature flags |
| RBAC | `configs/business/rbac.js` | Roles & permissions |
| Colors | `configs/visual/branding.js` | Brand colors |
| UI messages | `configs/visual/messages.js` | All UI text |
| Pagination | `configs/visual/pagination.js` | Page sizes |

---

## Summary: Golden Rules

1. ✅ **NEVER hardcode** app-specific values in code
2. ✅ **ALWAYS import** from `configs/index.js` (not individual files)
3. ✅ **ADD new values** to appropriate config file
4. ✅ **EXPORT in index.js** if new config file created
5. ✅ **TEST with different** config values
6. ✅ **USE feature flags** for optional features
7. ✅ **DOCUMENT in config** with JSDoc comments
8. ✅ **GREP for hardcoded** values before committing

---

**Last Updated:** 2025-10-11  
**Maintained By:** Project Team  
**Related Docs:**
- `docs/reference/configuration-system.md` - Detailed config system
- `docs/guides/technical/config-driven.md` - Config-driven pattern guide
- `docs/reference/schema-driven.md` - Schema-driven approach

