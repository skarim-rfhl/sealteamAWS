# Configs Folder - Clean & Minimal Structure 📁

> **Version:** 1.0.17  
> **Last Updated:** October 10, 2025  
> **Status:** ✅ Cleaned & Optimized!

---

## 🎯 **Purpose**

This folder contains **ONLY the active configuration files** used by the RFHL Portal Baseline application. All templates, references, and utilities have been moved to `docs/` for better organization.

---

## 📊 **Current Structure (24 Files - Modular!)**

```
configs/
├── index.js                   ⭐ MAIN ENTRY (import this!)
├── README.md                  Complete guide (you are here)
│
├── core/                      Core identity (3 files)
│   ├── identity.js            App prefix, name, version
│   ├── company.js             Company info
│   └── environment.js         Runtime detection
│
├── schema/                    Dataverse schema (7 files)
│   ├── tables.js              Table definitions
│   ├── fields/                Field metadata
│   │   ├── staffEntry.js      Staff entry fields + wizard metadata
│   │   ├── auditTrail.js      Audit trail fields
│   │   └── staffManagement.js Staff management fields
│   ├── dataverseSchema.js     OData queries
│   └── relationships.js       Table relationships
│
├── visual/                    Visual/UI (3 files)
│   ├── colors.js              All colors
│   ├── kpi.js                 KPI presets
│   └── branding.js            Logos, favicons
│
├── business/                  Business logic (5 files)
│   ├── features.js            Feature flags
│   ├── rbac.js                RBAC rules
│   ├── audit.js               Audit config
│   ├── dateFiltering.js       Date presets
│   └── autoPopulate.js        Auto-populate rules
│
├── integration/               External systems (2 files)
│   ├── routes.js              App routes
│   └── powerApps.js           Power Apps integration
│
└── builders/                  Tools (3 files)
    ├── schemaExporter.js      Export Dataverse JSON
    ├── validator.js           Validate configs
    └── test-import.js         Test imports
```

---

## 📋 **File Descriptions**

### **1. `app.config.js`** ⭐ **PRIMARY CONFIG**

**Used by:** 34+ files across the entire application

**Contains:**
- ✅ App identity (name, version, description, prefix)
- ✅ Company info (RFHL, email domain, branding)
- ✅ Colors (single source of truth for all JS colors)
- ✅ KPI color presets (Dashboard, Entries)
- ✅ Auto-populate rules (configurable business logic)
- ✅ Tables and field mappings
- ✅ RBAC configuration (roles, permissions)
- ✅ Audit configuration (fields to track)
- ✅ Date filtering configuration
- ✅ Power Apps integration settings
- ✅ Feature flags
- ✅ Routes

**When to use:**
```javascript
// Import in ANY component/page/service
import config from '../../configs/app.config.js';

// Access settings
const appName = config.appName;
const primaryColor = config.colors.primary;
const tableName = config.tables.staffEntry;
const fieldName = config.fields.staffEntry.name;
```

**How to rebrand:**
1. Change `PREFIX` on line 38
2. Update `appName` and `appDescription`
3. Optionally change colors in `config.colors`

---

### **2. `environment.js`** - Environment Detection

**Used by:** `AppContext.jsx`, services that need runtime detection

**Contains:**
- `isDataverseEnvironment()` - Check if running in Dataverse or local dev
- `getXrmWebApi()` - Get Xrm.WebApi instance
- `USE_MOCK_DATA` - Flag for mock vs real data
- `ENV_INFO` - Complete environment information

**When to use:**
```javascript
import { isDataverseEnvironment } from '../../configs/environment.js';

if (isDataverseEnvironment()) {
  // Use real Dataverse data
} else {
  // Use mock data for local development
}
```

**Purpose:** Switch between mock data (local dev) and real Dataverse data (production) automatically.

---

### **3. `dataverseSchema.js`** - Dataverse Field Mappings

**Used by:** `DataverseAPI.js`, `DataService.js`, `CentralizedDataManager.js`

**Contains:**
- `CONFIRMED_ENTITY_FIELDS` - All verified Dataverse fields
- `SAFE_SELECT_FIELDS` - Fields safe for OData `$select` queries
- `OPTION_SET_FIELDS` - Choice fields (return numeric values)
- `FORMATTED_VALUE_FIELDS` - Fields with formatted value annotations
- `buildSafeSelectQuery()` - Helper to build OData queries

**When to use:**
```javascript
import { SAFE_SELECT_FIELDS, buildSafeSelectQuery } from '../../configs/dataverseSchema.js';

// Build OData query
const query = `?$select=${SAFE_SELECT_FIELDS.join(',')}`;

// Or use helper
const selectClause = buildSafeSelectQuery(['name', 'date', 'territory']);
```

**Purpose:** Centralize field mappings for Dataverse API operations to prevent OData errors.

---

### **4. `staffManagementSchema.js`** - Staff Table Schema

**Used by:** `CentralizedDataManager.js`

**Contains:**
- `STAFF_MANAGEMENT_CONFIG` - Staff table configuration
- Field mappings for staff management table
- Relationship definitions (staff → entries)

**When to use:**
```javascript
import STAFF_MANAGEMENT_CONFIG from '../../configs/staffManagementSchema.js';

// Access staff table name
const tableName = STAFF_MANAGEMENT_CONFIG.tableName;

// Access staff fields
const nameField = STAFF_MANAGEMENT_CONFIG.fieldMappings.staffName;
```

**Purpose:** Manage staff table schema and relationships separately from main config.

---

## 📚 **Where Did Everything Go?**

