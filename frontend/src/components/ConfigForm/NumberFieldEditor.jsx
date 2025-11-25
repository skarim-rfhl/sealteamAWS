/**
 * @file NumberFieldEditor.jsx - Number input field editor for config forms
 * @purpose Editable number field with min/max validation
 */

import React from 'react';
import { FormField, Input } from '../index.js';

const NumberFieldEditor = ({
  label,
  value,
  onChange,
  error,
  placeholder = '',
  required = false,
  min = null,
  max = null,
  step = 1,
  helpText = ''
}) => {
  const handleChange = (e) => {
    const val = e.target.value;
    
    // Allow empty for clearing
    if (val === '') {
      onChange(null);
      return;
    }
    
    // Parse and validate
    const num = step === 1 ? parseInt(val, 10) : parseFloat(val);
    
    if (isNaN(num)) return;
    
    // Check bounds
    if (min !== null && num < min) return;
    if (max !== null && num > max) return;
    
    onChange(num);
  };

  return (
    <FormField
      label={label}
      required={required}
      error={error}
      helpText={helpText}
    >
      <Input
        type="number"
        value={value ?? ''}
        onChange={handleChange}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
      />
      {(min !== null || max !== null) && (
        <div className="mt-1 text-xs text-gray-500">
          Range: {min ?? '∞'} to {max ?? '∞'}
        </div>
      )}
    </FormField>
  );
};

export default NumberFieldEditor;

