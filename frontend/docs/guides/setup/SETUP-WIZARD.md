# 🎯 RFHL Setup Wizard Guide

**Version**: 1.0.0  
**Last Updated**: October 8, 2025

---

## Overview

The RFHL Setup Wizard is an interactive tool that helps you create a complete, modular configuration for your new application. It guides you through defining tables, fields, roles, and all other settings needed to wire up the @rfhl packages.

## Quick Start

### Option 1: Interactive Wizard (Recommended)

```bash
node configs/setup-wizard.js
```

The wizard will ask you questions and generate a complete configuration file.

### Option 2: Copy Template

```bash
cp configs/template.config.js configs/myapp.config.js
# Edit myapp.config.js with your details
```

### Option 3: Programmatic Builder

```javascript
import { ConfigBuilder } from './configs/config-builder.js';

const builder = new ConfigBuilder('myapp_');
builder.setAppInfo('My App', 'Description');
builder.addTable('mainEntity', ['name', 'date', 'amount']);
builder.addRBAC(['Admin', 'Manager'], ['Guest']);
builder.addAudit('mainEntity', ['name', 'date', 'amount']);

const config = builder.build();
```

---

## Setup Wizard Steps

### Step 1: App Information

The wizard asks for basic app details:

- **App Name**: Display name (e.g., "LDC Portal")
- **App Description**: Brief description
- **Version**: Semantic version (e.g., "1.0.0")

**Example**:
```
App Name: LDC Portal
App Description: Loan Documentation Center - Rejections Tracking
Version: 1.0.0
```

### Step 2: Publisher Prefix

Your publisher prefix is a unique identifier for your app's Dataverse tables and fields.

**Format**: `{org}{app}_`
- 2-8 lowercase letters
- Must end with underscore
- Examples: `ldcp_` (LDC Portal), `atsp_` (ATS Portal), `hrp_` (HR Portal)

**Example**:
```
Publisher Prefix: ldcp
✅ Prefix set to: ldcp_
```

**Why it matters**: All your table and field names will use this prefix, ensuring they don't conflict with other apps in the same Dataverse environment.

### Step 3: Tables Configuration

Define your Dataverse tables and their fields.

#### Main Entity Table

Every app needs at least one main data table.

**Example**:
```
Table name: staff_entry
Fields:
  - name (ldcp_name)
  - date (ldcp_date)
  - amount (ldcp_amount)
  - territory (ldcp_territory)
  - function (ldcp_function)
  - status (ldcp_status)
  - notes (ldcp_notes)
```

#### Audit Trail Table (Optional)

If you want audit logging:

```
Do you need audit logging? (y/n): y

Table name: audittrail
Predefined fields:
  - actiontype (ldcp_actiontype)
  - user (ldcp_user)
  - userrole (ldcp_userrole)
  - fieldchanges (ldcp_fieldchanges)
  - entry_id (ldcp_entry_id)
```

#### Staff Management Table (Optional)

If you want RBAC (role-based access control):

```
Do you need role-based access control (RBAC)? (y/n): y

Table name: staff_management
Predefined fields:
  - name (ldcp_name)
  - position (ldcp_position)
  - department (ldcp_department)
  - email (ldcp_email)
```

#### Custom Tables (Optional)

Add as many additional tables as needed.

### Step 4: RBAC Configuration

Define roles and permissions.

**Admin Roles**: Users with full access
```
Admin roles: Supervisor, Developer
```

**Restricted Roles**: Users with limited access
```
Restricted roles: Clerical, Guest
```

**Department-based Access**: Optional
```
Use department-based access control? (y/n): n
```

### Step 5: Audit Configuration

Configure what to track in audit logs.

**Fields to Track**:
```
Which fields should be tracked in audit logs?
Available fields:
  - name (ldcp_name)
  - date (ldcp_date)
  - amount (ldcp_amount)
  - territory (ldcp_territory)
  - function (ldcp_function)
  - status (ldcp_status)

Fields to track: name, date, amount, territory, function, status
```

