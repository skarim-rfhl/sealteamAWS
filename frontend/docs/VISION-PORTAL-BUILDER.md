# 🚀 VISION: Portal Builder Platform

> **Status:** 📋 Planned - Phase 1 Complete (Baseline), Phase 2 & 3 Ready for Implementation  
> **Date:** October 11, 2025  
> **Goal:** Turn RFHL Baseline into a visual portal builder with CMS-style configuration and Dataverse schema management

---

## 🎯 **THE ULTIMATE VISION**

Transform the RFHL Portals Baseline into a **complete portal builder platform** where developers can:

1. **Visually configure portals** using a CMS-style web interface (no code editing!)
2. **Generate Dataverse schemas** from configuration
3. **Automatically create/modify Dataverse tables, fields, and choices** via a management app
4. **Deploy new portals in 5 minutes** (truly visual rebrand!)

---

## 📊 **THREE-PHASE ARCHITECTURE**

### **Phase 1: Config-Driven Baseline** ✅ **COMPLETE!**

**What We Built:**
- 28 modular config files in `configs/`
- Zero hardcoded values
- Schema export utility (`configs/builders/schemaExporter.js`)
- All settings as editable data structures

**Result:** 
```bash
# Currently works (manual config editing):
cp -r RFHL_Portals_Baseline My_ATS_Portal
# Edit configs/core/identity.js (manually)
PREFIX = "ats_"
pnpm install && pnpm dev
```

---

### **Phase 2: Config CMS** 📋 **READY TO BUILD**

**What to Build:** Visual configuration editor (HTML/React app)

**Purpose:** Replace manual config file editing with a GUI

```
┌─────────────────────────────────────────┐
│       Portal Configuration CMS          │
│  ┌───────────────────────────────────┐  │
│  │ 🎨 Visual Config Editor          │  │
│  │  • Load configs/index.js          │  │
│  │  • Edit via forms/inputs          │  │
│  │  • Live preview                   │  │
│  │  • Save back to files             │  │
│  │  • Export schema JSON             │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

**User Experience:**
1. Open `config-cms.html` in browser
2. Click "New Portal" or "Load Existing"
3. Fill visual forms (no code!)
4. See live preview
5. Click "Save" → Updates config files
6. Click "Export Schema" → Download JSON
7. Ready to deploy!

---

### **Phase 3: Portal Builder App** 📋 **READY TO BUILD**

**What to Build:** Separate Dataverse application for schema management

**Purpose:** Programmatically create/modify Dataverse entities via Web API

```
┌─────────────────────────────────────────┐
│     Portal Builder App (Dataverse)      │
│  ┌───────────────────────────────────┐  │
│  │ 📤 Schema Upload                  │  │
│  │ 🗄️  Table Manager                 │  │
│  │ 📝 Field Manager                  │  │
│  │ 🎯 Choice Field Manager           │  │
│  │ 🔗 Relationship Manager           │  │
│  │ 🚀 Portal Generator               │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

**Capabilities:**
- Upload schema JSON from Phase 2
- Create tables programmatically via `Xrm.WebApi`
- Create fields with proper types
- Create choice fields with options
- Manage relationships
- Full CRUD on Dataverse metadata

---

## 🏗️ **PHASE 2: CONFIG CMS - DETAILED DESIGN**

### **File Structure:**
```
portal-config-cms/
├── index.html                    Main UI
├── styles/
│   ├── cms.css                   CMS styling
│   └── preview.css               Preview pane styling
├── scripts/
│   ├── config-loader.js          Load configs from baseline
│   ├── config-editor.js          Form generators for each config
│   ├── config-saver.js           Save changes back to files
│   ├── schema-exporter.js        Generate & download schema JSON
│   └── live-preview.js           Show live preview of changes
└── components/
    ├── IdentityEditor.js         Edit identity config
    ├── BrandingEditor.js         Visual branding editor
    ├── ColorPicker.js            Color selection UI
    ├── TableEditor.js            Table/field configuration
    ├── FormBuilder.js            Form structure builder
    └── PreviewPane.js            Live preview component
```

---

### **Config Editor Sections:**

