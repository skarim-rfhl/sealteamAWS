# Schema-Driven Configuration Guide

**Version:** 1.0.0  
**Purpose:** Build apps by defining fields in config - app auto-generates everything

---

## WHAT IS THIS?

A **schema-driven system** where you **DEFINE fields in config**, and the app **automatically generates**:
- Form inputs (text, dropdown, date picker, lookup, etc.)
- Table columns
- API calls
- Validation
- OData queries

**No code changes needed** when adding/removing/changing fields!

---

## HOW IT WORKS

### Step 1: Define Fields in Schema

**File:** `configs/schema.config.js`

```javascript
staffEntry: {
  logicalName: "sk_staff_entry",
  fields: [
    {
      name: 'customerName',
      logicalName: 'sk_customername',
      displayName: 'Customer Name',
      type: FieldTypes.TEXT,        // Auto-generates text input
      required: true,
      maxLength: 200,
      showInTable: true,             // Shows in table
      showInForm: true,              // Shows in form
      order: 1,
    },
    {
      name: 'amount',
      logicalName: 'sk_amount',
      displayName: 'Amount',
      type: FieldTypes.CURRENCY,     // Auto-generates currency input
      required: false,
      showInTable: true,
      showInForm: true,
      order: 2,
    },
    {
      name: 'status',
      logicalName: 'sk_status',
      displayName: 'Status',
      type: FieldTypes.CHOICE,       // Auto-generates dropdown
      required: true,
      showInTable: true,
      showInForm: true,
      showInFilter: true,            // Shows in filter panel
      order: 3,
    },
  ]
}
```

### Step 2: Use Schema Helpers (Auto-Generates Everything!)

```javascript
import { 
  generateFormFields, 
  generateTableColumns,
  createEmptyFormData 
} from '../utils/schemaHelpers.js';

// AUTO-GENERATE FORM FIELDS
const formFields = generateFormFields('staffEntry');
// Returns: [
//   { name: 'customerName', type: 'text', label: 'Customer Name', required: true },
//   { name: 'amount', type: 'currency', label: 'Amount', required: false },
//   { name: 'status', type: 'select', label: 'Status', required: true }
// ]

// AUTO-GENERATE TABLE COLUMNS
const columns = generateTableColumns('staffEntry');
// Returns: [
//   { key: 'customerName', header: 'Customer Name', type: 'Text' },
//   { key: 'amount', header: 'Amount', type: 'Currency', formatter: ... },
//   { key: 'status', header: 'Status', type: 'Choice' }
// ]

// AUTO-GENERATE EMPTY FORM
const formData = createEmptyFormData('staffEntry');
// Returns: { customerName: '', amount: 0, status: '' }
```

---

## AVAILABLE FIELD TYPES

| Type | Description | Auto-Generates |
|------|-------------|----------------|
| `FieldTypes.TEXT` | Single-line text | `<input type="text">` |
| `FieldTypes.TEXT_MULTI` | Multi-line text | `<textarea>` |
| `FieldTypes.NUMBER` | Integer | `<input type="number">` |
| `FieldTypes.DECIMAL` | Decimal number | `<input type="number" step="0.01">` |
| `FieldTypes.CURRENCY` | Money | Currency input with $ |
| `FieldTypes.DATE` | Date only | `<input type="date">` |
| `FieldTypes.DATETIME` | Date and time | `<input type="datetime-local">` |
| `FieldTypes.CHOICE` | Single-select dropdown | `<select>` |
| `FieldTypes.CHOICE_MULTI` | Multi-select | Multi-select dropdown |
| `FieldTypes.LOOKUP` | Reference to another table | Lookup/autocomplete |
| `FieldTypes.BOOLEAN` | Yes/No | `<input type="checkbox">` |
| `FieldTypes.EMAIL` | Email address | `<input type="email">` |
| `FieldTypes.PHONE` | Phone number | `<input type="tel">` |
| `FieldTypes.URL` | Website URL | `<input type="url">` |
| `FieldTypes.FILE` | File attachment | File upload |

---

## EXAMPLE: REBRAND FOR NEW APP

### Current (LDC Portal):
```javascript
// schema.config.js
const PREFIX = "sk_";
const APP_NAME = "LDC Portal";

staffEntry: {
  logicalName: "sk_staff_entry",
  fields: [
    {
      name: 'customerName',
      logicalName: 'sk_customername',
      displayName: 'Customer Name',
      type: FieldTypes.TEXT,
      // ...
    },
    // ... more fields
  ]
}
```

