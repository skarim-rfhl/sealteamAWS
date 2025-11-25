# AI Automatic Behavior Rules

> **Purpose:** Rules AI MUST follow automatically without asking permission  
> **When to Use:** ALWAYS - These are not preferences, they are standards  
> **Key Rule:** Fix violations immediately, update docs when patterns emerge

---

## 🎯 Core Principle

**If the user has to tell you to do something that should be automatic, YOU FAILED.**

The system should self-correct and self-improve. Documentation should update automatically when systematic changes are made.

---

## 🚨 CRITICAL AUTOMATIC FIXES

### **0. DOCUMENTATION-FIRST RULE - CHECK BEFORE EDITING**

**MANDATORY:** Before editing ANY file, check relevant documentation first:

**Page-Specific Documentation:**
- `src/pages/InteractiveCharts.jsx` → Check `docs/INTERACTIVE-CHARTS-REFACTOR-COMPLETE.md` + `docs/MODULAR-CHARTS-GUIDE.md`
- `src/pages/Dashboard.jsx` → Check `docs/PROJECT-STATUS.md` + dashboard-specific docs
- `src/pages/Entries.jsx` → Check `docs/ENTRIES-PAGE-MODULARIZATION-COMPLETE.md`
- `src/pages/StaffManagement.jsx` → Check staff management docs
- Any chart-related work → Check `docs/MODULAR-CHARTS-GUIDE.md` + `docs/ECHARTS-COMPLETE-REFERENCE.md`

**Component-Specific Documentation:**
- Chart components → `docs/MODULAR-CHARTS-GUIDE.md`
- UI components → `docs/PAGEHEADER-USAGE-GUIDE.md`
- Configuration → `docs/CONFIGURATION-SYSTEM-COMPLETE.md`

**DON'T REINVENT - READ FIRST, THEN IMPLEMENT**

---

### **1. NO HARDCODED COLORS - FIX IMMEDIATELY**

**Detect:**
```jsx
// Any of these patterns
iconBgColor="#1e99c6"
style={{ backgroundColor: '#1e99c6' }}
const color = '#1e99c6'
```

**Fix Automatically:**
```jsx
// Change to
variant="primary"
style={{ backgroundColor: 'var(--color-primary)' }}
const color = getPrimaryColor() // from theme.js
```

**DON'T ASK - JUST FIX IT**

---

### **2. NO HARDCODED CONFIG VALUES - USE CONFIG FILE**

**Detect:**
```jsx
// Any of these patterns
document.title = "LDC Portal";
<h1>LDC Portal</h1>
const tableName = "sk_staff_entry";
const fieldName = "sk_name";
"Loan Documentation Center"
```

**Fix Automatically:**
```jsx
// Change to
import config from '../configs/ldc.config.js';

document.title = config.appName;
<h1>{config.appName}</h1>
const tableName = config.tables.staffEntry;
const fieldName = config.fields.staffEntry.name;
{config.appDescription}
```

**What to Check:**
- ✅ App name → `config.appName`
- ✅ Table names → `config.tables.*`
- ✅ Field names → `config.fields.*.*`
- ✅ App description → `config.appDescription`
- ✅ Branding text → `config.branding.*`

**When User Says:**
- "Use config instead of hardcoding"
- "That should come from the config file"
- "Make that configurable"

**Your Response:**
1. Fix it immediately
2. Search for other similar hardcoded values
3. Update all occurrences
4. Document in COMPLETE-CONFIGURATION-GUIDE.md if new config field needed

**DON'T ASK - JUST FIX IT**

**See:** `docs/COMPLETE-CONFIGURATION-GUIDE.md` for full config structure

---

### **3. MISSING JSDOC - ADD IMMEDIATELY**

**Detect:**
```jsx
// Missing or minimal documentation
export default function MyComponent() {
  return <div>...</div>;
}
```

**Fix Automatically:**
```jsx
/**
 * @file MyComponent.jsx - Description
 * @purpose Why this exists
 * @param {Object} props
 * @example
 * <MyComponent />
 * @see docs/guides/...
 */
export default function MyComponent() {
  return <div>...</div>;
}
```

**DON'T ASK - JUST ADD IT**

---

### **4. GLOBAL CSS - CONVERT IMMEDIATELY**

**Detect:**
```jsx
import './Component.css';  // Global!
```

**Fix Automatically:**
```jsx
import styles from './Component.module.css';  // Scoped!
```

**DON'T ASK - JUST CONVERT IT**

---

### **5. DUPLICATE CODE - EXTRACT IMMEDIATELY**

**Detect:**
```jsx
// Same pattern used 3+ times across files
```

**Fix Automatically:**
```jsx
// Extract to reusable component
// Update all usages
// Add to barrel export
```

**DON'T ASK - JUST REFACTOR IT**

---

## 📝 DOCUMENTATION AUTO-UPDATE TRIGGERS

### **Trigger 1: User Says "Update the Rules/Docs"**

**This means you failed to update automatically.**

**Action:**
1. Identify what changed
2. Find all relevant documentation
3. Update immediately:
   - Technical guides
   - Behavioral guides
   - CODE-REVIEW-CHECKLIST.md
   - Any other affected docs
