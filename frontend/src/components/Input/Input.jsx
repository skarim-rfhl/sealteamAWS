/**
 * @file Input.jsx - Reusable input field component
 * @purpose Provide consistent input styling with label, error, and helper text
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Input from './components/Input';
 * 
 * <Input
 *   label="Email Address"
 *   type="email"
 *   placeholder="you@example.com"
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 *   error={errors.email}
 *   helper="We'll never share your email"
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './Input.module.css';

/**
 * Input - Reusable input field with label, error, and helper text
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.label] - Label text above input
 * @param {string} [props.error] - Error message to display
 * @param {string} [props.helper] - Helper text below input
 * @param {React.ReactNode} [props.prefix] - Prefix element (e.g., "$")
 * @param {React.ReactNode} [props.suffix] - Suffix element (e.g., "CAD")
 * @param {boolean} [props.fullWidth=false] - Make input full width
 * @param {boolean} [props.disabled=false] - Disable input
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered input component
 * 
 * @example
 * // Basic input
 * <Input
 *   label="Username"
 *   placeholder="Enter username"
 *   value={username}
 *   onChange={(e) => setUsername(e.target.value)}
 * />
 * 
 * @example
 * // With error
 * <Input
 *   label="Email"
 *   type="email"
 *   value={email}
 *   onChange={handleChange}
 *   error="Invalid email address"
 * />
 * 
 * @example
 * // With prefix and suffix
 * <Input
 *   label="Amount"
 *   type="number"
 *   prefix="$"
 *   suffix="CAD"
 *   value={amount}
 *   onChange={handleChange}
 * />
 */
export default function Input({
  label,
  error,
  helper,
  prefix,
  suffix,
  fullWidth = false,
  disabled = false,
  className = '',
  ...props
}) {
  const containerClass = `
    ${styles.container}
    ${fullWidth ? styles.fullWidth : ''}
    ${className}
  `.trim();

  const inputClass = `
    ${styles.input}
    ${error ? styles.error : ''}
    ${prefix ? styles.hasPrefix : ''}
    ${suffix ? styles.hasSuffix : ''}
  `.trim();

  return (
    <div className={containerClass}>
      {label && (
        <label className={styles.label}>
          {label}
        </label>
      )}

      <div className={styles.inputWrapper}>
        {prefix && (
          <span className={styles.prefix}>{prefix}</span>
        )}

        <input
          className={inputClass}
          disabled={disabled}
          {...props}
        />

        {suffix && (
          <span className={styles.suffix}>{suffix}</span>
        )}
      </div>

      {helper && !error && (
        <span className={styles.helper}>{helper}</span>
      )}

      {error && (
        <span className={styles.errorText}>{error}</span>
      )}
    </div>
  );
}