#### **1. Identity Configuration** (configs/core/identity.js)
```html
<section id="identity-editor">
  <h2>📝 Portal Identity</h2>
  
  <label>Publisher Prefix</label>
  <input type="text" id="prefix" value="sk_" pattern="[a-z]{2,5}_" />
  <small>2-5 lowercase letters + underscore (e.g., "ats_", "ldcp_")</small>
  
  <label>App Name</label>
  <input type="text" id="appName" value="LDC Portal" />
  
  <label>App Description</label>
  <input type="text" id="appDescription" value="Loan Delivery Center" />
  
  <label>Version</label>
  <input type="text" id="appVersion" value="1.0.0" />
  
  <label>Solution Name</label>
  <input type="text" id="solutionName" value="LDCPortalSolution" />
  
  <button onclick="saveIdentity()">Save Identity</button>
</section>
```

#### **2. Branding Editor** (configs/visual/branding.js + colors.js)
```html
<section id="branding-editor">
  <h2>🎨 Branding & Colors</h2>
  
  <!-- Colors -->
  <div class="color-section">
    <h3>Brand Colors</h3>
    
    <label>Primary Color</label>
    <input type="color" id="primaryColor" value="#1e99c6" />
    <input type="text" value="#1e99c6" />
    
    <label>Secondary Color</label>
    <input type="color" id="secondaryColor" value="#C93593" />
    
    <label>Success Color</label>
    <input type="color" id="successColor" value="#10B981" />
    
    <!-- Preview swatch -->
    <div class="color-preview">
      <div style="background: var(--primary)">Primary</div>
      <div style="background: var(--secondary)">Secondary</div>
    </div>
  </div>
  
  <!-- Logo -->
  <div class="logo-section">
    <h3>Logo</h3>
    
    <label>Logo Path (Dataverse)</label>
    <input type="text" id="logoDataverse" value="/WebResources/sk_rfhl_logo" />
    
    <label>Logo Path (Fallback)</label>
    <input type="text" id="logoFallback" value="/rfhl_logo.svg" />
    
    <label>Logo Alt Text</label>
    <input type="text" id="logoAlt" value="RFHL Logo" />
    
    <button onclick="uploadLogo()">Upload New Logo</button>
  </div>
  
  <button onclick="saveBranding()">Save Branding</button>
</section>
```

#### **3. Table & Field Builder** (configs/schema/*)
```html
<section id="schema-editor">
  <h2>🗄️ Tables & Fields</h2>
  
  <!-- Table List -->
  <div class="table-list">
    <h3>Tables</h3>
    <ul id="tables">
      <li>
        <span>sk_staff_entry</span>
        <button onclick="editTable('staffEntry')">Edit</button>
        <button onclick="deleteTable('staffEntry')">Delete</button>
      </li>
      <li>
        <span>sk_audit_trail</span>
        <button onclick="editTable('auditTrail')">Edit</button>
      </li>
    </ul>
    <button onclick="addTable()">+ Add Table</button>
  </div>
  
  <!-- Field Editor (modal) -->
  <div id="field-editor" class="modal">
    <h3>Edit Table: sk_staff_entry</h3>
    
    <div class="field-list">
      <h4>Fields</h4>
      <ul>
        <li>
          <span>sk_name (Text)</span>
          <button onclick="editField('name')">Edit</button>
        </li>
        <li>
          <span>sk_date (Date)</span>
          <button onclick="editField('date')">Edit</button>
        </li>
      </ul>
      <button onclick="addField()">+ Add Field</button>
    </div>
  </div>
  
  <!-- Add Field Modal -->
  <div id="add-field-modal" class="modal">
    <h3>Add New Field</h3>
    
    <label>Field Name</label>
    <input type="text" id="fieldName" placeholder="customername" />
    
    <label>Display Name</label>
    <input type="text" id="fieldDisplayName" placeholder="Customer Name" />
    
    <label>Field Type</label>
    <select id="fieldType">
      <option value="text">Text</option>
      <option value="number">Number</option>
      <option value="date">Date</option>
      <option value="datetime">Date & Time</option>
      <option value="choice">Choice (Dropdown)</option>
      <option value="lookup">Lookup</option>
      <option value="currency">Currency</option>
      <option value="boolean">Yes/No</option>
    </select>
    
    <!-- Type-specific options (shown conditionally) -->
    <div id="text-options" style="display: block;">
      <label>Max Length</label>
      <input type="number" value="200" />
    </div>
    
    <div id="choice-options" style="display: none;">
      <label>Options</label>
      <textarea placeholder="Active&#10;Inactive&#10;Pending"></textarea>
    </div>
    
    <label>Required?</label>
    <input type="checkbox" id="fieldRequired" />
    
    <button onclick="saveField()">Add Field</button>
    <button onclick="closeModal()">Cancel</button>
  </div>
</section>
```

