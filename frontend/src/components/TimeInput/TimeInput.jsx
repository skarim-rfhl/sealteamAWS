/**
 * @file TimeInput.jsx - Specialized time input component with AM/PM support
 * @purpose Provide consistent time input handling across forms
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * - Input component (for base input functionality)
 * 
 * @example
 * import TimeInput from './components/TimeInput';
 * 
 * <TimeInput
 *   label="Start Time"
 *   value={startTime}
 *   onChange={setStartTime}
 *   format="12h"
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/AddEntry.jsx - Primary consumer
 * @see src/pages/EditEntry.jsx - Primary consumer
 */

import React, { useState, useEffect } from 'react';
import Input from '../Input';
import styles from './TimeInput.module.css';

/**
 * TimeInput - Specialized time input with 12h/24h format support
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.label] - Input label
 * @param {string} [props.value] - Time value (HH:MM format)
 * @param {Function} [props.onChange] - Change handler
 * @param {string} [props.format='12h'] - Time format (12h or 24h)
 * @param {string} [props.placeholder] - Placeholder text
 * @param {boolean} [props.disabled=false] - Whether input is disabled
 * @param {boolean} [props.required=false] - Whether input is required
 * @param {string} [props.error] - Error message
 * @param {string} [props.className] - Additional CSS classes
 * @param {Object} [props.inputProps] - Additional props for input element
 * @returns {JSX.Element} Rendered time input component
 * 
 * @example
 * // 12-hour format with AM/PM
 * <TimeInput
 *   label="Start Time"
 *   value={startTime}
 *   onChange={setStartTime}
 *   format="12h"
 * />
 * 
 * @example
 * // 24-hour format
 * <TimeInput
 *   label="End Time"
 *   value={endTime}
 *   onChange={setEndTime}
 *   format="24h"
 * />
 */
const TimeInput = ({
  label,
  value = '',
  onChange,
  format = '12h',
  placeholder,
  disabled = false,
  required = false,
  error,
  className = '',
  inputProps = {},
  ...props
}) => {
  const [displayValue, setDisplayValue] = useState('');
  const [amPm, setAmPm] = useState('AM');

  // Convert 24h time to 12h display format
  const convertTo12Hour = (time24) => {
    if (!time24) return { time: '', amPm: 'AM' };
    
    const [hours, minutes] = time24.split(':');
    if (!hours || !minutes) return { time: '', amPm: 'AM' };
    
    const hour24 = parseInt(hours, 10);
    const mins = minutes;
    
    if (hour24 === 0) {
      return { time: `12:${mins}`, amPm: 'AM' };
    } else if (hour24 < 12) {
      return { time: `${hour24}:${mins}`, amPm: 'AM' };
    } else if (hour24 === 12) {
      return { time: `12:${mins}`, amPm: 'PM' };
    } else {
      return { time: `${hour24 - 12}:${mins}`, amPm: 'PM' };
    }
  };

  // Convert 12h time to 24h format
  const convertTo24Hour = (time12, amPmValue) => {
    if (!time12) return '';
    
    const [hours, minutes] = time12.split(':');
    if (!hours || !minutes) return '';
    
    let hour24 = parseInt(hours, 10);
    
    if (amPmValue === 'AM' && hour24 === 12) {
      hour24 = 0;
    } else if (amPmValue === 'PM' && hour24 !== 12) {
      hour24 += 12;
    }
    
    return `${hour24.toString().padStart(2, '0')}:${minutes}`;
  };

  // Initialize display value from prop value
  useEffect(() => {
    if (format === '12h' && value) {
      const { time, amPm: period } = convertTo12Hour(value);
      setDisplayValue(time);
      setAmPm(period);
    } else {
      setDisplayValue(value);
    }
  }, [value, format]);

  // Handle time input change
  const handleTimeChange = (e) => {
    const newTime = e.target.value;
    setDisplayValue(newTime);
    
    if (onChange) {
      if (format === '12h') {
        const time24 = convertTo24Hour(newTime, amPm);
        onChange(time24);
      } else {
        onChange(newTime);
      }
    }
  };

  // Handle AM/PM change
  const handleAmPmChange = (e) => {
    const newAmPm = e.target.value;
    setAmPm(newAmPm);
    
    if (onChange && displayValue) {
      const time24 = convertTo24Hour(displayValue, newAmPm);
      onChange(time24);
    }
  };

  // Build CSS classes
  const containerClasses = [
    styles.timeInput,
    error && styles.error,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ');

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
        {/* Time Input */}
        <Input
          type="time"
          value={format === '12h' ? displayValue : value}
          onChange={handleTimeChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          error={Boolean(error)}
          className={styles.timeField}
          {...inputProps}
        />

        {/* AM/PM Selector (12h format only) */}
        {format === '12h' && (
          <select
            value={amPm}
            onChange={handleAmPmChange}
            disabled={disabled}
            className={styles.amPmSelect}
          >
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className={styles.errorMessage}>
          {error}
        </div>
      )}
    </div>
  );
};

export default TimeInput;
