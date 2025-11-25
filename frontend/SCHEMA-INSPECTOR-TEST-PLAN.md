# 🧪 Schema Inspector - Comprehensive Test Plan

**Goal:** Systematically test all CRUD operations for Choice Fields, Tables, Fields, and Relationships

**Strategy:** Test each category in phases, starting simple (CREATE) and building up to complex operations

---

## 📋 **PHASE 1: CHOICE FIELDS** 🔥 START HERE

**Test Order:** CREATE → READ → UPDATE → DELETE

### **Why Choice Fields First?**
- ✅ Simplest to test (no dependencies)
- ✅ Quick feedback loop
- ✅ Foundation for other tests (fields use choice fields)
- ✅ Already have working implementation

---

## 🆕 **Test 1A: Choice Field CREATE**

### **Objective:** 
Create a brand new choice field and verify it appears in Dataverse

### **Steps:**

#### **1. Export Current Schema**
```
1. Open Schema Inspector
2. Click "Export Current Schema"
3. Save as: dataverse-schema-baseline.json
```

#### **2. Add New Choice Field to JSON**
Open the JSON file and add this **at the end of the `choiceFields` array** (before the closing `]`):

```json
{
  "logicalName": "sk_test_create_choice",
  "displayName": "TEST Create Choice Field",
  "description": "Testing choice field creation",
  "options": [
    {
      "value": 126480100,
      "label": "Test Option 1"
    },
    {
      "value": 126480101,
      "label": "Test Option 2"
    },
    {
      "value": 126480102,
      "label": "Test Option 3"
    }
  ]
}
```

**⚠️ IMPORTANT:** Add a comma after the previous choice field entry!

#### **3. Import Modified Schema**
```
1. Click "Import Schema from JSON"
2. Upload the modified file
3. Review comparison modal
```

#### **4. Expected Comparison Results**
```
✅ Complete Change Summary:
   - To Create: 1
   - To Update: 0
   - To Delete: 0
   - Unchanged: X

✅ Choice Fields Section:
   - To Create: 1 choice field
     • sk_test_create_choice
       Display Name: "TEST Create Choice Field"
       Options: 3
```

#### **5. Execute Import**
```
1. Click "Start Import"
2. Watch console for logs
3. Note any errors
```

#### **6. Verify in Dataverse**
```
1. Go to Power Apps (make.powerapps.com)
2. Navigate to: Solutions → Your Solution → Choice Fields
3. Search for: "sk_test_create_choice"
4. Verify:
   ✅ Choice field exists
   ✅ Display name = "TEST Create Choice Field"
   ✅ Has 3 options with correct labels
```

#### **7. Record Results**
```
[ ] Choice field created successfully
[ ] Display name matches
[ ] All 3 options present
[ ] Option labels match
[ ] Option values correct (126480100, 126480101, 126480102)
[ ] No errors in console
```

---

## 👁️ **Test 1B: Choice Field READ**

### **Objective:**
Verify the newly created choice field appears in exports

### **Steps:**

#### **1. Export Schema Again**
```
1. Click "Export Current Schema"
2. Save as: dataverse-schema-after-create.json
```

#### **2. Verify Export Contains New Field**
Open the JSON and search for `sk_test_create_choice`:

```json
{
  "logicalName": "sk_test_create_choice",
  "displayName": "TEST Create Choice Field",
  "description": "Testing choice field creation",
  "options": [
    {
      "value": 126480100,
      "label": "Test Option 1"
    },
    {
      "value": 126480101,
      "label": "Test Option 2"
    },
    {
      "value": 126480102,
      "label": "Test Option 3"
    }
  ]
}
```

#### **3. Record Results**
```
[ ] New choice field appears in export
[ ] Display name matches
[ ] Description matches
[ ] All options present
[ ] Option labels match
[ ] Option values match
```

---

## ✏️ **Test 1C: Choice Field UPDATE**

### **Objective:**
Update the choice field's display name and options

### **Steps:**

#### **1. Modify JSON**
In `dataverse-schema-after-create.json`, update the choice field:

```json
{
  "logicalName": "sk_test_create_choice",
  "displayName": "TEST Create Choice Field - UPDATED",  // CHANGED
  "description": "Testing choice field creation",
  "options": [
    {
      "value": 126480100,
      "label": "Test Option 1 - MODIFIED"  // CHANGED
    },
    {
      "value": 126480101,
      "label": "Test Option 2"
    },
    {
      "value": 126480102,
      "label": "Test Option 3"
    },
    {
      "value": 126480103,  // NEW OPTION
      "label": "Test Option 4 - NEW"
    }
  ]
}
```

**Changes:**
- ✏️ Display name: Added " - UPDATED"
- ✏️ Option 1: Changed label to " - MODIFIED"
- 🆕 Added new option 4

#### **2. Import Modified Schema**
```
1. Click "Import Schema from JSON"
2. Upload the modified file
3. Review comparison modal
```

