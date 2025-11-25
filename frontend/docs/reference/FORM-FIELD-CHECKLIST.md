# Form Field Implementation Checklist

**Purpose:** Complete checklist for implementing form fields correctly across all touchpoints  
**When to Use:** Adding/editing fields in AddEntry.jsx, EditEntry.jsx, or any CRUD form  
**Last Updated:** 2025-10-25  
**Version:** 1.0.1156

---

## 🎯 Overview

When adding or modifying form fields, there are **8 critical touchpoints** that must be updated. Missing even ONE causes data loss or errors.

**This document is based on real bugs we fixed:**
- Supervisor fields not writing to Dataverse ✅ FIXED
- Choice fields sending "Not Set" strings ✅ FIXED
- Fields missing from submission payloads ✅ FIXED

**⚠️ IMPORTANT:** This checklist is for EXISTING entity changes. For adding NEW fields to entities, use the complete lifecycle guide: `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`

---

## 📋 The 8 Touchpoints

### 1. **Schema Definition** (`configs/schema/fields/`)

**File:** `configs/schema/fields/staffEntry.js` (or relevant entity)

**What to Add:**
```javascript
fieldName: {
  logicalName: Qe("fieldname"),  // Dataverse field name
  displayName: "Field Display Name",
  type: "Text",  // or "Choice", "DateTime", "Decimal", etc.
  maxLength: 100,  // if applicable
  required: false,
  wizardLabel: "Field Label",
  wizardHint: "Help text",
  wizardSection: "Section Name",
  wizardOrder: 10,
  dataverseType: "StringAttributeMetadata",  // Dataverse type
  isCustomField: true
}
```

**For Choice Fields:**
```javascript
fieldName: {
  logicalName: Qe("fieldname"),
  displayName: "Field Display Name",
  type: "Choice",
  required: false,
  options: qi.fieldNameChoices,  // Reference to choice array
  dataverseType: "PicklistAttributeMetadata",
  isCustomField: true
}
```

**For DateTime Fields:**
```javascript
fieldName: {
  logicalName: Qe("fieldname"),
  displayName: "Field Display Name",
  type: "DateTime",
  required: false,
  format: "DateOnly",  // or "DateAndTime"
  behavior: "UserLocal",
  dataverseType: "DateTimeAttributeMetadata",
  isCustomField: true
}
```

---

### 2. **Form State** (AddEntry.jsx / EditEntry.jsx)

**File:** `src/pages/AddEntry.jsx` and `src/pages/EditEntry.jsx`

**What to Add:**

```javascript
// Initial form state (around line 100-150)
const [formData, setFormData] = useState({
  // ... existing fields
  fieldName: "",  // Add your new field with default value
  fieldNameDate: "",  // If it's a datetime field, add date part
  fieldNameTime: "",  // If it's a datetime field, add time part
});
```

**For DateTime Fields (split into date + time):**
```javascript
fieldName: "",  // Will be combined before submission
fieldNameDate: "",  // User inputs date here
fieldNameTime: "",  // User inputs time here
```

---

### 3. **JSX Form Fields** (AddEntry.jsx / EditEntry.jsx)

**File:** `src/pages/AddEntry.jsx` and `src/pages/EditEntry.jsx`

**Add to appropriate FormSection:**

**For Text Fields:**
```jsx
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Field Label {required && <span className="text-red-500">*</span>}
  </label>
  <Input
    value={formData.fieldName}
    onChange={(e) => setFormData(prev => ({ ...prev, fieldName: e.target.value }))}
    placeholder="Enter value"
    className="w-full bg-white"
  />
  {errors.fieldName && (
    <p className="mt-1 text-sm text-red-600">{errors.fieldName}</p>
  )}
</div>
```

**For Choice Fields:**
```jsx
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Field Label {required && <span className="text-red-500">*</span>}
  </label>
  <SearchableDropdown
    entity={config.tables.staffEntry}
    label="Field Label"
    value={formData.fieldName}
    onChange={(value) => setFormData(prev => ({ ...prev, fieldName: value }))}
    placeholder="Select option"
    searchPlaceholder="Search options..."
    disabled={!choiceFieldsLoaded}
    className="w-full"
    options={fieldNameChoices}
  />
  {errors.fieldName && (
    <p className="mt-1 text-sm text-red-600">{errors.fieldName}</p>
  )}
</div>
```