#### **4. Form Builder** (configs/forms/*)
```html
<section id="form-builder">
  <h2>📋 Form Layout</h2>
  
  <div class="form-sections">
    <h3>Form Sections</h3>
    
    <!-- Drag-and-drop sections -->
    <div class="section-list sortable">
      <div class="section-item" draggable="true">
        <h4>Basic Information</h4>
        <ul class="field-list sortable">
          <li draggable="true">staffName</li>
          <li draggable="true">date</li>
        </ul>
        <button onclick="addFieldToSection('basic-info')">+ Add Field</button>
      </div>
      
      <div class="section-item" draggable="true">
        <h4>Location Information</h4>
        <ul class="field-list sortable">
          <li draggable="true">territory</li>
          <li draggable="true">branch</li>
          <li draggable="true">region</li>
        </ul>
      </div>
    </div>
    
    <button onclick="addSection()">+ Add Section</button>
  </div>
  
  <!-- Form Preview -->
  <div class="form-preview">
    <h3>Preview</h3>
    <div id="preview-form">
      <!-- Live preview of form as it's being built -->
    </div>
  </div>
</section>
```

#### **5. Messages & Text** (configs/visual/messages.js)
```html
<section id="messages-editor">
  <h2>💬 UI Messages</h2>
  
  <div class="message-groups">
    <div class="group">
      <h3>Empty States</h3>
      <label>Default Empty Message</label>
      <input type="text" value="No data available" />
      
      <label>No Entries Found</label>
      <input type="text" value="No entries found" />
      
      <label>No Search Results</label>
      <input type="text" value="No results match your search" />
    </div>
    
    <div class="group">
      <h3>Loading Messages</h3>
      <label>Default Loading</label>
      <input type="text" value="Loading..." />
      
      <label>Saving</label>
      <input type="text" value="Saving..." />
    </div>
    
    <div class="group">
      <h3>Error Messages</h3>
      <label>Default Error</label>
      <input type="text" value="Something went wrong" />
      
      <label>Network Error</label>
      <textarea>Network error. Please check your connection and try again.</textarea>
    </div>
  </div>
  
  <button onclick="saveMessages()">Save Messages</button>
</section>
```

#### **6. Features & Settings** (configs/business/features.js, pagination.js, etc.)
```html
<section id="features-editor">
  <h2>⚙️ Features & Settings</h2>
  
  <div class="feature-toggles">
    <h3>Feature Flags</h3>
    
    <label>
      <input type="checkbox" id="featureAudit" checked />
      Enable Audit Logging
    </label>
    
    <label>
      <input type="checkbox" id="featureRBAC" checked />
      Enable Role-Based Access Control
    </label>
    
    <label>
      <input type="checkbox" id="featureExport" checked />
      Enable Data Export
    </label>
    
    <label>
      <input type="checkbox" id="featureCharts" checked />
      Enable Analytics Charts
    </label>
  </div>
  
  <div class="pagination-settings">
    <h3>Pagination</h3>
    
    <label>Default Page Size</label>
    <select id="defaultPageSize">
      <option value="10">10</option>
      <option value="25" selected>25</option>
      <option value="50">50</option>
      <option value="100">100</option>
    </select>
    
    <label>Available Page Sizes</label>
    <input type="text" value="10, 25, 50, 100, 200" />
  </div>
  
  <button onclick="saveFeatures()">Save Features</button>
</section>
```

---

### **Live Preview Pane:**
```html
<div id="live-preview">
  <h3>Live Preview</h3>
  
  <div class="preview-controls">
    <button onclick="previewPage('dashboard')">Dashboard</button>
    <button onclick="previewPage('entries')">Entries</button>
    <button onclick="previewPage('form')">Add Form</button>
  </div>
  
  <iframe id="preview-frame" src="about:blank">
    <!-- Loads actual portal with current config -->
  </iframe>
</div>
```

