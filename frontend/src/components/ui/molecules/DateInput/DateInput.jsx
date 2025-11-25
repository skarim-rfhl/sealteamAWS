/**
 * @file DateInput.jsx - Specialized date input component with validation
 * @purpose Provide consistent date input handling across forms
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * - Input component (for base input functionality)
 * 
 * @example
 * import DateInput from './components/DateInput';
 * 
 * <DateInput
 *   label="Entry Date"
 *   value={entryDate}
 *   onChange={setEntryDate}
 *   minDate="2025-01-01"
 *   maxDate="2025-12-31"
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/AddEntry.jsx - Primary consumer
 * @see src/pages/EditEntry.jsx - Primary consumer
 */

import React, { useState, useEffect } from 'react';
import Input from '../Input';
import styles from './DateInput.module.css';

/**
 * DateInput - Specialized date input with validation and constraints
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.label] - Input label
 * @param {string} [props.value] - Date value (YYYY-MM-DD format)
 * @param {Function} [props.onChange] - Change handler
 * @param {string} [props.minDate] - Minimum allowed date
 * @param {string} [props.maxDate] - Maximum allowed date
 * @param {string} [props.placeholder] - Placeholder text
 * @param {boolean} [props.disabled=false] - Whether input is disabled
 * @param {boolean} [props.required=false] - Whether input is required
 * @param {string} [props.error] - Error message
 * @param {string} [props.className] - Additional CSS classes
 * @param {Object} [props.inputProps] - Additional props for input element
 * @returns {JSX.Element} Rendered date input component
 * 
 * @example
 * // Basic date input
 * <DateInput
 *   label="Entry Date"
 *   value={entryDate}
 *   onChange={setEntryDate}
 *   required
 * />
 * 
 * @example
 * // With date constraints
 * <DateInput
 *   label="Due Date"
 *   value={dueDate}
 *   onChange={setDueDate}
 *   minDate="2025-01-01"
 *   maxDate="2025-12-31"
 * />
 */
const DateInput = ({
  label,
  value = '',
  onChange,
  minDate,
  maxDate,
  placeholder,
  disabled = false,
  required = false,
  error,
  className = '',
  inputProps = {},
  ...props
}) => {
  const [internalError, setInternalError] = useState('');

  // Validate date constraints
  const validateDate = (dateValue) => {
    if (!dateValue) return '';
    
    const date = new Date(dateValue);
    const min = minDate ? new Date(minDate) : null;
    const max = maxDate ? new Date(maxDate) : null;
    
    if (isNaN(date.getTime())) {
      return 'Please enter a valid date';
    }
    
    if (min && date < min) {
      return `Date must be on or after ${minDate}`;
    }
    
    if (max && date > max) {
      return `Date must be on or before ${maxDate}`;
    }
    
    return '';
  };

  // Handle date change
  const handleDateChange = (e) => {
    const newDate = e.target.value;
    
    // Clear internal error when user starts typing
    if (internalError) {
      setInternalError('');
    }
    
    // Validate date
    const validationError = validateDate(newDate);
    if (validationError) {
      setInternalError(validationError);
    }
    
    if (onChange) {
      onChange(newDate);
    }
  };

  // Validate on mount and when constraints change
  useEffect(() => {
    if (value) {
      const validationError = validateDate(value);
      setInternalError(validationError);
    }
  }, [value, minDate, maxDate]);

  // Build CSS classes
  const containerClasses = [
    styles.dateInput,
    (error || internalError) && styles.error,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ');

  // Determine error message
  const errorMessage = error || internalError;

  return (
    <div className={containerClasses} {...props}>
      {/* Label */}
      {label && (
        <label className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}

      {/* Input Container */}
      <div className={styles.inputContainer}>
        <Input
          type="date"
          value={value}
          onChange={handleDateChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          error={Boolean(errorMessage)}
          className={styles.dateField}
          min={minDate}
          max={maxDate}
          {...inputProps}
        />
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className={styles.errorMessage}>
          {errorMessage}
        </div>
      )}
    </div>
  );
};

export default DateInput;
