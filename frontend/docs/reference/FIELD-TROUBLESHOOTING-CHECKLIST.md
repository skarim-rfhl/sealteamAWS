# Field Troubleshooting Checklist

## 🚨 **CRITICAL: Use This Checklist for ALL Field Issues**

When a field isn't working (not showing data, not filtering, not saving), check ALL these touchpoints:

---

## 📋 **Complete Field Checklist**

### **1. Dataverse Schema (configs/schema/fields/)**
```javascript
// ✅ CHECK: Field exists in staffEntry.js
date: {
  logicalName: field("date"),     // ← Must match Dataverse logical name
  displayName: "Entry Date",      // ← Human-readable name
  type: "Date",                   // ← Correct data type
  required: true,                 // ← Required vs optional
}
```

### **2. Data Loading (CentralizedDataManager.js)**
```javascript
// ✅ CHECK: Field included in query
const coreFields = [
  'sk_staff_entryid', 'sk_name', 'sk_date', // ← Field must be in SELECT
  // ... other fields
];

// ✅ CHECK: Field mapped in transformation
date: entry.sk_date ? new Date(entry.sk_date).toISOString().split('T')[0] : '',
```

### **3. EntryDataManager.js**
```javascript
// ✅ CHECK: Field mapped for CREATE/UPDATE
if (entryData.date) dataverseData[F.staffEntry.date] = entryData.date;

// ✅ CHECK: Field mapped for READ
date: record.sk_date ? new Date(record.sk_date).toISOString().split('T')[0] : '',
```

### **4. Form Components**
```javascript
// ✅ CHECK: Field in form data
const [formData, setFormData] = useState({
  date: '',  // ← Field must be in initial state
  // ... other fields
});

// ✅ CHECK: Field in form JSX
<DateInput
  value={formData.date}
  onChange={(value) => setFormData(prev => ({ ...prev, date: value }))}
/>
```

### **5. Filter Logic**
```javascript
// ✅ CHECK: Field used in filters
if (filters.date && filters.date !== "" && filters.date !== "All") {
  const dateFilter = Array.isArray(filters.date) ? filters.date : [filters.date];
  if (!dateFilter.includes(entry.date)) {
    return false;
  }
}
```

### **6. Data Display**
```javascript
// ✅ CHECK: Field displayed in tables/lists
{entry.date}  // ← Simple display
{new Date(entry.date).toLocaleDateString()}  // ← Formatted display
```

### **7. Field Helper Functions**
```javascript
// ✅ CHECK: Field reference in fieldHelpers.js
export const F = {
  staffEntry: {
    date: field("date"),  // ← Must match schema
    // ... other fields
  }
};
```

---

## 🔍 **Common Field Issues & Solutions**

### **Issue: Field Not Showing Data**
**Check:**
1. ✅ Field in Dataverse schema
2. ✅ Field in CentralizedDataManager query
3. ✅ Field mapped in data transformation
4. ✅ Field in component state
5. ✅ Field displayed in JSX

### **Issue: Field Not Saving**
**Check:**
1. ✅ Field in form data state
2. ✅ Field in EntryDataManager CREATE/UPDATE mapping
3. ✅ Field in form submission
4. ✅ Field validation rules

### **Issue: Field Not Filtering**
**Check:**
1. ✅ Filter state includes field
2. ✅ Filter logic handles field type (string vs array)
3. ✅ Filter comparison uses correct field name
4. ✅ Filter UI connected to filter state

### **Issue: Choice Field Shows Numbers**
**Check:**
1. ✅ Choice field transformation in CentralizedDataManager
2. ✅ Choice options loaded from context
3. ✅ Choice field uses getOptionSetValue() helper
4. ✅ Choice field displays label, not value

---

## 📊 **Field Type Specific Checks**

### **Date Fields**
```javascript
// ✅ CHECK: Date format consistency
// Input: "2024-01-15" (YYYY-MM-DD)
// Storage: "2024-01-15T00:00:00Z" (ISO string)
// Display: "1/15/2024" (localized)

// ✅ CHECK: Date filtering
const entryDate = new Date(entry.date);
const isInRange = entryDate >= startDate && entryDate <= endDate;
```

