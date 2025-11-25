# Edit Entry - Field Type Handling Guide

**Purpose:** Detailed guide on how each field type is handled when updating records in the Edit Entry form.

**Last Updated:** 2025-01-13  
**Version:** 1.0

---

## 🎯 Overview

When editing an entry, different field types require different handling to match Dataverse's expectations. This guide details how each type is processed.

---

## 📋 **Field Type Handling Breakdown**

### **1. Choice Fields (Picklist/Dropdown)**

**Examples:** `territory`, `branch`, `region`, `function`, `status`, `currencyType`

**How it works:**

**Step 1 - Display:**
```javascript
// Loads choice field data
functionChoices, territoryChoices, branchChoices, etc.

// Maps Dataverse code to label for display
const getChoiceValue = (choices, rawValue) => {
  const choice = choices.find(c => c.value === rawValue);
  return choice ? choice.label : rawValue;
};

// Shows "Credit Checks" in dropdown, but stores 126480001
```

**Step 2 - User Selection:**
```javascript
// User selects "Credit Checks" from dropdown
// Code receives the LABEL (not numeric value)
formData.function = "Credit Checks";
```

**Step 3 - Submit (CRITICAL!):**
```javascript
// ❌ NEVER send label to Dataverse!
// Need to convert label → numeric code

// Option A: Already has numeric value
dataverseData[F.staffEntry.function] = updateData.function; // Direct assignment

// Option B: Need conversion (if label received)
const functionCode = functionChoices.find(c => c.label === updateData.function)?.value;
dataverseData[F.staffEntry.function] = functionCode;
```

**Special Case - Empty Values:**
```javascript
// Convert "Not Set", "--", or empty string to null
territory: (submissionData.territory === '--' || submissionData.territory === '' || submissionData.territory === 'Not Set') ? null : submissionData.territory
```

**Dataverse expects:** Integer (e.g., `126480001`) or `null`

---

### **2. Lookup Fields (References)**

**Examples:** `staffName`, `supervisor1Name`, `supervisor2Name`

**How it works:**

**Step 1 - Display:**
```javascript
// Loaded from staff management table
staffData = [
  { id: "abc-123", name: "Stephen Karim", position: "Developer" },
  { id: "def-456", name: "John Doe", position: "Manager" }
]

// Shows name as display value
// Uses ID internally for updates
```

**Step 2 - User Selection:**
```javascript
// User types and selects "Stephen Karim"
formData.supervisor1Name = "Stephen Karim";
```

**Step 3 - Submit (CRITICAL!):**
```javascript
// Must convert name → GUID → @odata.bind syntax

if (updateData.supervisor1Name && updateData.supervisor1Name.trim() !== '') {
  // Look up staff member in cache
  const matchingStaff = staffLookupCache.get(updateData.supervisor1Name);
  
  if (matchingStaff) {
    // Use OData bind syntax for lookup field
    dataverseData['sk_sup1name@odata.bind'] = `/sk_staff_managements(${matchingStaff.id})`;
    console.log(`Found staff: ${matchingStaff.id}`);
  } else {
    // Not found → set to null
    dataverseData['sk_sup1name'] = null;
  }
} else {
  // Empty → set to null
  dataverseData['sk_sup1name'] = null;
}
```

**Dataverse expects:** OData bind syntax like `sk_Staff_Name@odata.bind: '/sk_staff_managements(GUID)'` or `null`

---

### **3. Date Fields**

**Examples:** `date`, `inboxDate`, `officerStartDate`, etc.

**How it works:**

**Step 1 - Display:**
```javascript
// Dataverse stores as: "2025-10-21T00:00:00Z"
// Extract date only for input
const extractDate = (dateTimeString) => {
  if (!dateTimeString) return '';
  const date = new Date(dateTimeString);
  
  // Use local date methods (no UTC conversion!)
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;  // Returns "2025-10-21"
};
```

**Step 2 - User Changes:**
```javascript
// User changes date input
formData.date = "2025-10-22";
```