### Step 6: Features

Enable/disable app features.

```
Enable audit logging? (y/n): y
Enable RBAC? (y/n): y
Enable data export? (y/n): y
Enable analytics charts? (y/n): y
Enable background data refresh? (y/n): y
Enable dark mode? (y/n): y
```

### Step 7: Review & Generate

Review your configuration and confirm.

```json
{
  "appName": "LDC Portal",
  "publisherPrefix": "ldcp_",
  "tables": {
    "staffEntry": "ldcp_staff_entry",
    "auditTrail": "ldcp_audittrail",
    "staffManagement": "ldcp_staff_management"
  },
  "fields": {
    "staffEntry": {
      "name": "ldcp_name",
      "date": "ldcp_date",
      ...
    }
  },
  ...
}

Does this look correct? (y/n): y

✅ Configuration complete!
📁 Save this to: configs/ldcp.config.js
```

---

## Using Your Configuration

Once you have your configuration file, use it with @rfhl packages:

```javascript
import config from './configs/myapp.config.js';
import { createAuditService } from '@rfhl/audit';
import { createAccessControl } from '@rfhl/rbac';
import { createDataManager } from '@rfhl/data';

// Initialize services with your config
const auditService = createAuditService(config.audit);
const accessControl = createAccessControl(config.rbac);
const dataManager = createDataManager({
  entityName: config.tables.mainEntity,
  selectFields: Object.values(config.fields.mainEntity)
});
```

---

## Field Types Reference

The wizard supports all Dataverse field types:

### Text Fields
- **Single Line of Text**: Short text (e.g., names, codes)
- **Multiple Lines of Text**: Long text (e.g., notes, descriptions)
- **Email**: Email addresses with validation
- **URL**: Web addresses
- **Phone**: Phone numbers

### Number Fields
- **Whole Number**: Integers
- **Decimal Number**: Decimal values with precision
- **Floating Point Number**: Scientific notation
- **Currency**: Monetary values with formatting

### Date & Time Fields
- **Date and Time**: Full timestamp
- **Date Only**: Date without time

### Choice Fields
- **Choice (Option Set)**: Single selection dropdown
- **Choices (Multi-Select)**: Multiple selections
- **Yes/No (Boolean)**: True/False toggle

### Relationship Fields
- **Lookup**: Reference to another table
- **Customer**: Lookup to Account or Contact
- **Owner**: User or Team ownership

### File Fields
- **File**: File attachments (up to 128 MB)
- **Image**: Image files (up to 30 MB)

### System Fields
- **Unique Identifier (GUID)**: Globally unique ID
- **Calculated Field**: Auto-calculated values
- **Rollup Field**: Aggregated values from related records

---

## Validation

The wizard automatically validates your configuration:

### Publisher Prefix
✅ Valid: `ldcp_`, `atsp_`, `hrp_`  
❌ Invalid: `LDC_`, `ldcp`, `a_`, `verylongprefix_`

### Table Names
✅ Valid: `ldcp_staff_entry`, `atsp_applications`  
❌ Invalid: `staff_entry` (missing prefix), `ldcp-staff-entry` (use underscore)

### Field Names
✅ Valid: `ldcp_name`, `ldcp_date`, `ldcp_amount`  
❌ Invalid: `name` (missing prefix), `ldcp-name` (use underscore)

---

## Troubleshooting

### "Missing required configuration fields"

**Problem**: A package throws an error about missing config fields.

**Solution**: Check that your config has all required fields for that package:

```javascript
// For @rfhl/audit
config.audit = {
  auditTableName: 'ldcp_audittrail',
  entityTableName: 'ldcp_staff_entry',
  entityLookupField: 'ldcp_entry_id',
  actionTypeField: 'ldcp_actiontype',
  userField: 'ldcp_user',
  userRoleField: 'ldcp_userrole',
  fieldChangesField: 'ldcp_fieldchanges',
  staffNameField: 'ldcp_name',
  // ... other fields
};

// For @rfhl/rbac
config.rbac = {
  staffTableName: 'ldcp_staff_management',
  staffNameField: 'ldcp_name',
  roleField: 'ldcp_position',
  adminRoles: ['Supervisor', 'Developer']
};
```

