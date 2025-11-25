# Bulk Schema JSON Guide - Complete Reference

**Purpose:** Guide for creating, editing, and using bulk Dataverse schema JSON files to create tables, fields, and relationships.

**Created:** 2025-01-13  
**Project:** RFHL Portals Baseline

---

## 🎯 Overview

The bulk schema JSON file allows you to **define complete Dataverse schemas in one file** and import them into Dataverse using the Schema Inspector page.

**File Format:** JSON file with sections for:
- **Metadata** - Export info (solution, publisher, timestamp)
- **Choice Fields** - Global option sets (dropdowns)
- **Tables** - Entity definitions with display names
- **Fields** - All attributes per table (text, number, choice, lookup)
- **Relationships** - Lookups between tables

---

## 📋 Schema JSON Structure

### Complete File Structure

```json
{
  "metadata": {
    "version": "1.0",
    "timestamp": "2025-10-21T12:39:11Z",
    "source": "DataverseSchemaInspector",
    "environment": "dataverse",
    "solution": "YourSolutionName",
    "publisher": "sk",
    "projectName": "Your Project",
    "filters": {
      "prefixFilter": "sk",
      "solutionFilter": "YourSolutionName"
    }
  },
  "choiceFields": [...],
  "tables": [...],
  "fields": [...],
  "relationships": [...]
}
```

---

## 🔧 Section 1: Choice Fields (Global Option Sets)

### Structure
```json
{
  "choiceFields": [
    {
      "logicalName": "sk_report_facilitytype",
      "displayName": "Report_Facility Type",
      "description": "Types of facility reports",
      "options": [
        { "value": 126480000, "label": "Emails" },
        { "value": 126480001, "label": "RBEC Appraisal Payments" },
        { "value": 126480002, "label": "Queries" }
      ]
    }
  ]
}
```

### How to Add New Choice Field

**Step 1:** Decide on values (must start from 126480000 and increment)

**Step 2:** Add to JSON:
```json
{
  "logicalName": "sk_myfield",
  "displayName": "My Field",
  "description": "Description of the field",
  "options": [
    { "value": 126480000, "label": "Option 1" },
    { "value": 126480001, "label": "Option 2" },
    { "value": 126480002, "label": "Option 3" }
  ]
}
```

**Rules:**
- `logicalName` - Must include publisher prefix (e.g., `sk_`)
- `value` - Start at 126480000, increment by 1
- `label` - User-friendly display text
- Values must be unique across all choice fields

---

## 🏗️ Section 2: Tables

### Structure
```json
{
  "tables": [
    {
      "logicalName": "sk_my_table",
      "schemaName": "sk_MyTable",
      "displayName": "My Table",
      "pluralName": "My Tables",
      "description": "Description of what this table stores",
      "ownership": "UserOwned",
      "fields": [...]
    }
  ]
}
```

### How to Add New Table

**Step 1:** Create table definition
```json
{
  "logicalName": "sk_customers",
  "schemaName": "sk_Customer",
  "displayName": "Customer",
  "pluralName": "Customers",
  "description": "Customer information table",
  "ownership": "UserOwned",
  "fields": []
}
```

**Step 2:** Add fields (see Section 3)

**Rules:**
- `logicalName` - Lowercase with underscores (e.g., `sk_customers`)
- `schemaName` - PascalCase (e.g., `sk_Customer`)
- `displayName` - Human-readable singular name
- `pluralName` - Human-readable plural name
- `ownership` - `UserOwned` or `OrganizationOwned`

---

## 📝 Section 3: Fields (Attributes)

### Structure - Text Field
```json
{
  "logicalName": "sk_customer_name",
  "schemaName": "sk_CustomerName",
  "displayName": "Customer Name",
  "type": "String",
  "maxLength": 200,
  "required": true,
  "description": "Customer's full name"
}
```

### Structure - Number Field
```json
{
  "logicalName": "sk_amount",
  "schemaName": "sk_Amount",
  "displayName": "Amount",
  "type": "Money",
  "precision": 2,
  "required": false,
  "description": "Transaction amount"
}
```

### Structure - Choice Field (References Global Option Set)
```json
{
  "logicalName": "sk_status",
  "schemaName": "sk_Status",
  "displayName": "Status",
  "type": "Picklist",
  "required": false,
  "description": "Current status",
  "optionSet": "sk_report_facilitytype"
}
```

### Structure - Lookup Field
```json
{
  "logicalName": "sk_staff_name",
  "displayName": "Staff Name",
  "type": "Lookup",
  "required": false,
  "entityLogicalName": "sk_staff_entry",
  "entityDisplayName": "Staff_Entry"
}
```

**Important:** Lookup fields are **automatically created** when you define a relationship in the `relationships` section. You don't need to manually add the lookup field in the `fields` section - it gets created by Dataverse when you create the relationship.