**For DateTime Fields:**
```jsx
{/* Date Input */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Field Date
  </label>
  <DateInput
    value={formData.fieldNameDate}
    onChange={(value) => setFormData(prev => ({ ...prev, fieldNameDate: value }))}
    className="w-full"
  />
</div>

{/* Time Input */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Field Time
  </label>
  <SmartTimeInput
    value={formData.fieldNameTime}
    onChange={(value) => setFormData(prev => ({ ...prev, fieldNameTime: value }))}
    placeholder="HH:MM AM/PM"
    className="w-full"
  />
</div>
```

---

### 4. **Load Data for Edit** (EditEntry.jsx ONLY)

**File:** `src/pages/EditEntry.jsx`

**Add to useEffect that loads entry data (around line 280-350):**

```javascript
// Inside the useEffect where we load foundEntry data
setFormData({
  // ... existing fields
  fieldName: foundEntry.fieldName || '',
  fieldNameDate: splitDateTime(foundEntry.fieldName).date,  // For datetime
  fieldNameTime: splitDateTime(foundEntry.fieldName).time,  // For datetime
  // For choice fields, use getChoiceValue:
  fieldNameChoice: getChoiceValue(fieldNameChoices, foundEntry.fieldNameChoice),
});
```

**Helper for splitting datetime:**
```javascript
function splitDateTime(dateTimeValue) {
  if (!dateTimeValue) return { date: '', time: '' };
  const dt = new Date(dateTimeValue);
  return {
    date: dt.toISOString().split('T')[0],  // YYYY-MM-DD
    time: dt.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: true 
    })
  };
}
```

---

### 5. **Submission Payload - CRITICAL!** (AddEntry.jsx / EditEntry.jsx)

**File:** `src/pages/AddEntry.jsx` and `src/pages/EditEntry.jsx`

**Add to the entryData object before sending to Dataverse:**

**⚠️ THIS IS WHERE WE HAD BUGS - Don't skip this!**

**For Text Fields:**
```javascript
// In handleSubmit, inside entryData object:
const entryData = {
  ...submissionData,
  fieldName: submissionData.fieldName || '',  // Include the field
  // ... other fields
};
```

**For Choice Fields (MUST clean "Not Set" values):**
```javascript
const entryData = {
  ...submissionData,
  // Clean optional choice fields - replace '--', empty, or 'Not Set' with null
  fieldName: (submissionData.fieldName === '--' || 
              submissionData.fieldName === '' || 
              submissionData.fieldName === 'Not Set') 
    ? null 
    : submissionData.fieldName,
  // ... other fields
};
```

**For DateTime Fields (MUST combine date + time):**
```javascript
const entryData = {
  ...submissionData,
  // Combine date and time into full datetime
  fieldName: combineDatetime(submissionData.fieldNameTime, submissionData.fieldNameDate),
  // ... other fields
};

// Then REMOVE the temporary date/time fields:
delete entryData.fieldNameDate;
delete entryData.fieldNameTime;
```

**For TextMulti (Comments/Notes):**
```javascript
const entryData = {
  ...submissionData,
  fieldNameComments: submissionData.fieldNameComments || '',
  // ... other fields
};
```

---

### 6. **Data Manager Mapping** (EntryDataManager.js)

**File:** `src/services/EntryDataManager.js`

**Add field mapping in BOTH `createStaffEntry` AND `updateStaffEntry`:**

**In `createStaffEntry` (around line 80-150):**
```javascript
const dataverseData = {
  // ... existing mappings
  
  // Text fields
  [F.staffEntry.fieldName]: entryData.fieldName,
  
  // Choice fields
  [F.staffEntry.fieldNameChoice]: entryData.fieldNameChoice,
  
  // DateTime fields
  [F.staffEntry.fieldNameDateTime]: entryData.fieldNameDateTime,
  
  // TextMulti fields
  [F.staffEntry.fieldNameComments]: entryData.fieldNameComments,
};
```

**In `updateStaffEntry` (around line 250-400):**
```javascript
// Text fields
if (updateData.fieldName !== undefined) {
  dataverseData[F.staffEntry.fieldName] = updateData.fieldName;
}

// Choice fields
if (updateData.fieldNameChoice !== undefined) {
  dataverseData[F.staffEntry.fieldNameChoice] = updateData.fieldNameChoice;
}

// DateTime fields
if (updateData.fieldNameDateTime !== undefined) {
  dataverseData[F.staffEntry.fieldNameDateTime] = updateData.fieldNameDateTime;
}

// TextMulti fields
if (updateData.fieldNameComments !== undefined) {
  dataverseData[F.staffEntry.fieldNameComments] = updateData.fieldNameComments;
}
```

