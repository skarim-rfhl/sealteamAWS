/**
 * @file ObjectFieldEditor.jsx - Nested object editor for config forms
 * @purpose Edit nested configuration objects with add/remove/edit fields
 */

import React, { useState } from 'react';
import { Button } from '../index.js';

const ObjectFieldEditor = ({
  label,
  value = {},
  onChange,
  error,
  helpText = '',
  allowAddRemove = true
}) => {
  const [newKey, setNewKey] = useState('');
  const [showAddField, setShowAddField] = useState(false);

  const handleAddField = () => {
    if (!newKey.trim()) return;
    
    onChange({
      ...value,
      [newKey]: ''
    });
    
    setNewKey('');
    setShowAddField(false);
  };

  const handleRemoveField = (key) => {
    const confirmed = window.confirm(`Remove field "${key}"?`);
    if (!confirmed) return;
    
    const newValue = { ...value };
    delete newValue[key];
    onChange(newValue);
  };

  const handleUpdateField = (key, newVal) => {
    onChange({
      ...value,
      [key]: newVal
    });
  };

  return (
    <div className="space-y-4">
      {label && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {label}
          </label>
          {helpText && (
            <p className="text-sm text-gray-500 mb-2">{helpText}</p>
          )}
        </div>
      )}
      {error && (
        <div className="text-sm text-red-600 mb-2">{error}</div>
      )}
      <div className="space-y-3">
        {Object.entries(value).map(([key, val]) => (
            <div key={key} className="flex items-center gap-3">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-sm font-medium text-gray-700 whitespace-nowrap">{key}:</span>
              <input
                type="text"
                value={String(val)}
                onChange={(e) => handleUpdateField(key, e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            {allowAddRemove && (
              <button
                type="button"
                onClick={() => handleRemoveField(key)}
                className="text-red-500 hover:text-red-700 flex-shrink-0"
                title="Remove field"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add new field */}
      {allowAddRemove && (
        <div className="mt-4 pt-3 border-t border-gray-200">
          {showAddField ? (
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Field Name
                </label>
                <input
                  type="text"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="fieldName"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddField()}
                />
              </div>
              <Button size="sm" onClick={handleAddField}>
                Add
              </Button>
              <Button size="sm" variant="secondary" onClick={() => { setShowAddField(false); setNewKey(''); }}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowAddField(true)}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              }
            >
              Add Field
            </Button>
          )}
        </div>
      )}

      {/* Empty state */}
      {Object.keys(value).length === 0 && (
        <div className="text-center py-4 text-sm text-gray-500">
          No fields defined. {allowAddRemove && 'Click "Add Field" to add one.'}
        </div>
      )}
    </div>
  );
};

export default ObjectFieldEditor;

