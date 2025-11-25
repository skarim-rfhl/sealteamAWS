# Field Addition Quick Reference

**Purpose:** One-page cheat sheet for field addition process  
**When to Use:** Quick reference during field addition  
**Last Updated:** 2025-10-25  
**Version:** 1.0.1156

---

## 🚨 10-Step Checklist

| Step | File | Action | Validation |
|------|------|--------|------------|
| 1 | Dataverse | Create field in Dataverse | Field exists |
| 2 | `configs/schema/fields/[entity].js` | Add field metadata | Schema defined |
| 3 | `configs/schema/dataverseSchema.js` | Add mappings + SAFE_SELECT_FIELDS | Mappings added |
| 4 | `src/services/CentralizedDataManager.js` | Add to query $select + $expand | Query updated |
| 5 | `src/services/DataTransformers.js` | Add transformation | Data transformed |
| 6 | `src/services/EntryDataManager.js` | Add CRUD operations | CRUD enabled |
| 7 | `src/pages/AddEntry.jsx` | Add form state + JSX + submission | Form updated |
| 8 | `src/pages/EditEntry.jsx` | Add form state + JSX + load + save | Edit updated |
| 9 | `src/pages/EntryDetails.jsx` | Add display | Display added |
| 10 | `src/services/AuditTrailService.js` | Add to fieldsToTrack | Audit enabled |

---

## 🔧 Code Templates

### Schema Definition
```javascript
fieldName: {
  logicalName: Qe("fieldname"),
  displayName: "Field Display Name",
  type: "Text", // Text, Choice, DateTime, Lookup, Decimal, TextMulti
  required: false,
  dataverseType: "StringAttributeMetadata",
  isCustomField: true
}
```

### Query Addition
```javascript
// CentralizedDataManager.js - coreFields array
'sk_fieldname', '_sk_fieldname_value', // Add field + lookup GUID

// CentralizedDataManager.js - $expand clause
sk_fieldname($select=sk_name), // Add lookup expansion
```

### Transformation
```javascript
// DataTransformers.js
fieldName: entry.sk_fieldname || '', // Direct access
fieldNameLookup: entry.sk_fieldname?.sk_name || '', // Lookup
fieldNameChoice: getOptionSetValue(entry, F.staffEntry.fieldName, 'Not Set'), // Choice
```

### Form State
```javascript
// AddEntry.jsx / EditEntry.jsx
const [formData, setFormData] = useState({
  fieldName: "", // Add to state
});
```

### JSX Components
```javascript
// Text Field
<Input name="fieldName" value={formData.fieldName} onChange={handleInputChange} />

// Choice Field
<SearchableDropdown value={formData.fieldName} onChange={(value) => setFormData(prev => ({ ...prev, fieldName: value }))} />

// DateTime Field
<DateInput value={formData.fieldNameDate} onChange={(value) => handleInputChange({ target: { name: 'fieldNameDate', value } })} />
<SmartTimeInput name="fieldNameTime" value={formData.fieldNameTime} onChange={handleInputChange} />
```

### CRUD Operations
```javascript
// EntryDataManager.js - createStaffEntry
if (entryData.fieldName !== undefined) {
  dataverseData[F.staffEntry.fieldName] = entryData.fieldName;
}

// For Lookup Fields
if (entryData.fieldName && entryData.fieldName.trim() !== '') {
  const matchingRecord = lookupCache.get(entryData.fieldName);
  if (matchingRecord) {
    dataverseData['sk_fieldname@odata.bind'] = `/sk_target_table(${matchingRecord.id})`;
  }
}
```

### Display
```javascript
// EntryDetails.jsx
<div>
  <label className="block font-medium text-gray-500 mb-0.5">Field Label</label>
  <div className="text-gray-900 font-medium">{entry.fieldName || 'Not set'}</div>
</div>
```

### Audit Trail
```javascript
// AuditTrailService.js - fieldsToTrack arrays
const fieldsToTrack = [
  'fieldName', // Add to all three functions
];
```

---

## 🚨 Common Mistakes

| Mistake | Symptom | Fix |
|---------|---------|-----|
| Missing from SAFE_SELECT_FIELDS | Field undefined in query | Add to dataverseSchema.js |
| Missing from $expand | Lookup shows GUID not name | Add to CentralizedDataManager.js |
| Missing from submission payload | Field not saved | Check form submission |
| Wrong field name | Build errors | Verify exact Dataverse name |
| Missing transformation | Field shows raw value | Add to DataTransformers.js |
| Missing from audit | Changes not tracked | Add to AuditTrailService.js |

---

## 🔍 Quick Validation Commands

```bash
# Check field in schema
grep -r "fieldName" configs/schema/

# Check field in query
grep -r "fieldName" src/services/CentralizedDataManager.js

# Check field in forms
grep -r "fieldName" src/pages/AddEntry.jsx src/pages/EditEntry.jsx

# Check field in transformers
grep -r "fieldName" src/services/DataTransformers.js

# Check field in CRUD
grep -r "fieldName" src/services/EntryDataManager.js

# Validate build
pnpm build
```

---

## 📋 Field Type Quick Reference

| Type | Dataverse Type | Form Component | Transformation | Notes |
|------|----------------|----------------|----------------|-------|
| Text | StringAttributeMetadata | Input | Direct string | Max length limits |
| Choice | PicklistAttributeMetadata | SearchableDropdown | getOptionSetValue() | Must be valid choice |
| DateTime | DateTimeAttributeMetadata | DateInput + SmartTimeInput | Combine date+time | Split into date/time |
| Lookup | LookupAttributeMetadata | SearchableDropdown | Use expanded data | Needs $expand |
| Decimal | DecimalAttributeMetadata | Input (number) | parseFloat() | Precision limits |
| TextMulti | MemoAttributeMetadata | Textarea | Direct string | Longer text |

---

## 🎯 Success Indicators

- [ ] Field displays in EntryDetails
- [ ] Field saves from AddEntry form
- [ ] Field loads in EditEntry form
- [ ] Field updates from EditEntry form
- [ ] Field tracked in audit trail
- [ ] Build passes without errors
- [ ] No console errors
- [ ] Data persists in Dataverse

---

## 📖 Full Documentation

For complete details, see: `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`

---

**Remember:** Missing even ONE step causes data loss. Follow all 10 steps!






