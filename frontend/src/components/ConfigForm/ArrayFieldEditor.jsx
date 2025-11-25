/**
 * @file ArrayFieldEditor.jsx - Array/list editor for config forms
 * @purpose Edit arrays with add/remove/reorder items
 */

import React, { useState } from 'react';
import { FormField, Button, Card } from '../index.js';

const ArrayFieldEditor = ({
  label,
  value = [],
  onChange,
  error,
  helpText = '',
  itemType = 'string', // 'string' | 'number' | 'object'
  allowReorder = true
}) => {
  const [newItem, setNewItem] = useState('');
  const [showAddField, setShowAddField] = useState(false);

  const handleAddItem = () => {
    if (itemType === 'string' && !newItem.trim()) return;
    if (itemType === 'number' && newItem === '') return;
    
    const item = itemType === 'number' ? parseFloat(newItem) : newItem;
    
    onChange([...value, item]);
    setNewItem('');
    setShowAddField(false);
  };

  const handleRemoveItem = (index) => {
    const confirmed = window.confirm('Remove this item?');
    if (!confirmed) return;
    
    const newValue = value.filter((_, i) => i !== index);
    onChange(newValue);
  };

  const handleUpdateItem = (index, newVal) => {
    const newValue = [...value];
    newValue[index] = itemType === 'number' ? parseFloat(newVal) : newVal;
    onChange(newValue);
  };

  const handleMoveItem = (index, direction) => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= value.length) return;
    
    const newValue = [...value];
    [newValue[index], newValue[newIndex]] = [newValue[newIndex], newValue[index]];
    onChange(newValue);
  };

  return (
    <FormField
      label={label}
      error={error}
      helpText={helpText}
    >
      <Card className="p-4 bg-gray-50">
        {/* Items list */}
        <div className="space-y-2">
          {value.map((item, index) => (
            <div key={index} className="flex items-center gap-2 bg-white p-2 rounded border border-gray-200">
              {/* Item number */}
              <span className="text-sm font-medium text-gray-500 w-8">
                {index + 1}.
              </span>

              {/* Item value */}
              <input
                type={itemType === 'number' ? 'number' : 'text'}
                value={String(item)}
                onChange={(e) => handleUpdateItem(index, e.target.value)}
                className="flex-1 px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
              />

              {/* Actions */}
              <div className="flex items-center gap-1">
                {allowReorder && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleMoveItem(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move up"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveItem(index, 'down')}
                      disabled={index === value.length - 1}
                      className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move down"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveItem(index)}
                  className="p-1 text-red-500 hover:text-red-700"
                  title="Remove"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add new item */}
        <div className="mt-3 pt-3 border-t border-gray-200">
          {showAddField ? (
            <div className="flex items-center gap-2">
              <input
                type={itemType === 'number' ? 'number' : 'text'}
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                placeholder={`Enter ${itemType}...`}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
              />
              <Button size="sm" onClick={handleAddItem}>
                Add
              </Button>
              <Button size="sm" variant="secondary" onClick={() => { setShowAddField(false); setNewItem(''); }}>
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
              Add Item
            </Button>
          )}
        </div>

        {/* Empty state */}
        {value.length === 0 && (
          <div className="text-center py-4 text-sm text-gray-500">
            No items. Click "Add Item" to add one.
          </div>
        )}

        {/* Item count */}
        <div className="mt-2 text-xs text-gray-500 text-right">
          {value.length} {value.length === 1 ? 'item' : 'items'}
        </div>
      </Card>
    </FormField>
  );
};

export default ArrayFieldEditor;

