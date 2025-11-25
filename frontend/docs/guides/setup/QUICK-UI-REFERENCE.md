# Quick UI Reference Guide

## 🎯 **Key Principle: Light Backgrounds + Dark Text**

**ALWAYS use light backgrounds with dark text for badges, status indicators, and UI elements.**

### ❌ **NEVER DO THIS (Old Style - Pic 1)**
```jsx
// BAD - Solid colors with white text
<Badge variant="danger">Error</Badge>  // Red background, white text
<Badge variant="success">Success</Badge>  // Green background, white text
```

### ✅ **ALWAYS DO THIS (Modern Style - Pic 2)**
```jsx
// GOOD - Light backgrounds with dark text
<Badge variant="danger">Error</Badge>    // Light red background, dark red text
<Badge variant="success">Success</Badge>  // Light green background, dark green text
```

## 🎨 **Badge Variants**

| Variant | Usage | Example |
|---------|-------|---------|
| `success` | Completed, Active, Approved | "Completed", "Active" |
| `warning` | Pending, In Progress, Caution | "Pending", "In Progress" |
| `danger` | Rejected, Error, Failed | "Rejected", "Error" |
| `info` | Information, New, Updated | "New", "Updated" |
| `primary` | Primary actions, Important | "Priority", "Featured" |
| `secondary` | Neutral, Default states | "Draft", "Archived" |

## 📏 **Size Guidelines**

```jsx
<Badge size="sm">Small</Badge>   // For tight spaces
<Badge size="md">Medium</Badge>  // Default size
<Badge size="lg">Large</Badge>   // For emphasis
```

## 🎭 **Style Options**

```jsx
// Outline style (transparent background)
<Badge variant="success" outline>Completed</Badge>

// Rounded style (pill shape)
<Badge variant="info" rounded>New</Badge>

// Combined
<Badge variant="warning" outline rounded>Pending</Badge>
```

## 🌙 **Dark Mode**

The Badge component automatically adapts to dark mode:
- Light mode: Light backgrounds with dark text
- Dark mode: Darker backgrounds with light text
- Maintains proper contrast ratios in both modes

## 📱 **Responsive Design**

Badges automatically adjust size on mobile devices:
- Desktop: Full padding and font sizes
- Mobile: Reduced padding and smaller fonts for better touch targets

## 🔍 **Accessibility**

- **Contrast**: All variants meet WCAG 2.1 AA standards (4.5:1+ ratio)
- **Screen Readers**: Proper semantic markup
- **Keyboard**: Accessible via keyboard navigation
- **Color Independence**: Never rely solely on color to convey meaning

## 🚀 **Quick Examples**

```jsx
// Status indicators (most common)
<Badge variant="success">Completed</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="danger">Rejected</Badge>
<Badge variant="info">In Progress</Badge>

// Performance ratings
<Badge variant="success">Excellent</Badge>
<Badge variant="primary">Good</Badge>
<Badge variant="warning">Average</Badge>
<Badge variant="danger">Needs Improvement</Badge>

// Priority indicators
<Badge variant="danger">High Priority</Badge>
<Badge variant="warning">Medium Priority</Badge>
<Badge variant="info">Low Priority</Badge>
```

## 📚 **References**

- [UI/UX Design System](UI-UX-DESIGN-SYSTEM.md) - Complete design guidelines
- [Badge Component](../src/components/Badge/) - Component implementation
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

**Remember**: Always prioritize readability and accessibility over visual flair. Modern UI/UX favors subtle, professional designs that work for all users.
