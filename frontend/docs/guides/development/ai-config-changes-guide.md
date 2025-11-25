# AI Config Changes Guide

**Purpose:** Guide for AI to make configuration changes directly based on user requests  
**For:** AI assistants helping with config modifications  
**Last Updated:** 2025-10-13

---

## 🎯 The Simple Truth

**ALL configs are imported and exported from ONE place:**

```javascript
// configs/index.js - THE MASTER CONFIG FILE
```

**That's it. Read `configs/index.js` first. It shows you:**
- Where each config comes from (import statements at top)
- What's available (export statements at bottom)
- How configs are organized

---

## 📋 Quick Workflow

### **User says:** "Change the app name"

**You do:**
1. Read `configs/index.js` (lines 1-60)
2. See: `import identity from './core/identity.js'`
3. Open `configs/core/identity.js`
4. Change `appName: "New Name"`
5. Build: `pnpm build`
6. Commit

**That's it!**

---

## 📁 Read configs/index.js First!

**Lines 16-45:** Import statements show ALL config sources:
```javascript
import identity from './core/identity.js';        // App name, prefix
import company from './core/company.js';          // Company info
import branding from './visual/branding.js';      // Colors, logos
import features from './business/features.js';    // Feature flags
import tables from './schema/tables.js';          // Table names
// ... and more
```

**Lines 57-113:** Unified config object shows what's exported:
```javascript
const config = {
  ...identity,        // prefix, appName, appShortName
  company,            // name, fullName, emailDomain
  branding,           // primaryColor, accentColor, logo
  features,           // audit, rbac, export, charts, etc.
  tables,             // staffEntry, staffManagement, auditTrail
  choiceFieldOptions, // branch, department, position, etc.
  // ... everything
}
```

**Lines 211-241:** Individual exports for tree-shaking

---

## 🎯 Common Changes - Quick Examples

### **1. "Change the app name"**
1. Read `configs/index.js` line 17: `import identity from './core/identity.js'`
2. Open `configs/core/identity.js`
3. Change: `appName: "New App Name"`

### **2. "Change primary color"**
1. Read `configs/index.js` line 28: `import branding from './visual/branding.js'`
2. Open `configs/visual/branding.js`
3. Change: `primaryColor: "#newcolor"`

### **3. "Disable audit logging"**
1. Read `configs/index.js` line 33: `import features from './business/features.js'`
2. Open `configs/business/features.js`
3. Change: `audit: false`

### **4. "Add a branch"**
1. Read `configs/index.js` line 44: `import { choiceFieldOptions }`
2. Open `configs/schema/choiceFieldOptions.js`
3. Add to `branch` array: `{ value: 126480058, label: "New Branch" }`

---

## 🚨 Simple Rules

1. **Read `configs/index.js` first** - It's the map
2. **Follow the import** - Go to source file
3. **Make change** - Update value
4. **Build** - `pnpm build` must pass
5. **Commit** - Clear message

---

## ✅ That's It!

**The entire config system is visible in `configs/index.js`.**

- See an import? That's where it comes from.
- See a property in `config`? That's what you can change.
- Can't find something? Search `configs/index.js` for it.

**No need to memorize! Just read the index file.**