**Step 3 - Submit:**
```javascript
// Dataverse expects: ISO string with time portion
dataverseData[F.staffEntry.date] = `${updateData.date}T00:00:00Z`;

// OR if it's already a full datetime:
const date = new Date(updateData.date);
dataverseData[F.staffEntry.date] = date.toISOString();
```

**Dataverse expects:** ISO string like `"2025-10-22T00:00:00Z"` or `"2025-10-22T14:30:00Z"`

---

### **4. DateTime Fields (Date + Time Combined)**

**Examples:** `inboxTime`, `officerStartTime`, `timeCompletedSubmitted`

**How it works:**

**Step 1 - Display:**
```javascript
// Dataverse stores as: "2025-10-21T14:30:00Z"
// Extract date and time separately

const extractDatePart = (dateTimeString) => {
  if (!dateTimeString) return '';
  const date = new Date(dateTimeString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;  // "2025-10-21"
};

const extractTimePart = (dateTimeString) => {
  if (!dateTimeString) return '';
  const date = new Date(dateTimeString);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;  // "14:30"
};

// Display in separate inputs
formData.inboxDate = extractDatePart(entry.inboxTime);  // "2025-10-21"
formData.inboxTime = extractTimePart(entry.inboxTime);  // "14:30"
```

**Step 2 - User Changes:**
```javascript
// User changes date and time
formData.inboxDate = "2025-10-22";
formData.inboxTime = "15:45";
```

**Step 3 - Submit:**
```javascript
// Combine date + time into full datetime string
const combineDatetime = (time, date) => {
  // Validate both present
  if (!time || !date || time === '--' || time.includes('--')) return '';
  
  // Validate time format
  if (!time.match(/^\d{1,2}:\d{2}$/)) return '';
  
  // Combine
  return `${date}T${time}`;  // "2025-10-22T15:45"
};

// Send to Dataverse
entryData.inboxTime = combineDatetime(
  submissionData.inboxTime, 
  submissionData.inboxDate
);  // Result: "2025-10-22T15:45"
```

**Dataverse expects:** ISO string like `"2025-10-22T15:45:00Z"` or combined like `"2025-10-22T15:45"`

---

### **5. Numeric Fields (Integer/Decimal)**

**Examples:** `officerWorkingMinutes`, `customerRim`, `amount`

**How it works:**

**Step 1 - Display:**
```javascript
// Dataverse stores as: 1000.50 (number)
// Display as-is

const cleanNumericValue = (value) => {
  if (value === null || value === undefined) return '';
  return String(value);
};

formData.amount = cleanNumericValue(entry.amount);  // "1000.50"
```

**Step 2 - User Changes:**
```javascript
// User types "1500.75"
formData.amount = "1500.75";
```

**Step 3 - Submit:**
```javascript
// Clean numeric string → number

// For amounts (decimal):
amount: (() => {
  if (!submissionData.amount || submissionData.amount === '' || submissionData.amount === '0') {
    return null;  // Empty amount = null
  }
  
  // Remove non-numeric characters
  const numericStr = String(submissionData.amount).replace(/[^\d.-]/g, '');
  const num = parseFloat(numericStr);
  
  return (!isNaN(num) && num > 0) ? num : null;
})(),  // Result: 1500.75

// For whole numbers:
customerRim: (() => {
  if (!submissionData.customerRim || submissionData.customerRim === '--') {
    return '';  // Empty = empty string
  }
  
  // Keep only digits
  return String(submissionData.customerRim).replace(/[^\d]/g, '');
})(),  // Result: "123456"

// For minutes (decimal):
officerWorkingMinutes: (() => {
  if (!submissionData.officerWorkingMinutes || submissionData.officerWorkingMinutes === '' || submissionData.officerWorkingMinutes === '--') {
    return null;
  }
  
  const numericStr = String(submissionData.officerWorkingMinutes).replace(/[^\d.-]/g, '');
  const minutes = parseFloat(numericStr);
  
  return (!isNaN(minutes) && minutes >= 0) ? minutes : null;
})(),  // Result: 45.5
```

**Dataverse expects:**
- `amount`: Decimal number (e.g., `1500.75`) or `null`
- `customerRim`: Integer (e.g., `123456`) or empty string
- `officerWorkingMinutes`: Decimal number (e.g., `45.5`) or `null`

