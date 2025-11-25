# UI/UX Design System & Best Practices

## Overview
This document establishes the UI/UX design principles and best practices for the RFHL Portals Baseline project. All components must follow these guidelines to ensure consistency, accessibility, and modern user experience.

## Core Design Principles

### 1. Accessibility First (WCAG 2.1 AA Compliance)
- **Contrast Ratios**: Minimum 4.5:1 for normal text, 3:1 for large text
- **Color Independence**: Never rely solely on color to convey information
- **Keyboard Navigation**: All interactive elements must be keyboard accessible
- **Screen Reader Support**: Proper ARIA labels and semantic HTML

### 2. Modern Visual Design (2024 Standards)
- **Subtle Colors**: Use light backgrounds with dark text for better readability
- **Minimal Contrast**: Avoid harsh, saturated colors that strain the eyes
- **Professional Appearance**: Clean, enterprise-grade design suitable for business applications
- **Consistent Spacing**: Use systematic spacing scales (4px, 8px, 16px, 24px, 32px)

### 3. Component Consistency
- **Unified Styling**: All similar components must look and behave identically
- **Predictable Patterns**: Users should be able to predict component behavior
- **Scalable Design**: Components should work across different screen sizes and contexts

## Badge Component Standards

### Color Guidelines
**NEVER use solid colors with white text** - this violates modern UI/UX principles and accessibility standards.

#### ✅ CORRECT: Light Background + Dark Text
```css
/* Success Badge */
background: #dcfce7; /* Light green */
color: #166534; /* Dark green */

/* Warning Badge */
background: #fef3c7; /* Light yellow */
color: #92400e; /* Dark amber */

/* Error Badge */
background: #fee2e2; /* Light red */
color: #991b1b; /* Dark red */

/* Info Badge */
background: #dbeafe; /* Light blue */
color: #1e40af; /* Dark blue */

/* Secondary Badge */
background: #f3f4f6; /* Light gray */
color: #374151; /* Dark gray */
```

#### ❌ INCORRECT: Solid Colors + White Text
```css
/* NEVER DO THIS */
background: #dc2626; /* Solid red */
color: white;

background: #059669; /* Solid green */
color: white;
```

### Badge Variants
1. **Success**: Light green background, dark green text
2. **Warning**: Light yellow/amber background, dark amber text
3. **Error/Danger**: Light red background, dark red text
4. **Info**: Light blue background, dark blue text
5. **Secondary**: Light gray background, dark gray text
6. **Primary**: Light primary color background, dark primary text

### Size Standards
- **sm**: 12px font, 4px vertical padding, 8px horizontal padding
- **md**: 14px font, 6px vertical padding, 12px horizontal padding
- **lg**: 16px font, 8px vertical padding, 16px horizontal padding

## Form Component Standards

### FormField Guidelines
- **Consistent Spacing**: 16px between form fields
- **Clear Labels**: Always provide descriptive labels
- **Error States**: Red border + error message below field
- **Focus States**: Clear visual indication of focused elements
- **Required Fields**: Asterisk (*) indicator for required fields

### FormSection Guidelines
- **Visual Hierarchy**: Clear section headers with consistent typography
- **Collapsible Sections**: Optional collapse/expand functionality
- **Consistent Spacing**: 24px between sections

### FormGrid Guidelines
- **Responsive Breakpoints**: 
  - Mobile: 1 column
  - Tablet: 2 columns
  - Desktop: 3-4 columns (based on content)
- **Consistent Gaps**: 16px between grid items

## Modal Component Standards

### FormModal Guidelines
- **Consistent Styling**: All modals must use the same base styling
- **Proper Backdrop**: Subtle backdrop blur without harsh overlays
- **Accessibility**: Focus management, ESC key handling, ARIA labels
- **Size Variants**: sm, md, lg, xl based on content needs

### DetailModal Guidelines
- **Information Display**: Optimized for reading, not editing
- **Structured Content**: Clear information hierarchy
- **Action Buttons**: Consistent button placement and styling

## Status Indicator Standards

### Performance Ratings
- **Excellent**: Light green background, dark green text
- **Good**: Light blue background, dark blue text
- **Average**: Light yellow background, dark amber text
- **Needs Improvement**: Light red background, dark red text

### Application Status
- **Completed**: Light green background, dark green text
- **In Progress**: Light blue background, dark blue text
- **Pending**: Light yellow background, dark amber text
- **Rejected**: Light red background, dark red text
- **On Hold**: Light gray background, dark gray text

## Dark Mode Considerations

### Color Adaptations
```css
/* Light Mode */
background: #dcfce7;
color: #166534;

/* Dark Mode */
background: #14532d;
color: #bbf7d0;
```

### Contrast Maintenance
- Ensure contrast ratios remain above 4.5:1 in both light and dark modes
- Test all color combinations in both modes
- Provide sufficient visual distinction between interactive and non-interactive elements

## Implementation Guidelines

### CSS Methodology
- Use CSS Modules for component-specific styles
- Follow BEM naming convention for complex selectors
- Use CSS custom properties (variables) for consistent theming

### Component Props
- Provide sensible defaults for all props
- Use TypeScript or PropTypes for type safety
- Document all props with JSDoc comments

### Testing Requirements
- Visual regression testing for all component variants
- Accessibility testing with screen readers
- Cross-browser compatibility testing
- Mobile responsiveness testing

## Future Considerations

### Design System Evolution
- Regular reviews of modern UI/UX trends
- User feedback integration
- A/B testing for design improvements
- Performance optimization based on usage patterns

### Accessibility Enhancements
- Regular WCAG compliance audits
- User testing with accessibility tools
- Continuous improvement based on accessibility standards updates

## References
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Material Design 3](https://m3.material.io/)
- [Ant Design System](https://ant.design/)
- [Chakra UI Design Principles](https://chakra-ui.com/)
- [Tailwind CSS Design System](https://tailwindcss.com/docs/design-system)

---

**Last Updated**: January 2025
**Version**: 1.0
**Next Review**: March 2025
