/**
 * @file BooleanFieldEditor.jsx - Toggle switch for boolean config values
 * @purpose Simple toggle with label (no wrapper container)
 */

import React from 'react';

const BooleanFieldEditor = ({
  label,
  value,
  onChange,
  error,
  helpText = '',
  trueLabel = 'Enabled',
  falseLabel = 'Disabled'
}) => {
  return (
    <div className="space-y-1">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      {/* Toggle + Status */}
      <div className="flex items-center gap-3">
        {/* Toggle switch */}
        <button
          type="button"
          onClick={() => onChange(!value)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            value ? 'bg-blue-600' : 'bg-gray-300'
          }`}
          role="switch"
          aria-checked={value}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              value ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>

        {/* Status label */}
        <span className={`text-sm font-medium ${value ? 'text-blue-600' : 'text-gray-600'}`}>
          {value ? trueLabel : falseLabel}
        </span>
      </div>

      {/* Help Text */}
      {helpText && !error && (
        <p className="text-xs text-gray-500">{helpText}</p>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
};

export default BooleanFieldEditor;

