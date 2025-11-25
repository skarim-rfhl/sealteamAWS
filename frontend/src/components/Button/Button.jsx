/**
 * @file Button.jsx - Reusable button component with variants
 * @purpose Provide consistent button styling across the application
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Button from './components/Button';
 * 
 * <Button variant="primary" onClick={handleSave}>
 *   Save Changes
 * </Button>
 * 
 * <Button variant="secondary" size="sm" icon={<PlusIcon />}>
 *   Add Item
 * </Button>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './Button.module.css';

/**
 * Button - Reusable button with multiple variants and sizes
 * 
 * @component
 * @param {Object} props - Component props
 * @param {'primary' | 'secondary' | 'purple' | 'success' | 'danger' | 'rejected' | 'ghost' | 'link' | 'compact'} [props.variant='primary'] - Button style variant
 * @param {'orange' | 'green' | 'blue' | 'red'} [props.color] - Color for compact variant only
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Button size
 * @param {boolean} [props.fullWidth=false] - Make button full width
 * @param {boolean} [props.loading=false] - Show loading spinner
 * @param {boolean} [props.disabled=false] - Disable button
 * @param {React.ReactNode} [props.icon] - Icon element to display before text
 * @param {React.ReactNode} props.children - Button text/content
 * @param {string} [props.className] - Additional CSS classes
 * @param {Function} [props.onClick] - Click handler
 * @returns {JSX.Element} Rendered button component
 * 
 * @example
 * // Primary button
 * <Button variant="primary" onClick={handleSubmit}>
 *   Submit Form
 * </Button>
 * 
 * @example
 * // Secondary with icon
 * <Button variant="secondary" icon={<SaveIcon />}>
 *   Save Draft
 * </Button>
 * 
 * @example
 * // Danger button with loading
 * <Button variant="danger" loading={isDeleting}>
 *   Delete Account
 * </Button>
 * 
 * @example
 * // Success button (green for positive actions)
 * <Button variant="success">
 *   Add New
 * </Button>
 * 
 * @example
 * // Rejected button (matches KPI card colors)
 * <Button variant="rejected">
 *   Clear All
 * </Button>
 * 
 * @example
 * // Small ghost button
 * <Button variant="ghost" size="sm">
 *   Cancel
 * </Button>
 * 
 * @example
 * // Compact buttons with nice colors (like in grid controls)
 * <Button variant="compact" color="orange">Pause</Button>
 * <Button variant="compact" color="green">Resume</Button>
 * <Button variant="compact" color="blue">Complete</Button>
 * <Button variant="compact" color="red">Delete</Button>
 */
export default function Button({
  variant = 'primary',
  color,
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  icon,
  children,
  className = '',
  onClick,
  ...props
}) {
  const buttonClass = `
    ${styles.button}
    ${styles[variant]}
    ${variant === 'compact' && color ? styles[color] : ''}
    ${styles[size]}
    ${fullWidth ? styles.fullWidth : ''}
    ${loading ? styles.loading : ''}
    ${className}
  `.trim();

  return (
    <button
      className={buttonClass}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && (
        <span className={styles.spinner}></span>
      )}
      {icon && !loading && (
        <span className={styles.icon}>{icon}</span>
      )}
      <span className={styles.content}>{children}</span>
    </button>
  );
}