---

### **6. Text Fields**

**Examples:** `customerName`, `ticketNumberAccount`, `actionTakenComments`

**How it works:**

**Step 1 - Display:**
```javascript
// Dataverse stores as string
// Display as-is

formData.customerName = entry.customerName || '';  // "John Smith"
```

**Step 2 - User Changes:**
```javascript
// User types "Jane Doe"
formData.customerName = "Jane Doe";
```

**Step 3 - Submit:**
```javascript
// Direct assignment (no transformation needed!)

dataverseData[F.staffEntry.customerName] = updateData.customerName;
// Result: "Jane Doe"
```

**Dataverse expects:** String value (e.g., `"Jane Doe"`) or empty string `""`

---

### **7. Text Multi Fields (Memo)**

**Examples:** `actionTakenComments`, `supervisor1Comments`, `supervisor2Comments`

**How it works:**

Same as text fields, but can handle much longer content (up to 100,000 characters).

**Step 1 - Display:**
```javascript
formData.supervisor1Comments = entry.supervisor1Comments || '';
```

**Step 2 - User Changes:**
```javascript
formData.supervisor1Comments = "Approved - all documentation verified.";
```

**Step 3 - Submit:**
```javascript
// Direct assignment, can be empty string
dataverseData[F.staffEntry.supervisor1Comments] = updateData.supervisor1Comments || '';
```

**Dataverse expects:** String value or empty string

---

### **8. Boolean Fields (Yes/No)**

**Examples:** `isFavorite` (also stored as `sk_favorite`)

**How it works:**

**Step 1 - Display:**
```javascript
// Dataverse stores as: "YES" or "NO"
// Convert to boolean for checkbox

formData.isFavorite = entry.sk_favorite === "YES";
```

**Step 2 - User Changes:**
```javascript
// User toggles checkbox
setIsFavorite(true);  // or false
```

**Step 3 - Submit:**
```javascript
// Convert boolean → "YES"/"NO"

entryData.isFavorite = isFavorite ? "YES" : "NO";
entryData.sk_favorite = isFavorite ? "YES" : "NO";

dataverseData[F.staffEntry.isFavorite] = entryData.isFavorite;
```

**Dataverse expects:** `"YES"` or `"NO"` (string)

---

## 🔄 **Complete Update Flow**

### **1. Load Original Entry**

```javascript
const entry = await getStaffEntryById(entryId);
// Contains: { id, date, function: 126480001, customerName: "John", ... }
```

### **2. Transform for Display**

```javascript
// Extract date parts from datetime
formData.inboxDate = extractDatePart(entry.inboxTime);
formData.inboxTime = extractTimePart(entry.inboxTime);

// Convert choice codes to labels
formData.function = getChoiceValue(functionChoices, entry.function);  // "Credit Checks"

// Convert lookup to display value
formData.staffName = entry.staffNameFullName;  // "Stephen Karim"

// Convert boolean
formData.isFavorite = entry.sk_favorite === "YES";

// Keep text/numeric as-is
formData.customerName = entry.customerName || '';
formData.amount = entry.amount || '';
```

### **3. User Edits Form**

```javascript
// User changes values in form
setFormData({
  ...formData,
  function: "Loan Processing",  // Changed to different choice
  customerName: "Jane Smith",   // Changed text
  amount: "2000",               // Changed number
  isFavorite: true              // Toggled checkbox
});
```

### **4. Submit - Transform Back to Dataverse Format**

