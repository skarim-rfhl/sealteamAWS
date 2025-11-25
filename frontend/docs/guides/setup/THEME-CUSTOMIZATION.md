# 🎨 THEME CUSTOMIZATION GUIDE

**How to Customize Colors, Fonts, and Styling**

---

## 🎯 Overview

The theme system is designed to be **modular and easy to customize** - just like the publisher prefix system. Change one file, update the entire app!

---

## 🚀 QUICK START

### Change Brand Color (1 Line!)

```javascript
// configs/theme.config.js

// ===== CHANGE ONLY THIS LINE =====
const PRIMARY_COLOR = "#FF6B6B";  // Your brand color
// =================================
```

**Result**: Entire app updates with new color!
- All buttons
- All links
- All badges
- All focus states
- All hover states

---

## 📁 THEME SYSTEM ARCHITECTURE

### Three Layers

1. **`configs/theme.config.js`** - Source of truth
2. **`src/index.css`** - CSS variables
3. **`tailwind.config.js`** - Tailwind extensions

```
theme.config.js
    ↓
index.css (CSS variables)
    ↓
tailwind.config.js (Tailwind)
    ↓
Components use theme
```

---

## 🎨 CUSTOMIZATION GUIDE

### 1. Brand Colors

**Primary Color** (Main brand color):
```javascript
// configs/theme.config.js
const PRIMARY_COLOR = "#1e99c6";  // Change this
const PRIMARY_HOVER = "#1a87b3";  // And this
```

**Usage**:
- Primary buttons
- Links
- Active states
- Focus rings
- Badges

**Tier Colors** (For analytics/KPIs):
```javascript
colors: {
  tier1: "#1e99c6",  // Blue
  tier2: "#C93593",  // Magenta
  tier3: "#95348D",  // Purple
  tier4: "#F78c2b",  // Orange
}
```

**Status Colors**:
```javascript
colors: {
  success: "#10B981",  // Green
  warning: "#F59E0B",  // Amber
  error: "#EF4444",    // Red
  info: "#3B82F6",     // Blue
}
```

**Action Colors** (Edit/Delete buttons):
```javascript
colors: {
  editBlue: "#1e99c6",
  editBlueHover: "#1a87b3",
  deletePurple: "#95348D",
  deletePurpleHover: "#7d2b76",
}
```

### 2. Typography

**Font Family**:
```javascript
const FONT_FAMILY = "Inter";  // Change to your font

// Or use system fonts
const FONT_FAMILY = "system-ui";

// Or use Google Fonts
// 1. Add to index.html:
// <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600;700&display=swap" rel="stylesheet">

// 2. Update config:
const FONT_FAMILY = "Roboto";
```

**Font Sizes**:
```javascript
typography: {
  fontSize: {
    xs: "0.75rem",      // 12px - Small labels
    sm: "0.875rem",     // 14px - Body text
    base: "1rem",       // 16px - Default
    lg: "1.125rem",     // 18px - Large text
    xl: "1.25rem",      // 20px - Headings
    "2xl": "1.5rem",    // 24px - Page titles
    "3xl": "1.875rem",  // 30px - Hero text
    "4xl": "2.25rem",   // 36px
    "5xl": "3rem",      // 48px
  }
}
```

**Font Weights**:
```javascript
typography: {
  fontWeight: {
    normal: "400",    // Regular text
    medium: "500",    // Slightly bold
    semibold: "600",  // Headings
    bold: "700",      // Emphasis
  }
}
```

### 3. Spacing

**Spacing Scale**:
```javascript
spacing: {
  0: "0",
  1: "0.25rem",   // 4px
  2: "0.5rem",    // 8px
  3: "0.75rem",   // 12px
  4: "1rem",      // 16px - Default
  5: "1.25rem",   // 20px
  6: "1.5rem",    // 24px
  8: "2rem",      // 32px
  10: "2.5rem",   // 40px
  12: "3rem",     // 48px
  16: "4rem",     // 64px
  20: "5rem",     // 80px
  24: "6rem",     // 96px
}
```

**Usage**:
```javascript
// In components
<div className="p-4">  // padding: 1rem
<div className="m-6">  // margin: 1.5rem
<div className="gap-2"> // gap: 0.5rem
```

### 4. Shadows

