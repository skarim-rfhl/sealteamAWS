/**
 * @file CurrencyInput.jsx - Specialized currency input component with formatting
 * @purpose Provide consistent currency input handling across forms
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * - Input component (for base input functionality)
 * 
 * @example
 * import CurrencyInput from './components/CurrencyInput';
 * 
 * <CurrencyInput
 *   label="Amount"
 *   value={amount}
 *   onChange={setAmount}
 *   currency="USD"
 *   precision={2}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/AddEntry.jsx - Primary consumer
 * @see src/pages/EditEntry.jsx - Primary consumer
 */

import React, { useState, useEffect } from 'react';
import Input from '../Input';
import styles from './CurrencyInput.module.css';

/**
 * CurrencyInput - Specialized currency input with formatting and validation
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.label] - Input label
 * @param {string|number} [props.value] - Currency value
 * @param {Function} [props.onChange] - Change handler
 * @param {string} [props.currency='USD'] - Currency code
 * @param {number} [props.precision=2] - Decimal places
 * @param {string} [props.placeholder] - Placeholder text
 * @param {number} [props.min] - Minimum value
 * @param {number} [props.max] - Maximum value
 * @param {boolean} [props.disabled=false] - Whether input is disabled
 * @param {boolean} [props.required=false] - Whether input is required
 * @param {string} [props.error] - Error message
 * @param {string} [props.className] - Additional CSS classes
 * @param {Object} [props.inputProps] - Additional props for input element
 * @returns {JSX.Element} Rendered currency input component
 * 
 * @example
 * // Basic currency input
 * <CurrencyInput
 *   label="Amount"
 *   value={amount}
 *   onChange={setAmount}
 *   currency="USD"
 * />
 * 
 * @example
 * // With constraints
 * <CurrencyInput
 *   label="Price"
 *   value={price}
 *   onChange={setPrice}
 *   currency="CAD"
 *   min={0}
 *   max={10000}
 *   precision={2}
 * />
 */
const CurrencyInput = ({
  label,
  value = '',
  onChange,
  currency = 'USD',
  precision = 2,
  placeholder,
  min,
  max,
  disabled = false,
  required = false,
  error,
  className = '',
  inputProps = {},
  ...props
}) => {
  const [displayValue, setDisplayValue] = useState('');
  const [internalError, setInternalError] = useState('');

  // Currency symbols mapping
  const currencySymbols = {
    USD: '$',
    CAD: 'C$',
    EUR: '€',
    GBP: '£',
    JPY: '¥'
  };

  // Format number for display
  const formatForDisplay = (numValue) => {
    if (!numValue && numValue !== 0) return '';
    
    const number = parseFloat(numValue);
    if (isNaN(number)) return '';
    
    return number.toFixed(precision);
  };

  // Parse display value to number
  const parseFromDisplay = (displayVal) => {
    if (!displayVal) return '';
    
    // Remove currency symbol and commas
    const cleaned = displayVal.replace(/[^\d.-]/g, '');
    const number = parseFloat(cleaned);
    
    return isNaN(number) ? '' : number;
  };

  // Validate currency value
  const validateValue = (numValue) => {
    if (!numValue && numValue !== 0) return '';
    
    const number = parseFloat(numValue);
    if (isNaN(number)) return 'Please enter a valid number';
    
    if (min !== undefined && number < min) {
      return `Value must be at least ${min}`;
    }
    
    if (max !== undefined && number > max) {
      return `Value must be no more than ${max}`;
    }
    
    return '';
  };

  // Initialize display value
  useEffect(() => {
    const formatted = formatForDisplay(value);
    setDisplayValue(formatted);
    
    const validationError = validateValue(value);
    setInternalError(validationError);
  }, [value, min, max]);

  // Handle input change
  const handleInputChange = (e) => {
    const newDisplayValue = e.target.value;
    setDisplayValue(newDisplayValue);
    
    // Clear internal error when user starts typing
    if (internalError) {
      setInternalError('');
    }
    
    // Parse and validate
    const numValue = parseFromDisplay(newDisplayValue);
    const validationError = validateValue(numValue);
    
    if (validationError) {
      setInternalError(validationError);
    }
    
    if (onChange) {
      onChange(numValue);
    }
  };

  // Build CSS classes
  const containerClasses = [
    styles.currencyInput,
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
          type="text"
          value={displayValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          error={Boolean(errorMessage)}
          className={styles.currencyField}
          prefix={currencySymbols[currency] || currency}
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

export default CurrencyInput;
