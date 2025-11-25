/**
 * @file Badge.jsx - Modern badge component following 2024 UI/UX best practices
 * @purpose Provide accessible, readable badge styling with light backgrounds and dark text
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @design-principles
 * - Light backgrounds with dark text for optimal readability
 * - WCAG 2.1 AA compliant contrast ratios (4.5:1 minimum)
 * - Subtle, professional appearance suitable for business applications
 * - Consistent with modern design systems (Material Design 3, Ant Design)
 * 
 * @example
 * import Badge from './components/Badge';
 * 
 * <Badge variant="success">Completed</Badge>
 * <Badge variant="warning">Pending</Badge>
 * <Badge variant="danger">Rejected</Badge>
 * <Badge variant="info">In Progress</Badge>
 * 
 * @see docs/UI-UX-DESIGN-SYSTEM.md - Design system guidelines
 * @see src/pages/Entries.jsx - Primary consumer
 * @see src/pages/StaffManagement.jsx - Primary consumer
 * @see src/pages/EntryDetails.jsx - Status indicators
 */

import React from 'react';
import styles from './Badge.module.css';

/**
 * Badge - Reusable status indicator with multiple variants
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Badge content
 * @param {string} [props.variant='default'] - Badge variant (default, primary, success, warning, danger, info, secondary)
 * @param {string} [props.size='md'] - Badge size (sm, md, lg)
 * @param {boolean} [props.outline=false] - Whether to use outline style
 * @param {boolean} [props.rounded=false] - Whether to use rounded style
 * @param {string} [props.className] - Additional CSS classes
 * @param {Object} [props.style] - Inline styles
 * @returns {JSX.Element} Rendered badge component
 * 
 * @example
 * // Basic badges
 * <Badge variant="success">Active</Badge>
 * <Badge variant="warning">Pending</Badge>
 * <Badge variant="danger">Error</Badge>
 * 
 * @example
 * // Outline badges
 * <Badge variant="primary" outline>New</Badge>
 * <Badge variant="info" outline>Updated</Badge>
 * 
 * @example
 * // Different sizes
 * <Badge size="sm">Small</Badge>
 * <Badge size="lg">Large</Badge>
 * 
 * @example
 * // Rounded badges
 * <Badge variant="success" rounded>✓</Badge>
 * <Badge variant="danger" rounded>✕</Badge>
 */
const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  outline = false,
  rounded = false,
  className = '',
  style,
  ...props
}) => {
  // Build CSS classes
  const badgeClasses = [
    styles.badge,
    styles[variant],
    styles[size],
    outline && styles.outline,
    rounded && styles.rounded,
    className
  ].filter(Boolean).join(' ');

  return (
    <span
      className={badgeClasses}
      style={style}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
