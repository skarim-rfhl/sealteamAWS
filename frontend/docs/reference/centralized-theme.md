# Centralized Theme System

**Status:** ✅ Implemented  
**Last Updated:** October 8, 2025  
**Purpose:** Centralize all color definitions to enable easy rebranding and dark mode support

---

## Overview

The RFHL Portals Baseline now uses a **centralized theme system** with CSS variables. All colors are defined in one place (`src/index.css`), making it trivial to:

1. **Rebrand the entire app** by changing colors in one file
2. **Enable dark mode** support (already partially implemented)
3. **Maintain consistency** across all components
4. **Improve maintainability** by avoiding hardcoded hex colors

---

## Architecture

### 1. CSS Variables (`src/index.css`)

All theme colors are defined as CSS variables:

```css
:root {
  /* Brand Colors */
  --color-primary: #1e99c6;
  --color-primary-hover: #1a87b3;
  --color-secondary: #C93593;
  --color-tertiary: #95348D;
  --color-accent: #F78c2b;
  
  /* Status Colors */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-error: #EF4444;
  --color-info: #3B82F6;
  
  /* Tier Colors (for Dashboard KPIs) */
  --color-tier-1: #1e99c6;
  --color-tier-2: #C93593;
  --color-tier-3: #95348D;
  --color-tier-4: #F78c2b;
}

/* Dark Mode Overrides */
.dark {
  --color-bg: #0f172a;
  --color-text: #e2e8f0;
  /* ... additional dark mode colors */
}
```

### 2. JavaScript Theme Config (`src/theme.js`)

For components that need programmatic access to theme values:

```javascript
import { RBL_THEME, getPrimaryColor, applyTheme } from '../theme.js';

// Use theme color
const color = RBL_THEME.colors.primary;

// Use helper functions
const primaryColor = getPrimaryColor();

// Apply theme utilities
<button {...applyTheme.primaryButton()}>Click Me</button>
```

### 3. Component Usage

Components use **semantic variants** instead of hex colors:

#### ❌ BEFORE (Bad - Hardcoded Colors)

```jsx
<PageHeader
  icon={<ChartIcon />}
  iconBgColor="#1e99c6"  // ❌ Hardcoded hex
  title="Dashboard"
/>
```

#### ✅ AFTER (Good - Theme Variants)

```jsx
<PageHeader
  icon={<ChartIcon />}
  variant="primary"  // ✅ Semantic variant
  title="Dashboard"
/>
```

---

## Available Theme Variants

### Brand Colors