---

### **Export Schema Button:**
```html
<div id="export-section">
  <h2>📤 Export & Deploy</h2>
  
  <button onclick="exportSchema()" class="primary-btn">
    📥 Download Schema JSON
  </button>
  
  <button onclick="exportConfigs()" class="secondary-btn">
    💾 Download Config Files (ZIP)
  </button>
  
  <button onclick="deployToDataverse()" class="success-btn">
    🚀 Deploy to Dataverse
  </button>
</div>
```

---

## 🏗️ **PHASE 3: PORTAL BUILDER APP - DETAILED DESIGN**

### **Purpose:**
Separate Dataverse application that receives schema JSON and programmatically creates tables, fields, and choices using Xrm.WebApi.

---

### **Architecture:**

```
Portal Builder App (React/PowerApps)
├── Schema Upload Page
│   └── Upload JSON from Config CMS
├── Schema Validator
│   └── Validate JSON structure
├── Table Creator
│   └── Create EntityDefinition via Web API
├── Field Creator
│   └── Create AttributeDefinition
├── Choice Creator
│   └── Create OptionSetDefinition
├── Relationship Manager
│   └── Create OneToManyRelationship
└── Deployment Monitor
    └── Track progress & errors
```

---

### **Dataverse Web API Operations:**

#### **1. Create Table (Entity)**
```javascript
// From Portal Builder App
async function createTable(tableSchema) {
  const entityDefinition = {
    "@odata.type": "Microsoft.Dynamics.CRM.EntityMetadata",
    "SchemaName": tableSchema.schemaName,     // "ats_staff_entry"
    "DisplayName": {
      "@odata.type": "Microsoft.Dynamics.CRM.Label",
      "LocalizedLabels": [{
        "Label": tableSchema.displayName,
        "LanguageCode": 1033
      }]
    },
    "DisplayCollectionName": {
      "@odata.type": "Microsoft.Dynamics.CRM.Label",
      "LocalizedLabels": [{
        "Label": tableSchema.displayCollectionName,
        "LanguageCode": 1033
      }]
    },
    "Description": {
      "@odata.type": "Microsoft.Dynamics.CRM.Label",
      "LocalizedLabels": [{
        "Label": tableSchema.description,
        "LanguageCode": 1033
      }]
    },
    "OwnershipType": "UserOwned",
    "IsActivity": false,
    "HasNotes": true,
    "HasActivities": true
  };
  
  const result = await Xrm.WebApi.online.execute({
    "EntityDefinition": entityDefinition,
    getMetadata: function() {
      return {
        boundParameter: null,
        operationType: 0, // Create
        operationName: "CreateEntity",
        parameterTypes: {
          "EntityDefinition": {
            typeName: "Microsoft.Dynamics.CRM.EntityMetadata",
            structuralProperty: 5
          }
        }
      };
    }
  });
  
  console.log("✅ Table created:", result.EntityId);
  return result.EntityId;
}
```

