# Dataverse Integration - Complete Guide

**Purpose:** Comprehensive guide to how this project integrates with Microsoft Dataverse  
**For:** AI systems, developers, and anyone building/maintaining this project  
**Last Updated:** 2025-10-11  
**Status:** ✅ Production-Ready Reference

---

## 🎯 Quick Navigation

- [System Overview](#system-overview)
- [Data Flow Architecture](#data-flow-architecture)
- [Choice Fields (Critical!)](#choice-fields-the-killer-issue)
- [Field Mappings Reference](#field-mappings-reference)
- [Service Layer Guide](#service-layer-guide)
- [Common Patterns](#common-patterns--best-practices)
- [Troubleshooting](#troubleshooting-guide)

---

## System Overview

### What We're Building
A **config-driven baseline portal** that connects to Microsoft Dataverse for CRUD operations on two main entities:
1. **Staff Entries** (`sk_staff_entries`) - Work activity records
2. **Staff Management** (`sk_staff_management`) - Employee records

### Key Architecture Principles
1. ✅ **Config-driven** - Everything in `configs/` for easy rebranding
2. ✅ **Type-safe** - Handle Dataverse's unpredictable types (numbers, nulls, objects)
3. ✅ **Transform at boundary** - Convert Dataverse data → app format as early as possible
4. ✅ **Audit everything** - Full audit trail for all changes
5. ✅ **Performance-first** - Caching, pagination, optimistic updates

---

## Data Flow Architecture

### 🔄 The Complete Journey (Dataverse → UI)

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. DATAVERSE (Source of Truth)                                  │
│    - Tables: sk_staff_entries, sk_staff_management              │
│    - Choice fields stored as: NUMBERS (126480000, 126480001...) │
│    - Lookups stored as: GUIDs with @odata.bind                  │
│    - OData annotations: sk_field@OData.Community.Display.V1...  │
└───────────────────────────┬─────────────────────────────────────┘
                            │ Xrm.WebApi.retrieveMultipleRecords()
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. CentralizedDataManager (Data Loading Layer)                  │
│    Location: src/services/CentralizedDataManager.js             │
│                                                                  │
│    Jobs:                                                         │
│    ✅ Load raw data from Dataverse                              │
│    ✅ Pagination (handle nextLink)                              │
│    ✅ Error handling                                            │
│    ⚠️  CRITICAL: Must transform choice fields HERE!             │
│                                                                  │
│    loadStaffManagementData() {                                  │
│      // Fetch data                                              │
│      // ↓ TRANSFORM CHOICE FIELDS (lines 299-311)              │
│      transformedData = data.map(staff => ({                     │
│        ...staff,                                                │
│        position: getPositionLabel(staff.sk_position),           │
│        department: getDepartmentLabel(staff.sk_department)      │
│      }))                                                        │
│    }                                                             │
└───────────────────────────┬─────────────────────────────────────┘
                            │ Returns transformed data
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. DataTransformers (Transformation Utilities)                  │
│    Location: src/services/DataTransformers.js                   │
│                                                                  │
│    Core Functions:                                              │
│    - getPositionLabel(numericValue) → "Loan Officer"            │
│    - getDepartmentLabel(numericValue) → "Operations"            │
│    - enrichStaffWithManagementData() - Merge lookup data        │
│                                                                  │
│    How it works:                                                │
│    1. Check for OData formatted value first                     │
│    2. Look up in choice field cache (window.choiceFieldData)    │
│    3. Fallback to numeric value if not found                    │
└───────────────────────────┬─────────────────────────────────────┘
                            │ Transformed entities
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. AppContext (Global State)                                    │
│    Location: src/context/ (multi-context pattern)               │
│                                                                  │
│    Stores:                                                       │
│    - staffData: Staff management records (with text labels)     │
│    - staffEntries: Entry records (with text labels)             │
│    - Choice field options (for dropdowns)                       │
│    - Current user & permissions                                 │
└───────────────────────────┬─────────────────────────────────────┘
                            │ Context provides data to components
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. UI Components (Display Layer)                                │
│    Location: src/pages/, src/components/                        │
│                                                                  │
│    Display text labels (NOT numeric values):                    │
│    - StaffManagement.jsx: Shows "Loan Officer"                  │
│    - Entries.jsx: Shows "Completed"                             │
│    - DataTable: Renders human-readable values                   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ↓
                    USER SEES: Text labels!
```

---

## Choice Fields: The Killer Issue

### ⚠️ THE PROBLEM

**Dataverse stores choice fields as NUMBERS, not text.**

```javascript
// What Dataverse stores:
sk_position: 126480000

// What users see should be:
position: "Loan Officer"
```

**If you forget to transform, users see:** `126480000` ❌

### ✅ THE SOLUTION

**Transform choice fields at the DATA LOADING boundary.**

#### Where to Transform:

**1. Loading Staff Management Data** (Most Common Issue)
```javascript
// ❌ WRONG: Return raw data
async loadStaffManagementData() {
  const data = await webApi.retrieveMultipleRecords(...);
  return data; // Users will see 126480000!
}

// ✅ CORRECT: Transform before returning
async loadStaffManagementData() {
  const data = await webApi.retrieveMultipleRecords(...);
  
  return data.map(staff => ({
    ...staff,
    // Transform numeric → text
    position: getPositionLabel(staff.sk_position, staff['sk_position@OData.Community.Display.V1.FormattedValue']),
    department: getDepartmentLabel(staff.sk_department, staff['sk_department@OData.Community.Display.V1.FormattedValue']),
    // Keep original for editing
    sk_position_value: staff.sk_position,
    sk_department_value: staff.sk_department
  }));
}
```

**Location:** `src/services/CentralizedDataManager.js` lines 299-311

**2. Loading Staff Entries** (Already Correct)
```javascript
// ✅ Already handled in CentralizedDataManager.loadStaffEntries()
// Uses DynamicChoiceFieldService to transform all choice fields
```

#### Helper Functions:

```javascript
// src/services/DataTransformers.js

/**
 * Convert position choice value to label
 * @param {number} positionValue - Numeric choice value (126480000)
 * @param {string} formattedValue - OData formatted value (priority)
 * @returns {string} - "Loan Officer" or "Manager"
 */
export function getPositionLabel(positionValue, formattedValue = null) {
  // 1. Check OData formatted value (most reliable)
  if (formattedValue) return formattedValue;
  
  // 2. Look up in choice field cache
  if (window.choiceFieldData?.sk_positionChoices) {
    const choice = window.choiceFieldData.sk_positionChoices.find(
      c => c.value === positionValue
    );
    if (choice) return choice.label;
  }
  
  // 3. Fallback to numeric value
  return positionValue;
}

// Same pattern for getDepartmentLabel()
```

### 🎯 Quick Checklist: Did I Transform Choice Fields?

When loading ANY data from Dataverse:

- [ ] Does this entity have choice fields?
- [ ] Am I calling `getPositionLabel()` / `getDepartmentLabel()` / etc?
- [ ] Am I keeping original numeric values for editing (`sk_field_value`)?
- [ ] Are pages displaying text labels (not numbers)?

---

## Field Mappings Reference

### Staff Entry Table (`sk_staff_entries`)

| Dataverse Field               | Field Type        | App Field Name              | Display Example              | Notes                          |
|-------------------------------|-------------------|-----------------------------|------------------------------|--------------------------------|
| `sk_staff_entryid`            | GUID (Primary)    | `id`                        | `"abc-123-def"`              | Primary key                    |
| `sk_Staff_Name`               | Lookup            | `staffName`                 | `"John Doe"`                 | → `sk_staff_management`        |
| `sk_date`                     | Date              | `date`                      | `"2025-10-11"`               | User input date                |
| `sk_function`                 | Choice (number)   | `function`                  | `"Loan Application"`         | ⚠️ Transform required          |
| `sk_reportfacilitytype`       | Choice (number)   | `reportFacilityType`        | `"Loan Facilitation"`        | ⚠️ Transform required          |
| `sk_territory`                | Choice (number)   | `territory`                 | `"North"`                    | ⚠️ Transform required          |
| `sk_branch`                   | Choice (number)   | `branch`                    | `"Arima"`                    | ⚠️ Transform required          |
| `sk_region`                   | Choice (number)   | `region`                    | `"Caribbean"`                | ⚠️ Transform required          |
| `sk_reportfacilitystatus`     | Choice (number)   | `reportFacilityStatus`      | `"Completed"`                | ⚠️ Transform required          |
| `sk_customername`             | Text              | `customerName`              | `"ACME Corp"`                | Plain text                     |
| `sk_customerrim`              | Whole Number      | `customerRim`               | `123456`                     | Numeric, clean before save     |
| `sk_amount`                   | Currency          | `amount`                    | `50000.00`                   | Decimal/float                  |
| `sk_currencytype`             | Choice (number)   | `currencyType`              | `"TTD"`                      | ⚠️ Transform required          |
| `sk_officerworkingminutes`    | Whole Number      | `officerWorkingMinutes`     | `25`                         | Calculated field               |
| `sk_inboxtime`                | DateTime          | `inboxTime`                 | `"2025-10-11T09:30:00Z"`     | ISO 8601 format                |
| `createdon`                   | DateTime (system) | `createdOn`                 | `"2025-10-11T10:00:00Z"`     | System field (read-only)       |

### Staff Management Table (`sk_staff_management`)

| Dataverse Field               | Field Type        | App Field Name              | Display Example              | Notes                          |
|-------------------------------|-------------------|-----------------------------|------------------------------|--------------------------------|
| `sk_staff_managementid`       | GUID (Primary)    | `id`                        | `"xyz-456-abc"`              | Primary key                    |
| `sk_name`                     | Text              | `name`                      | `"Jane Smith"`               | Staff member name              |
| `sk_position`                 | Choice (number)   | `position`                  | `"Loan Officer"`             | ⚠️ **MUST TRANSFORM!**         |
| `sk_department`               | Choice (number)   | `department`                | `"Operations"`               | ⚠️ **MUST TRANSFORM!**         |
| `sk_email`                    | Email             | `email`                     | `"jane@company.com"`         | Optional                       |
| `sk_active`                   | Yes/No (boolean)  | `isActive`                  | `true`                       | Active status                  |

### ⚠️ CRITICAL: ID Field Variations

Different entities use different ID field names!

```javascript
// Staff Entry
entry.id              // ✅ Use this

// Staff Management
staff.sk_staff_managementid   // ✅ Primary ID
staff.id                      // ⚠️ May also exist (transformed)

// When searching by ID, check BOTH:
const found = staffData.find(s => 
  s.id === id || 
  s.sk_staff_managementid === id ||
  String(s.id) === String(id)  // Handle type differences
);
```

**Issue:** EditStaff.jsx was only checking `staff.id`, causing "not found" errors.  
**Fix:** Check all ID field variations (lines 90-95 in EditStaff.jsx)

---

## Service Layer Guide

### Overview: What Each Service Does

```
src/services/
├─ CentralizedDataManager.js    ← Main orchestrator (LOAD data)
├─ EntryDataManager.js           ← Entry CRUD operations
├─ StaffDataManager.js           ← Staff CRUD operations
├─ DataTransformers.js           ← Transform utilities (CRITICAL!)
├─ DynamicChoiceFieldService.js  ← Choice field resolution
├─ AuditTrailService.js          ← Audit logging
└─ DataverseAPI.js               ← Low-level Xrm.WebApi wrapper
```

### CentralizedDataManager.js

**Purpose:** Single source for loading ALL data from Dataverse

**When to use:** 
- App startup (initial data load)
- Refresh data
- Get cached data

**Key Methods:**

```javascript
// Load everything (called at app start)
await centralizedDataManager.initializeData();

// Refresh all data
await centralizedDataManager.forceRefresh();

// Get cached staff management data
const staffData = await centralizedDataManager.getStaffManagementData();

// Get cached staff entries
const entries = await centralizedDataManager.getStaffEntries();
```

**⚠️ CRITICAL - Data Transformation Happens Here:**

```javascript
// Line 251-311: loadStaffManagementData()
async loadStaffManagementData() {
  // ... fetch data ...
  
  // ✅ Transform choice fields (lines 299-311)
  const transformedData = successfulData.map(staff => ({
    ...staff,
    position: getPositionLabel(staff.sk_position, staff['sk_position@OData.Community.Display.V1.FormattedValue']),
    department: getDepartmentLabel(staff.sk_department, staff['sk_department@OData.Community.Display.V1.FormattedValue']),
    sk_position_value: staff.sk_position,
    sk_department_value: staff.sk_department
  }));
  
  return transformedData;
}
```

**If you modify this function and forget transformation → Users see numbers!**

### EntryDataManager.js

**Purpose:** Create, update, delete staff entry records

**Key Methods:**

```javascript
import { createStaffEntry, updateStaffEntry, deleteStaffEntry } from './EntryDataManager.js';

// Create new entry
await createStaffEntry(entryData, staffLookupCache);

// Update existing entry (INCLUDES AUDIT LOGGING!)
await updateStaffEntry(entryId, updateData, getEntryByIdFn, choiceService);

// Soft delete (sets status to "Deleted")
await deleteStaffEntry(entryId, getEntryByIdFn);
```

**⚠️ Audit Trail Integration:**

```javascript
// updateStaffEntry() automatically logs to audit trail (line 277)
await auditTrailService.logUpdate(entryId, originalData, updateData);
```

**If audit trail not appearing:**
1. Check console for `🔍 AUDIT TRAIL SERVICE:` logs
2. Verify `logUpdate()` is being called
3. Check if changes were detected (no changes = no log)

### DataTransformers.js

**Purpose:** THE MOST IMPORTANT FILE for choice field transformation

**Core Functions:**

```javascript
// Transform choice field numeric values → text labels
getPositionLabel(numericValue, formattedValue)
getDepartmentLabel(numericValue, formattedValue)

// Enrich staff records with management data
enrichStaffWithManagementData(uniqueStaff, managementData)

// Extract unique staff from entries
extractUniqueStaffMembers(entries)
```

**How to Use:**

```javascript
import { getPositionLabel, getDepartmentLabel } from './DataTransformers.js';

// When loading data from Dataverse
const staff = {
  sk_position: 126480000,
  sk_position_formatted: staff['sk_position@OData.Community.Display.V1.FormattedValue']
};

// Transform
const displayPosition = getPositionLabel(staff.sk_position, staff.sk_position_formatted);
// → "Loan Officer"
```

### AuditTrailService.js

**Purpose:** Log all create/update/delete operations for compliance

**Key Methods:**

```javascript
// Log creation
await auditTrailService.logCreation(entryId, entryData, userInfo);

// Log update (compares old vs new)
await auditTrailService.logUpdate(entryId, originalData, updatedData, userInfo);

// Log deletion
await auditTrailService.logDeletion(entryId, deletedData, userInfo);
```

**How it works:**

1. Compare original vs updated data
2. Find changed fields only
3. Transform numeric IDs → text labels (for readability)
4. Create audit record in `sk_ldcaudittrail` table
5. Dispatch `auditTrailLogged` event to refresh UI

**Extensive logging built-in:**
- `🔍 AUDIT TRAIL SERVICE:` - Main operations
- `🔍 COMPARISON DEBUG:` - Field change detection
- `🔍 FIELD CHANGES DEBUG:` - What's being saved
- `🔔 DISPATCHING auditTrailLogged event` - UI refresh

---

## Common Patterns & Best Practices

### Pattern 1: Loading Data with Transformation

```javascript
// ❌ WRONG - Returns raw Dataverse data
async loadMyData() {
  const result = await Xrm.WebApi.retrieveMultipleRecords('sk_mytable', query);
  return result.entities; // Choice fields are numbers!
}

// ✅ CORRECT - Transform at boundary
async loadMyData() {
  const result = await Xrm.WebApi.retrieveMultipleRecords('sk_mytable', query);
  
  return result.entities.map(item => ({
    ...item,
    // Transform choice fields
    myChoiceField: getMyChoiceLabel(item.sk_mychoicefield, item['sk_mychoicefield@OData.Community.Display.V1.FormattedValue']),
    // Keep original for editing
    sk_mychoicefield_value: item.sk_mychoicefield
  }));
}
```

### Pattern 2: Creating/Updating Records

```javascript
// ✅ Use EntryDataManager or StaffDataManager, not direct Xrm.WebApi

// Create entry
import { createStaffEntry } from './EntryDataManager.js';
await createStaffEntry(entryData, staffLookupCache);

// Update entry (includes audit logging)
import { updateStaffEntry } from './EntryDataManager.js';
await updateStaffEntry(entryId, updateData, getEntryByIdFn, choiceService);
```

### Pattern 3: Finding Records by ID

```javascript
// ❌ BAD - Only checks one ID field
const found = data.find(item => item.id === searchId);

// ✅ GOOD - Check multiple ID field variations
const found = data.find(item => 
  item.id === searchId || 
  item.sk_primary_id === searchId ||
  String(item.id) === String(searchId) // Handle type coercion
);
```

### Pattern 4: Handling Choice Fields in Forms

```javascript
// When LOADING for editing: Use original numeric value
const formData = {
  sk_position: staff.sk_position_value || staff.sk_position // Numeric!
};

// When DISPLAYING: Use text label
<div>{staff.position}</div> {/* "Loan Officer" */}

// When SAVING: Send numeric value to Dataverse
const dataverseData = {
  sk_position: formData.sk_position // Send number, not text!
};
```

### Pattern 5: Date Filtering

```javascript
// ⚠️ TWO date fields exist:
// - 'date': User input date (sk_date) ← Use for filters!
// - 'createdOn': System timestamp ← Only for audit/history

// Config location: configs/business/dateFiltering.js
defaultDateField: 'date' // ✅ User's date, not system timestamp

// Usage
import { filterEntriesByDatePreset } from '../utils/dateFiltering.js';
const filtered = filterEntriesByDatePreset(entries, 'today');
```

---

## Troubleshooting Guide

### Issue: Staff Table Shows Numbers Instead of Text

**Symptoms:**
- Staff management table shows `126480000` instead of "Loan Officer"
- Position/Department columns have numeric values

**Root Cause:**
- Choice fields not transformed in `CentralizedDataManager.loadStaffManagementData()`

**Fix:**
1. Open `src/services/CentralizedDataManager.js`
2. Check lines 299-311 in `loadStaffManagementData()`
3. Ensure transformation is present:
```javascript
const transformedData = successfulData.map(staff => ({
  ...staff,
  position: getPositionLabel(staff.sk_position, ...),
  department: getDepartmentLabel(staff.sk_department, ...)
}));
```

**Prevention:** Always transform choice fields at data loading boundary!

---

### Issue: Edit Staff Member - "Not Found" Error

**Symptoms:**
- Click "Edit" on any staff member
- Get error: "Staff member not found"
- Redirects back to staff list

**Root Cause:**
- ID field mismatch (`id` vs `sk_staff_managementid`)
- Component checking wrong ID field

**Fix:**
1. Open `src/pages/EditStaff.jsx`
2. Check ID lookup logic (lines 90-95)
3. Ensure checking all ID variations:
```javascript
const staffMember = staffData.find(staff => 
  staff.id === id || 
  staff.sk_staff_managementid === id ||
  String(staff.id) === String(id)
);
```

**Debug:**
- Open browser console (F12)
- Look for logs: `🔍 EditStaff - Looking for staff member with ID:`
- Check what IDs are available in staffData

---

### Issue: Edit Entry - Audit Trail Not Updating

**Symptoms:**
- Edit an entry and save
- Audit trail doesn't show the update
- Add entry works fine (audit appears)

**Root Cause:**
Multiple possibilities:
1. Audit logging code not being called
2. No changes detected (editing without changing anything)
3. Audit service error (check console)

**Debug Steps:**

1. **Open Browser Console (F12)**

2. **Edit an entry and save**

3. **Look for these logs:**

```
✅ Expected logs:
🔍 EDIT ENTRY - Calling updateStaffEntry with: {...}
✅ EDIT ENTRY - updateStaffEntry completed successfully
🔍 AUDIT TRAIL SERVICE: logUpdate called for entry abc-123
🔍 COMPARISON DEBUG - DETECTED CHANGES: {...}
🔔 DISPATCHING auditTrailLogged event for entry: abc-123

❌ Missing logs mean:
- No "EDIT ENTRY" logs → updateStaffEntry not being called
- No "AUDIT TRAIL" logs → auditTrailService.logUpdate() not called
- "No changes detected" → You didn't actually change anything
- Error messages → Check error, likely Dataverse permission issue
```

**Fix Options:**

**A. If no logs appear:**
```javascript
// Check src/pages/EditEntry.jsx line 607
// Ensure updateStaffEntry is being called
await updateStaffEntry(id, entryData);
```

**B. If "No changes detected":**
- This is expected! Audit only logs actual changes
- Try changing a field value and save again

**C. If error in logs:**
- Check Dataverse permissions for `sk_ldcaudittrail` table
- Verify user has Create permission on audit table

---

### Issue: Date Filter "Today" Not Working

**Symptoms:**
- Select "Today" from date filter
- Shows entries from wrong dates or no entries
- Yesterday/This Month might work but Today doesn't

**Root Cause:**
- Config using wrong date field (`createdOn` instead of `date`)

**Fix:**
1. Open `configs/business/dateFiltering.js`
2. Check line 14:
```javascript
defaultDateField: 'date' // ✅ Use user's date
// NOT: 'createdOn' ❌ (system timestamp)
```

**Why:** 
- `date` (sk_date) = Date user selected (relevant for filtering)
- `createdOn` = When system created record (not relevant for work date)

---

### Issue: Form Dropdown Shows Wrong Value on Edit

**Symptoms:**
- Edit form loads
- Dropdown shows wrong value or "Please select..."
- Actual value is set but not displayed

**Root Cause:**
- Form expecting numeric value but receiving text label

**Fix:**
```javascript
// ❌ WRONG - Using text label for dropdown
const formData = {
  sk_position: staff.position // "Loan Officer" ❌
};

// ✅ CORRECT - Use original numeric value
const formData = {
  sk_position: staff.sk_position_value || staff.sk_position // 126480000 ✅
};
```

**Remember:** 
- Dropdowns work with numeric choice values
- Display text labels separately

---

## Adding New Fields & Tables

**For adding new fields or tables to the system, follow the complete lifecycle:**

### Adding New Fields
- **Complete Guide:** `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`
- **Quick Reference:** `docs/reference/FIELD-ADDITION-QUICK-REF.md`

**The 10-step process covers:**
1. Create in Dataverse
2. Schema configuration
3. Dataverse mappings
4. Data loading queries
5. Data transformation
6. CRUD operations
7. Form implementation
8. Display components
9. Audit trail
10. Validation & testing

**Critical:** Missing even ONE step causes silent data loss!

### Adding New Tables
Follow the same 10-step pattern but for entire new entities:
- Create table in Dataverse
- Create table configuration
- Create field definitions
- Create data managers
- Create forms and pages
- Update audit trail

---

## Advanced Topics

### Pagination & nextLink

Dataverse returns max 5000 records per request. Use pagination:

```javascript
let allData = [];
let currentResult = await webApi.retrieveMultipleRecords(table, query);
allData = [...currentResult.entities];

while (currentResult.nextLink) {
  const nextUrl = new URL(currentResult.nextLink);
  const nextQuery = nextUrl.search;
  currentResult = await webApi.retrieveMultipleRecords(table, nextQuery);
  allData = [...allData, ...currentResult.entities];
}
```

**Location:** `CentralizedDataManager.js` lines 277-283

### Lookup Relationships

**Creating records with lookups:**

```javascript
// Staff Entry has lookup to Staff Management
const entryData = {
  'sk_Staff_Name@odata.bind': `/sk_staff_managements(${staffId})`
};

await Xrm.WebApi.createRecord('sk_staff_entry', entryData);
```

**Pattern:** `{fieldName}@odata.bind: /{tableName}({guid})`

### OData Annotations

Dataverse returns formatted values via OData annotations:

```javascript
const staff = {
  sk_position: 126480000, // Raw value
  'sk_position@OData.Community.Display.V1.FormattedValue': 'Loan Officer' // Formatted
};

// ✅ ALWAYS check formatted value first!
const display = staff['sk_position@OData.Community.Display.V1.FormattedValue'] 
  || getPositionLabel(staff.sk_position);
```

---

## Testing Checklist

When making changes to Dataverse integration:

- [ ] **Choice Fields**: Did I transform numeric values to labels?
- [ ] **ID Fields**: Am I checking all ID field variations?
- [ ] **Audit Trail**: Is logging working (check console)?
- [ ] **Date Filters**: Using 'date' field, not 'createdOn'?
- [ ] **Lookups**: Using @odata.bind for relationships?
- [ ] **Error Handling**: Try/catch with logging?
- [ ] **Type Safety**: Handling null/undefined/number/string?
- [ ] **Build**: Does `pnpm build` pass?

---

## Quick Reference: Files to Check

| Issue                          | File to Check                             | Line Range |
|--------------------------------|-------------------------------------------|------------|
| Staff table shows numbers      | `CentralizedDataManager.js`               | 299-311    |
| Edit staff not found           | `EditStaff.jsx`                           | 90-95      |
| Audit trail not working        | `EditEntry.jsx`, `EntryDataManager.js`    | 607, 277   |
| Date filter wrong              | `configs/business/dateFiltering.js`       | 14         |
| Choice field transformation    | `DataTransformers.js`                     | 317-391    |
| Field mappings                 | `configs/schema/fields/`                  | All        |

---

## Summary: Golden Rules

1. ✅ **Transform choice fields at data loading boundary** (CentralizedDataManager)
2. ✅ **Check all ID field variations** when finding records
3. ✅ **Use EntryDataManager/StaffDataManager** for CRUD (includes audit logging)
4. ✅ **Keep original numeric values** for editing (`sk_field_value`)
5. ✅ **Display text labels** to users
6. ✅ **Save numeric values** to Dataverse
7. ✅ **Check browser console** for detailed logs (F12)
8. ✅ **Test in Dataverse** (not just local demo data)

---

**Last Updated:** 2025-10-11  
**Maintained By:** Project Team  
**For Issues:** Check console logs, review this guide, search codebase