**⚠️ CRITICAL:** If you add a field to the form but forget this step, **the field will NOT write to Dataverse!**

---

### 7. **Data Transformer** (DataTransformers.js)

**File:** `src/services/DataTransformers.js`

**Add to `transformStaffEntry` function (around line 50-200):**

```javascript
export function transformStaffEntry(entry) {
  return {
    // ... existing transformations
    
    // Text fields - direct copy
    fieldName: entry[F.staffEntry.fieldName] || '',
    
    // Choice fields - transform to labels
    fieldNameChoice: getFieldChoiceLabel(
      entry[F.staffEntry.fieldNameChoice],
      entry[`${F.staffEntry.fieldNameChoice}@OData.Community.Display.V1.FormattedValue`]
    ),
    
    // DateTime fields - format if needed
    fieldNameDateTime: entry[F.staffEntry.fieldNameDateTime] || '',
    
    // TextMulti fields - direct copy
    fieldNameComments: entry[F.staffEntry.fieldNameComments] || '',
  };
}
```

---

### 8. **CentralizedDataManager Query** (CentralizedDataManager.js)

**File:** `src/services/CentralizedDataManager.js`

**Add to the `coreFields` array in `loadStaffEntriesData()` (around line 180-200):**

```javascript
const coreFields = [
  // ... existing fields
  'sk_fieldname',  // Add your new field's Dataverse logical name
];
```

**⚠️ NOTE:** This is only needed if you want the field to load with initial data. If you skip this, the field will be `undefined` when reading entries, but will still write correctly.

---

## ✅ Complete Implementation Checklist

**Before committing any form field changes, verify ALL 8 touchpoints:**

### For ANY Field Type:
- [ ] 1. Schema definition added to `configs/schema/fields/staffEntry.js`
- [ ] 2. Initial state added to `formData` in both Add and Edit forms
- [ ] 3. JSX form field added to both Add and Edit forms
- [ ] 4. Load logic added to Edit form's `useEffect`
- [ ] 5. **Field included in submission payload** (entryData object)
- [ ] 6. **Field mapping added to EntryDataManager** (create + update)
- [ ] 7. Transformation added to `DataTransformers.js`
- [ ] 8. Field added to `coreFields` in `CentralizedDataManager.js`

### Additional for Choice Fields:
- [ ] Choice array defined in `configs/schema/choiceFieldOptions.js`
- [ ] **"Not Set" cleaning logic added to submission payload**
- [ ] Choice transformation in `DataTransformers.js` uses `getFieldChoiceLabel()`

### Additional for DateTime Fields:
- [ ] Split into separate date + time inputs in form state
- [ ] **Combined using `combineDatetime()` before submission**
- [ ] **Temporary date/time fields deleted from entryData**
- [ ] Split logic in Edit form's load `useEffect`

---

## 🚨 Common Mistakes & How We Fixed Them

### Mistake 1: Supervisor Fields Not Writing (Session 2025-10-13)

**Problem - Part 1: Submission Payload (FIXED FIRST)**
```javascript
// ❌ Comments were MISSING from submission payload
const entryData = {
  supervisor1InboxTime: combineDatetime(...),
  supervisor1StartTime: combineDatetime(...),
  supervisor1EndTime: combineDatetime(...),
  // supervisor1Comments was MISSING!
  // supervisor2Comments was MISSING!
};
```

**Problem - Part 2: EntryDataManager Mappings (THE REAL BUG)**
```javascript
// ❌ createStaffEntry - Weak `if` check, empty values never sent
if (entryData.supervisor1InboxTime) dataverseData[...] = new Date(...).toISOString();
// If supervisor1InboxTime is null/undefined/"", condition fails, field not sent!

// ❌ updateStaffEntry - Supervisor fields COMPLETELY MISSING!
// (No code for supervisor fields at all in update function)
```

**Fix - Part 1: Added Comments to Submission Payload**
```javascript
// ✅ Added comments to submission payload (both forms)
const entryData = {
  supervisor1Comments: submissionData.supervisor1Comments || '',
  supervisor1InboxTime: combineDatetime(...),
  supervisor1StartTime: combineDatetime(...),
  supervisor1EndTime: combineDatetime(...),
  supervisor2Comments: submissionData.supervisor2Comments || '',
  supervisor2InboxTime: combineDatetime(...),
  supervisor2StartTime: combineDatetime(...),
  supervisor2EndTime: combineDatetime(...),
};
```