#### **2. Create Field (Attribute)**
```javascript
async function createField(entityLogicalName, fieldSchema) {
  let attributeDefinition;
  
  // Different types need different attribute definitions
  switch(fieldSchema.type) {
    case 'text':
      attributeDefinition = {
        "@odata.type": "Microsoft.Dynamics.CRM.StringAttributeMetadata",
        "SchemaName": fieldSchema.schemaName,
        "DisplayName": {
          "@odata.type": "Microsoft.Dynamics.CRM.Label",
          "LocalizedLabels": [{
            "Label": fieldSchema.displayName,
            "LanguageCode": 1033
          }]
        },
        "RequiredLevel": {
          "Value": fieldSchema.required ? "ApplicationRequired" : "None"
        },
        "MaxLength": fieldSchema.maxLength || 200,
        "FormatName": { "Value": "Text" }
      };
      break;
      
    case 'number':
      attributeDefinition = {
        "@odata.type": "Microsoft.Dynamics.CRM.IntegerAttributeMetadata",
        "SchemaName": fieldSchema.schemaName,
        "DisplayName": { /* ... */ },
        "RequiredLevel": { /* ... */ },
        "MinValue": fieldSchema.min || -2147483648,
        "MaxValue": fieldSchema.max || 2147483647
      };
      break;
      
    case 'date':
      attributeDefinition = {
        "@odata.type": "Microsoft.Dynamics.CRM.DateTimeAttributeMetadata",
        "SchemaName": fieldSchema.schemaName,
        "DisplayName": { /* ... */ },
        "RequiredLevel": { /* ... */ },
        "Format": "DateOnly",
        "DateTimeBehavior": { "Value": "UserLocal" }
      };
      break;
      
    case 'choice':
      attributeDefinition = {
        "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
        "SchemaName": fieldSchema.schemaName,
        "DisplayName": { /* ... */ },
        "RequiredLevel": { /* ... */ },
        "OptionSet": {
          "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
          "IsGlobal": false,
          "OptionSetType": "Picklist",
          "Options": fieldSchema.options.map((opt, index) => ({
            "Value": index,
            "Label": {
              "@odata.type": "Microsoft.Dynamics.CRM.Label",
              "LocalizedLabels": [{
                "Label": opt,
                "LanguageCode": 1033
              }]
            }
          }))
        }
      };
      break;
      
    case 'lookup':
      attributeDefinition = {
        "@odata.type": "Microsoft.Dynamics.CRM.LookupAttributeMetadata",
        "SchemaName": fieldSchema.schemaName,
        "DisplayName": { /* ... */ },
        "RequiredLevel": { /* ... */ },
        "Targets": [fieldSchema.targetEntity] // e.g., ["sk_staff_management"]
      };
      break;
  }
  
  const result = await Xrm.WebApi.online.execute({
    "EntityLogicalName": entityLogicalName,
    "AttributeDefinition": attributeDefinition,
    getMetadata: function() {
      return {
        boundParameter: null,
        operationType: 0, // Create
        operationName: "CreateAttribute",
        parameterTypes: {
          "EntityLogicalName": { typeName: "Edm.String", structuralProperty: 1 },
          "AttributeDefinition": {
            typeName: "Microsoft.Dynamics.CRM.AttributeMetadata",
            structuralProperty: 5
          }
        }
      };
    }
  });
  
  console.log("✅ Field created:", fieldSchema.schemaName);
  return result.AttributeId;
}
```

#### **3. Create Relationship**
```javascript
async function createRelationship(relationshipSchema) {
  const relationship = {
    "@odata.type": "Microsoft.Dynamics.CRM.OneToManyRelationshipMetadata",
    "SchemaName": relationshipSchema.schemaName, // "ats_staff_entry_Staff_Name"
    "ReferencedEntity": relationshipSchema.referencedEntity, // "ats_staff_management"
    "ReferencedAttribute": "ats_staff_managementid",
    "ReferencingEntity": relationshipSchema.referencingEntity, // "ats_staff_entry"
    "ReferencingAttribute": relationshipSchema.referencingAttribute, // "ats_staff_name"
    "RelationshipType": "OneToManyRelationship",
    "Lookup": {
      "@odata.type": "Microsoft.Dynamics.CRM.LookupAttributeMetadata",
      "SchemaName": relationshipSchema.referencingAttribute,
      "DisplayName": {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        "LocalizedLabels": [{
          "Label": relationshipSchema.displayName,
          "LanguageCode": 1033
        }]
      }
    }
  };
  
  const result = await Xrm.WebApi.online.execute({
    "OneToManyRelationship": relationship,
    getMetadata: function() {
      return {
        boundParameter: null,
        operationType: 0,
        operationName: "CreateOneToManyRelationship",
        parameterTypes: {
          "OneToManyRelationship": {
            typeName: "Microsoft.Dynamics.CRM.OneToManyRelationshipMetadata",
            structuralProperty: 5
          }
        }
      };
    }
  });
  
  console.log("✅ Relationship created:", relationshipSchema.schemaName);
}
```

---

### **Portal Builder App - User Flow:**

#### **Page 1: Schema Upload**
```
┌─────────────────────────────────────┐
│  Portal Builder - Upload Schema     │
├─────────────────────────────────────┤
│                                     │
│  📤 Upload Schema JSON              │
│  ┌─────────────────────────────┐   │
│  │  Drop file here or click    │   │
│  │  to browse                  │   │
│  └─────────────────────────────┘   │
│                                     │
│  OR                                 │
│                                     │
│  📋 Paste JSON                      │
│  ┌─────────────────────────────┐   │
│  │  {                          │   │
│  │    "solution": {...},       │   │
│  │    "entities": [...]        │   │
│  │  }                          │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Validate] [Next]                  │
└─────────────────────────────────────┘
```

