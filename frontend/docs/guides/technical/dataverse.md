# Dataverse Patterns

## Always Use Xrm.WebApi

### ✅ CORRECT:
```javascript
// Retrieve record
const result = await Xrm.WebApi.retrieveRecord(
  "sk_staff_entry", 
  id, 
  "?$select=sk_name,sk_date,sk_function"
);

// Create record
const created = await Xrm.WebApi.createRecord("sk_staff_entry", {
  sk_name: "John Doe",
  sk_date: "2025-10-07"
});

// Update record
await Xrm.WebApi.updateRecord("sk_staff_entry", id, {
  sk_name: "Jane Doe"
});

// Delete record
await Xrm.WebApi.deleteRecord("sk_staff_entry", id);

// Retrieve multiple
const results = await Xrm.WebApi.retrieveMultipleRecords(
  "sk_staff_entry",
  "?$select=sk_name&$filter=sk_date eq '2025-10-07'"
);
```

### ❌ WRONG:
```javascript
// Never use direct fetch to Dataverse API
const result = await fetch('/api/data/v9.0/sk_staff_entries...');
```

## Choice Fields (Option Sets)

### Core Concept
- **Store**: Integers in Dataverse (e.g., `126480000`, `126480001`)
- **Display**: Labels in UI (e.g., "North", "South")
- **Mapping**: Use `window.choiceFieldData` or service methods

### ✅ CORRECT Pattern:
```javascript
// Loading choice field data
const territoryChoices = await ChoiceFieldService.getChoiceField('sk_territory');
// Returns: [{ value: 126480000, label: "North" }, { value: 126480001, label: "South" }]

// Sending to Dataverse (convert label → value)
const territoryLabel = "North";
const territoryValue = territoryChoices.find(c => c.label === territoryLabel)?.value;
data.sk_territory = territoryValue; // 126480000

// Displaying in UI (convert value → label)
const territoryValue = entry.sk_territory; // 126480000
const territoryLabel = territoryChoices.find(c => c.value === territoryValue)?.label;
// Display: "North"
```

### ❌ WRONG:
```javascript
// Never send labels to Dataverse
data.sk_territory = "North"; // ERROR: Cannot convert 'North' to Edm.Int32

// Never display raw values in UI
<div>{entry.sk_territory}</div> // Shows: 126480000 (not user-friendly)
```

## Audit Trail Pattern

### Every Data Change Must Be Audited

```javascript
// CREATE
const newData = { sk_name: "John", sk_date: "2025-10-07" };
const created = await Xrm.WebApi.createRecord("sk_staff_entry", newData);
await AuditTrailService.logCreation(created.id, newData);

// UPDATE
const originalData = await Xrm.WebApi.retrieveRecord("sk_staff_entry", id);
const updatedData = { sk_name: "Jane" };
await Xrm.WebApi.updateRecord("sk_staff_entry", id, updatedData);
await AuditTrailService.logUpdate(id, originalData, { ...originalData, ...updatedData });

// DELETE
const originalData = await Xrm.WebApi.retrieveRecord("sk_staff_entry", id);
await Xrm.WebApi.deleteRecord("sk_staff_entry", id);
await AuditTrailService.logDeletion(id, originalData);
```

## Data Normalization (Critical!)

### Before Sending to Dataverse

```javascript
// ✅ CORRECT: Clean numeric fields
const cleanedData = {
  sk_amount: formData.amount ? parseFloat(formData.amount) : null, // null, not ""
  sk_quantity: formData.quantity ? parseInt(formData.quantity, 10) : null,
  sk_name: formData.name || null, // null for empty strings
};

// ✅ CORRECT: Convert choice labels to values
const functionValue = choiceMap.find(c => c.label === formData.function)?.value;
cleanedData.sk_function = functionValue ?? null;

// ✅ CORRECT: Format dates
const dateValue = formData.date ? new Date(formData.date).toISOString() : null;
cleanedData.sk_date = dateValue;
```

### ❌ WRONG:
```javascript
// Never send these to Dataverse
sk_amount: "", // ERROR: Cannot convert "" to Edm.Int32
sk_amount: "--", // ERROR: Cannot convert "--" to Edm.Int32
sk_function: "Loan Funding", // ERROR: Cannot convert string to Edm.Int32
sk_date: "10/07/2025", // Use ISO 8601 format
```

## Error Handling

### Standard Pattern
```javascript
try {
  const result = await Xrm.WebApi.retrieveRecord("sk_staff_entry", id);
  console.log('✅ Record retrieved:', result);
  return result;
} catch (error) {
  console.error('❌ [DataService] Error retrieving record:', error.message);
  
  // Parse Dataverse error
  if (error.message.includes('Cannot convert')) {
    console.error('🔍 Data type mismatch - check field types');
  }
  
  // Re-throw for caller to handle
  throw error;
}
```

## Lookup Fields

### Retrieve with Lookups
```javascript
// Expand lookup to get related data
const result = await Xrm.WebApi.retrieveRecord(
  "sk_staff_entry",
  id,
  "?$select=sk_name&$expand=sk_staffname($select=sk_fullname)"
);

// Access lookup value
const staffId = result._sk_staffname_value; // GUID
const staffName = result.sk_staffname?.sk_fullname; // Expanded value
```

### Set Lookup Value
```javascript
// Bind lookup (associate)
await Xrm.WebApi.updateRecord("sk_staff_entry", id, {
  "sk_staffname@odata.bind": `/sk_staff_management(${staffGuid})`
});

// Unbind lookup (disassociate)
await Xrm.WebApi.updateRecord("sk_staff_entry", id, {
  "sk_staffname@odata.bind": null
});
```

## Date/Time Handling

### Always Use UTC and ISO 8601
```javascript
// ✅ CORRECT: ISO 8601 format
const dateTime = new Date().toISOString(); // "2025-10-07T17:30:00.000Z"
data.sk_datetime = dateTime;

// ✅ CORRECT: Combine date + time
const combinedDateTime = `${date}T${time}:00`; // "2025-10-07T14:30:00"
data.sk_datetime = new Date(combinedDateTime).toISOString();

// ❌ WRONG: Local date strings
data.sk_datetime = "10/07/2025"; // Not ISO format
data.sk_datetime = "2:30 PM"; // Not a full datetime
```

## Performance Best Practices

### Batch Operations
```javascript
// ✅ CORRECT: Retrieve multiple with one call
const results = await Xrm.WebApi.retrieveMultipleRecords(
  "sk_staff_entry",
  "?$select=sk_name,sk_date&$top=500"
);

// ❌ WRONG: Loop with individual calls
for (const id of ids) {
  const result = await Xrm.WebApi.retrieveRecord("sk_staff_entry", id);
}
```

### Select Only Needed Fields
```javascript
// ✅ CORRECT: Specify fields
"?$select=sk_name,sk_date,sk_function"

// ❌ WRONG: Retrieve all fields
"?$select=*" // Slower, more data
```


