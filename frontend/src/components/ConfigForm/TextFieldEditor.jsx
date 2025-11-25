/**
 * @file TextFieldEditor.jsx - Text input field editor for config forms
 * @purpose Simple text input with label for config editing (no wrapper container)
 */

import React from 'react';

const TextFieldEditor = ({
  label,
  value,
  onChange,
  error,
  placeholder = '',
  required = false,
  maxLength = null,
  multiline = false,
  rows = 3,
  helpText = ''
}) => {
  return (
    <div className="space-y-1">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input */}
      {multiline ? (
        <textarea
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={rows}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        />
      ) : (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        />
      )}

      {/* Help Text */}
      {helpText && !error && (
        <p className="text-xs text-gray-500">{helpText}</p>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {/* Character Count */}
      {maxLength && (
        <p className="text-xs text-gray-500 text-right">
          {(value || '').length} / {maxLength}
        </p>
      )}
    </div>
  );
};

export default TextFieldEditor;

