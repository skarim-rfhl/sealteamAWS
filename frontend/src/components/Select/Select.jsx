/**
 * @file Select.jsx - Reusable select/dropdown component
 * @purpose Provide consistent select field styling with label and error support
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Select from './components/Select';
 * 
 * <Select
 *   label="Status"
 *   value={status}
 *   onChange={(e) => setStatus(e.target.value)}
 *   options={[
 *     { value: '', label: 'All Status' },
 *     { value: 'active', label: 'Active' },
 *     { value: 'inactive', label: 'Inactive' }
 *   ]}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './Select.module.css';

/**
 * Select - Reusable select dropdown with label and error
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.label] - Label text above select
 * @param {string} [props.error] - Error message to display
 * @param {Array<{value: string, label: string}>} [props.options=[]] - Options array
 * @param {boolean} [props.fullWidth=false] - Make select full width
 * @param {boolean} [props.disabled=false] - Disable select
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} [props.children] - Option elements (alternative to options prop)
 * @returns {JSX.Element} Rendered select component
 * 
 * @example
 * // With options array
 * <Select
 *   label="Country"
 *   value={country}
 *   onChange={(e) => setCountry(e.target.value)}
 *   options={[
 *     { value: 'ca', label: 'Canada' },
 *     { value: 'us', label: 'United States' }
 *   ]}
 * />
 * 
 * @example
 * // With children
 * <Select label="Status" value={status} onChange={handleChange}>
 *   <option value="">All</option>
 *   <option value="active">Active</option>
 *   <option value="inactive">Inactive</option>
 * </Select>
 * 
 * @example
 * // With error
 * <Select
 *   label="Category"
 *   value={category}
 *   onChange={handleChange}
 *   error="Please select a category"
 *   options={categories}
 * />
 */
export default function Select({
  label,
  error,
  options = [],
  fullWidth = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const containerClass = `
    ${styles.container}
    ${fullWidth ? styles.fullWidth : ''}
    ${className}
  `.trim();

  const selectClass = `
    ${styles.select}
    ${error ? styles.error : ''}
  `.trim();

  return (
    <div className={containerClass}>
      {label && (
        <label className={styles.label}>
          {label}
        </label>
      )}

      <select
        className={selectClass}
        disabled={disabled}
        {...props}
      >
        {children || options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <span className={styles.errorText}>{error}</span>
      )}
    </div>
  );
}