- `primary` - Main brand color (#1e99c6 - Blue)
- `secondary` - Secondary accents (#C93593 - Magenta)
- `tertiary` - Tertiary accents (#95348D - Purple)
- `accent` - Attention/action color (#F78c2b - Orange)

### Tier Colors (for Dashboard)

- `tier-1` - Executive metrics (Blue)
- `tier-2` - Operational metrics (Magenta)
- `tier-3` - Performance metrics (Purple)
- `tier-4` - Risk analysis (Orange)

### Status Colors

- `success` - Success states (Green)
- `warning` - Warning states (Yellow)
- `error` - Error states (Red)
- `info` - Info states (Blue)

---

## Component Examples

### PageHeader Component

```jsx
import { PageHeader } from '../components';

// Primary brand color
<PageHeader
  variant="primary"
  icon={<ChartIcon />}
  title="Dashboard"
/>

// Secondary color for different section
<PageHeader
  variant="secondary"
  icon={<StaffIcon />}
  title="Staff Management"
/>

// Tier color for dashboard sections
<PageHeader
  variant="tier-1"
  icon={<MetricsIcon />}
  title="Executive Metrics"
/>
```

### Button Component

```jsx
import { Button } from '../components';

<Button variant="primary">Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="danger">Delete</Button>
```

### Using CSS Variables in CSS Modules

```css
/* MyComponent.module.css */

.header {
  background-color: var(--color-primary);
  color: white;
}

.header:hover {
  background-color: var(--color-primary-hover);
}

.statusSuccess {
  color: var(--color-success);
}
```

---

## How to Rebrand the App

To change the entire app's color scheme:

### Option 1: Update CSS Variables (Recommended)

Edit `src/index.css`:

```css
:root {
  --color-primary: #your-new-color;  /* Change primary brand color */
  --color-primary-hover: #your-hover-color;
  /* Update other colors as needed */
}
```

### Option 2: Update Theme Config

Edit `configs/theme.config.js`:

```javascript
const PRIMARY_COLOR = "#your-new-color";  // Change once, update everywhere
```

Then regenerate CSS variables if using the config approach.

---

## Dark Mode Support

Dark mode is partially implemented via CSS variables:

```css
.dark {
  --color-bg: #0f172a;
  --color-bg-alt: #1e293b;
  --color-text: #e2e8f0;
  --color-text-muted: #94a3b8;
  --color-border: #334155;
}
```

Components using CSS variables automatically support dark mode without code changes.

---

## Migration Checklist

When creating or updating components:

- [ ] ✅ Use semantic `variant` props instead of color props
- [ ] ✅ Use CSS variables in CSS Modules
- [ ] ✅ Import from `src/theme.js` for programmatic color access
- [ ] ❌ **NEVER** hardcode hex colors like `#1e99c6` in components
- [ ] ❌ **NEVER** use inline `style={{ backgroundColor: '#...' }}`

### Exceptions (Rare Use Cases)

Hardcoded colors are acceptable ONLY for:
- **One-off custom colors** that don't fit the theme
- **Data visualizations** with specific color requirements
- **Third-party components** that require specific colors

In these cases, document why the color is hardcoded.

---

## Benefits

### 1. Easy Rebranding

Change the primary color once:

```css
--color-primary: #new-brand-color;
```

Everything updates automatically across:
- ✅ All PageHeaders
- ✅ All Buttons
- ✅ All Status Indicators
- ✅ All Dashboard Cards
- ✅ All Form Elements

### 2. Dark Mode Support

Toggle dark mode by adding/removing the `.dark` class:

```javascript
document.documentElement.classList.toggle('dark');
```

All components using CSS variables adapt automatically.

### 3. Consistency

Using semantic variants ensures:
- **Visual consistency** across the app
- **Predictable behavior** for designers and developers
- **Easier code reviews** (no random hex colors)

### 4. Better DX

Developers can:
- Use autocomplete for variant names
- See available options in JSDoc comments
- Catch typos at compile time (TypeScript)

---

## Related Files

- **`src/index.css`** - CSS variable definitions
- **`src/theme.js`** - JavaScript theme object and utilities
- **`configs/theme.config.js`** - Modular theme configuration
- **`src/components/PageHeader/`** - Example component using variants
- **`src/components/Button/`** - Example component using variants

---

## Future Enhancements

- [ ] Add theme switcher UI component
- [ ] Implement complete dark mode across all pages
- [ ] Add theme preview tool
- [ ] Generate theme variants programmatically
- [ ] Support custom user themes
- [ ] Add theme persistence (localStorage)

---

## Testing Theme Changes

To test theme changes:

1. **Update CSS variable** in `src/index.css`
2. **Save file** (hot reload will update immediately)
3. **Check all pages** to ensure consistency
4. **Test dark mode** by toggling `.dark` class

### Example Test

```javascript
// In browser console
document.documentElement.style.setProperty('--color-primary', '#FF0000');
// All primary-variant components should turn red
```

---

## Best Practices

### ✅ DO

```jsx
// Use semantic variants
<PageHeader variant="primary" />
<Button variant="primary" />

// Use CSS variables in CSS
.header {
  background-color: var(--color-primary);
}

// Use theme utilities
import { RBL_THEME } from '../theme.js';
const color = RBL_THEME.colors.primary;
```

### ❌ DON'T

```jsx
// Don't hardcode colors
<PageHeader iconBgColor="#1e99c6" />  // ❌

// Don't use inline styles for theme colors
<div style={{ backgroundColor: '#1e99c6' }}>  // ❌

// Don't bypass the theme system
const color = '#1e99c6';  // ❌
```

---

## Summary

✅ **Implemented:** Centralized theme system with CSS variables  
✅ **Updated:** PageHeader, Button, and other components  
✅ **Benefits:** Easy rebranding, dark mode support, consistency  
📝 **Next:** Complete dark mode implementation across all pages

---

*Last updated: October 8, 2025*


