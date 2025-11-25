# Troubleshooting Quick Reference

**Purpose:** Fast lookup for common issues  
**For:** When you need a quick fix NOW  
**Detailed Guide:** See `DATAVERSE-COMPLETE-GUIDE.md`

---

## 🔥 Top 8 Most Common Issues

### 1. Field Addition Issues (NEW - 2025-10-25)

**What:** Field not displaying, not saving, or causing errors after addition

**Quick Fix:** Follow the 10-step process from `FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`

**Common Issues:**

**Field not displaying in UI:**
- Check: Steps 3-5 (schema, query, transformers)
- Check: Cache version bumped
- Check: $expand for lookup fields

**Field not saving to Dataverse:**
- Check: Steps 6-8 (data managers, forms)
- Check: Lookup fields use @odata.bind
- Check: Field in submission payload

**Field causing build errors:**
- Check: Step 2 (schema definition)
- Check: Import statements
- Check: Field helpers

**Validation Commands:**
```bash
# Check all touchpoints
grep -r "fieldName" configs/schema/
grep -r "fieldName" src/services/CentralizedDataManager.js
grep -r "fieldName" src/services/DataTransformers.js
grep -r "fieldName" src/services/EntryDataManager.js
grep -r "fieldName" src/pages/AddEntry.jsx
grep -r "fieldName" src/pages/EditEntry.jsx
grep -r "fieldName" src/pages/EntryDetails.jsx
grep -r "fieldName" src/services/AuditTrailService.js

# Validate build
pnpm build
```

**See:** `FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md` for complete process

---

### 2. Form Fields Not Writing to Dataverse (UPDATED - 2025-10-25)

**What:** Fields show in form, data entered, but doesn't save to Dataverse

**Quick Fix:**
Check **BOTH** forms (AddEntry.jsx and EditEntry.jsx):

```javascript
// 1. Is field in submission payload? (AddEntry.jsx line ~910-936)
const entryData = {
  ...submissionData,
  yourFieldName: submissionData.yourFieldName || '',  // ADD THIS!
};

// 2. Is field mapped in EntryDataManager.js?
// In createStaffEntry (line ~80):
const dataverseData = {
  [F.staffEntry.yourFieldName]: entryData.yourFieldName,  // ADD THIS!
};

// In updateStaffEntry (line ~250):
if (updateData.yourFieldName !== undefined) {
  dataverseData[F.staffEntry.yourFieldName] = updateData.yourFieldName;  // ADD THIS!
}
```

**Real Example - Supervisor Comments (2025-10-13):**
- Fields were in form JSX ✅
- Fields were in formData state ✅
- Fields were NOT in submission payload ❌ **This caused the bug!**
- Fields were NOT mapped in EntryDataManager ❌ **This caused the bug!**

**See:** `FORM-FIELD-CHECKLIST.md` for complete implementation guide

---

### 2. Choice Fields "Not Set" Error (NEW - 2025-10-13)

**What:** Dataverse error: `Cannot convert the literal 'Not Set' to the expected type 'Edm.Int32'`

**Quick Fix:**
Clean **ALL** optional choice fields in submission payload:

```javascript
// In AddEntry.jsx (line ~552-559) and EditEntry.jsx (line ~552-559):
const entryData = {
  ...submissionData,
  // Clean ALL optional choice fields - replace '--', empty, or 'Not Set' with null
  currencyType: (submissionData.currencyType === '--' || submissionData.currencyType === '' || submissionData.currencyType === 'Not Set') ? null : submissionData.currencyType,
  firstTimeSubmissionLoan: (submissionData.firstTimeSubmissionLoan === '--' || submissionData.firstTimeSubmissionLoan === '' || submissionData.firstTimeSubmissionLoan === 'Not Set') ? null : submissionData.firstTimeSubmissionLoan,
  reportFacilityType: (submissionData.reportFacilityType === '--' || submissionData.reportFacilityType === '' || submissionData.reportFacilityType === 'Not Set') ? null : submissionData.reportFacilityType,
  territory: (submissionData.territory === '--' || submissionData.territory === '' || submissionData.territory === 'Not Set') ? null : submissionData.territory,
  branch: (submissionData.branch === '--' || submissionData.branch === '' || submissionData.branch === 'Not Set') ? null : submissionData.branch,
  region: (submissionData.region === '--' || submissionData.region === '' || submissionData.region === 'Not Set') ? null : submissionData.region,
};
```

**Why:** Choice fields are stored as integers in Dataverse. Sending "Not Set" string causes a type conversion error.

**See:** `FORM-FIELD-CHECKLIST.md` - Mistake #2

---

### 3. Staff Table Shows Numbers (126480000)

**What:** Position/Department show numeric values instead of text

**Quick Fix:**
```javascript
// src/services/CentralizedDataManager.js (lines 299-311)
// ADD this transformation:
const transformedData = successfulData.map(staff => ({
  ...staff,
  position: getPositionLabel(staff.sk_position, staff['sk_position@OData.Community.Display.V1.FormattedValue']),
  department: getDepartmentLabel(staff.sk_department, staff['sk_department@OData.Community.Display.V1.FormattedValue'])
}));
```

**Files:** `CentralizedDataManager.js`, `DataTransformers.js`

---