### How to Add New Field

**Text Field:**
```json
{
  "logicalName": "sk_customername",
  "schemaName": "sk_CustomerName",
  "displayName": "Customer Name",
  "type": "String",
  "maxLength": 200,
  "required": true
}
```

**Choice Field (Links to Global Option Set):**
```json
{
  "logicalName": "sk_territory",
  "schemaName": "sk_Territory",
  "displayName": "Territory",
  "type": "Picklist",
  "required": false,
  "optionSet": "sk_territory"  // References choiceFields[] entry
}
```

**Lookup Field (Automatic):**
```json
// ❌ DON'T add lookup field manually in fields[] - it's auto-created
// Just define the relationship and Dataverse creates the lookup field

// Instead, define the relationship in relationships[] section:
```

**Rules:**
- `logicalName` - Must include publisher prefix
- `type` - String, Money, DateTime, Picklist, Lookup, etc.
- `maxLength` - Required for String fields
- `optionSet` - Must reference existing `choiceFields[].logicalName`
- `targetEntity` - Must reference existing `tables[].logicalName`
- For lookups, `relationshipName` will be auto-generated if omitted

---

## 🔗 Section 4: Relationships (Creates Lookup Fields)

### Structure
```json
{
  "relationships": [
    {
      "schemaName": "sk_entry_staff_lookup",
      "displayName": "Entry Staff Lookup",
      "description": "Lookup from entry to staff",
      "type": "ManyToOne",
      "referencingEntity": "sk_staff_entry",
      "referencedEntity": "sk_staff_management",
      "referencingAttribute": "sk_Staff_Name",
      "cascadeConfiguration": {
        "Assign": "NoCascade",
        "Delete": "RemoveLink",
        "Merge": "NoCascade",
        "Reparent": "NoCascade",
        "Share": "NoCascade",
        "Unshare": "NoCascade"
      }
    }
  ]
}
```

**Key Point:** Creating a relationship **automatically creates** the lookup field on the referencing entity (parent table). You don't need to manually define the lookup field in the `fields[]` section.

### How to Add New Relationship (Auto-Creates Lookup Field)

**Many-to-One (Creates lookup field on parent table):**
```json
{
  "schemaName": "sk_entry_staff",
  "displayName": "Entry Staff",
  "type": "ManyToOne",
  "referencingEntity": "sk_staff_entry",         // Parent table (gets the lookup field)
  "referencedEntity": "sk_staff_management",      // Target table (looked up)
  "referencingAttribute": "sk_staff_name",        // Name of lookup field (auto-created)
  "cascadeConfiguration": {
    "Delete": "RemoveLink",
    "Assign": "NoCascade"
  }
}
```

**What Happens:**
1. Relationship is created between two tables
2. Lookup field `sk_staff_name` is **automatically created** on `sk_staff_entry` table
3. You can now look up staff records from entry records

**Rules:**
- `referencingEntity` - Table that GETS the lookup field (auto-created)
- `referencedEntity` - Table being looked up (target)
- `referencingAttribute` - Name of the lookup field that will be created (e.g., `sk_staff_name`)
- Cascade config determines behavior when parent/child is deleted
- **The lookup field is automatically created** - don't add it to `fields[]`

---

## 🚀 Import Process - 2-CYCLE WORKFLOW

### ⚠️ RECOMMENDED: Import in 2 Separate Cycles

**Why 2 cycles?** Due to how Dataverse works:
- **Cycle 1:** Tables (creates basic fields & relationships automatically)
- **Cycle 2:** Additional Fields & Custom Relationships (build on existing tables)

**Tables automatically create:**
- Basic system fields (createdby, modifiedby, etc.)
- System relationships (with systemuser, etc.)
- Primary name field
- Basic lookup fields

So you only need **2 cycles**, not 3!

---

## 🔄 **CYCLE 1: Add Tables**

### Step 1: Export
1. Open **Schema Inspector** page
2. Click **"Export Schema"**
3. Download JSON file

### Step 2: Edit (Tables Only)
1. Open JSON in editor
2. **Add ONLY new tables** to `tables[]` array
3. Don't add custom fields or relationships yet
4. Validate JSON (jsonlint.com)

### Step 3: Upload & Compare
1. Click **"Import Schema"**
2. Upload edited JSON
3. Click **"Compare Schema"**

### Step 4: Import
1. Review comparison - should show new tables to create
2. Click **"Import Selected"** (creates tables + basic fields)
3. Wait for completion
4. ✅ **Verify tables exist in Dataverse**

**What Dataverse Creates Automatically:**
- System fields: `createdby`, `modifiedby`, `createdon`, etc.
- System relationships: links to `systemuser`, `businessunit`, etc.
- Primary name field
- Basic lookup fields

---

## 🔄 **CYCLE 2: Add Fields & Relationships**

