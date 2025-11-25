# 🎨 RFHL Portal - System Flow Diagrams

## 📊 **COMPLETE SYSTEM OVERVIEW**

```
┌───────────────────────────────────────────────────────────────────┐
│                     DEVELOPER WORKFLOW                             │
└───────────────────────────────────────────────────────────────────┘
                                │
                                ↓
        ┌───────────────────────────────────────┐
        │   Open CMS: http://localhost:3002     │
        │   • Visual configuration editor        │
        │   • Edit choice fields                │
        │   • Manage relationships              │
        │   • Configure business rules          │
        └───────────────────────────────────────┘
                                │
                                ↓
        ┌───────────────────────────────────────┐
        │   ConfigService + ConfigParser        │
        │   • Reads configs/ JavaScript files   │
        │   • Extracts choice options          │
        │   • Extracts relationships           │
        │   • Serves via REST API              │
        └───────────────────────────────────────┘
                                │
                                ↓
        ┌───────────────────────────────────────┐
        │   configs/ (Single Source of Truth)   │
        │   • choiceFieldOptions.js: 147 options│
        │   • relationshipMappings.js: 3 maps  │
        │   • fields/: Complete metadata       │
        │   • All JavaScript modules           │
        └───────────────────────────────────────┘
                                │
                                ↓
        ┌───────────────────────────────────────┐
        │   SyncEngine (Auto-Synchronization)   │
        │   • Watches configs/ for changes      │
        │   • Detects schema modifications     │
        │   • Triggers MockDataGenerator       │
        │   • No manual intervention needed    │
        └───────────────────────────────────────┘
                                │
                                ↓
        ┌───────────────────────────────────────┐
        │   MockDataGenerator                   │
        │   • Reads updated schema from configs/│
        │   • Generates realistic entities     │
        │   • Respects relationships           │
        │   • Writes to src/database/          │
        └───────────────────────────────────────┘
                                │
                                ↓
        ┌───────────────────────────────────────┐
        │   src/database/ (Auto-Generated)      │
        │   • choiceFields/: Synced from configs│
        │   • relationships/: Synced from configs│
        │   • entities/: Generated mock records│
        │   • Perfect Dataverse mirror         │
        └───────────────────────────────────────┘
                                │
                                ↓
        ┌───────────────────────────────────────┐
        │   Main Application (src/)             │
        │   • UnifiedDataService auto-detects  │
        │   • Local: MockDataService           │
        │   • Production: DataService          │
        │   • Same code, works everywhere!     │
        └───────────────────────────────────────┘
```

---

## 🔄 **CONFIGURATION SYNC FLOW**

```
Step 1: Developer Edits Config
┌──────────────────────────────┐
│ CMS UI: Edit choice field    │
│ Add new option: "New Branch" │
└──────────────────────────────┘
              ↓
Step 2: ConfigService Writes
┌──────────────────────────────┐
│ Update choiceFieldOptions.js │
│ Add: {value: 999, label: "New Branch"}│
└──────────────────────────────┘
              ↓
Step 3: SyncEngine Detects
┌──────────────────────────────┐
│ File watcher triggers        │
│ Detects: choiceFieldOptions.js changed│
│ Analysis: Schema modification│
└──────────────────────────────┘
              ↓
Step 4: Auto-Regeneration
┌──────────────────────────────┐
│ MockDataGenerator runs       │
│ Reads new schema            │
│ Generates updated entities  │
│ Includes "New Branch" option│
└──────────────────────────────┘
              ↓
Step 5: Database Updated
┌──────────────────────────────┐
│ src/database/ regenerated    │
│ New records include new branch│
│ All relationships updated   │
└──────────────────────────────┘
              ↓
Step 6: App Sees Changes
┌──────────────────────────────┐
│ Main app re-imports database │
│ Dropdowns show "New Branch"  │
│ Forms include new option    │
│ Everything just works!      │
└──────────────────────────────┘
```

---

## 🌐 **UNIFIED DATA SERVICE FLOW**

