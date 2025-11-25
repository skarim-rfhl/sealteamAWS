/**
 * @file FormField.jsx - Reusable form field component with label, input, and error handling
 * @purpose Provide consistent form field styling and behavior across all forms
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * - Input component (for input rendering)
 * - Select component (for select rendering)
 * 
 * @example
 * import FormField from './components/FormField';
 * 
 * <FormField
 *   label="Email Address"
 *   type="email"
 *   value={email}
 *   onChange={setEmail}
 *   error="Email is required"
 *   required
 * />
 * 
 * <FormField
 *   label="Status"
 *   type="select"
 *   value={status}
 *   onChange={setStatus}
 *   options={statusOptions}
 *   placeholder="Select status"
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/AddEntry.jsx - Primary consumer
 * @see src/pages/EditEntry.jsx - Primary consumer
 */

import React from 'react';
import Input from '../Input';
import Select from '../Select';
import styles from './FormField.module.css';

/**
 * FormField - Reusable form field with label, input, and error handling
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} props.label - Field label text
 * @param {string} [props.type='text'] - Input type (text, email, password, number, select, textarea)
 * @param {string} [props.name] - Input name attribute
 * @param {string} [props.value] - Input value
 * @param {Function} [props.onChange] - Change handler
 * @param {string} [props.placeholder] - Placeholder text
 * @param {string} [props.error] - Error message to display
 * @param {boolean} [props.required=false] - Whether field is required
 * @param {boolean} [props.disabled=false] - Whether field is disabled
 * @param {boolean} [props.readonly=false] - Whether field is readonly
 * @param {string} [props.helpText] - Help text below the field
 * @param {Array} [props.options] - Options for select fields
 * @param {string} [props.prefix] - Prefix text/icon
 * @param {string} [props.suffix] - Suffix text/icon
 * @param {string} [props.className] - Additional CSS classes
 * @param {Object} [props.inputProps] - Additional props for input element
 * @returns {JSX.Element} Rendered form field component
 * 
 * @example
 * // Text input
 * <FormField
 *   label="Customer Name"
 *   value={customerName}
 *   onChange={setCustomerName}
 *   required
 * />
 * 
 * @example
 * // Select field
 * <FormField
 *   label="Status"
 *   type="select"
 *   value={status}
 *   onChange={setStatus}
 *   options={[
 *     { value: '', label: 'Select Status' },
 *     { value: 'active', label: 'Active' },
 *     { value: 'inactive', label: 'Inactive' }
 *   ]}
 * />
 * 
 * @example
 * // With error
 * <FormField
 *   label="Email"
 *   type="email"
 *   value={email}
 *   onChange={setEmail}
 *   error="Please enter a valid email address"
 *   required
 * />
 */
const FormField = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  readonly = false,
  helpText,
  options = [],
  prefix,
  suffix,
  className = '',
  inputProps = {},
  ...props
}) => {
  const fieldId = name || `field-${Math.random().toString(36).substr(2, 9)}`;
  
  // Determine if field has error state
  const hasError = Boolean(error);
  
  // Build CSS classes
  const fieldClasses = [
    styles.formField,
    hasError && styles.error,
    disabled && styles.disabled,
    readonly && styles.readonly,
    className
  ].filter(Boolean).join(' ');

  // Render appropriate input component
  const renderInput = () => {
    const commonProps = {
      id: fieldId,
      name,
      value,
      onChange,
      placeholder,
      disabled,
      required,
      className: styles.input,
      ...inputProps
    };

    switch (type) {
      case 'select':
        return (
          <Select
            {...commonProps}
            options={options}
            error={hasError}
          />
        );
      
      case 'textarea':
        return (
          <textarea
            {...commonProps}
            className={`${styles.input} ${styles.textarea}`}
            rows={4}
            readOnly={readonly}
          />
        );
      
      default:
        return (
          <Input
            {...commonProps}
            type={type}
            prefix={prefix}
            suffix={suffix}
            error={hasError}
            readOnly={readonly}
          />
        );
    }
  };

  return (
    <div className={fieldClasses} {...props}>
      {/* Label */}
      {label && (
        <label 
          htmlFor={fieldId} 
          className={styles.label}
        >
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}

      {/* Input Container */}
      <div className={styles.inputContainer}>
        {renderInput()}
      </div>

      {/* Help Text */}
      {helpText && !error && (
        <div className={styles.helpText}>
          {helpText}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className={styles.errorMessage}>
          {error}
        </div>
      )}
    </div>
  );
};

export default FormField;