**Shadow Scale**:
```javascript
shadows: {
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",      // Subtle
  base: "0 1px 3px 0 rgb(0 0 0 / 0.1)",     // Default
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1)",    // Cards
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1)",  // Modals
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1)",  // Popovers
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)", // Hero
  inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)", // Inset
}
```

### 5. Borders

**Border Radius**:
```javascript
borders: {
  radius: {
    none: "0",
    sm: "0.125rem",   // 2px - Tight
    base: "0.25rem",  // 4px - Default
    md: "0.375rem",   // 6px - Buttons
    lg: "0.5rem",     // 8px - Cards
    xl: "0.75rem",    // 12px - Modals
    "2xl": "1rem",    // 16px - Large cards
    full: "9999px",   // Circular
  }
}
```

**Border Width**:
```javascript
borders: {
  width: {
    0: "0",
    1: "1px",  // Default
    2: "2px",  // Emphasis
    4: "4px",  // Strong
    8: "8px",  // Very strong
  }
}
```

### 6. Transitions

**Transition Duration**:
```javascript
transitions: {
  fast: "150ms",    // Quick interactions
  base: "300ms",    // Default
  slow: "500ms",    // Smooth animations
}
```

**Easing Functions**:
```javascript
transitions: {
  easing: {
    default: "cubic-bezier(0.4, 0, 0.2, 1)",  // Smooth
    in: "cubic-bezier(0.4, 0, 1, 1)",         // Ease in
    out: "cubic-bezier(0, 0, 0.2, 1)",        // Ease out
    inOut: "cubic-bezier(0.4, 0, 0.2, 1)",    // Ease in-out
  }
}
```

### 7. Component Tokens

**Button Tokens**:
```javascript
components: {
  button: {
    padding: {
      sm: "0.5rem 1rem",
      md: "0.75rem 1.5rem",
      lg: "1rem 2rem",
    },
    fontSize: {
      sm: "0.875rem",
      md: "1rem",
      lg: "1.125rem",
    },
    borderRadius: "0.375rem",
  }
}
```

**Input Tokens**:
```javascript
components: {
  input: {
    padding: "0.75rem 1rem",
    fontSize: "1rem",
    borderRadius: "0.375rem",
    borderWidth: "1px",
  }
}
```

**Card Tokens**:
```javascript
components: {
  card: {
    padding: "1.5rem",
    borderRadius: "0.5rem",
    shadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
  }
}
```

---

## 🌙 DARK MODE

### Dark Mode Colors

**Defined in theme.config.js**:
```javascript
colors: {
  dark: {
    bg: "#0f172a",        // Main background
    surface: "#1e293b",   // Cards, modals
    border: "#334155",    // Borders
    hover: "#475569",     // Hover states
    text: "#e2e8f0",      // Main text
    textMuted: "#94a3b8", // Secondary text
  }
}
```

### Customizing Dark Mode

**Change Dark Background**:
```javascript
dark: {
  bg: "#1a1a1a",  // Your dark color
}
```

**Change Dark Surface** (cards, modals):
```javascript
dark: {
  surface: "#2a2a2a",
}
```

### Using Dark Mode in Components

```javascript
// Tailwind classes automatically work
<div className="bg-white dark:bg-dark-surface">
  <p className="text-gray-900 dark:text-dark-text">
    This text adapts to dark mode
  </p>
</div>

// CSS variables also work
<div style={{ backgroundColor: 'var(--color-dark-surface)' }}>
  Content
</div>
```

---

## 🎯 PRACTICAL EXAMPLES

### Example 1: Rebrand to Red Theme

```javascript
// configs/theme.config.js

const BRAND_NAME = "Red Portal";
const PRIMARY_COLOR = "#EF4444";      // Red
const PRIMARY_HOVER = "#DC2626";      // Darker red
const FONT_FAMILY = "Inter";

// That's it! Entire app is now red-themed
```

### Example 2: Corporate Blue Theme

```javascript
const BRAND_NAME = "Corporate Portal";
const PRIMARY_COLOR = "#1E40AF";      // Corporate blue
const PRIMARY_HOVER = "#1E3A8A";      // Darker blue
const FONT_FAMILY = "Arial";          // Conservative font
```

### Example 3: Modern Purple Theme

