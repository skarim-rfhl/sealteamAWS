# Audit Trail Complete Guide - Entries Page

**Purpose:** Complete guide to how the audit trail system works for the Entries page, including full cycle, table structure, and field requirements.

**Last Updated:** 2025-01-13  
**Version:** 1.0

---

## 🎯 Overview

The audit trail system logs **all CRUD operations** on staff entries (Create, Update, Delete) to track:
- **Who** performed the action
- **What** action was performed (Created/Updated/Deleted)
- **When** it happened (timestamp)
- **What changed** (field values - transformed from choice codes to labels)
- **User role** (developer, manager, etc.)

---

## 📊 **Table Structure**

### **Main Table: `sk_ldcaudittrail`**

| Logical Name | Display Name | Type | Required | Max Length | Purpose |
|---|---|---|---|---|---|
| `sk_audittrailid` | Audit Trail ID | UniqueIdentifier | Auto | - | Primary key (system) |
| `sk_name` | Audit Record Name | Text | No | 200 | Display name |
| `sk_actiontype` | Action Type | Choice | Yes | - | Created/Updated/Deleted |
| `sk_user` | User | Text | Yes | 200 | User who performed action |
| `sk_userrole` | User Role | Text | No | 100 | Role label (e.g., "Developer") |
| `sk_fieldchanges` | Field Changes | TextMulti | No | 100,000 | JSON string of changes |
| `sk_entry_id` | Entry Reference | Lookup | No | - | Lookup to `sk_staff_entry` |
| `createdon` | Created On | DateTime | Auto | - | Timestamp (system) |

### **Relationship:**

```
sk_ldcaudittrail (1) ←→ (Many) sk_staff_entry
└─ Lookup field: sk_entry_id
   Target entity: sk_staff_entry
```

---

## 🔄 **Full Cycle: How Audit Trail Works**

### **Step 1: User Action (Create/Update/Delete Entry)**

User creates, updates, or deletes an entry on the Entries page:
- **Add Entry:** User fills form and submits
- **Edit Entry:** User edits fields and saves
- **Delete Entry:** User clicks delete button

### **Step 2: Data Transform**

**Choice field transformation (CRITICAL!):**
- Choice fields come from Dataverse as **numeric codes** (e.g., `126480001`)
- Audit trail **transforms** codes to **text labels** (e.g., "Credit Checks")
- This happens in `transformFieldChangesToLabels()` method

**Example:**
```javascript
// BEFORE Transformation:
{
  "function": 126480001,
  "territory": 126480002
}

// AFTER Transformation:
{
  "function": "Credit Checks",
  "territory": "Central"
}
```

### **Step 3: User Info Retrieval**

**Gets current user from:**
1. `UserService.getCurrentUser()` - Fetches from Dataverse `systemuser` table
2. Gets user's full name (e.g., "Stephen Karim")
3. **Looks up user in `sk_staff_management` table**
4. Gets user's role (choice field value like `126480004`)
5. **Converts role value to label** (e.g., "Developer")

### **Step 4: Audit Record Creation**

Creates record in `sk_ldcaudittrail` table with:

```javascript
{
  'sk_Entry_ID@odata.bind': `/sk_staff_entries(${entryId})`,  // Lookup binding
  sk_actiontype: 'Created',                                    // or 'Updated', 'Deleted'
  sk_user: 'Stephen Karim',                                    // User name
  sk_userrole: 'Developer',                                   // Role label (not numeric!)
  sk_fieldchanges: JSON.stringify({                            // Changed fields
    "date": "2025-10-21",
    "function": "Credit Checks",
    "status": "Completed"
  })
}
```

### **Step 5: Event Dispatch**

After audit record is created, dispatches event:
```javascript
window.dispatchEvent(new CustomEvent('auditTrailLogged', {
  detail: { entryId, action: 'Created' }
}));
```

### **Step 6: UI Refresh**

AuditTrailTab component listens for event and refreshes:

```javascript
useEffect(() => {
  const handleAuditLogged = () => {
    loadAuditTrail(); // Refresh audit trail
  };
  
  window.addEventListener('auditTrailLogged', handleAuditLogged);
  return () => window.removeEventListener('auditTrailLogged', handleAuditLogged);
}, []);
```

---

## 📋 **Table & Fields Required**

### **1. Audit Trail Table (`sk_ldcaudittrail`)**

**Must exist in Dataverse:**
- Table logical name: `sk_ldcaudittrail`
- Display name: "Audit Trail"

### **2. Audit Trail Fields**

#### **Required Fields:**

| Field | Logical Name | Type | Purpose |
|-------|-------------|------|---------|
| Action Type | `sk_actiontype` | Picklist | Created/Updated/Deleted options |
| User | `sk_user` | Single Line Text | User who performed action |
| User Role | `sk_userrole` | Single Line Text | Role label (Developer, Manager, etc.) |
| Field Changes | `sk_fieldchanges` | Multi-line Text | JSON string of changes |
| Entry Reference | `sk_entry_id` | Lookup | Links to `sk_staff_entry` |