### Rebrand to ATS Portal:
```javascript
// schema.config.js
const PREFIX = "atsp_";
const APP_NAME = "ATS Portal";

applications: {
  logicalName: "atsp_applications",
  fields: [
    {
      name: 'applicantName',
      logicalName: 'atsp_applicantname',
      displayName: 'Applicant Name',
      type: FieldTypes.TEXT,
      required: true,
      showInTable: true,
      showInForm: true,
    },
    {
      name: 'resume',
      logicalName: 'atsp_resume',
      displayName: 'Resume',
      type: FieldTypes.FILE,
      required: false,
      showInTable: false,
      showInForm: true,
    },
    {
      name: 'interviewDate',
      logicalName: 'atsp_interviewdate',
      displayName: 'Interview Date',
      type: FieldTypes.DATETIME,
      required: false,
      showInTable: true,
      showInForm: true,
    },
    {
      name: 'hiringManager',
      logicalName: 'atsp_hiringmanager',
      displayName: 'Hiring Manager',
      type: FieldTypes.LOOKUP,
      targetTable: 'managers',
      required: false,
      showInTable: true,
      showInForm: true,
    },
    {
      name: 'status',
      logicalName: 'atsp_status',
      displayName: 'Status',
      type: FieldTypes.CHOICE,
      required: true,
      showInTable: true,
      showInForm: true,
    },
  ]
}
```

**That's it!** App auto-generates:
- Application form with name, resume upload, date picker, manager lookup, status dropdown
- Table with columns for name, interview date, manager, status
- API calls to `atsp_applications` table
- Validation for required fields

---

## ADDING/REMOVING FIELDS (ZERO CODE CHANGES)

### Add a New Field:
```javascript
// Just add to fields array in schema.config.js:
{
  name: 'salary',
  logicalName: 'sk_salary',
  displayName: 'Salary',
  type: FieldTypes.CURRENCY,
  required: false,
  showInTable: true,
  showInForm: true,
  order: 10,
}
```

**Done!** App automatically:
- Adds currency input to form
- Adds salary column to table
- Includes in API calls
- Validates the field

### Remove a Field:
```javascript
// Just delete the field from the array
// Or set: showInForm: false, showInTable: false
```

**Done!** Field removed from forms, tables, and queries.

---

## FIELD CONFIGURATION OPTIONS

```javascript
{
  name: 'fieldName',              // Friendly name (used in code)
  logicalName: 'sk_fieldname',    // Dataverse field name
  displayName: 'Field Name',      // Label shown to users
  type: FieldTypes.TEXT,          // Field type (determines input type)
  required: false,                // Is field required?
  maxLength: 200,                 // For text: max character length
  min: 0,                         // For numbers: minimum value
  max: 1000,                      // For numbers: maximum value
  precision: 2,                   // For decimals: decimal places
  targetTable: 'otherTable',      // For lookups: target table
  targetField: 'name',            // For lookups: display field
  showInTable: true,              // Show in data tables?
  showInForm: true,               // Show in add/edit forms?
  showInFilter: true,             // Show in filter panel?
  order: 1,                       // Display order (lower = first)
}
```

---

## AI IMPLEMENTATION

When AI builds features using this system:

```javascript
// AI reads schema to know what fields exist
const fields = getFields('staffEntry', { showInForm: true });

// AI auto-generates form
fields.forEach(field => {
  if (field.type === FieldTypes.TEXT) {
    return <input type="text" name={field.name} required={field.required} />;
  }
  if (field.type === FieldTypes.CURRENCY) {
    return <CurrencyInput name={field.name} required={field.required} />;
  }
  // ... etc.
});
```

**Result:** AI generates forms, tables, and API calls **accurately** based on schema, without hardcoding field names.

---

## BENEFITS

1. **Add/Remove Fields:** Just update schema, no code changes
2. **AI-Friendly:** AI reads schema to generate accurate code
3. **Type-Safe:** Schema defines types, validation auto-generated
4. **Rebrandable:** Change PREFIX, APP_NAME - done
5. **Maintainable:** All fields defined in ONE file
6. **No Mistakes:** AI can't typo field names when reading from schema

---

## COMPLETE EXAMPLE

**File:** `src/pages/AddEntry.jsx` (using schema system)

```javascript
import { generateFormFields, createEmptyFormData } from '../utils/schemaHelpers.js';

function AddEntry() {
  // Auto-generate form fields from schema
  const formFields = generateFormFields('staffEntry');
  
  // Auto-generate empty form data
  const [formData, setFormData] = useState(
    createEmptyFormData('staffEntry')
  );
  
  return (
    <form>
      {formFields.map(field => (
        <FormField
          key={field.name}
          label={field.label}
          type={field.type}
          required={field.required}
          value={formData[field.name]}
          onChange={(value) => setFormData({
            ...formData,
            [field.name]: value
          })}
        />
      ))}
      <button type="submit">Submit</button>
    </form>
  );
}
```

**When you add a new field to schema:**
- Form automatically gets the new input
- No code changes needed!

---

## NEXT STEPS

1. Review `configs/schema.config.js`
2. Modify fields for your app
3. Use `schemaHelpers.js` in components
4. Let AI generate forms/tables from schema

**Questions? Ask me!**