### **Choice Fields**
```javascript
// ✅ CHECK: Choice field transformation
function: getOptionSetValue('sk_function'),  // ← Returns label, not number

// ✅ CHECK: Choice options format
{ value: 'Loan Officer', label: 'Loan Officer' }  // ← MultiSelectDropdown format
```

### **Text Fields**
```javascript
// ✅ CHECK: String handling
String(field || '').toLowerCase()  // ← Safe string operations
```

### **Numeric Fields**
```javascript
// ✅ CHECK: Number validation
if (!isNaN(parseFloat(value)) && isFinite(value)) {
  // Safe to use as number
}
```

---

## 🛠️ **Debugging Steps**

### **Step 1: Check Data Loading**
```javascript
// Add to CentralizedDataManager.js
console.log('[DEBUG] Raw entry data:', entry);
console.log('[DEBUG] Date field:', entry.sk_date);
console.log('[DEBUG] Transformed date:', transformedEntry.date);
```

### **Step 2: Check Form State**
```javascript
// Add to form component
console.log('[DEBUG] Form data:', formData);
console.log('[DEBUG] Date field:', formData.date);
```

### **Step 3: Check Filter Logic**
```javascript
// Add to filter function
console.log('[DEBUG] Filter value:', filters.date);
console.log('[DEBUG] Entry date:', entry.date);
console.log('[DEBUG] Match result:', entry.date === filters.date);
```

### **Step 4: Check Field Mapping**
```javascript
// Add to EntryDataManager.js
console.log('[DEBUG] Field mapping:', {
  input: entryData.date,
  output: dataverseData[F.staffEntry.date],
  fieldName: F.staffEntry.date
});
```

---

## 🎯 **Quick Field Verification**

### **Test a Field in 30 Seconds:**
1. **Open browser console** (F12)
2. **Go to any page with data**
3. **Type:** `staffEntries[0]`
4. **Check:** Does the field exist? What's its value?
5. **Type:** `staffEntries[0].date` (replace 'date' with your field)
6. **Check:** Is the value what you expect?

### **Test Field Filtering:**
1. **Apply filter** for that field
2. **Check console:** Look for `[DEBUG]` logs
3. **Verify:** Filter logic is running
4. **Check:** Field values match filter values

### **Test Field Saving:**
1. **Fill form** with field value
2. **Submit form**
3. **Check console:** Look for field in submission data
4. **Refresh page:** Check if value persisted

---

## 🚨 **Emergency Field Fixes**

### **Field Missing from Query:**
```javascript
// Add to CentralizedDataManager.js coreFields array
'sk_your_field_name',
```

### **Field Not Transformed:**
```javascript
// Add to CentralizedDataManager.js transformation
yourField: entry.sk_your_field_name || '',
```

### **Field Not in Form:**
```javascript
// Add to form state
const [formData, setFormData] = useState({
  yourField: '',  // Add here
  // ... existing fields
});
```

### **Field Not Filtering:**
```javascript
// Add to filter logic
if (filters.yourField && filters.yourField !== "" && filters.yourField !== "All") {
  if (entry.yourField !== filters.yourField) {
    return false;
  }
}
```

---

## 📝 **Field Documentation Template**

When adding a new field, document:

```markdown
## Field: [Field Name]

**Type:** Date/Text/Choice/Number  
**Required:** Yes/No  
**Dataverse Logical Name:** sk_fieldname  
**Display Name:** "Field Name"  

**Touchpoints:**
- [ ] Schema: configs/schema/fields/staffEntry.js
- [ ] Query: CentralizedDataManager.js coreFields
- [ ] Transform: CentralizedDataManager.js mapping
- [ ] Forms: EntryDataManager.js CREATE/UPDATE
- [ ] Display: Component JSX
- [ ] Filters: Filter logic
- [ ] Validation: Form validation rules

**Test Cases:**
- [ ] Field displays data
- [ ] Field saves data
- [ ] Field filters data
- [ ] Field validates input
- [ ] Field handles empty values
```

---

**Use this checklist for EVERY field issue. It will save hours of debugging!** 🎯