#### **Choice Field: Action Type**

**Values:**
- `126480000` = "Created"
- `126480001` = "Updated"
- `126480002` = "Deleted"

**Global Option Set Name:** `sk_actiontype`

### **3. Staff Entry Table (`sk_staff_entry`)**

**Required for lookup relationship:**
- Table must exist
- Relationship name: `sk_entry_id_sk_staff_entry` (Many-to-One)
- Referenced attribute: `sk_entry_id`
- Cascade delete: Remove Link

### **4. Staff Management Table (`sk_staff_management`)**

**Required for role lookup:**
- Table must exist
- Fields:
  - `sk_name` (Text) - Staff name
  - `sk_position` (Picklist) - Role (Developer, Manager, etc.)

---

## 🔧 **Service Methods**

### **1. `logCreation(entryId, entryData, userInfo)`**

**Called when:** New entry is created

**Process:**
1. Gets current user info
2. Formats all field values (initial state)
3. Transforms choice codes to labels
4. Creates audit record in `sk_ldcaudittrail`
5. Dispatches `auditTrailLogged` event

**Example Payload:**
```javascript
{
  'sk_Entry_ID@odata.bind': `/sk_staff_entries(abc-123)`,
  sk_actiontype: 'Created',
  sk_user: 'Stephen Karim',
  sk_userrole: 'Developer',
  sk_fieldchanges: '{"date":"2025-10-21","function":"Credit Checks","status":"Pending"}'
}
```

### **2. `logUpdate(entryId, originalData, updatedData, userInfo)`**

**Called when:** Existing entry is updated

