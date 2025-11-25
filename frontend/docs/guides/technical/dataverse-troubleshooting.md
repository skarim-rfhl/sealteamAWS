# 🔧 Dataverse Troubleshooting Guide

**Quick reference for common Dataverse integration issues**

---

## 🚨 Critical Issues

### **Config Inconsistency Causing OData Errors**

**Error Message:**
```
A 'PrimitiveValue' node with non-null value was found when trying to read the value of the property 'sk_Staff_Name'; however, a 'StartArray' node, a 'StartObject' node, or a 'PrimitiveValue' node with null value was expected.
```

**Root Cause:** Multiple config files with different field definitions

**Detection Steps:**
1. Check if you have multiple config files (`app.config.js`, `app.config.complete.js`)
2. Compare field definitions for the same logical field name
3. Look for different field naming patterns

**Example Problem:**
```javascript
// app.config.js
staffName: field("staffname"),  // Creates "sk_staffname"

// app.config.complete.js  
staffName: field("Staff_Name"), // Creates "sk_Staff_Name"
```

**Solution:**
1. **Make ALL config files consistent** - same field definitions everywhere
2. **Update all configs simultaneously** when changing field names
3. **Use proper lookup binding syntax**:
   ```javascript
   dataverseData['sk_Staff_Name@odata.bind'] = `/sk_staff_managements(${guid})`;
   ```

**Prevention:**
- Always update ALL config files when changing field names
- Use the same field helper functions across all configs
- Verify field mappings match between active and reference configs

---

### **Choice Field Type Errors**

**Error Messages:**
- `TypeError: .split is not a function`
- `TypeError: .toLowerCase is not a function`

**Root Cause:** Dataverse choice fields return numeric IDs, not strings

**Solution:** Always convert to string before string operations:
```javascript
// ❌ WRONG
const department = entry.function.split(" ")[0];
const role = user.position.toLowerCase();

// ✅ CORRECT
const department = entry.function
  ? (typeof entry.function === 'string' ? entry.function.split(" ")[0] : String(entry.function))
  : "General";
const role = String(user.position || '').toLowerCase();
```

---

### **XRM Context Not Available**

**Error:** "XRM context not available" or user shows as "Current User"

**Root Cause:** Xrm.WebApi not yet initialized when code runs

**Solution:** Implement polling to wait for Xrm context:
```javascript
async waitForXrm(maxRetries = 20, interval = 500) {
  for (let i = 0; i < maxRetries; i++) {
    if (window.Xrm?.WebApi || window.parent?.Xrm?.WebApi) {
      return window.Xrm?.WebApi || window.parent.Xrm.WebApi;
    }
    await new Promise(resolve => setTimeout(resolve, interval));
  }
  throw new Error('Xrm context not available after maximum retries');
}
```

---

### **Field Not Found Errors**

**Error:** `Could not find a property named 'sk_phone' on type 'Microsoft.Dynamics.CRM.sk_staff_management'`

**Root Cause:** Field doesn't exist in Dataverse entity

**Solution:**
1. **Remove non-existent fields** from select queries
2. **Set to null** in data transformation
3. **Verify field names** in Dataverse entity designer

---

### **Lookup Field Binding Errors**

**Error:** `An ODataPrimitiveValue was instantiated with a value of type 'Microsoft.OData.ODataEntityReferenceLink'`

**Root Cause:** Incorrect handling of lookup vs text fields

**Solution:** Determine field type and use appropriate syntax:
```javascript
// For LOOKUP fields (creates relationship)
dataverseData['fieldName@odata.bind'] = `/target_table(${guid})`;

// For TEXT fields (stores value directly)
dataverseData['fieldName'] = 'text value';
```

---

## 🔍 Debugging Checklist

When encountering Dataverse errors:

1. **Check config consistency** - Are all config files identical?
2. **Verify field types** - Is it a lookup, choice, or text field?
3. **Check Xrm context** - Is Xrm.WebApi available?
4. **Validate field names** - Do fields exist in Dataverse?
5. **Check payload format** - Is the OData syntax correct?

---

## 📚 References

- `docs/completion/SESSION-DATAVERSE-FIXES-AND-POWER-APPS-INTEGRATION.md` - Complete fix details
- `.cursor/rules/core-principles.mdc` - Core principle #11 (Config Consistency)
- `docs/guides/technical/dataverse.md` - General Dataverse operations

---

**Last Updated:** v1.0.266 (Staff Name Field Fix)