```javascript
const BRAND_NAME = "Modern App";
const PRIMARY_COLOR = "#8B5CF6";      // Purple
const PRIMARY_HOVER = "#7C3AED";      // Darker purple
const FONT_FAMILY = "Poppins";        // Modern font
```

### Example 4: Add Custom Color

```javascript
// 1. Add to theme.config.js
colors: {
  // ... existing colors
  brand: "#your-color",
  brandHover: "#your-hover-color",
}

// 2. Add to src/index.css
:root {
  --color-brand: #your-color;
  --color-brand-hover: #your-hover-color;
}

// 3. Add to tailwind.config.js
colors: {
  'brand': {
    DEFAULT: '#your-color',
    hover: '#your-hover-color',
  }
}

// 4. Use in components
<Button className="bg-brand hover:bg-brand-hover">
  Custom Color Button
</Button>
```

---

## 🔧 ADVANCED CUSTOMIZATION

### Custom Button Variant

```javascript
// src/index.css
.btn-custom {
  background-color: var(--color-your-custom);
  color: white;
}

.btn-custom:hover {
  background-color: var(--color-your-custom-hover);
}

// Use it
<Button variant="custom">Custom Button</Button>
```

### Custom Card Style

```javascript
// src/index.css
.card-highlight {
  border: 2px solid var(--color-primary);
  background: var(--color-primary-light);
}

// Use it
<Card className="card-highlight">
  Highlighted content
</Card>
```

### Custom Animation

```javascript
// src/index.css
@keyframes slide-in {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.animate-slide-in {
  animation: slide-in 0.3s ease-out;
}

// Use it
<div className="animate-slide-in">
  Sliding content
</div>
```

---

## 📊 ECHARTS THEME

### Customizing Chart Colors

```javascript
// configs/theme.config.js
echarts: {
  colors: [
    "#2563EB",  // Blue
    "#10B981",  // Green
    "#EF4444",  // Red
    "#6B7280",  // Gray
    "#F59E0B",  // Amber
    "#8B5CF6",  // Purple
  ],
  // ... rest of config
}
```

### Chart Text Color

```javascript
echarts: {
  textStyle: {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: 12,
    color: "#374151",  // Change this
  }
}
```

---

## ✅ CHECKLIST

After customizing theme:

- [ ] Changed PRIMARY_COLOR
- [ ] Changed FONT_FAMILY (if needed)
- [ ] Updated BRAND_NAME
- [ ] Tested in light mode
- [ ] Tested in dark mode
- [ ] Checked all button variants
- [ ] Checked all form elements
- [ ] Checked cards and modals
- [ ] Checked charts (if using)
- [ ] Rebuilt app (`pnpm run build`)
- [ ] Tested in browser

---

## 🆘 TROUBLESHOOTING

### Issue: Color not updating
**Solution**: 
1. Clear browser cache
2. Restart dev server
3. Check CSS variable is defined in `src/index.css`

### Issue: Dark mode colors wrong
**Solution**: Check `dark:` classes in components

### Issue: Font not loading
**Solution**: 
1. Add font to `index.html` (Google Fonts)
2. Or use system font: `system-ui`

### Issue: Tailwind classes not working
**Solution**: Make sure color is in `tailwind.config.js`

---

## 📚 REFERENCE

### All Configurable Values

- Brand name
- Primary color (+ hover)
- 4 Tier colors
- 4 Status colors (success, warning, error, info)
- 2 Action colors (edit, delete)
- Font family
- 9 Font sizes
- 4 Font weights
- 13 Spacing values
- 7 Shadow levels
- 8 Border radius values
- 4 Border widths
- 3 Transition durations
- 6 Dark mode colors
- 6 ECharts colors

**Total**: 70+ customizable values!

---

## 🎓 BEST PRACTICES

1. **Use semantic colors** - Don't use `red`, use `error`
2. **Test dark mode** - Always toggle and check
3. **Use CSS variables** - For dynamic values
4. **Use Tailwind classes** - For static values
5. **Keep contrast** - Ensure text is readable
6. **Test accessibility** - Use contrast checker
7. **Document changes** - Note what you changed

---

**Last Updated**: October 8, 2025  
**Version**: 2.0.0  
**Status**: Production Ready 🚀
