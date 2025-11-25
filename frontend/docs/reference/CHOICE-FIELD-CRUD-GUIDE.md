# Choice Field CRUD Operations Guide

## 🎯 Overview

This guide documents how to perform granular CRUD operations on Dataverse choice fields (global option sets) and their options using the Web API.

**Last Updated:** 2025-10-20  
**Status:** ✅ Tested and Working

---

## 📋 Table of Contents

1. [Key Concepts](#key-concepts)
2. [API Endpoints](#api-endpoints)
3. [Create Choice Field](#create-choice-field)
4. [Update Choice Field Options](#update-choice-field-options)
5. [Delete Choice Field](#delete-choice-field)
6. [Common Patterns](#common-patterns)
7. [Troubleshooting](#troubleshooting)

---

## 🔑 Key Concepts

### Numerical Values
- **Choice fields store NUMERICAL values** (e.g., `126480000`, `126480001`)
- Each option has a `value` (number) and `label` (text)
- Comparison and operations are based on the numerical value

### Unbound Actions
- Add, Update, Delete operations use **unbound actions**
- NOT bound to specific entities
- Use `/InsertOptionValue`, `/UpdateOptionValue`, `/DeleteOptionValue`

### Operation Order
When updating choice field options:
1. **DELETE** options first (avoid value reuse conflicts)
2. **UPDATE** existing labels second
3. **ADD** new options last

---

## 🌐 API Endpoints

### Base URL
```
https://{org}.crm.dynamics.com/api/data/v9.2
```

### Unbound Actions
- **Add Option:** `POST /InsertOptionValue`
- **Update Option:** `POST /UpdateOptionValue`
- **Delete Option:** `POST /DeleteOptionValue`

### Entity-Bound
- **Create Choice Field:** `POST /GlobalOptionSetDefinitions`
- **Delete Choice Field:** `DELETE /GlobalOptionSetDefinitions(Name='...')`

---

## ➕ Create Choice Field

### With All Options at Once

```javascript
const payload = {
  "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
  Name: "sk_my_choice_field",
  DisplayName: {
    "@odata.type": "Microsoft.Dynamics.CRM.Label",
    LocalizedLabels: [{
      "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
      Label: "My Choice Field",
      LanguageCode: 1033
    }]
  },
  Description: {
    "@odata.type": "Microsoft.Dynamics.CRM.Label",
    LocalizedLabels: [{
      "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
      Label: "Description here",
      LanguageCode: 1033
    }]
  },
  OptionSetType: "Picklist",
  IsGlobal: true,
  Options: [
    {
      Value: 126480000,
      Label: {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        LocalizedLabels: [{
          "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
          Label: "Option 1",
          LanguageCode: 1033
        }]
      }
    },
    {
      Value: 126480001,
      Label: {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        LocalizedLabels: [{
          "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
          Label: "Option 2",
          LanguageCode: 1033
        }]
      }
    }
  ]
};

const response = await fetch(`${webApiUrl}/GlobalOptionSetDefinitions`, {
  method: 'POST',
  headers: {
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(payload)
});
```

---

## 🔄 Update Choice Field Options

### 1. Add New Option

**Endpoint:** `POST /InsertOptionValue`

```javascript
const payload = {
  OptionSetName: "sk_my_choice_field",
  Value: 126480002,
  Label: {
    "@odata.type": "Microsoft.Dynamics.CRM.Label",
    LocalizedLabels: [{
      "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
      Label: "New Option",
      LanguageCode: 1033
    }]
  }
};

const response = await fetch(`${webApiUrl}/InsertOptionValue`, {
  method: 'POST',
  headers: {
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(payload)
});
```

**✅ Success:** 204 No Content

---

### 2. Update Existing Option Label

**Endpoint:** `POST /UpdateOptionValue`

```javascript
const payload = {
  OptionSetName: "sk_my_choice_field",
  Value: 126480000,
  Label: {
    "@odata.type": "Microsoft.Dynamics.CRM.Label",
    LocalizedLabels: [{
      "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
      Label: "Updated Label",
      LanguageCode: 1033
    }]
  },
  MergeLabels: false
};

const response = await fetch(`${webApiUrl}/UpdateOptionValue`, {
  method: 'POST',
  headers: {
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(payload)
});
```

**✅ Success:** 204 No Content

---

### 3. Delete Option

**Endpoint:** `POST /DeleteOptionValue`

```javascript
const payload = {
  OptionSetName: "sk_my_choice_field",
  Value: 126480001
};

const response = await fetch(`${webApiUrl}/DeleteOptionValue`, {
  method: 'POST',
  headers: {
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(payload)
});
```

**✅ Success:** 204 No Content

**⚠️ Note:** Existing records with this value will keep their data, but the option won't appear in dropdowns.

---

## 🗑️ Delete Choice Field

**Endpoint:** `DELETE /GlobalOptionSetDefinitions(Name='...')`

```javascript
const response = await fetch(
  `${webApiUrl}/GlobalOptionSetDefinitions(Name='sk_my_choice_field')`,
  {
    method: 'DELETE',
    headers: {
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
      'Accept': 'application/json'
    }
  }
);
```

**✅ Success:** 204 No Content

---

## 🎨 Common Patterns

### Pattern 1: Smart Import with Comparison

When importing schema from JSON, compare existing Dataverse state with desired state:

```javascript
// 1. Load existing choice field from Dataverse
const existing = await loadChoiceField('sk_my_choice_field');

// 2. Compare with JSON
const optionsToAdd = [];
const optionsToUpdate = [];
const optionsToDelete = [];

jsonOptions.forEach(opt => {
  const existingOpt = existing.options.find(o => o.value === opt.value);
  
  if (!existingOpt) {
    optionsToAdd.push(opt); // New value
  } else if (existingOpt.label !== opt.label) {
    optionsToUpdate.push({ 
      value: opt.value,
      oldLabel: existingOpt.label,
      newLabel: opt.label
    }); // Changed label
  }
});

existing.options.forEach(opt => {
  const jsonOpt = jsonOptions.find(o => o.value === opt.value);
  if (!jsonOpt) {
    optionsToDelete.push(opt); // Removed from JSON
  }
});

// 3. Execute in order
for (const opt of optionsToDelete) {
  await deleteChoiceOption(choiceFieldName, opt.value);
}

for (const opt of optionsToUpdate) {
  await updateChoiceOption(choiceFieldName, opt.value, opt.newLabel);
}

for (const opt of optionsToAdd) {
  await addChoiceOption(choiceFieldName, opt.value, opt.label);
}
```

---

### Pattern 2: Error Handling

```javascript
try {
  await addChoiceOption(choiceFieldName, value, label);
  console.log(`✅ Added option: ${value} - "${label}"`);
} catch (error) {
  console.error(`❌ Failed to add option: ${error.message}`);
  
  // Check for common errors
  if (error.message.includes('404')) {
    console.error('Choice field does not exist');
  } else if (error.message.includes('duplicate')) {
    console.error('Option value already exists');
  }
  
  throw error; // Re-throw to stop import
}
```

---

### Pattern 3: Batch Operations with Progress

```javascript
const results = {
  optionsAdded: 0,
  optionsUpdated: 0,
  optionsDeleted: 0,
  errors: 0
};

for (const option of optionsToAdd) {
  try {
    await addChoiceOption(choiceFieldName, option.value, option.label);
    results.optionsAdded++;
  } catch (error) {
    console.error(`Failed: ${option.label}`, error);
    results.errors++;
  }
}

console.log('Import Summary:', results);
```

---

## 🔧 Troubleshooting

### Error: 404 "Resource not found for the segment"

**Problem:** Using bound action instead of unbound action

```javascript
// ❌ WRONG
/GlobalOptionSetDefinitions(Name='...')/Microsoft.Dynamics.CRM.InsertOptionValue

// ✅ CORRECT
/InsertOptionValue
```

**Solution:** Use unbound action URL and include `OptionSetName` in payload

---

### Error: "Option value already exists"

**Problem:** Trying to add option with value that already exists

**Solution:** 
1. Check if option exists first
2. Use UPDATE instead of ADD
3. Or delete first, then add

---

### Error: "Choice field does not exist"

**Problem:** Choice field was deleted or name is wrong

**Solution:**
1. Verify choice field exists in Dataverse
2. Check logical name spelling (case-sensitive)
3. Ensure proper prefix (e.g., `sk_`)

---

### Options Don't Appear in UI

**Problem:** Changes not published

**Solution:** Call `PublishAllXml` after schema changes

```javascript
await fetch(`${webApiUrl}/PublishAllXml`, {
  method: 'POST',
  headers: {
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ ParameterXml: '<importexportxml></importexportxml>' })
});
```

---

## 📚 Related Documentation

- **Dataverse Complete Guide:** `docs/reference/DATAVERSE-COMPLETE-GUIDE.md`
- **Schema Inspector:** `src/pages/DataverseSchemaInspector.jsx`
- **Choice Fields Manager:** `src/pages/ChoiceFieldsManager.jsx`
- **Dataverse Schema Service:** `src/services/DataverseSchemaService.js`

---

## ✅ Verified Working (2025-10-20)

**Test Case:** `sk_new_test_choice_2`

Operations tested successfully:
- ✅ **ADD:** 3 new options (Eta, Theta, Iota)
- ✅ **UPDATE:** 1 label change (Alpha → Alpha - UPDATED LABEL)
- ✅ **DELETE:** 1 option removed (Delta - value 126480503)
- ✅ **DELETE FIELD:** Entire choice field deleted (sk_new_test_choice)

All operations executed without errors using unbound actions.

---

**Questions?** Check `DATAVERSE-COMPLETE-GUIDE.md` or the working implementations in `ChoiceFieldsManager.jsx` and `DataverseSchemaInspector.jsx`.

