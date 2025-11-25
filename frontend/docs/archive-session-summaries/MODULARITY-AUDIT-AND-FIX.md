# Modularity Audit & Fix Plan

> **Issue:** Packages contain hardcoded `sk_` and `ldc_` prefixes, making them NOT truly reusable
> **Goal:** Make 100% config-driven so ANY app can use these packages with just a config file

---

## 🔍 **Hardcoded Values Found:**

### **1. @rfhl/audit Package**
**Location:** `packages/@rfhl/audit/src/AuditTrailService.js`

**Hardcoded defaults:**
```javascript
auditTableName: config.auditTableName || 'sk_audittrail',  // ❌ HARDCODED
entityTableName: config.entityTableName || 'sk_entity',     // ❌ HARDCODED
staffTableName: config.staffTableName || 'sk_staff_management', // ❌ HARDCODED
roleChoiceFieldName: config.roleChoiceFieldName || 'sk_position', // ❌ HARDCODED
```

**Hardcoded field names:**
```javascript
'sk_actiontype'  // Line 247, 313, 358, 587, 716
'sk_user'        // Line 248, 314, 359, 588
'sk_fieldchanges' // Line 249, 315, 360, 574
'sk_userrole'    // Line 579
'sk_Entry_ID'    // Line 412
'sk_name'        // Lines 190-193
```

---

### **2. @rfhl/rbac Package**
**Location:** `packages/@rfhl/rbac/src/accessControl.js`

**Hardcoded defaults:**
```javascript
staffTableName = 'sk_staff_management',  // ❌ HARDCODED
staffNameField = 'sk_name',              // ❌ HARDCODED
roleField = 'sk_position',               // ❌ HARDCODED
departmentField = 'sk_department',       // ❌ HARDCODED
```

---

### **3. Examples in JSDoc**
**All packages** contain `ldc_` and `sk_` in examples, which is fine for documentation but should clarify these are just examples.

---

## ✅ **Solution: Make Everything Config-Driven**

### **Phase 1: Remove ALL Hardcoded Defaults**

**Before (❌ NOT modular):**
```javascript
constructor(config = {}) {
  this.config = {
    auditTableName: config.auditTableName || 'sk_audittrail',  // Hardcoded!
    entityTableName: config.entityTableName || 'sk_entity'      // Hardcoded!
  };
}
```

**After (✅ Modular):**
```javascript
constructor(config = {}) {
  // Require all critical config values
  if (!config.auditTableName) {
    throw new Error('auditTableName is required in config');
  }
  if (!config.entityTableName) {
    throw new Error('entityTableName is required in config');
  }
  
  this.config = {
    auditTableName: config.auditTableName,
    entityTableName: config.entityTableName,
    // Only optional values can have defaults
    cacheExpiry: config.cacheExpiry || 300000
  };
}
```

---

### **Phase 2: Make Field Names Config-Driven**

**Before (❌ NOT modular):**
```javascript
const auditData = {
  sk_actiontype: 'Created',  // Hardcoded field name!
  sk_user: user.name,        // Hardcoded field name!
  sk_fieldchanges: JSON.stringify(fieldChanges)  // Hardcoded!
};
```

**After (✅ Modular):**
```javascript
const auditData = {
  [this.config.actionTypeField]: 'Created',
  [this.config.userField]: user.name,
  [this.config.fieldChangesField]: JSON.stringify(fieldChanges)
};
```

**Config would provide:**
```javascript
const auditService = createAuditService({
  auditTableName: 'myapp_audittrail',
  entityTableName: 'myapp_main',
  actionTypeField: 'myapp_actiontype',
  userField: 'myapp_user',
  fieldChangesField: 'myapp_fieldchanges'
});
```

---

### **Phase 3: Update Template Config**

**Add to `configs/template.config.js`:**
```javascript
export default {
  // ... existing config ...
  
  // Audit Configuration (REQUIRED if using @rfhl/audit)
  audit: {
    auditTableName: "app_audittrail",
    entityTableName: "app_main_entity",
    entityLookupField: "app_entry_id",
    actionTypeField: "app_actiontype",
    userField: "app_user",
    userRoleField: "app_userrole",
    fieldChangesField: "app_fieldchanges",
    staffTableName: "app_staff_management",
    roleChoiceFieldName: "app_position",
    fieldsToTrack: ['app_name', 'app_date', 'app_amount']
  },
  
  // RBAC Configuration (REQUIRED if using @rfhl/rbac)
  rbac: {
    staffTableName: "app_staff_management",
    staffNameField: "app_name",
    roleField: "app_position",
    departmentField: "app_department",
    adminRoles: ['Admin', 'Supervisor'],
    restrictedRoles: ['User']
  }
};
```

