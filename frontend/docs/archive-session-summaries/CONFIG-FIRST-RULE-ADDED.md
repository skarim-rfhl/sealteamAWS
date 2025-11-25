# Config-First Development Rule Added

**Date:** October 8, 2025  
**Version:** 1.0.12  
**Status:** ✅ Complete - AI Behavior Updated

---

## 🎯 **WHAT WAS ADDED**

### **New Rule: NO HARDCODED CONFIG VALUES**

The AI will now **automatically** detect and fix hardcoded configuration values without asking permission.

---

## 📋 **FILES UPDATED**

### **1. `docs/AI-AUTOMATIC-BEHAVIOR-RULES.md`**

**Added Section 2: NO HARDCODED CONFIG VALUES - USE CONFIG FILE**

**What the AI will detect:**
```jsx
// ❌ These patterns trigger auto-fix
document.title = "LDC Portal";
<h1>LDC Portal</h1>
const tableName = "sk_staff_entry";
const fieldName = "sk_name";
"Loan Documentation Center"
```

**What the AI will fix to:**
```jsx
// ✅ Automatically changed to
import config from '../configs/ldc.config.js';

document.title = config.appName;
<h1>{config.appName}</h1>
const tableName = config.tables.staffEntry;
const fieldName = config.fields.staffEntry.name;
{config.appDescription}
```

**Trigger Phrases:**
- "Use config instead of hardcoding"
- "That should come from the config file"
- "Make that configurable"

**AI Response:**
1. Fix it immediately
2. Search for other similar hardcoded values
3. Update all occurrences
4. Document in COMPLETE-CONFIGURATION-GUIDE.md if new config field needed

**DON'T ASK - JUST FIX IT**

---

### **2. `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md`**

**Added Section 2: NO HARDCODED CONFIG VALUES**

**Checklist Items:**
- [ ] No hardcoded app names (use `config.appName`)
- [ ] No hardcoded table names (use `config.tables.*`)
- [ ] No hardcoded field names (use `config.fields.*.*`)
- [ ] No hardcoded descriptions (use `config.appDescription`)
- [ ] No hardcoded branding text (use `config.branding.*`)
- [ ] Config imported where needed

**Auto-Fix:** Replace all hardcoded values with config references

---

### **3. `.ai/conventions.md`**

**Added Section: Config-First Development**

**Key Points:**
- ✅ App names and descriptions → `config.appName`, `config.appDescription`
- ✅ All table names → `config.tables.*`
- ✅ All field names → `config.fields.*.*`
- ✅ Branding colors → `config.branding.*` (with CSS variables)
- ✅ Feature flags → `config.features.*`
- ✅ RBAC roles → `config.rbac.*`
- ✅ Any value that might change between apps

**Added to Summary:**
```
Quick Reference:
- **Config**: ALWAYS use config file, NEVER hardcode ⭐ NEW!

Principles:
5. **Be config-driven** - use config file, never hardcode values ⭐ NEW!
```

---

## 🎯 **WHAT THIS MEANS**

### **For Current AI Session:**
✅ Will automatically fix hardcoded config values  
✅ Will search for similar issues  
✅ Will update all occurrences  
✅ No asking for permission  

### **For Future AI Sessions:**
✅ Rule is documented in AI-AUTOMATIC-BEHAVIOR-RULES.md  
✅ Code review checklist includes config check  
✅ Conventions.md teaches config-first approach  
✅ Will be consistent across all sessions  

---

## 📚 **EXAMPLES OF WHAT WILL BE AUTO-FIXED**

### **Example 1: Document Title**

**Before:**
```html
<title>LDC Portal - Rejections Tracking</title>
```

**After:**
```javascript
// In React
React.useEffect(() => {
  document.title = `${config.appName} - ${config.appDescription.split(' - ')[1]}`;
}, []);
```

### **Example 2: UI Text**

**Before:**
```jsx
<h1>LDC Portal</h1>
<p>Loan Documentation Center</p>
```

**After:**
```jsx
<h1>{config.appName}</h1>
<p>{config.appDescription}</p>
```

