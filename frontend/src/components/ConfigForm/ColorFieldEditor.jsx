/**
 * @file ColorFieldEditor.jsx - Color picker field editor for config forms
 * @purpose Simple color input with preview and hex validation (no wrapper container)
 */

import React, { useState } from 'react';

const ColorFieldEditor = ({
  label,
  value,
  onChange,
  error,
  required = false,
  helpText = ''
}) => {
  const [showPicker, setShowPicker] = useState(false);

  const handleHexChange = (e) => {
    let hex = e.target.value;
    
    // Auto-add # if missing
    if (hex && !hex.startsWith('#')) {
      hex = '#' + hex;
    }
    
    // Validate hex format (basic)
    if (hex === '' || /^#[0-9A-Fa-f]{0,6}$/.test(hex)) {
      onChange(hex);
    }
  };

  return (
    <div className="space-y-1">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Color picker + input */}
      <div className="flex items-center gap-3">
        {/* Color preview/picker button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowPicker(!showPicker)}
            className="w-12 h-10 rounded-lg border-2 border-gray-300 shadow-sm hover:border-gray-400 transition-colors"
            style={{ backgroundColor: value || '#ffffff' }}
            title="Click to open color picker"
          />
          {showPicker && (
            <div className="absolute top-full mt-2 z-10 bg-white p-2 rounded-lg shadow-lg border border-gray-200">
              <input
                type="color"
                value={value || '#000000'}
                onChange={(e) => onChange(e.target.value)}
                className="w-32 h-32"
              />
              <button
                type="button"
                onClick={() => setShowPicker(false)}
                className="mt-2 w-full px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Hex input */}
        <input
          type="text"
          value={value || ''}
          onChange={handleHexChange}
          placeholder="#000000"
          maxLength={7}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-mono"
        />

        {/* Current color display */}
        <div className="text-sm text-gray-600 font-mono whitespace-nowrap">
          {value || 'Not set'}
        </div>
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

export default ColorFieldEditor;