```javascript
const dataverseData = {};

// Choice field - convert label → code
const functionCode = functionChoices.find(c => c.label === formData.function)?.value;
dataverseData[F.staffEntry.function] = functionCode;  // 126480002

// Text fields - direct assignment
dataverseData[F.staffEntry.customerName] = formData.customerName;  // "Jane Smith"

// Numeric fields - parse and clean
dataverseData[F.staffEntry.amount] = parseFloat(formData.amount) || null;  // 2000

// Datetime - combine date + time
dataverseData[F.staffEntry.inboxTime] = combineDatetime(formData.inboxTime, formData.inboxDate);

// Lookup field - convert name → GUID
const matchingStaff = staffLookupCache.get(formData.supervisor1Name);
dataverseData['sk_sup1name@odata.bind'] = `/sk_staff_managements(${matchingStaff.id})`;

// Boolean - convert to string
dataverseData[F.staffEntry.isFavorite] = formData.isFavorite ? "YES" : "NO";

// Empty choice fields → null
dataverseData[F.staffEntry.territory] = (formData.territory === '--' || formData.territory === 'Not Set') ? null : formData.territory;
```

### **5. Send to Dataverse**

```javascript
await webApi.updateRecord(config.tables.staffEntry, entryId, dataverseData);
```

### **6. Audit Trail (Automatic)**

```javascript
// Get original data
const originalData = await getEntryById(entryId);

// Compare normalized data to detect changes
const changes = compareData(originalData, updateData);

// Only log if changes detected
if (Object.keys(changes).length > 0) {
  await auditTrailService.logUpdate(entryId, originalData, updateData);
}
```

---

## ✅ **Field Type Summary**

| Field Type | Display Format | Submit Format | Special Handling |
|------------|---------------|---------------|------------------|
| **Choice** | Label ("Credit Checks") | Integer code (126480001) | Convert label → code on submit |
| **Lookup** | Display name ("Stephen Karim") | OData bind (`/sk_staff_managements(GUID)`) | Look up GUID from cache |
| **Date** | `2025-10-21` | ISO string with time (`2025-10-21T00:00:00Z`) | Extract/combine date |
| **DateTime** | Separated date + time | ISO string (`2025-10-21T14:30:00Z`) | Combine date + time inputs |
| **Number** | String displayed (`"1000"`) | Number (`1000`) or `null` | Parse float/int, handle empty |
| **Text** | String as-is | String as-is | Direct assignment |
| **TextMulti** | String as-is (longer) | String as-is | Direct assignment |
| **Boolean** | Checkbox state | "YES"/"NO" string | Convert bool → string |

---

## 🚨 **Common Mistakes**

### **Mistake 1: Sending choice labels instead of codes**
```javascript
// ❌ WRONG
dataverseData[F.staffEntry.function] = "Credit Checks";  // String label!

// ✅ CORRECT
dataverseData[F.staffEntry.function] = 126480001;  // Numeric code
```

### **Mistake 2: Missing @odata.bind for lookups**
```javascript
// ❌ WRONG
dataverseData['sk_sup1name'] = "Stephen Karim";  // Sending name!

// ✅ CORRECT
dataverseData['sk_sup1name@odata.bind'] = '/sk_staff_managements(abc-123)';  // OData bind
```

### **Mistake 3: Not parsing numbers**
```javascript
// ❌ WRONG
dataverseData[F.staffEntry.amount] = "1000";  // String!

// ✅ CORRECT
dataverseData[F.staffEntry.amount] = parseFloat("1000");  // Number: 1000
```

### **Mistake 4: Not combining datetime**
```javascript
// ❌ WRONG
dataverseData[F.staffEntry.inboxTime] = "14:30";  // Time only!
dataverseData[F.staffEntry.inboxDate] = "2025-10-21";  // Date only!

// ✅ CORRECT
dataverseData[F.staffEntry.inboxTime] = "2025-10-21T14:30:00Z";  // Combined datetime
```

### **Mistake 5: Not handling empty choice fields**
```javascript
// ❌ WRONG
dataverseData[F.staffEntry.territory] = "--";  // Invalid value!

// ✅ CORRECT
dataverseData[F.staffEntry.territory] = null;  // Empty = null
```

---

## 📚 **Related Files**

- **Edit Form:** `src/pages/EditEntry.jsx` (lines 660-850)
- **Update Logic:** `src/services/EntryDataManager.js` (lines 270-425)
- **Field Config:** `configs/schema/fields/staffEntry.js`
- **Transformers:** `src/utils/formatters.js`

---

**Last Updated:** 2025-01-13  
**Version:** 1.0  
**Maintained By:** Project Team