### **Example 3: Table/Field Names**

**Before:**
```javascript
const tableName = "sk_staff_entry";
const fieldName = "sk_name";
await Xrm.WebApi.retrieveRecord(tableName, id, `?$select=${fieldName}`);
```

**After:**
```javascript
const tableName = config.tables.staffEntry;
const fieldName = config.fields.staffEntry.name;
await Xrm.WebApi.retrieveRecord(tableName, id, `?$select=${fieldName}`);
```

---

## 🚀 **HOW THIS HELPS YOU**

### **1. One-Line Rebrand Works Everywhere**
```javascript
// Change this ONE line:
const PREFIX = "sk_";  // → "myapp_"

// ALL these update automatically:
config.tables.staffEntry  // "sk_staff_entry" → "myapp_staff_entry"
config.fields.name        // "sk_name" → "myapp_name"
config.appName           // Shows in all UI
```

### **2. No More Manual Find/Replace**
- ✅ AI finds hardcoded values for you
- ✅ AI fixes them automatically
- ✅ AI searches for similar issues
- ✅ Consistent across entire codebase

### **3. Future-Proof**
- ✅ New AI sessions follow same pattern
- ✅ Code review catches violations
- ✅ Self-documenting system

---

## ✅ **VERIFICATION**

### **Test 1: Check AI Behavior**
```
User: "That title should come from config"
AI Response: 
  1. Fixes title immediately
  2. Searches for other hardcoded titles
  3. Updates all occurrences
  4. Doesn't ask permission
```

### **Test 2: Code Review**
```
Before task completion:
- AI runs CODE-REVIEW-CHECKLIST.md
- Checks for hardcoded config values
- Auto-fixes any found
- Marks complete only when clean
```

### **Test 3: New File Creation**
```
When creating new component:
- AI references `.ai/conventions.md`
- Sees "Config-First Development" section
- Uses config from the start
- No hardcoded values created
```

---

## 📊 **FILES UPDATED SUMMARY**

| File | Change | Lines Added |
|------|--------|-------------|
| `docs/AI-AUTOMATIC-BEHAVIOR-RULES.md` | Added Section 2 | ~40 lines |
| `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md` | Added Section 2 | ~35 lines |
| `.ai/conventions.md` | Added Config-First section | ~60 lines |
| **TOTAL** | **3 files** | **~135 lines** |

---

## 🎯 **SUCCESS CRITERIA**

| Criteria | Status | Notes |
|----------|--------|-------|
| ✅ Rule documented in AI behavior | ✅ Complete | AI-AUTOMATIC-BEHAVIOR-RULES.md |
| ✅ Added to code review checklist | ✅ Complete | CODE-REVIEW-CHECKLIST.md |
| ✅ Added to conventions | ✅ Complete | .ai/conventions.md |
| ✅ Examples provided | ✅ Complete | Before/After code samples |
| ✅ Auto-fix behavior defined | ✅ Complete | "DON'T ASK - JUST FIX IT" |
| ✅ Links to config guide | ✅ Complete | COMPLETE-CONFIGURATION-GUIDE.md |

---

## 💡 **KEY TAKEAWAYS**

1. **AI will automatically detect hardcoded config values**
2. **AI will fix them without asking**
3. **AI will search for similar issues**
4. **Future AI sessions will follow this pattern**
5. **Config-first is now a core principle**

---

## 🔗 **RELATED DOCUMENTATION**

- `docs/COMPLETE-CONFIGURATION-GUIDE.md` - Complete config system
- `docs/AI-AUTOMATIC-BEHAVIOR-RULES.md` - All auto-fix rules
- `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md` - Quality gates
- `.ai/conventions.md` - Coding conventions
- `configs/ldc.config.js` - Production config example
- `configs/template.config.js` - Template for new apps

---

**Status:** ✅ **Complete - AI Behavior Updated**  
**Version:** 1.0.12  
**Date:** October 8, 2025  
**Impact:** All current and future AI sessions will follow config-first approach