#### **Page 2: Schema Review**
```
┌─────────────────────────────────────┐
│  Review Schema Before Creating      │
├─────────────────────────────────────┤
│                                     │
│  📋 Solution Info                   │
│    Name: ATSPortalSolution          │
│    Prefix: ats_                     │
│    Version: 1.0.0                   │
│                                     │
│  🗄️  Tables to Create (3)           │
│    ✓ ats_staff_entry (25 fields)   │
│    ✓ ats_audit_trail (8 fields)    │
│    ✓ ats_staff_management (7 fields)│
│                                     │
│  🔗 Relationships (2)               │
│    ✓ staff_entry → staff_management │
│    ✓ audit_trail → staff_entry     │
│                                     │
│  ⚠️  Warnings                        │
│    • Table 'ats_staff_entry' will   │
│      be created (doesn't exist)     │
│                                     │
│  [Back] [Create in Dataverse]       │
└─────────────────────────────────────┘
```

#### **Page 3: Deployment Progress**
```
┌─────────────────────────────────────┐
│  Creating Portal in Dataverse...    │
├─────────────────────────────────────┤
│                                     │
│  ✅ Solution created                 │
│  ✅ Table: ats_staff_entry created   │
│    ✅ Field: ats_name                │
│    ✅ Field: ats_date                │
│    ✅ Field: ats_territory (choice)  │
│    ⏳ Field: ats_branch (choice)     │
│    ⏺ Field: ats_region (choice)     │
│    ⏺ Field: ats_customername        │
│    ... (22 more fields)             │
│  ⏺ Table: ats_audit_trail           │
│  ⏺ Table: ats_staff_management      │
│                                     │
│  Progress: 15 / 40 items (37%)      │
│  ████████░░░░░░░░░░░░                │
│                                     │
│  Estimated time: 2 minutes          │
└─────────────────────────────────────┘
```

#### **Page 4: Success!**
```
┌─────────────────────────────────────┐
│  🎉 Portal Created Successfully!     │
├─────────────────────────────────────┤
│                                     │
│  Your portal is ready to use:       │
│                                     │
│  📦 Solution: ATSPortalSolution     │
│  🗄️  Tables: 3 created              │
│  📝 Fields: 40 created              │
│  🔗 Relationships: 2 created        │
│                                     │
│  Next Steps:                        │
│  1. Deploy web resource (HTML)      │
│  2. Create portal page in Dataverse │
│  3. Assign security roles           │
│                                     │
│  [View Tables] [Deploy Web Resource]│
└─────────────────────────────────────┘
```

---

### **Portal Builder App - Additional Features:**

#### **Table Manager**
- List all custom tables
- Edit existing tables (add/remove fields)
- Delete tables (with confirmation)
- Clone tables

#### **Field Manager**
- View all fields for a table
- Edit field properties (display name, required, etc.)
- Change field types (with data migration warnings)
- Delete unused fields

#### **Choice Manager**
- List all choice fields
- Edit choice options (add/remove/rename)
- Reorder choices
- Set default values

#### **Relationship Manager**
- View all relationships
- Create new relationships
- Delete relationships (with cascade rules)

---

## 📋 **IMPLEMENTATION ROADMAP**

### **Phase 2A: Basic Config CMS** (Week 1)
**Goal:** Simple HTML page that loads and edits configs

**Tasks:**
1. Create `portal-config-cms/index.html`
2. Load `configs/index.js` via fetch/import
3. Render forms for identity, branding, colors
4. Save changes back to config files (download as files)
5. Basic validation

**Deliverable:** Working CMS that can edit 5 core configs

---

### **Phase 2B: Advanced Config CMS** (Week 2-3)
**Goal:** Full visual editor with all features

**Tasks:**
1. Add table/field builder
2. Add form layout builder (drag-and-drop)
3. Add live preview pane
4. Add schema export button
5. Polish UI/UX

**Deliverable:** Complete CMS ready for production use

---

### **Phase 3A: Portal Builder App Core** (Week 4-5)
**Goal:** Basic Dataverse entity creation