```
Component Needs Data
        │
        ↓
┌────────────────────────┐
│  new UnifiedDataService()│
└────────────────────────┘
        │
        ↓
┌────────────────────────┐
│  Detect Environment?   │
└────────────────────────┘
        │
        ├──────────────────────────┬──────────────────────────┐
        ↓                          ↓                          ↓
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ Has Xrm.WebApi?  │    │ VITE_USE_MOCK?  │    │  Default?        │
│ (PowerApps)      │    │ (env variable)   │    │  (local dev)     │
└──────────────────┘    └──────────────────┘    └──────────────────┘
        │                          │                          │
        ↓                          ↓                          ↓
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ Use DataService  │    │ Use MockDataService│  │ Use MockDataService│
│ (Real Dataverse) │    │ (Local Database) │    │ (Local Database) │
└──────────────────┘    └──────────────────┘    └──────────────────┘
        │                          │                          │
        └──────────────────────────┴──────────────────────────┘
                                   ↓
        ┌──────────────────────────────────────────┐
        │     Same API Surface:                    │
        │  - getAll(entityName)                   │
        │  - getById(entityName, id)              │
        │  - create(entityName, data)             │
        │  - update(entityName, id, data)         │
        │  - delete(entityName, id)               │
        │  - query(entityName, options)           │
        └──────────────────────────────────────────┘
                                   ↓
                    Component Gets Data (doesn't know source!)
```

---

## 📝 **CHOICE FIELD DATA FLOW**

```
┌─────────────────────────────────────────────────────┐
│  configs/schema/choiceFieldOptions.js               │
│                                                     │
│  export const choiceFieldOptions = {                │
│    branch: [                                        │
│      { value: 126480000, label: "Arima" },         │
│      { value: 126480001, label: "Atlantic Plaza" } │
│    ]                                                │
│  };                                                 │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  configs/schema/fields/staffEntry.js                │
│                                                     │
│  import { choiceFieldOptions } from '../...';       │
│                                                     │
│  export default {                                   │
│    branch: {                                        │
│      logicalName: "sk_branch",                     │
│      type: "Choice",                               │
│      options: choiceFieldOptions.branch  ← LINKED! │
│    }                                                │
│  };                                                 │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  CMS Backend: ConfigParser                          │
│                                                     │
│  1. Reads choiceFieldOptions.js as text            │
│  2. Extracts using regex:                          │
│     /branch:\s*\[([\s\S]*?)\]/                    │
│  3. Parses option objects:                         │
│     /\{\s*value:\s*(\d+),\s*label:\s*"([^"]*)"\}/ │
│  4. Returns structured data                        │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  CMS API: /api/choice-fields                        │
│                                                     │
│  {                                                  │
│    "branch": {                                      │
│      "fieldName": "sk_branch",                     │
│      "displayName": "Branch",                      │
│      "options": [                                   │
│        { "value": 126480000, "label": "Arima" }   │
│      ]                                              │
│    }                                                │
│  }                                                  │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  CMS Frontend: ChoiceFieldsEditor.jsx               │
│                                                     │
│  useEffect(() => {                                  │
│    fetch('/api/choice-fields')                     │
│      .then(r => r.json())                          │
│      .then(data => setFields(data.data))           │
│  });                                                │
│                                                     │
│  Displays: "Branch: 58 options"                    │
│  Shows: Arima, Atlantic Plaza, San Juan...         │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  Developer Sees Real Data! ✅                       │
└─────────────────────────────────────────────────────┘
```

---

## 🎯 **EXPORT TO DATAVERSE FLOW**

```
Developer Ready to Deploy
        ↓
Opens CMS → Export & Import
        ↓
Clicks "Export Dataverse Schema"
        ↓
┌─────────────────────────────────────┐
│ DataverseSchemaService              │
│ 1. Read all configs                │
│ 2. Generate entity definitions     │
│ 3. Include all 147 choice options  │
│ 4. Add relationship rules          │
│ 5. Add security roles              │
│ 6. Add solution metadata           │
└─────────────────────────────────────┘
        ↓
Downloads: rfhl-portal-schema.json
        ↓
┌─────────────────────────────────────┐
│ Production-Ready JSON:              │
│ • 3 entities                       │
│ • 28 fields                        │
│ • 10 choice fields (147 options)   │
│ • 2 relationships                  │
│ • 3 security roles                 │
│ • Solution info                    │
└─────────────────────────────────────┘
        ↓
Use in Phase 3 Deployment App
        ↓
Automated Dataverse Deployment ✅
```

---

## 🎊 **SUCCESS!**

**All flows working:**
- ✅ Config → CMS (reading)
- ✅ CMS → UI (displaying)
- ✅ Config → Mock (sync ready)
- ✅ Mock → App (unified service)
- ✅ Config → Dataverse (export ready)

**The complete centralized system you envisioned!**

---

*Created: October 12, 2025, 1:57 AM*
*All diagrams verified against working system*