### "Invalid publisher prefix"

**Problem**: Prefix doesn't match the required format.

**Solution**: Use 2-8 lowercase letters followed by underscore:
- ✅ `ldcp_`, `atsp_`, `hrp_`
- ❌ `LDC_`, `ldcp`, `a_`

### "Table not found in Dataverse"

**Problem**: Your app references tables that don't exist in Dataverse.

**Solution**: 
1. Create the tables in Dataverse first
2. Use the exact table names (including prefix) in your config
3. Ensure the prefix matches your Dataverse solution publisher prefix

### "Field not found on table"

**Problem**: Your app references fields that don't exist.

**Solution**:
1. Create the fields in Dataverse first
2. Use the exact field names (including prefix) in your config
3. Check for typos in field names

---

## Best Practices

### 1. Use Descriptive Prefixes
- ✅ `ldcp_` (LDC Portal), `atsp_` (ATS Portal)
- ❌ `app_`, `test_`, `x_`

### 2. Consistent Naming
- Use lowercase with underscores
- Be descriptive: `staff_entry` not `entry`
- Group related fields: `address_street`, `address_city`, `address_zip`

### 3. Plan Your Tables
- Start with main entity
- Add audit/RBAC if needed
- Add supporting tables last

### 4. Track Important Fields
- Don't track everything in audit logs
- Focus on business-critical fields
- Exclude calculated/system fields

### 5. Define Clear Roles
- Keep role names simple
- Use hierarchy: Admin > Manager > User > Guest
- Document what each role can do

---

## Examples

### Example 1: Simple App

```javascript
{
  appName: "Task Tracker",
  publisherPrefix: "task_",
  tables: {
    tasks: "task_tasks"
  },
  fields: {
    tasks: {
      title: "task_title",
      description: "task_description",
      status: "task_status",
      dueDate: "task_due_date"
    }
  },
  features: {
    audit: false,
    rbac: false,
    export: true,
    charts: false
  }
}
```

### Example 2: Full-Featured App

```javascript
{
  appName: "HR Portal",
  publisherPrefix: "hrp_",
  tables: {
    employees: "hrp_employees",
    auditTrail: "hrp_audittrail",
    staffManagement: "hrp_staff_management"
  },
  fields: {
    employees: {
      name: "hrp_name",
      email: "hrp_email",
      department: "hrp_department",
      position: "hrp_position",
      salary: "hrp_salary",
      hireDate: "hrp_hire_date"
    },
    auditTrail: { /* ... */ },
    staffManagement: { /* ... */ }
  },
  rbac: {
    staffTableName: "hrp_staff_management",
    staffNameField: "hrp_name",
    roleField: "hrp_position",
    adminRoles: ["HR Manager", "Admin"],
    restrictedRoles: ["Employee"]
  },
  audit: {
    auditTableName: "hrp_audittrail",
    entityTableName: "hrp_employees",
    fieldsToTrack: ["hrp_salary", "hrp_position", "hrp_department"]
  },
  features: {
    audit: true,
    rbac: true,
    export: true,
    charts: true
  }
}
```

---

## Next Steps

After creating your configuration:

1. **Validate it**:
   ```javascript
   import { validateConfig } from '@rfhl/config';
   const result = validateConfig(myConfig);
   console.log(result);
   ```

2. **Create Dataverse tables** matching your config

3. **Initialize services** in your app:
   ```javascript
   import config from './configs/myapp.config.js';
   // Initialize @rfhl packages with config
   ```

4. **Test thoroughly** with your Dataverse environment

---

## Support

- **Documentation**: `docs/guides/`
- **Examples**: `configs/ldc.config.js`, `configs/template.config.js`
- **Validation**: Use `@rfhl/config` package

---

**Happy Building! 🚀**