**Fix - Part 2: Fixed EntryDataManager Mappings**
```javascript
// ✅ createStaffEntry - Check !== undefined, validate date
if (entryData.supervisor1InboxTime !== undefined && entryData.supervisor1InboxTime) {
  const dt = new Date(entryData.supervisor1InboxTime);
  if (!isNaN(dt.getTime())) dataverseData[...] = dt.toISOString();
}

// ✅ updateStaffEntry - Added all supervisor fields (were completely missing!)
if (updateData.supervisor1InboxTime !== undefined && updateData.supervisor1InboxTime) {
  const dt = new Date(updateData.supervisor1InboxTime);
  if (!isNaN(dt.getTime())) dataverseData[...] = dt.toISOString();
}
// (Repeated for all 6 supervisor time fields + 2 comment fields)
```

**Lesson:** **Check BOTH touchpoints:**
1. ✅ Submission payload (forms) - Fields must be included
2. ✅ Data manager mapping - Fields must be properly checked and sent

---

### Mistake 2: Choice Fields Sending "Not Set" String (Session 2025-10-13)

**Problem:**
```javascript
// ❌ Only cleaned currencyType, forgot other choice fields
const entryData = {
  currencyType: (submissionData.currencyType === 'Not Set') ? null : submissionData.currencyType,
  firstTimeSubmissionLoan: submissionData.firstTimeSubmissionLoan,  // Still sends "Not Set"!
  reportFacilityType: submissionData.reportFacilityType,  // Still sends "Not Set"!
};
```

**Error in Dataverse:**
```
Cannot convert the literal 'Not Set' to the expected type 'Edm.Int32'
```

**Fix:**
```javascript
// ✅ Clean ALL optional choice fields
const entryData = {
  ...submissionData,
  // Clean ALL optional choice fields
  currencyType: (submissionData.currencyType === '--' || submissionData.currencyType === '' || submissionData.currencyType === 'Not Set') ? null : submissionData.currencyType,
  firstTimeSubmissionLoan: (submissionData.firstTimeSubmissionLoan === '--' || submissionData.firstTimeSubmissionLoan === '' || submissionData.firstTimeSubmissionLoan === 'Not Set') ? null : submissionData.firstTimeSubmissionLoan,
  reportFacilityType: (submissionData.reportFacilityType === '--' || submissionData.reportFacilityType === '' || submissionData.reportFacilityType === 'Not Set') ? null : submissionData.reportFacilityType,
  // Location choice fields
  territory: (submissionData.territory === '--' || submissionData.territory === '' || submissionData.territory === 'Not Set') ? null : submissionData.territory,
  branch: (submissionData.branch === '--' || submissionData.branch === '' || submissionData.branch === 'Not Set') ? null : submissionData.branch,
  region: (submissionData.region === '--' || submissionData.region === '' || submissionData.region === 'Not Set') ? null : submissionData.region,
};
```

**Lesson:** **ALL optional choice fields MUST clean "Not Set" values before sending to Dataverse!**

---

### Mistake 3: Forgot Data Manager Mapping (Past Sessions)

**Problem:**
```javascript
// ✅ Field in form
// ✅ Field in submission payload
// ❌ Field NOT mapped in EntryDataManager.js
```

**Result:** Field doesn't write to Dataverse, no error message, data silently lost.

**Fix:**
Always add the field mapping in **BOTH** `createStaffEntry` AND `updateStaffEntry`:

```javascript
// In createStaffEntry
const dataverseData = {
  [F.staffEntry.newField]: entryData.newField,
};

// In updateStaffEntry
if (updateData.newField !== undefined) {
  dataverseData[F.staffEntry.newField] = updateData.newField;
}
```

**Lesson:** **Test both Add and Edit after adding a field!**

---

## 🎯 Testing Checklist

After implementing a new field, test ALL scenarios:

### Add Form Testing:
- [ ] Field appears in form
- [ ] Can enter data
- [ ] Validation works (if required)
- [ ] Data submits without errors
- [ ] Field appears in Dataverse
- [ ] Field shows correct value in Entries list
- [ ] Field shows correct value in Edit form