**Process:**
1. Gets original data and updated data
2. **Normalizes both datasets** (for comparison)
3. **Detects changed fields only** (doesn't log unchanged fields)
4. Transforms choice codes to labels
5. Creates audit record (only if changes detected)
6. Dispatches `auditTrailLogged` event

**Example Payload:**
```javascript
{
  'sk_Entry_ID@odata.bind': `/sk_staff_entries(abc-123)`,
  sk_actiontype: 'Updated',
  sk_user: 'Stephen Karim',
  sk_userrole: 'Developer',
  sk_fieldchanges: '{"status":"Completed → Rejected"}'
}
```

### **3. `logDeletion(entryId, deletedData, userInfo)`**

**Called when:** Entry is deleted

**Process:**
1. Gets entry data before deletion
2. Formats final state (last known values)
3. Transforms choice codes to labels
4. Creates audit record
5. Dispatches `auditTrailLogged` event

**Example Payload:**
```javascript
{
  'sk_Entry_ID@odata.bind': `/sk_staff_entries(abc-123)`,
  sk_actiontype: 'Deleted',
  sk_user: 'Stephen Karim',
  sk_userrole: 'Developer',
  sk_fieldchanges: '{"status":"Completed","function":"Credit Checks"}'
}
```

### **4. `getAuditTrailForEntry(entryId)`**

**Called when:** Displaying audit trail tab

**Process:**
1. Queries `sk_ldcaudittrail` filtered by entry ID
2. Orders by `createdon` descending (newest first)
3. Returns formatted audit entries

**Query:**
```javascript
?$filter=sk_Entry_ID/sk_staff_entryid eq 'abc-123'
&$orderby=createdon desc
```

---

## 🚨 **Critical Requirements for It to Work**

### **1. Choice Field Transformation**

**Why:** Dataverse stores choice fields as numeric codes, but users need labels

**Example:**
- Code: `126480001` = "Credit Checks"
- Code: `126480002` = "Loan Processing"

**How it works:**
1. Reads `window.choiceFieldData` (global choice field cache)
2. Finds matching choice by value
3. Returns the label
4. Stores **label** (not code) in audit trail

### **2. Role Value to Label Conversion**

**Why:** User role from `sk_staff_management` comes as numeric choice value

**Example:**
- Value: `126480004` → Label: "Developer"
- Value: `126480005` → Label: "Manager"

**How it works:**
1. Gets role value from staff management lookup
2. Calls `convertRoleValueToLabel(roleValue)`
3. Looks up label in global choice data
4. Stores **text label** in `sk_userrole` (which is a Text field, not choice!)

### **3. Field Comparison Logic**

**Why:** Only log what actually changed

**How it works:**
1. **Normalizes** both original and updated data
2. **Compares** field by field
3. **Skips** unchanged fields
4. **Logs only changes** (e.g., "status: Completed → Rejected")

**Example:**
```javascript
// Original: { status: "Pending", function: "Credit Checks" }
// Updated:  { status: "Rejected", function: "Credit Checks" }
// Logs:     { status: "Rejected" }  // Only status changed!
```

### **4. Lookup Field Binding**

**Why:** Link audit record to entry record

**How it works:**
Uses OData bind syntax:
```javascript
'sk_Entry_ID@odata.bind': `/sk_staff_entries(${entryId})`
```

This creates the Many-to-One relationship automatically.

---

## 📝 **Field Changes JSON Structure**

### **Format:**

```json
{
  "fieldName": "value",
  "anotherField": "anotherValue"
}
```

### **Examples:**

**Creation:**
```json
{
  "date": "2025-10-21",
  "staffName": "Stephen Karim",
  "function": "Credit Checks",
  "status": "Pending",
  "amount": "1000.00"
}
```

**Update (only changed fields):**
```json
{
  "status": "Completed",
  "amount": "1500.00"
}
```

**Deletion (final state):**
```json
{
  "status": "Completed",
  "function": "Credit Checks",
  "date": "2025-10-21"
}
```

---

## 🔗 **Integration Points**

### **1. AddEntry.jsx**

**When:** After creating entry
```javascript
const entryId = await addStaffEntry(entryData);

// Audit trail automatically logs creation
// via CentralizedDataManager.createStaffEntry()
```

### **2. EditEntry.jsx**

**When:** After updating entry
```javascript
const result = await updateStaffEntry(entryId, updatedData);

// Audit trail automatically logs update
// via CentralizedDataManager.updateStaffEntry()
```

### **3. Entries.jsx (Delete)**

**When:** After deleting entry
```javascript
await deleteStaffEntry(entryId);

// Audit trail automatically logs deletion
// via CentralizedDataManager.deleteStaffEntry()
```

### **4. CentralizedDataManager**

**Location:** `src/services/CentralizedDataManager.js`

**Methods:**
- `createStaffEntry()` → Calls `auditTrailService.logCreation()`
- `updateStaffEntry()` → Calls `auditTrailService.logUpdate()`
- `deleteStaffEntry()` → Calls `auditTrailService.logDeletion()`

---

## 🐛 **Common Issues & Fixes**

### **Issue 1: Choice Fields Show Numbers Instead of Labels**

**Symptom:** Audit trail shows `126480001` instead of "Credit Checks"

**Fix:**
1. Ensure `window.choiceFieldData` is populated
2. Check `transformFieldChangesToLabels()` is being called
3. Verify choice field values match global option set values

### **Issue 2: User Role Not Appearing**

**Symptom:** `sk_userrole` field is empty

**Fix:**
1. User must exist in `sk_staff_management` table
2. User's name must match `currentUser.fullName`
3. `sk_position` field must have a value in staff management

### **Issue 3: No Audit Trail on Updates**

**Symptom:** Updates don't show in audit trail

**Fix:**
1. Check if fields actually changed (audit only logs real changes)
2. Check console for "No changes detected" message
3. Verify `logUpdate()` is being called in CentralizedDataManager

### **Issue 4: Lookup Relationship Error**

**Symptom:** "Resource not found for segment"

**Fix:**
1. Verify relationship `sk_entry_id_sk_staff_entry` exists
2. Check that `sk_entry_id` field exists on audit trail table
3. Ensure correct OData bind syntax

---

## ✅ **Complete Checklist**

### **Dataverse Tables:**
- [ ] `sk_ldcaudittrail` table exists
- [ ] `sk_staff_entry` table exists (for relationship)
- [ ] `sk_staff_management` table exists (for role lookup)

### **Audit Trail Fields:**
- [ ] `sk_actiontype` (Picklist) with 3 options
- [ ] `sk_user` (Text, max 200)
- [ ] `sk_userrole` (Text, max 100)
- [ ] `sk_fieldchanges` (Memo, max 100,000)
- [ ] `sk_entry_id` (Lookup to sk_staff_entry)

### **Relationships:**
- [ ] Many-to-One: `sk_ldcaudittrail` → `sk_staff_entry`
- [ ] Cascade delete: Remove Link

### **Global Choice Sets:**
- [ ] `sk_actiontype` (Created, Updated, Deleted)
- [ ] Staff position choices (Developer, Manager, etc.)

### **Code:**
- [ ] CentralizedDataManager calls audit service
- [ ] Choice field transformation working
- [ ] Role conversion working
- [ ] Event dispatching working

---

## 📚 **Related Files**

- **Service:** `src/services/AuditTrailService.js`
- **Manager:** `src/services/CentralizedDataManager.js`
- **Entry Data:** `src/services/EntryDataManager.js`
- **User Service:** `src/services/UserService.js`
- **Config:** `configs/schema/fields/auditTrail.js`
- **Components:** `src/components/AuditTrailTab/AuditTrailTab.jsx`

---

**Last Updated:** 2025-01-13  
**Version:** 1.0  
**Maintained By:** Project Team