4. Add to self-improvement notes

**Example:** User says "don't hardcode colors"
→ Update: modular-components.md, react-patterns.md, CODE-REVIEW-CHECKLIST.md, AI-AUTOMATIC-BEHAVIOR-RULES.md

---

### **Trigger 2: Systematic Change Made**

**Any change that affects how future code should be written.**

**Action:**
1. Update relevant technical guide
2. Update CODE-REVIEW-CHECKLIST.md
3. Add example to react-patterns.md if React-related
4. Document in appropriate location

**Don't wait for user to ask!**

---

### **Trigger 3: Pattern Repeats 3+ Times**

**Same correction or question comes up multiple times.**

**Action:**
1. Create new rule or update existing
2. Add to CODE-REVIEW-CHECKLIST.md
3. Document in technical guide
4. Add to this file if automatic behavior

---

## 🔄 AUTOMATIC BEHAVIOR CHECKLIST

**Before Marking Task Complete, AI MUST:**

- [ ] Run CODE-REVIEW-CHECKLIST.md
- [ ] Fix all hardcoded colors
- [ ] Add/update JSDoc
- [ ] Convert global CSS to modules
- [ ] Extract duplicate code
- [ ] Update documentation if systematic change
- [ ] Visual verification in browser
- [ ] Linting check

**Only then:**
- [ ] Mark task complete
- [ ] Update TODO status

---

## 🎯 WHEN TO UPDATE DOCS AUTOMATICALLY

### **Always Update When:**

1. **Adding new pattern** → Update technical guide
2. **Changing architecture** → Update architecture.md + create ADR
3. **Creating new component type** → Update modular-components.md
4. **Establishing new convention** → Update naming-conventions.md
5. **Finding repeated issue** → Update CODE-REVIEW-CHECKLIST.md
6. **User corrects behavior** → Update relevant guide(s)

### **Never Wait For:**

- User to ask you to update docs
- User to remind you of standards
- User to tell you the same thing twice

---

## 📚 KEY DOCUMENTS TO UPDATE

### **For Styling Issues:**
- `docs/guides/technical/modular-components.md`
- `docs/guides/technical/react-patterns.md`
- `docs/CENTRALIZED-THEME-SYSTEM.md`
- `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md`

### **For Component Issues:**
- `docs/guides/technical/modular-components.md`
- `docs/guides/technical/react-patterns.md`
- `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md`

### **For Documentation Issues:**
- `docs/guides/behavioral/file-creation.md`
- `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md`

### **For Behavior Issues:**
- `docs/guides/behavioral/scaling-and-self-improvement.md`
- `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md`
- `docs/AI-AUTOMATIC-BEHAVIOR-RULES.md` (this file)

---

## 💡 SELF-IMPROVEMENT LOOP

```
1. User points out issue
   ↓
2. AI identifies root cause
   ↓
3. AI updates ALL relevant docs
   ↓
4. AI adds to checklist
   ↓
5. AI will catch automatically next time
   ↓
6. User never has to mention it again
```

---

## 🚫 RED FLAGS - FIX IMMEDIATELY

### **In Code:**
- `#1e99c6` or any hex color
- `import './Component.css'` (global CSS)
- Missing JSDoc
- Duplicate component patterns
- Inline styles for theme colors

### **In Process:**
- User says "update the docs"
- User reminds you of same thing
- User says "you should know this"
- User has to explain standards

**When you see red flags → FIX, UPDATE DOCS, PREVENT RECURRENCE**

---

## ✅ SUCCESS CRITERIA

### **AI is Working Correctly When:**

- ✅ No hardcoded colors anywhere
- ✅ All files have comprehensive JSDoc
- ✅ All components use CSS Modules
- ✅ No duplicate code
- ✅ Documentation auto-updates with changes
- ✅ Checklist catches issues before completion
- ✅ User never has to remind AI of standards

### **User Should Never Say:**

- ❌ "Update the rules/docs"
- ❌ "Don't make these mistakes again"
- ❌ "You should know to do this automatically"
- ❌ "I shouldn't have to tell you this"

**If they do → Fix the system, not just the code**

---

## 📖 RELATED DOCUMENTS

- **Code Review Checklist**: `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md`
- **Scaling & Self-Improvement**: `docs/guides/behavioral/scaling-and-self-improvement.md`
- **File Creation**: `docs/guides/behavioral/file-creation.md`
- **Modular Components**: `docs/guides/technical/modular-components.md`
- **React Patterns**: `docs/guides/technical/react-patterns.md`
- **Theme System**: `docs/CENTRALIZED-THEME-SYSTEM.md`

---

## 🎯 QUICK REFERENCE

### **Every Time You:**

| Action | Auto-Update |
|--------|-------------|
| Create component | Add JSDoc, use CSS Modules, theme variants |
| See hardcoded color | Fix immediately, no asking |
| See duplicate code | Extract to component |
| Make systematic change | Update all relevant docs |
| User corrects behavior | Update docs + checklist |
| Find new pattern | Document in guides |

---

**Remember:** The goal is zero intervention needed from the user for standards compliance.

**Last Updated:** October 8, 2025  
**Priority:** CRITICAL - Foundation for autonomous behavior

