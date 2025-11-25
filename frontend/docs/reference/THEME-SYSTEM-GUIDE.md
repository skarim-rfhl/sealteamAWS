# Theme System - Complete Guide

**Purpose:** Comprehensive guide to theming, styling, and dark mode  
**For:** AI systems, developers customizing UI  
**Last Updated:** 2025-10-11  
**Status:** ✅ Production-Ready Reference

---

## Quick Navigation

- [Theme Architecture](#theme-architecture)
- [Using the Theme System](#using-the-theme-system)
- [Customizing Colors](#customizing-colors)
- [Dark Mode](#dark-mode-support)
- [Chart Theming](#chart-theming)
- [Tailwind Integration](#tailwind-integration)
- [Best Practices](#best-practices)

---

## Theme Architecture

### Three-Layer System

```
1. Config Layer (configs/visual/branding.js)
   ↓ Defines base colors
   
2. Theme Layer (src/theme/theme.js)
   ↓ Processes colors, creates variants
   
3. CSS Layer (Tailwind + CSS Variables)
   ↓ Applied to components
```

### File Structure

```
Theme System Files:
├─ configs/visual/branding.js      ← Define brand colors
├─ src/theme/theme.js              ← Theme processing
├─ src/theme/charts.js             ← ECharts theme
├─ src/theme/index.js              ← Barrel export
├─ src/index.css                   ← CSS variables + dark mode
└─ tailwind.config.js              ← Tailwind config
```

---

## Using the Theme System

### Access Theme via Context

```javascript
import { useTheme } from '../context/theme';

function MyComponent() {
  const { theme, isDarkMode, toggleTheme, colors } = useTheme();
  
  return (
    <div>
      <button onClick={toggleTheme}>
        {isDarkMode ? '🌞 Light' : '🌙 Dark'}
      </button>
      <div style={{ color: colors.primary }}>
        Themed content
      </div>
    </div>
  );
}
```

**Available from `useTheme()`:**
- `theme` - 'light' | 'dark'
- `isDarkMode` - boolean
- `toggleTheme` - () => void
- `colors` - { primary, accent, success, warning, danger, ... }

---

### Access Theme Colors Directly

```javascript
import config from '../configs';

// In component
function MyComponent() {
  return (
    <div style={{ color: config.colors.primary }}>
      Blue text
    </div>
  );
}

// Or use CSS variables (preferred)
function MyComponent() {
  return (
    <div className="text-[var(--color-primary)]">
      Blue text
    </div>
  );
}
```

---

## Customizing Colors

### 1. Define Brand Colors

**Location:** `configs/visual/branding.js`

```javascript
export default {
  // Primary brand color
  primaryColor: '#3b82f6',    // Blue (default)
  
  // Accent color
  accentColor: '#8b5cf6',     // Purple
  
  // Status colors
  successColor: '#10b981',    // Green
  warningColor: '#f59e0b',    // Amber
  dangerColor: '#ef4444',     // Red
  infoColor: '#3b82f6',       // Blue
  
  // Branding assets
  logo: '/rfhl_logo.svg',
  favicon: '/rfhl_logo.svg',
  
  // Company info
  companyName: 'RFHL'
};
```

### 2. Colors Are Processed

**Location:** `src/theme/theme.js`

```javascript
// Automatically generates light/dark variants
const RFHL_THEME = {
  colors: {
    primary: config.branding.primaryColor,    // #3b82f6
    primaryLight: lighten(primary, 10),       // #60a5fa
    primaryDark: darken(primary, 10),         // #2563eb
    
    accent: config.branding.accentColor,
    success: config.branding.successColor,
    // ... etc
  }
};
```

### 3. Applied via CSS Variables

**Location:** `src/index.css`

```css
:root {
  --color-primary: #3b82f6;
  --color-primary-light: #60a5fa;
  --color-primary-dark: #2563eb;
  --color-success: #10b981;
  /* ... etc */
}

/* Dark mode overrides */
.dark {
  --color-primary: #60a5fa;
  --color-success: #34d399;
  /* ... adjusted for dark backgrounds */
}
```

### 4. Used in Components

```javascript
// Via Tailwind
<div className="bg-primary text-white">
  Primary background
</div>

// Via CSS variable
<div style={{ backgroundColor: 'var(--color-primary)' }}>
  Primary background
</div>

// Via theme context
const { colors } = useTheme();
<div style={{ backgroundColor: colors.primary }}>
  Primary background
</div>
```

---

## Dark Mode Support

### How It Works

**Dark mode is controlled by a CSS class:**

```html
<!-- Light mode -->
<html class="">
  ...
</html>

<!-- Dark mode -->
<html class="dark">
  ...
</html>
```

**Tailwind automatically applies dark variants:**

```jsx
<div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
  Automatically switches based on .dark class
</div>
```

---

### Toggle Dark Mode

```javascript
import { useTheme } from '../context/theme';

function DarkModeToggle() {
  const { isDarkMode, toggleTheme } = useTheme();
  
  return (
    <button onClick={toggleTheme}>
      {isDarkMode ? '🌞 Light Mode' : '🌙 Dark Mode'}
    </button>
  );
}
```

**Dark mode preference is saved to localStorage automatically!**

---

### Dark Mode Best Practices

#### 1. Always Provide Dark Variants

```javascript
// ❌ BAD - No dark mode support
<div className="bg-white text-gray-900">
  Always white background (broken in dark mode!)
</div>

// ✅ GOOD - Dark mode variants
<div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
  Adapts to theme
</div>
```

#### 2. Use Semantic Color Classes

```javascript
// ❌ BAD - Hardcoded colors
<div className="bg-blue-500 text-white">
  Fixed blue
</div>

// ✅ GOOD - Semantic classes
<div className="bg-primary text-white">
  Uses theme primary color
</div>
```

#### 3. Test in Both Modes

**Always test components in both light and dark mode!**

```bash
# Toggle dark mode in browser:
# 1. Click dark mode toggle in header
# 2. Or use localStorage:
localStorage.setItem('theme', 'dark');
window.location.reload();
```

---

## Chart Theming

### ECharts Theme

**Location:** `src/theme/charts.js`

**The `portalTheme` object defines chart colors:**

```javascript
export const portalTheme = {
  color: [
    '#3b82f6',  // Primary blue
    '#8b5cf6',  // Purple
    '#10b981',  // Green
    '#f59e0b',  // Amber
    '#ef4444',  // Red
    '#06b6d4',  // Cyan
    // ... more colors
  ],
  
  backgroundColor: 'transparent',
  
  textStyle: {
    color: '#374151',  // Dark gray (light mode)
    fontFamily: 'Inter, system-ui, sans-serif'
  },
  
  // Component-specific theming
  title: {
    textStyle: { color: '#111827' }
  },
  
  legend: {
    textStyle: { color: '#6b7280' }
  },
  
  // ... more configuration
};
```

### Using Chart Theme

```javascript
import { BaseChart } from '../components';
import { portalTheme, baseOption } from '../theme';

function MyChart() {
  const chartOption = {
    ...baseOption,  // Base config (responsive, etc.)
    title: { text: 'My Chart' },
    xAxis: { type: 'category', data: ['A', 'B', 'C'] },
    yAxis: { type: 'value' },
    series: [{ data: [120, 200, 150], type: 'bar' }]
  };
  
  return <BaseChart option={chartOption} />;
}
```

**The `portalTheme` is automatically applied by BaseChart!**

---

### Dark Mode for Charts

**Charts adapt to dark mode automatically:**

```javascript
// src/theme/charts.js

// Light mode colors
textStyle: { color: '#374151' }

// Dark mode (adjusted in BaseChart wrapper)
// Automatically lightens text for visibility on dark backgrounds
```

**BaseChart component handles dark mode switching:**

```javascript
// src/components/charts/BaseChart.jsx

const isDarkMode = document.documentElement.classList.contains('dark');

// Adjust theme colors for dark mode
const adjustedOption = isDarkMode 
  ? adjustColorsForDarkMode(option)
  : option;
```

---

## Tailwind Integration

### Custom Colors in Tailwind

**Location:** `tailwind.config.js`

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        // Custom brand colors
        primary: {
          DEFAULT: '#3b82f6',
          light: '#60a5fa',
          dark: '#2563eb'
        },
        accent: {
          DEFAULT: '#8b5cf6',
          light: '#a78bfa',
          dark: '#7c3aed'
        }
        // ... more colors
      }
    }
  }
};
```

**Use in components:**

```jsx
<div className="bg-primary hover:bg-primary-dark text-white">
  Button with primary color
</div>

<div className="text-accent-light">
  Accent colored text
</div>
```

---

### Dark Mode Configuration

**Location:** `tailwind.config.js`

```javascript
module.exports = {
  darkMode: 'class',  // Use .dark class to toggle
  // ...
};
```

**This enables `dark:` prefix:**

```jsx
<div className="bg-white dark:bg-gray-800">
  Switches background in dark mode
</div>
```

---

## Best Practices

### 1. Use CSS Variables

**Preferred Method:**

```javascript
// ✅ BEST - CSS variables (works with dark mode automatically)
<div style={{ color: 'var(--color-primary)' }}>
  Blue text
</div>

// ✅ GOOD - Tailwind classes
<div className="text-primary">
  Blue text
</div>

// ❌ AVOID - Hardcoded colors
<div style={{ color: '#3b82f6' }}>
  Blue text (can't change easily)
</div>
```

---

### 2. Semantic Naming

```javascript
// ❌ BAD - Color-based names
<div className="text-blue-500">Submit</div>
<div className="text-green-500">Success!</div>

// ✅ GOOD - Semantic names
<div className="text-primary">Submit</div>
<div className="text-success">Success!</div>
```

**Why:** If brand color changes from blue to purple, "text-blue" is wrong!

---

### 3. Badge/Status Colors Pattern

**✅ CORRECT - Light background + dark text (WCAG compliant):**

```css
/* Success */
background: #dcfce7;  /* Light green */
color: #166534;       /* Dark green */

/* Warning */
background: #fef3c7;  /* Light yellow */
color: #92400e;       /* Dark brown */

/* Danger */
background: #fee2e2;  /* Light red */
color: #991b1b;       /* Dark red */
```

**❌ WRONG - Solid background + white text:**

```css
/* Too harsh, not accessible */
background: #10b981;
color: #ffffff;
```

**Location:** `docs/UI-UX-DESIGN-SYSTEM.md` for full badge guidelines

---

### 4. Test Contrast

**Use WebAIM Contrast Checker:**
- https://webaim.org/resources/contrastchecker/

**Requirements:**
- Normal text: 4.5:1 minimum
- Large text: 3:1 minimum
- WCAG AA compliance

```javascript
// ✅ GOOD - High contrast
background: #ffffff
text: #111827
// Ratio: 17.8:1 ✓

// ❌ BAD - Low contrast
background: #f3f4f6
text: #d1d5db
// Ratio: 1.6:1 ✗
```

---

## Quick Reference

### Theme Access Methods

| Method | When to Use | Example |
|--------|-------------|---------|
| **useTheme hook** | Accessing theme state | `const { isDarkMode } = useTheme()` |
| **CSS variables** | Inline styles | `style={{ color: 'var(--color-primary)' }}` |
| **Tailwind classes** | Component styling | `className="bg-primary text-white"` |
| **Config import** | JavaScript logic | `import config from '../configs'` |

### Color Naming Conventions

| Use Case | Name | Example |
|----------|------|---------|
| Primary action | `primary` | Submit button, links |
| Secondary action | `secondary` | Cancel button |
| Success state | `success` | Completed badge |
| Warning state | `warning` | Pending badge |
| Error/danger | `danger` | Delete button, errors |
| Informational | `info` | Help text, tooltips |
| Neutral | `gray` | Borders, backgrounds |

### Files to Modify for Rebranding

| What to Change | File | What to Update |
|----------------|------|----------------|
| Brand colors | `configs/visual/branding.js` | All color values |
| Logo/assets | `configs/visual/branding.js` | Logo paths |
| Company name | `configs/visual/branding.js` | Company name |
| Tailwind colors | `tailwind.config.js` | Extended colors |
| Chart colors | `src/theme/charts.js` | Color array |

---

## Summary: Golden Rules

1. ✅ **Use semantic names** - `primary` not `blue`
2. ✅ **Support dark mode** - Always provide `dark:` variants
3. ✅ **Use CSS variables** - Prefer over hardcoded colors
4. ✅ **Test contrast** - WCAG AA compliance minimum
5. ✅ **Config-driven** - Colors in `configs/`, not components
6. ✅ **Badge pattern** - Light bg + dark text
7. ✅ **Test both modes** - Light AND dark
8. ✅ **Tailwind first** - Use classes before inline styles

---

**Last Updated:** 2025-10-11  
**Maintained By:** Project Team  
**Related Docs:**
- `docs/UI-UX-DESIGN-SYSTEM.md` - Complete design system
- `docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md` - Config system
- `docs/reference/COMPONENT-SYSTEM-GUIDE.md` - Component usage

