# Modular Component Architecture with Vite

> **Purpose:** Guide for creating fully modular, reusable components with scoped styles  
> **When to Use:** Creating new components, refactoring existing ones  
> **Key Rule:** Each component is self-contained with its own styles

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Component Structure](#component-structure)
- [CSS Modules Setup](#css-modules)
- [Component Variants](#component-variants)
- [Props & Customization](#props-customization)
- [Refactoring Existing Code](#refactoring)
- [Best Practices](#best-practices)

---

## ⚡ Quick Reference {#quick-reference}

### **Component File Structure:**
```
src/components/
  Button/
    Button.jsx          ← Component logic
    Button.module.css   ← Scoped styles
    index.js            ← Barrel export
```

### **Component Template:**
```jsx
/**
 * @file Button.jsx - Reusable button component
 * @purpose Provide consistent button styling with variants
 */

import React from 'react';
import styles from './Button.module.css';

/**
 * Button component with variants
 * @param {string} variant - 'primary' | 'secondary' | 'danger'
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {React.ReactNode} children - Button content
 */
export default function Button({ 
  variant = 'primary', 
  size = 'md',
  children,
  ...props 
}) {
  return (
    <button 
      className={`${styles.button} ${styles[variant]} ${styles[size]}`}
      {...props}
    >
      {children}
    </button>
  );
}
```

### **CSS Module Template:**
```css
/* Button.module.css */
.button {
  font-family: inherit;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

/* Variants */
.primary {
  background-color: var(--color-primary);
  color: white;
}

.secondary {
  background-color: var(--color-secondary);
  color: white;
}

.danger {
  background-color: var(--color-danger);
  color: white;
}

/* Sizes */
.sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.md {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
}

.lg {
  padding: 1rem 2rem;
  font-size: 1.125rem;
}
```

---

## 📖 Component Structure {#component-structure}

### **Why This Structure:**
- ✅ **Self-contained**: Everything related to Button in one folder
- ✅ **Scoped styles**: CSS Modules prevent global conflicts
- ✅ **Reusable**: Import once, use everywhere with different props
- ✅ **Maintainable**: Easy to find and update
- ✅ **Scalable**: Add new variants without breaking existing code

### **Folder Organization:**

```
src/
  components/
    # Base UI Components
    Button/
      Button.jsx
      Button.module.css
      index.js
    Input/
      Input.jsx
      Input.module.css
      index.js
    Card/
      Card.jsx
      Card.module.css
      index.js
    Modal/
      Modal.jsx
      Modal.module.css
      index.js
    
    # Complex Components
    SearchableDropdown/
      SearchableDropdown.jsx
      SearchableDropdown.module.css
      index.js
    
    # Composite Components
    FormField/
      FormField.jsx
      FormField.module.css
      index.js
    
    # Layout Components
    Sidebar/
      Sidebar.jsx
      Sidebar.module.css
      index.js
    
    # Barrel Export (Optional)
    ui/
      index.js  ← Re-export all base components
```

---

## 🎨 CSS Modules Setup {#css-modules}

### **What Are CSS Modules:**
CSS Modules automatically scope CSS to the component, preventing style conflicts.

### **How Vite Handles CSS Modules:**
1. Name your file `Component.module.css`
2. Import it: `import styles from './Component.module.css'`
3. Use it: `className={styles.button}`
4. Vite automatically generates unique class names

### **Example:**

**Before (Global CSS - BAD):**
```jsx
// Button.jsx
import './Button.css';
<button className="button primary">Click</button>

// Button.css
.button { ... }  /* ⚠️ Global - can conflict! */
.primary { ... } /* ⚠️ Global - can conflict! */
```

**After (CSS Modules - GOOD):**
```jsx
// Button.jsx
import styles from './Button.module.css';
<button className={`${styles.button} ${styles.primary}`}>Click</button>

// Button.module.css
.button { ... }  /* ✅ Scoped to Button component */
.primary { ... } /* ✅ Scoped to Button component */
```

**Generated HTML:**
```html
<button class="Button_button__abc123 Button_primary__def456">Click</button>
```

### **Combining with Tailwind:**
```jsx
<button className={`${styles.button} flex items-center gap-2`}>
  {/* CSS Module for component-specific styles */}
  {/* Tailwind for utility classes */}
</button>
```

---

## 🎭 Component Variants {#component-variants}

### **Pattern: Variant System**

```jsx
/**
 * Button with multiple variants
 */
export default function Button({ 
  variant = 'primary',  // primary | secondary | danger | ghost
  size = 'md',          // sm | md | lg
  fullWidth = false,
  loading = false,
  disabled = false,
  icon,
  children,
  ...props 
}) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    loading && styles.loading,
    disabled && styles.disabled,
  ].filter(Boolean).join(' ');

  return (
    <button 
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </button>
  );
}
```

### **Usage:**
```jsx
// Primary button
<Button variant="primary">Save</Button>

// Secondary button with icon
<Button variant="secondary" icon={<SaveIcon />}>
  Save Draft
</Button>

// Large danger button
<Button variant="danger" size="lg">
  Delete Account
</Button>

// Loading state
<Button loading>Saving...</Button>

// Full width
<Button fullWidth>Continue</Button>
```

---

## 🔧 Props & Customization {#props-customization}

### **Pattern: Flexible Props**

```jsx
/**
 * Input component with full customization
 */
export default function Input({
  label,
  error,
  helper,
  prefix,
  suffix,
  fullWidth = false,
  ...props  // Spread remaining props to input
}) {
  return (
    <div className={`${styles.container} ${fullWidth && styles.fullWidth}`}>
      {label && (
        <label className={styles.label}>
          {label}
        </label>
      )}
      
      <div className={styles.inputWrapper}>
        {prefix && <span className={styles.prefix}>{prefix}</span>}
        
        <input 
          className={`${styles.input} ${error && styles.error}`}
          {...props}  // All standard input props
        />
        
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
      
      {helper && <span className={styles.helper}>{helper}</span>}
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
```

### **Usage:**
```jsx
<Input 
  label="Email Address"
  type="email"
  placeholder="you@example.com"
  helper="We'll never share your email"
/>

<Input 
  label="Amount"
  type="number"
  prefix="$"
  suffix="CAD"
/>

<Input 
  label="Username"
  error="Username is already taken"
/>
```

---

## 🔄 Refactoring Existing Code {#refactoring}

### **Step 1: Identify Duplication**

Look for repeated patterns across pages:

```jsx
// ❌ DUPLICATED across 5 pages
<button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
  Save
</button>

<button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
  Submit
</button>
```

### **Step 2: Extract to Component**

```jsx
// ✅ Create Button component
<Button variant="primary">Save</Button>
<Button variant="primary">Submit</Button>
```

### **Step 3: Refactor Pages**

**Before:**
```jsx
// Dashboard.jsx
<div className="bg-white shadow rounded-lg p-6">
  <h2 className="text-xl font-bold mb-4">Applications</h2>
  <div className="text-3xl font-bold">123</div>
</div>

// Analytics.jsx  
<div className="bg-white shadow rounded-lg p-6">
  <h2 className="text-xl font-bold mb-4">Revenue</h2>
  <div className="text-3xl font-bold">$45K</div>
</div>
```

**After:**
```jsx
// Create StatCard component
<StatCard title="Applications" value="123" />
<StatCard title="Revenue" value="$45K" />
```

---

## ✅ Best Practices {#best-practices}

### **1. Component Composition:**

```jsx
// ✅ Build complex from simple
<Card>
  <Card.Header>
    <Card.Title>Dashboard</Card.Title>
  </Card.Header>
  <Card.Body>
    <StatCard title="Users" value="1,234" />
  </Card.Body>
</Card>
```

### **2. Prop Types & Defaults:**

```jsx
/**
 * @param {Object} props
 * @param {'primary' | 'secondary' | 'danger'} props.variant
 * @param {'sm' | 'md' | 'lg'} props.size
 */
export default function Button({ 
  variant = 'primary',  // ✅ Always provide defaults
  size = 'md',
  ...props 
}) { ... }
```

### **3. Style Composition:**

```jsx
// ✅ Combine CSS Modules + Tailwind + conditional
<button 
  className={`
    ${styles.button} 
    ${styles[variant]} 
    flex items-center gap-2
    ${disabled && styles.disabled}
  `}
>
```

### **4. Barrel Exports:**

```js
// src/components/ui/index.js
export { default as Button } from '../Button/Button';
export { default as Input } from '../Input/Input';
export { default as Card } from '../Card/Card';

// Usage:
import { Button, Input, Card } from '../components/ui';
```

### **5. Theme Integration:**

```css
/* Component.module.css */
.button {
  background-color: var(--color-primary);  /* ✅ Use theme variables */
  color: var(--color-text-inverse);
}

/* Define in :root or theme config */
:root {
  --color-primary: #2563eb;
  --color-text-inverse: #ffffff;
}
```

### **⚠️ CRITICAL RULE: NO HARDCODED COLORS**

**❌ NEVER DO THIS:**
```jsx
// Bad - hardcoded hex colors
<PageHeader iconBgColor="#1e99c6" />
<button style={{ backgroundColor: '#1e99c6' }}>Click</button>
<div className="bg-[#1e99c6]">Content</div>
```

**✅ ALWAYS DO THIS:**
```jsx
// Good - use theme variants
<PageHeader variant="primary" />
<Button variant="primary">Click</Button>

// Good - use CSS variables
.button {
  background-color: var(--color-primary);
}
```

**Why:** 
- Centralized colors enable easy rebranding
- Dark mode support works automatically
- Consistency across the entire app
- Better maintainability

**Exception:** Only hardcode colors for:
- One-off custom colors that don't fit the theme
- Data visualizations with specific requirements
- Third-party component requirements

**Document the exception:**
```jsx
// Custom color for this specific use case
// Not part of theme - represents danger level 5
const dangerLevel5 = '#ff0000';
```

---

## 🎯 Migration Plan

### **Priority 1: Base Components**
1. Button (primary, secondary, danger variants)
2. Input (text, email, number, etc.)
3. Card (header, body, footer)
4. Modal (dialog with overlay)

### **Priority 2: Form Components**
5. Select/Dropdown
6. Checkbox
7. Radio
8. FormField (label + input + error)

### **Priority 3: Complex Components**
9. SearchableDropdown (refactor existing)
10. DataGrid/Table
11. Charts (already modular with echarts)

### **Priority 4: Layout Components**
12. Sidebar (refactor existing)
13. Header/Navbar
14. Container/Section

---

## 📚 Related Guides

- **File Creation**: `docs/guides/behavioral/file-creation.md`
- **React Patterns**: `docs/guides/technical/react-patterns.md`
- **Theme System**: `docs/guides/setup/THEME-CUSTOMIZATION.md`
- **Naming Conventions**: `docs/guides/technical/naming-conventions.md`

---

**Last Updated**: October 8, 2025  
**Status**: NEW - Ready for implementation  
**Next**: Start refactoring existing components to this pattern