### Edit Form Testing:
- [ ] Field loads with existing value
- [ ] Can modify value
- [ ] Can clear value (if optional)
- [ ] Changes save without errors
- [ ] Updated value appears in Dataverse
- [ ] Updated value shows in Entries list
- [ ] Audit trail shows the change

### Choice Field Testing:
- [ ] Dropdown shows options
- [ ] Can select option
- [ ] Can clear selection (if optional)
- [ ] Numeric value sent to Dataverse (not label)
- [ ] Label displayed in UI (not number)
- [ ] "Not Set" doesn't cause errors

### DateTime Field Testing:
- [ ] Date picker works
- [ ] Time input works
- [ ] Combined datetime sent to Dataverse
- [ ] DateTime displays correctly in UI
- [ ] Edit form splits datetime correctly

---

## 🔍 Debugging Guide

### Field Not Appearing in Form:
**Check:** Touchpoint #3 (JSX Form Fields)
- Is the field in the JSX?
- Is it inside the correct `FormSection`?
- Is it visible (not hidden by condition)?

### Field Not Saving:
**Check:** Touchpoints #5 and #6 (Submission Payload + Data Manager)
- Is field in the `entryData` object? (Add console.log to check)
- Is field mapped in `EntryDataManager.createStaffEntry`?
- Is field mapped in `EntryDataManager.updateStaffEntry`?

### Field Shows "Not Set" Error:
**Check:** Touchpoint #5 (Submission Payload)
- Is this an optional choice field?
- Is "Not Set" cleaning logic present?
- Are you checking all 3 variants: `'--'`, `''`, `'Not Set'`?

### Field Not Loading in Edit Form:
**Check:** Touchpoint #4 (Load Data for Edit)
- Is field in the `setFormData` inside the edit `useEffect`?
- For choice fields, are you using `getChoiceValue()`?
- For datetime fields, are you splitting date + time?

### Field Shows Number Instead of Text:
**Check:** Touchpoint #7 (Data Transformer)
- Is field in `transformStaffEntry()`?
- For choice fields, are you using `getFieldChoiceLabel()`?

---

## 📚 Related Documentation

- **DATAVERSE-COMPLETE-GUIDE.md** - Dataverse integration patterns
- **CONFIG-DRIVEN-COMPLETE-GUIDE.md** - Schema and config structure
- **COMPONENT-SYSTEM-GUIDE.md** - Form components reference
- **TROUBLESHOOTING-QUICK.md** - Common Dataverse issues

---

## 📝 Quick Reference Card

**Copy this to your notes for quick reference:**

```
NEW FIELD IMPLEMENTATION:
1. configs/schema/fields/staffEntry.js - Define schema
2. AddEntry.jsx - Add to formData state (line ~100)
3. AddEntry.jsx - Add JSX form field (line ~500-1400)
4. EditEntry.jsx - Add to formData state (line ~100)
5. EditEntry.jsx - Add JSX form field (line ~700-1200)
6. EditEntry.jsx - Add to load useEffect (line ~280)
7. AddEntry.jsx - Add to entryData payload (line ~910-936 & ~988-996)
8. EditEntry.jsx - Add to entryData payload (line ~563-574)
9. EntryDataManager.js - Map in createStaffEntry (line ~80)
10. EntryDataManager.js - Map in updateStaffEntry (line ~250)
11. DataTransformers.js - Transform in transformStaffEntry (line ~50)
12. CentralizedDataManager.js - Add to coreFields (line ~180)

CHOICE FIELDS - MUST ALSO:
- Define in configs/schema/choiceFieldOptions.js
- Clean "Not Set" in submission payload (both forms)
- Use getFieldChoiceLabel() in transformer

DATETIME FIELDS - MUST ALSO:
- Split into date + time in formData
- Combine with combineDatetime() before submission
- Delete temp date/time fields from entryData
- Split in edit form's load useEffect
```

---

**Last Updated:** 2025-10-25  
**Version:** 1.0.1156  
**Verified Working:** All supervisor fields + all choice fields + all datetime fields

---

## 📖 Related Documentation

- **Adding New Fields:** `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`
- **Quick Reference:** `docs/reference/FIELD-ADDITION-QUICK-REF.md`
- **Dataverse Integration:** `docs/reference/DATAVERSE-COMPLETE-GUIDE.md`
- **Troubleshooting:** `docs/reference/TROUBLESHOOTING-QUICK.md`