### Step 1: Export (Fresh)
1. Export schema again (now includes your new tables with their auto-created fields)
2. Download JSON

### Step 2: Edit (Fields & Relationships)
1. Open JSON in editor
2. **Add custom fields** to `fields[]` array
3. **Add custom relationships** to `relationships[]` array
4. Reference tables from Cycle 1
5. Validate JSON

### Step 3: Upload & Compare
1. Click **"Import Schema"**
2. Upload edited JSON
3. Click **"Compare Schema"**

### Step 4: Import
1. Review comparison - should show custom fields/relationships
2. Click **"Import Selected"** (creates fields + relationships + lookup fields)
3. Wait for completion
4. ✅ **Verify everything works in Dataverse**

---

## ✅ Why This Works

- **Cycle 1:** Tables create their own basic fields & relationships automatically
- **Cycle 2:** Add your custom fields and relationships to the existing tables
- Only need **2 cycles** because tables are self-sufficient initially!

---

## ✅ Best Practices

### 1. ALWAYS Export First (CRITICAL!)
```bash
# ❌ NEVER create schema JSON from scratch
# ✅ ALWAYS: Export → Edit → Upload → Compare → Import
```

**Why:**
- Export gives you the complete current state
- Tool does a diff comparison to detect changes
- Reduces risk of creating duplicates
- Ensures you're working with actual table/field names

### 2. Follow Naming Conventions
- **Logical names:** `sk_fieldname` (lowercase, underscores)
- **Schema names:** `sk_FieldName` (PascalCase)
- **Display names:** "Field Name" (human-readable)

### 3. Use Incrementing Values for Choices
```json
// Start at 126480000
{ "value": 126480000, "label": "Option 1" }
{ "value": 126480001, "label": "Option 2" }
{ "value": 126480002, "label": "Option 3" }
```

### 4. Validate Relationships
- Target entity must exist in `tables[]`
- Referencing field must exist in `fields[]`
- Cascade configuration affects data integrity

### 5. Use 2-Cycle Import Process
- **Cycle 1:** Export → Add tables → Import (tables auto-create basic fields)
- **Cycle 2:** Export → Add custom fields & relationships → Import
- Don't add everything in one import (dependency issues)

---

## 🐛 Common Issues & Solutions

### Issue: "Missing required field"
**Solution:** All `logicalName`, `schemaName`, `displayName` fields are required

### Issue: "Invalid optionSet reference"
**Solution:** `optionSet` must match a `choiceFields[].logicalName`

### Issue: "Target entity not found"
**Solution:** `targetEntity` must match a `tables[].logicalName`

### Issue: "Duplicate logicalName"
**Solution:** Ensure unique names across all fields in a table

---

## 📊 Example: Complete Workflow

### Scenario: Add a "Customer" table with lookup to Staff

**Step 1:** Add choice field (if needed)
```json
{
  "choiceFields": [
    {
      "logicalName": "sk_customertype",
      "displayName": "Customer Type",
      "options": [
        { "value": 126480000, "label": "Individual" },
        { "value": 126480001, "label": "Corporate" }
      ]
    }
  ]
}
```

**Step 2:** Add customer table
```json
{
  "tables": [
    {
      "logicalName": "sk_customers",
      "schemaName": "sk_Customer",
      "displayName": "Customer",
      "pluralName": "Customers",
      "ownership": "UserOwned",
      "fields": [
        {
          "logicalName": "sk_customername",
          "schemaName": "sk_CustomerName",
          "displayName": "Customer Name",
          "type": "String",
          "maxLength": 200,
          "required": true
        },
        {
          "logicalName": "sk_customertype",
          "schemaName": "sk_CustomerType",
          "displayName": "Customer Type",
          "type": "Picklist",
          "optionSet": "sk_customertype"
        }
      ]
    }
  ]
}
```

**Step 3:** Add relationship (this auto-creates the lookup field)
```json
{
  "relationships": [
    {
      "schemaName": "sk_entry_customer",
      "displayName": "Entry Customer",
      "type": "ManyToOne",
      "referencingEntity": "sk_staff_entry",
      "referencedEntity": "sk_customers",
      "referencingAttribute": "sk_customer_lookup",
      "cascadeConfiguration": {
        "Delete": "RemoveLink",
        "Assign": "NoCascade"
      }
    }
  ]
}
```

**Note:** Don't add the lookup field to `fields[]` - Dataverse creates it automatically when you create the relationship.

**Step 4:** Import and test!

---

## 📚 Related Documentation

- **Schema Inspector:** `src/pages/DataverseSchemaInspector.jsx`
- **Schema Exporter:** `configs/builders/schemaExporter.js`
- **CRUD Guide:** `docs/reference/SCHEMA-CRUD-COMPLETE-GUIDE.md`
- **Field Addition:** `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`

---

**Last Updated:** 2025-01-13  
**Version:** 1.0