**Tasks:**
1. Create new Dataverse app
2. Schema upload page
3. Implement table creation via Web API
4. Implement field creation (text, number, date)
5. Progress tracking UI

**Deliverable:** Can create basic tables from JSON

---

### **Phase 3B: Portal Builder App Advanced** (Week 6-8)
**Goal:** Full schema management

**Tasks:**
1. Add choice field creation
2. Add lookup field creation
3. Add relationship creation
4. Add table/field editing
5. Add delete functionality
6. Error handling and rollback

**Deliverable:** Complete portal builder platform

---

### **Phase 4: Integration** (Week 9-10)
**Goal:** Seamless end-to-end workflow

**Tasks:**
1. Deploy button in CMS → direct to Portal Builder App
2. Web resource auto-deployment
3. Portal page creation
4. Security role assignment
5. End-to-end testing

**Deliverable:** 5-minute portal creation (truly visual!)

---

## 🎯 **WHAT'S ALREADY IN PLACE**

### ✅ **From RFHL Baseline:**

1. **28 Config Files** - All data structures ready
   ```
   configs/
   ├── core/ (3 files) - identity, company, environment
   ├── schema/ (7 files) - tables, fields (with full metadata!)
   ├── visual/ (6 files) - colors, branding, pagination, messages, charts
   ├── business/ (5 files) - features, RBAC, audit, date filtering
   ├── integration/ (2 files) - routes, Power Apps
   └── forms/ (2 files) - staff entry, staff management
   ```

2. **Schema Exporter** - Ready to use!
   ```javascript
   import { exportDataverseSchema, downloadSchema } from './configs/builders/schemaExporter.js';
   
   const schema = exportDataverseSchema();
   downloadSchema(); // Gets JSON file
   ```

3. **Field Metadata** - Complete with wizard hints!
   ```javascript
   // configs/schema/fields/staffEntry.js
   export default {
     name: {
       logicalName: "sk_name",
       displayName: "Entry Name",
       type: "Text",
       maxLength: 200,
       required: true,
       wizardLabel: "Entry Name",
       wizardHint: "Auto-generated identifier",
       dataverseType: "StringAttributeMetadata", // Ready for Web API!
     },
     // ... 30+ more fields with full metadata
   }
   ```

4. **Validator** - Config validation already exists
   ```javascript
   import { validateConfig, logValidation } from './configs/builders/validator.js';
   
   const result = validateConfig();
   if (!result.valid) {
     console.error("Invalid config:", result.errors);
   }
   ```

---

## 💡 **KEY INSIGHTS**

### **Why This Architecture is Perfect:**

1. **Config Files = Database Schema**
   - Configs aren't just settings, they're the schema definition
   - Can be serialized to JSON
   - Can be deserialized back to Dataverse

2. **CMS Edits Config = Schema Changes**
   - Edit config in UI → change schema
   - No need to write Dataverse schema manually
   - Visual = Easier for non-developers

3. **Schema JSON = Dataverse Instructions**
   - JSON from Phase 2 → Direct input to Phase 3
   - Phase 3 reads JSON → Creates entities via Web API
   - No manual Dataverse configuration!

4. **Truly Reusable**
   - Copy baseline folder
   - Edit in CMS (5 minutes)
   - Deploy to Dataverse (automated)
   - New portal ready!

---

## 🔧 **TECHNICAL NOTES**

### **Config CMS Technical Decisions:**

**Option 1: Pure HTML/JavaScript** (Recommended for Phase 2A)
- Pros: Simple, no build step, can run locally
- Cons: More manual DOM manipulation

**Option 2: React SPA** (Recommended for Phase 2B)
- Pros: Better UX, component reusability, easier state management
- Cons: Requires build step

**Recommendation:** Start with Option 1, migrate to Option 2 when adding advanced features

---

### **Portal Builder App Technical Decisions:**

**Option 1: React App in Dataverse** (Recommended)
- Build with React + Vite (same as baseline)
- Deploy as Dataverse web resource
- Access Xrm.WebApi directly
- Can use baseline components!

**Option 2: PowerApps Canvas App**
- Pros: Native Dataverse integration
- Cons: Limited Web API access for metadata operations

**Recommendation:** Option 1 (React) for full control

