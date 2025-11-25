# Code Review Checklist

> **Purpose:** Automatic checklist AI must run before considering any task complete  
> **When to Use:** ALWAYS - After creating/modifying ANY code  
> **Key Rule:** No code is "done" until it passes this checklist

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Critical Rules](#critical-rules)
- [Component Checklist](#component-checklist)
- [Styling Checklist](#styling-checklist)
- [Documentation Checklist](#documentation-checklist)
- [Self-Check Before Completion](#self-check)

---

## ⚡ Quick Reference {#quick-reference}

### **The Rule:**
**Before marking ANY task as complete, AI MUST run this checklist automatically.**

### **If ANY item fails:**
1. Fix the issue immediately
2. Don't ask permission (these are standards)
3. Re-run checklist
4. Only then mark task complete

---

## 🚨 CRITICAL RULES {#critical-rules}

### **1. NO HARDCODED COLORS**

**❌ FAIL:**
```jsx
<PageHeader iconBgColor="#1e99c6" />
<button style={{ backgroundColor: '#1e99c6' }}>Click</button>
const primaryColor = '#1e99c6';
```

**✅ PASS:**
```jsx
<PageHeader variant="primary" />
<Button variant="primary">Click</Button>
const primaryColor = getPrimaryColor(); // from theme.js
```

**Checklist:**
- [ ] No hex colors in JSX props
- [ ] No hex colors in inline styles
- [ ] No hex colors in component variables
- [ ] Uses `variant` props or CSS variables
- [ ] Exception documented if hex color is truly necessary

**Auto-Fix:** Replace all hardcoded colors with theme variants

---

### **2. NO HARDCODED CONFIG VALUES**

**❌ FAIL:**
```jsx
document.title = "LDC Portal";
<h1>LDC Portal</h1>
const tableName = "sk_staff_entry";
const fieldName = "sk_name";
<p>Loan Documentation Center - Rejections Tracking</p>
```

**✅ PASS:**
```jsx
import config from '../configs/ldc.config.js';

document.title = config.appName;
<h1>{config.appName}</h1>
const tableName = config.tables.staffEntry;
const fieldName = config.fields.staffEntry.name;
<p>{config.appDescription}</p>
```

**Checklist:**
- [ ] No hardcoded app names (use `config.appName`)
- [ ] No hardcoded table names (use `config.tables.*`)
- [ ] No hardcoded field names (use `config.fields.*.*`)
- [ ] No hardcoded descriptions (use `config.appDescription`)
- [ ] No hardcoded branding text (use `config.branding.*`)
- [ ] Config imported where needed

**Auto-Fix:** Replace all hardcoded values with config references

**See:** `docs/COMPLETE-CONFIGURATION-GUIDE.md`

---

### **3. NO MISSING JSDOC**

**❌ FAIL:**
```jsx
export default function MyComponent({ prop1, prop2 }) {
  return <div>{prop1}</div>;
}
```

**✅ PASS:**
```jsx
/**
 * @file MyComponent.jsx - Brief description
 * @purpose Why this component exists
 * 
 * @param {Object} props
 * @param {string} props.prop1 - Description
 * @param {number} props.prop2 - Description
 * 
 * @example
 * <MyComponent prop1="value" prop2={123} />
 * 
 * @see docs/guides/technical/component-guide.md
 */
export default function MyComponent({ prop1, prop2 }) {
  return <div>{prop1}</div>;
}
```

**Checklist:**
- [ ] File-level JSDoc with @file, @purpose
- [ ] Function/component JSDoc with params
- [ ] At least one @example
- [ ] Links to relevant guides with @see
- [ ] All parameters documented

**Auto-Fix:** Add JSDoc using templates from `file-creation.md`

---

### **4. NO INLINE STYLES (Except CSS Variables)**

**❌ FAIL:**
```jsx
<div style={{ 
  padding: '20px', 
  backgroundColor: '#f0f0f0',
  borderRadius: '8px' 
}}>
  Content
</div>
```

**✅ PASS:**
```jsx
// Option 1: CSS Modules
<div className={styles.container}>Content</div>

// Option 2: Tailwind
<div className="p-5 bg-gray-50 rounded-lg">Content</div>

// Option 3: CSS Variables (acceptable for theme colors)
<div style={{ backgroundColor: 'var(--color-primary)' }}>Content</div>
```

**Checklist:**
- [ ] No inline styles for layout/spacing
- [ ] Uses CSS Modules or Tailwind
- [ ] Exception: Dynamic CSS variables are okay
- [ ] Exception documented if inline style is necessary

---

### **5. NO GLOBAL CSS IN COMPONENTS**

**❌ FAIL:**
```jsx
// MyComponent.jsx
import './MyComponent.css';  // Global CSS!

// MyComponent.css
.button { ... }  /* Conflicts with other .button classes */
```

**✅ PASS:**
```jsx
// MyComponent.jsx
import styles from './MyComponent.module.css';  // Scoped!

// MyComponent.module.css
.button { ... }  /* Only affects this component */
```

**Checklist:**
- [ ] Uses `.module.css` extension
- [ ] Imports as `styles from './Component.module.css'`
- [ ] Uses `className={styles.className}`
- [ ] No global CSS files in component folders

---

### **6. NO DUPLICATE CODE**

**❌ FAIL:**
```jsx
// Page1.jsx
<button className="px-4 py-2 bg-blue-600 text-white">Save</button>

// Page2.jsx  
<button className="px-4 py-2 bg-blue-600 text-white">Submit</button>

// Page3.jsx
<button className="px-4 py-2 bg-blue-600 text-white">Continue</button>
```

**✅ PASS:**
```jsx
// All pages
<Button variant="primary">Save</Button>
<Button variant="primary">Submit</Button>
<Button variant="primary">Continue</Button>
```

**Checklist:**
- [ ] No repeated component patterns
- [ ] Extracted to reusable component if used 3+ times
- [ ] Component added to `src/components/`
- [ ] Barrel export updated in `src/components/index.js`

---

## 🧩 COMPONENT CHECKLIST {#component-checklist}

### **When Creating ANY Component:**

- [ ] **Folder structure correct**
  - `ComponentName/ComponentName.jsx`
  - `ComponentName/ComponentName.module.css`
  - `ComponentName/index.js` (barrel export)

- [ ] **Component has JSDoc**
  - File-level documentation
  - All props documented
  - Usage examples provided
  - Links to guides

- [ ] **Styling is modular**
  - Uses CSS Modules (`.module.css`)
  - No hardcoded colors
  - Uses CSS variables
  - No global styles

- [ ] **Props are flexible**
  - Destructured props
  - Default values provided
  - Rest props spread (`...props`)
  - TypeScript-style comments

- [ ] **Component is reusable**
  - Works in multiple contexts
  - Accepts children if appropriate
  - Has variants/sizes if appropriate
  - Composable with other components

- [ ] **Barrel export created**
  - `index.js` exports component
  - Added to parent `index.js` if in subfolder
  - Import path is clean

---

## 🎨 STYLING CHECKLIST {#styling-checklist}

### **When Adding ANY Styles:**

- [ ] **No hardcoded colors**
  - Uses `var(--color-primary)` not `#1e99c6`
  - Uses theme variants not hex values
  - Exception documented if needed

- [ ] **CSS Variables used**
  - Colors from `:root` definitions
  - Spacing from theme if available
  - Transitions from theme if available

- [ ] **Responsive design**
  - Mobile-first approach
  - Breakpoints use Tailwind standards
  - Tested at multiple screen sizes

- [ ] **Dark mode considered**
  - Uses semantic color variables
  - Tests with `.dark` class
  - No hardcoded light/dark values

- [ ] **Accessibility**
  - Sufficient color contrast
  - Focus states visible
  - Touch targets 44x44px minimum

---

## 📝 DOCUMENTATION CHECKLIST {#documentation-checklist}

### **When Creating/Modifying Files:**

- [ ] **JSDoc added/updated**
  - Complete file-level JSDoc
  - All functions/components documented
  - All parameters explained
  - Return values documented

- [ ] **Examples provided**
  - At least one usage example
  - Complex cases explained
  - Edge cases noted

- [ ] **Guides linked**
  - Related guides referenced with @see
  - Internal documentation linked
  - External docs linked if relevant

- [ ] **Decisions recorded**
  - New architectural decision? → ADR
  - New term used? → Glossary entry
  - New pattern? → Consider rule

---

## ✅ SELF-CHECK BEFORE COMPLETION {#self-check}

### **AI Must Ask Itself:**

#### **Before Marking Task Complete:**

1. **Did I use hardcoded colors?**
   - If YES → Fix immediately
   - Use theme variants instead

2. **Did I add JSDoc to all files?**
   - If NO → Add comprehensive JSDoc
   - Use templates from file-creation.md

3. **Did I create modular components?**
   - If NO → Refactor to CSS Modules
   - Create proper folder structure

4. **Did I duplicate code?**
   - If YES → Extract to reusable component
   - Update all usages

5. **Did I document decisions?**
   - New architectural choice? → Propose ADR
   - New term? → Propose glossary entry
   - New pattern? → Consider rule

6. **Did I update related docs?**
   - Modified behavior? → Update relevant guide
   - New feature? → Update README/docs
   - Breaking change? → Document it

7. **Did I test the changes?**
   - Visual check in browser
   - Linting passed
   - No console errors

#### **If ANY answer is "not sure":**
→ Go back and fix it
→ Don't ask user
→ These are standards, not preferences

---

## 🔄 AUTOMATIC FIXES

### **AI Should Fix Automatically (No Permission Needed):**

1. **Missing JSDoc**
   - Add comprehensive JSDoc
   - Follow templates
   - Don't ask, just do it

2. **Hardcoded Colors**
   - Replace with theme variants
   - Update props to use `variant`
   - Add CSS variables

3. **Global CSS**
   - Convert to CSS Modules
   - Update imports
   - Rename files to `.module.css`

4. **Missing Documentation**
   - Add file-level comments
   - Add usage examples
   - Link to guides

5. **Inconsistent Naming**
   - Follow naming conventions
   - PascalCase for components
   - camelCase for functions

---

## 🎯 QUALITY GATES

### **Code is NOT Complete Until:**

✅ **All checklists passed**  
✅ **No hardcoded colors**  
✅ **JSDoc is comprehensive**  
✅ **Styles are modular**  
✅ **Code is DRY (no duplication)**  
✅ **Documentation is updated**  
✅ **Linting passed**  
✅ **Visual verification done**  

### **Only THEN:**
- Mark task as complete
- Update TODO status
- Move to next task

---

## 🚨 RED FLAGS (Immediate Fix Required)

### **If You See These, STOP and FIX:**

1. **`iconBgColor="#1e99c6"`** → Use `variant="primary"`
2. **`style={{ backgroundColor: '#...' }}`** → Use CSS variables
3. **`const color = '#1e99c6'`** → Use `getPrimaryColor()`
4. **`import './style.css'`** → Use `import styles from './style.module.css'`
5. **No JSDoc** → Add comprehensive JSDoc
6. **Repeated code** → Extract to component
7. **Inline styles for layout** → Use CSS Modules/Tailwind
8. **Global class names** → Use CSS Modules

---

## 📚 Related Guides

- **File Creation**: `docs/guides/behavioral/file-creation.md`
- **Modular Components**: `docs/guides/technical/modular-components.md`
- **Theme System**: `docs/CENTRALIZED-THEME-SYSTEM.md`
- **React Patterns**: `docs/guides/technical/react-patterns.md`
- **Scaling & Self-Improvement**: `docs/guides/behavioral/scaling-and-self-improvement.md`

---

## 💡 Pro Tips for AI

### **Tip 1: Run Checklist Automatically**
Don't wait for user to ask. Run this after EVERY code change.

### **Tip 2: Fix, Don't Ask**
These are standards. Fix violations immediately without asking.

### **Tip 3: Document Exceptions**
If you MUST break a rule, document why prominently.

### **Tip 4: Learn from Rejections**
If user says "they don't look the same", you missed visual verification.

### **Tip 5: Update This Checklist**
If you find a repeated issue, add it to this checklist.

---

**This checklist ensures consistent, high-quality code every time!**

**Last Updated:** October 8, 2025  
**Priority:** CRITICAL - Run before marking ANY task complete