---

## 📋 **Files That Need Updates:**

### **Critical (Must Fix):**
1. ✅ `packages/@rfhl/audit/src/AuditTrailService.js`
   - Remove all `sk_` defaults
   - Make all field names config-driven
   - Add validation for required config

2. ✅ `packages/@rfhl/rbac/src/accessControl.js`
   - Remove all `sk_` defaults
   - Add validation for required config

3. ✅ `configs/template.config.js`
   - Add complete audit and RBAC field configuration
   - Document all required fields

4. ✅ `configs/ldc.config.js`
   - Update to include all field names explicitly

### **Documentation (Should Update):**
5. ✅ All package READMEs
   - Clarify that examples use `ldc_` and `sk_` as examples only
   - Show how to configure for YOUR app

6. ✅ `docs/PACKAGE-EXPLANATION.md`
   - Add section on "Making It Work For Your App"
   - Show config mapping

---

## 🎯 **Testing the Fix:**

### **Test 1: Can we create an ATS app with `ats_` prefix?**
```javascript
// configs/ats.config.js
export default {
  appName: "ATS Portal",
  publisherPrefix: "ats_",
  
  audit: {
    auditTableName: "ats_audittrail",
    entityTableName: "ats_application",
    actionTypeField: "ats_actiontype",
    userField: "ats_user",
    // ... all fields with ats_ prefix
  },
  
  rbac: {
    staffTableName: "ats_staff",
    staffNameField: "ats_name",
    roleField: "ats_role",
    // ... all fields with ats_ prefix
  }
};
```

**Expected:** Should work with ZERO code changes to packages! ✅

---

### **Test 2: Can we create a CCU app with `ccu_` prefix?**
```javascript
// configs/ccu.config.js
export default {
  appName: "CCU Portal",
  publisherPrefix: "ccu_",
  
  audit: {
    auditTableName: "ccu_audittrail",
    // ... all fields with ccu_ prefix
  }
};
```

**Expected:** Should work with ZERO code changes to packages! ✅

---

## 🚀 **Implementation Plan:**

### **Step 1: Fix @rfhl/audit**
- Remove all `sk_` defaults
- Make all field names come from config
- Add config validation
- Update JSDoc to show it's config-driven

### **Step 2: Fix @rfhl/rbac**
- Remove all `sk_` defaults
- Add config validation
- Update JSDoc

### **Step 3: Update Configs**
- Add all field names to `ldc.config.js`
- Add all field names to `template.config.js`
- Document what's required vs optional

### **Step 4: Update Documentation**
- Clarify examples are just examples
- Add "Configuring For Your App" section
- Show complete config examples

### **Step 5: Test**
- Create a test config with `test_` prefix
- Verify packages work with different prefixes
- Document any issues

---

## 📝 **Config Validation Strategy:**

```javascript
// Helper function for packages
function validateConfig(config, requiredFields) {
  const missing = requiredFields.filter(field => !config[field]);
  
  if (missing.length > 0) {
    throw new Error(
      `Missing required configuration: ${missing.join(', ')}\n` +
      `Please add these to your config file.\n` +
      `See configs/template.config.js for an example.`
    );
  }
}

// Usage in AuditTrailService
constructor(config = {}) {
  validateConfig(config, [
    'auditTableName',
    'entityTableName',
    'actionTypeField',
    'userField',
    'fieldChangesField'
  ]);
  
  this.config = config;
}
```

---

## ✅ **Success Criteria:**

1. ✅ **No hardcoded prefixes** in any package
2. ✅ **All field names** come from config
3. ✅ **Clear error messages** when config is missing
4. ✅ **Template config** has ALL required fields documented
5. ✅ **Can create new app** with different prefix in < 5 minutes
6. ✅ **Zero code changes** needed to packages for new apps

---

## 🎯 **After This Fix:**

**Creating a new app will be as simple as:**

1. Copy `configs/template.config.js` → `configs/myapp.config.js`
2. Find & replace `app_` → `myapp_`
3. Update app name and branding
4. Done! ✅

**No touching package code. Ever.**

---

**Ready to implement?** This will make the baseline truly reusable! 🚀