---

### **Schema JSON Format:**

```json
{
  "solution": {
    "name": "ATSPortalSolution",
    "publisherPrefix": "ats_",
    "version": "1.0.0",
    "description": "Application Tracking System Portal"
  },
  "entities": [
    {
      "logicalName": "ats_staff_entry",
      "schemaName": "ats_Staff_Entry",
      "displayName": "Staff Entry",
      "displayCollectionName": "Staff Entries",
      "description": "Main staff entry table",
      "ownershipType": "UserOwned",
      "attributes": [
        {
          "logicalName": "ats_name",
          "schemaName": "ats_Name",
          "displayName": "Entry Name",
          "type": "StringAttributeMetadata",
          "maxLength": 200,
          "required": true,
          "description": "Auto-generated identifier"
        },
        {
          "logicalName": "ats_date",
          "schemaName": "ats_Date",
          "displayName": "Entry Date",
          "type": "DateTimeAttributeMetadata",
          "format": "DateOnly",
          "behavior": "UserLocal",
          "required": true
        },
        {
          "logicalName": "ats_territory",
          "schemaName": "ats_Territory",
          "displayName": "Territory",
          "type": "PicklistAttributeMetadata",
          "required": true,
          "options": [
            { "value": 0, "label": "North" },
            { "value": 1, "label": "South" },
            { "value": 2, "label": "East" },
            { "value": 3, "label": "West" }
          ]
        }
      ]
    }
  ],
  "relationships": [
    {
      "schemaName": "ats_staff_entry_Staff_Name",
      "type": "OneToMany",
      "referencedEntity": "ats_staff_management",
      "referencingEntity": "ats_staff_entry",
      "referencingAttribute": "ats_staff_name"
    }
  ]
}
```

---

## 📚 **RESOURCES & REFERENCES**

### **Dataverse Web API Documentation:**
- Entity Definitions: https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/create-update-entity-definitions-using-web-api
- Attribute Metadata: https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/create-update-entity-relationships-using-web-api
- Choice Fields: https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/create-update-optionsets

### **Xrm.WebApi:**
- Execute: https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-webapi/execute
- Online: https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-webapi/online

### **Similar Tools:**
- XrmToolBox (inspiration for UI): https://www.xrmtoolbox.com/
- Dataverse REST Builder: https://github.com/GuidoPreite/DRB

---

## 🎯 **SUCCESS METRICS**

### **Phase 2 Success:**
- ✅ Can edit all 28 configs visually
- ✅ Can see live preview of changes
- ✅ Can export valid schema JSON
- ✅ Takes < 5 minutes to configure new portal

### **Phase 3 Success:**
- ✅ Can upload schema JSON
- ✅ Can create tables/fields automatically
- ✅ Can handle all field types (text, number, date, choice, lookup)
- ✅ Can create relationships
- ✅ Can edit existing schemas
- ✅ Error handling with rollback

### **End-to-End Success:**
- ✅ Developer with no coding can create portal in 5 minutes
- ✅ Portal works immediately after deployment
- ✅ All CRUD operations functional
- ✅ Branding applied automatically
- ✅ Zero manual Dataverse configuration

---

## 🚀 **NEXT STEPS (When Ready)**

### **To Start Phase 2:**
1. Read this document
2. Review `configs/builders/schemaExporter.js`
3. Create `portal-config-cms/` folder
4. Build basic HTML prototype
5. Test config loading and editing

### **Questions to Answer:**
- Host CMS where? (Local file, web server, Dataverse web resource?)
- React or plain JS for CMS?
- How to save edited configs? (Download files, API endpoint, local storage?)

### **Recommended First Task:**
Create `portal-config-cms/prototype.html` that:
1. Loads `configs/core/identity.js`
2. Shows editable form
3. Saves to localStorage
4. Exports as JSON

**Time estimate:** 2-3 hours for working prototype

---

## 📝 **NOTES**

- This is a LONG-TERM vision (months, not days)
- Phase 1 is complete and working ✅
- Phase 2 & 3 are well-defined and ready to implement
- Start small (basic CMS), build up iteratively
- Each phase adds value independently

---

**Document created:** October 11, 2025  
**Last updated:** October 11, 2025  
**Status:** Ready for implementation when you are! 🚀