### 4. Edit Staff - "Staff Member Not Found"

**What:** Click Edit, get error, redirected back

**Quick Fix:**
```javascript
// src/pages/EditStaff.jsx (lines 90-95)
// CHANGE from:
const staffMember = staffData.find(s => s.id === id);

// TO:
const staffMember = staffData.find(s => 
  s.id === id || 
  s.sk_staff_managementid === id ||
  String(s.id) === String(id)
);
```

**Debug:** Open console (F12), check logs for available IDs

---

### 5. Audit Trail Not Updating on Edit

**What:** Edit entry, audit trail doesn't show update

**Quick Debug:**
1. Open browser console (F12)
2. Edit and save entry
3. Look for logs:
   - `🔍 EDIT ENTRY - Calling updateStaffEntry`
   - `🔍 AUDIT TRAIL SERVICE: logUpdate called`
   - `🔔 DISPATCHING auditTrailLogged event`

**If no logs:** Check `EditEntry.jsx` line 607 - is `updateStaffEntry()` called?

**If "No changes detected":** This is normal! You must actually change a field.

**Files:** `EditEntry.jsx`, `EntryDataManager.js`, `AuditTrailService.js`

---

### 6. Date Filter "Today" Not Working

**What:** "Today" filter shows wrong dates

**Quick Fix:**
```javascript
// configs/business/dateFiltering.js (line 14)
// CHANGE from:
defaultDateField: 'createdOn' // ❌

// TO:
defaultDateField: 'date' // ✅
```

**Why:** `date` = user's date, `createdOn` = system timestamp

---

### 7. Dropdown Shows Wrong Value on Edit

**What:** Form loads, dropdown empty or wrong value

**Quick Fix:**
```javascript
// Use NUMERIC value for forms, not TEXT label

// ❌ WRONG:
formData.sk_position = staff.position; // "Loan Officer"

// ✅ CORRECT:
formData.sk_position = staff.sk_position_value || staff.sk_position; // 126480000
```

**Remember:** Dropdowns need numbers, display needs text

---

## ⚡ Quick Diagnostics

### Staff Management Issues
```bash
# Check console for:
🔍 STAFF MANAGEMENT DEBUG - First staff member: {...}
🔍 STAFF MATCHING DEBUG - Found entries: X

# If position shows 126480000:
→ Missing transformation in CentralizedDataManager.loadStaffManagementData()
```

### Edit Staff Issues
```bash
# Check console for:
🔍 EditStaff - Looking for staff member with ID: abc-123
❌ EditStaff - Staff member not found. Available IDs: [...]

# Fix: Check ID field variations (id vs sk_staff_managementid)
```

### Audit Trail Issues
```bash
# Check console for:
🔍 EDIT ENTRY - Calling updateStaffEntry
🔍 AUDIT TRAIL SERVICE: logUpdate called
🔍 COMPARISON DEBUG - DETECTED CHANGES: {...}
🔔 DISPATCHING auditTrailLogged event

# Missing logs? Check:
1. Is updateStaffEntry() being called?
2. Did you actually change any fields?
3. Any error messages in console?
```

### Date Filter Issues
```bash
# Check:
configs/business/dateFiltering.js → defaultDateField: 'date'

# If using 'createdOn':
→ Filtering by system timestamp, not user's date
```

---

## 🎯 Checklist: Before Asking for Help

- [ ] Built successfully? (`pnpm build`)
- [ ] Checked browser console (F12)?
- [ ] Tested in Dataverse (not just demo data)?
- [ ] Read error messages?
- [ ] Reviewed relevant section in DATAVERSE-COMPLETE-GUIDE.md?

---

## 📁 Quick File Reference

| Symptom | File | Lines |
|---------|------|-------|
| Fields not writing | `AddEntry.jsx`, `EditEntry.jsx`, `EntryDataManager.js` | See FORM-FIELD-CHECKLIST.md |
| Choice field "Not Set" error | `AddEntry.jsx`, `EditEntry.jsx` | 552-559 |
| Numbers in staff table | `CentralizedDataManager.js` | 299-311 |
| Edit staff not found | `EditStaff.jsx` | 90-95 |
| Audit trail not working | `EditEntry.jsx` | 607 |
| Date filter wrong | `dateFiltering.js` | 14 |
| Choice field helpers | `DataTransformers.js` | 317-391 |

---

## 💡 Pro Tips

1. **Always check console first** - Most issues have detailed logs
2. **Build after changes** - `pnpm build` catches many issues
3. **Test in Dataverse** - Demo data hides integration issues
4. **Read the logs** - We log everything, use it!
5. **Check the complete guide** - This is quick ref, detailed guide has more

---

## 📖 Comprehensive Guides

**Adding or modifying form fields?**
→ **READ:** `FORM-FIELD-CHECKLIST.md` - Complete 8-touchpoint checklist

**Dataverse integration issues?**
→ **READ:** `DATAVERSE-COMPLETE-GUIDE.md` - Detailed Dataverse patterns

**Performance or state issues?**
→ **READ:** `PERFORMANCE-OPTIMIZATION-GUIDE.md`, `STATE-MANAGEMENT-GUIDE.md`

---

**Next Step:** If issue not here, check the comprehensive guides above for detailed explanations and fixes.