### **Moved to `docs/templates/`:**
- ✅ `app.config.complete.js` - Complete 68-field reference documentation
- ✅ `template.config.js` - Template for creating new apps

### **Moved to `docs/reference/`:**
- ✅ `dataverse-field-types.js` - Dataverse type definitions
- ✅ `theme.config.js` - Extended theme reference (unused)

### **Deleted (Unused Utilities):**
- ❌ `config-builder.js` - Programmatic config builder (never used)
- ❌ `setup-wizard.js` - Interactive setup wizard (never used)
- ❌ `test.config.js` - One-off test script (no longer needed)
- ❌ `schema.config.js` - Redundant with `app.config.js`

---

## 🎯 **Quick Start Guide**

### **For Developers:**

**1. Import the unified config:**
```javascript
// Import unified config (backward compatible!)
import config from '../../configs/index.js';

// Or import specific modules (tree-shakable!)
import { colors, kpi, tables } from '../../configs/index.js';
```

**2. Use settings:**
```javascript
// App info
console.log(config.appName);           // "LDC Portal"
console.log(config.prefix);            // "sk_"

// Colors (from unified or direct import)
const primaryColor = config.colors.primary;    // "#1e99c6"
const kpiColors = config.kpi.completed;        // { iconBg, icon, value }

// Tables & Fields
const tableName = config.tables.staffEntry;    // "sk_staff_entry"
const dateField = config.fields.staffEntry.date; // "sk_date"

// Features
if (config.features.audit) {
  // Enable audit logging
}
```

**3. Check environment:**
```javascript
import { isDataverseEnvironment } from '../../configs/index.js';

if (isDataverseEnvironment()) {
  // Production (Dataverse)
} else {
  // Development (Mock data)
}
```

**4. Access field metadata (for wizard/schema export):**
```javascript
import { fieldMetadata } from '../../configs/index.js';

// Get complete field definition with wizard metadata
const nameField = fieldMetadata.staffEntry.name;
console.log(nameField.wizardLabel);  // "Entry Name"
console.log(nameField.wizardHint);   // "Auto-generated identifier..."
console.log(nameField.dataverseType); // "StringAttributeMetadata"
```

---

### **For Rebranding:**

**Goal:** Create "ATS Portal" from "LDC Portal" baseline

**Step 1: Update `app.config.js`** (5 minutes)
```javascript
// Line 38: Change prefix
const PREFIX = "atsp_";  // Was: "sk_"

// Lines 57-58: Change app info
appName: "ATS Portal",
appDescription: "Application Tracking System",

// Optional: Change colors
colors: {
  primary: "#your-color",  // Your brand color
  ...
}
```

**Step 2: Deploy!**
- Everything updates automatically
- Zero code changes needed
- Perfect rebranding in 5 minutes

---

## 🔍 **How to Find Things**

| What You Need | Where to Look |
|---------------|---------------|
| App name, version, prefix | `app.config.js` lines 57-62 |
| Colors (JS/ECharts) | `app.config.js` lines 319-358 |
| KPI colors | `app.config.js` lines 363-419 |
| Auto-populate rules | `app.config.js` lines 424-458 |
| Tables & fields | `app.config.js` lines 66-125 |
| RBAC configuration | `app.config.js` lines 482-495 |
| Audit configuration | `app.config.js` lines 497-520 |
| Date filtering | `app.config.js` lines 558-611 |
| Environment detection | `environment.js` |
| OData field lists | `dataverseSchema.js` |
| Staff relationships | `staffManagementSchema.js` |
| Config templates | `docs/templates/` |
| Type definitions | `docs/reference/` |

---

## ✅ **Benefits of This Structure**

### **Before Cleanup:**
```
❌ 12 config files (confusing!)
❌ Duplicated colors in 3 places
❌ Unclear which file to use
❌ Templates mixed with active configs
❌ Unused utilities cluttering folder
```

### **After Cleanup:**
```
✅ 4 active config files (clear purpose!)
✅ Single source of truth for colors
✅ Clear separation: active vs templates vs reference
✅ Easy to understand and maintain
✅ Fast to navigate
```

---

## 🚀 **Import Patterns**

### **Components:**
```javascript
// From src/components/
import config from '../../configs/app.config.js';
import { isDataverseEnvironment } from '../../configs/environment.js';
```

### **Pages:**
```javascript
// From src/pages/
import config from '../../configs/app.config.js';
import { isDataverseEnvironment } from '../../configs/environment.js';
```

### **Services:**
```javascript
// From src/services/
import config from '../../configs/app.config.js';
import { SAFE_SELECT_FIELDS } from '../../configs/dataverseSchema.js';
import STAFF_MANAGEMENT_CONFIG from '../../configs/staffManagementSchema.js';
```

---

## 📖 **Additional Resources**

- **Complete Config Guide:** `docs/guides/technical/config-driven.md`
- **Field Reference:** `docs/templates/app.config.complete.js`
- **Template for New Apps:** `docs/templates/template.config.js`
- **Type Definitions:** `docs/reference/dataverse-field-types.js`
- **Rebranding Guide:** `docs/guides/setup/BASELINE-REUSE-GUIDE.md`

---

## 🎉 **Summary**

**This folder contains ONLY what's actively used.**

- ⭐ **`app.config.js`** - Main config (import everywhere)
- 🌍 **`environment.js`** - Runtime detection
- 📊 **`dataverseSchema.js`** - OData queries
- 👥 **`staffManagementSchema.js`** - Staff relationships

**Everything else moved to `docs/` for organization.**

**Result:** Clean, minimal, easy to understand! 🚀