#### **3. Expected Comparison Results**
```
✅ Choice Fields Section:
   - To Update: 1 choice field
     • sk_test_create_choice
       Display Name: "TEST Create Choice Field" → "TEST Create Choice Field - UPDATED"
       Options Changed:
         • Modified: "Test Option 1" → "Test Option 1 - MODIFIED"
         • Added: "Test Option 4 - NEW" (126480103)
```

#### **4. Execute Import**
```
1. Click "Start Import"
2. Watch console for:
   ✅ [UPDATE] Updating choice field display name...
   ✅ [UPDATE] Updating option value 126480100...
   ✅ [CREATE] Adding new option 126480103...
3. Note any errors
```

#### **5. Verify in Dataverse**
```
1. Go to Power Apps → Choice Fields
2. Find "sk_test_create_choice"
3. Verify:
   ✅ Display name = "TEST Create Choice Field - UPDATED"
   ✅ Option 1 = "Test Option 1 - MODIFIED"
   ✅ Option 4 exists = "Test Option 4 - NEW"
   ✅ Other options unchanged
```

#### **6. Record Results**
```
[ ] Display name updated successfully
[ ] Option 1 label updated
[ ] New option 4 added
[ ] Existing options 2 & 3 unchanged
[ ] No errors in console
```

---

## 🗑️ **Test 1D: Choice Field DELETE**

### **Objective:**
Delete the test choice field from Dataverse

### **Steps:**

#### **1. Remove from JSON**
In the JSON file, **completely remove** the `sk_test_create_choice` entry from the `choiceFields` array.

**⚠️ IMPORTANT:** Make sure to remove any trailing commas!

#### **2. Import Modified Schema**
```
1. Click "Import Schema from JSON"
2. Upload the modified file
3. Review comparison modal
```

#### **3. Expected Comparison Results**
```
✅ Choice Fields Section:
   - To Delete: 1 choice field
     • sk_test_create_choice
       ⚠️ WARNING: This will permanently delete the choice field
       Display Name: "TEST Create Choice Field - UPDATED"
       Options: 4
```

#### **4. Execute Import**
```
1. Click "Start Import"
2. Watch console for:
   ✅ [DELETE] Deleting choice field: sk_test_create_choice...
3. Note any errors
```

#### **5. Verify in Dataverse**
```
1. Go to Power Apps → Choice Fields
2. Search for "sk_test_create_choice"
3. Verify:
   ✅ Choice field no longer exists
```

#### **6. Record Results**
```
[ ] Choice field deleted successfully
[ ] No longer appears in Dataverse
[ ] No errors in console
[ ] Export no longer shows the field
```

---

## 📊 **Phase 1 Summary Checklist**

### **Choice Field CRUD Operations:**
```
[ ] CREATE: New choice field created successfully
[ ] READ: New choice field appears in exports
[ ] UPDATE: Display name updated
[ ] UPDATE: Option labels modified
[ ] UPDATE: New options added
[ ] DELETE: Choice field removed from Dataverse
```

### **Console Logs to Watch:**
```
✅ [CREATE] Creating choice field...
✅ [UPDATE] Updating choice field display name...
✅ [UPDATE] Updating option value...
✅ [CREATE] Adding new option...
✅ [DELETE] Deleting choice field...
```

### **If All Tests Pass:**
```
✅ Choice Field operations working perfectly!
✅ Ready to move to Phase 2: Tables
```

### **If Tests Fail:**
```
❌ Note which operation failed
❌ Copy console errors
❌ Check browser Network tab for API errors
❌ Report back for debugging
```

---

## 🎯 **Quick Testing Tips**

### **Best Practices:**
1. ✅ **Test one operation at a time** (don't combine CREATE + UPDATE)
2. ✅ **Export after each change** (verify READ works)
3. ✅ **Check Dataverse UI** (don't trust console only)
4. ✅ **Keep console open** (F12) to watch logs
5. ✅ **Use unique names** (sk_test_* prefix makes cleanup easy)

### **Common Issues:**
- ⚠️ **"Choice field already exists"** → DELETE it in Dataverse first
- ⚠️ **Option value conflicts** → Use values > 126480100
- ⚠️ **Trailing commas in JSON** → Remove commas after last array item
- ⚠️ **Import button disabled** → Check JSON is valid

### **Rollback Strategy:**
If something goes wrong:
1. Keep your baseline export (`dataverse-schema-baseline.json`)
2. Import it to restore original state
3. Delete test choice field manually in Dataverse if needed

---

## 🚀 **Next Phases (After Choice Fields Pass)**

### **Phase 2: Tables** (Similar testing pattern)
- CREATE new table
- READ table metadata
- UPDATE table display name
- DELETE test table

### **Phase 3: Fields** (Dependent on tables)
- CREATE field on existing table
- READ field metadata
- UPDATE field display name/properties
- DELETE test field

### **Phase 4: Relationships** (Dependent on tables)
- CREATE relationship between tables
- READ relationship metadata
- UPDATE relationship type
- DELETE test relationship

---

**Ready to start? Begin with Test 1A: Choice Field CREATE!** 🚀

Let me know when you complete each test and I'll help debug any issues.


