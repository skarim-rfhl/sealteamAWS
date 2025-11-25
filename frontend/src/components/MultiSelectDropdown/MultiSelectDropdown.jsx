/**
 * @file MultiSelectDropdown.jsx - Modern multi-select dropdown with checkboxes
 * @purpose Provide intuitive multi-select filtering with checkboxes and visual feedback
 * 
 * Features:
 * - Dropdown with checkboxes for each option
 * - Search/filter within dropdown
 * - Selected count badge
 * - Clear all button
 * - Compact, modern design
 */

import React, { useState, useRef, useEffect } from 'react';

const MultiSelectDropdown = ({ 
  label, 
  options = [], 
  value = [], 
  onChange, 
  placeholder = "Select options"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter options based on search
  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle checkbox toggle
  const handleToggle = (optionValue) => {
    const currentValues = Array.isArray(value) ? value : (value ? [value] : []);
    const newValues = currentValues.includes(optionValue)
      ? currentValues.filter(v => v !== optionValue)
      : [...currentValues, optionValue];
    
    // If only one selected, return string for backward compatibility
    onChange(newValues.length === 1 ? newValues[0] : newValues);
  };

  // Select all filtered options
  const handleSelectAll = () => {
    const allValues = filteredOptions.map(opt => opt.label);
    onChange(allValues);
  };

  // Clear all selections
  const handleClearAll = () => {
    onChange('');
    setSearchTerm('');
  };

  const selectedCount = Array.isArray(value) ? value.length : (value ? 1 : 0);
  const currentValues = Array.isArray(value) ? value : (value ? [value] : []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Label */}
      {label && (
        <label className="block text-xs font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}

      {/* Dropdown Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-2 py-1.5 text-xs text-left bg-white border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center justify-between min-h-[38px]"
      >
        <span className={selectedCount === 0 ? 'text-gray-400' : 'text-gray-900'}>
          {selectedCount === 0 
            ? placeholder 
            : `${selectedCount} selected`
          }
        </span>
        <svg 
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-64 overflow-hidden flex flex-col">
          {/* Search Box */}
          <div className="p-2 border-b border-gray-200">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              Select All
            </button>
            {selectedCount > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-xs text-red-600 hover:text-red-800 font-medium"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Options List */}
          <div className="overflow-y-auto flex-1">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-xs text-gray-500 text-center">
                No options found
              </div>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = currentValues.includes(option.label);
                return (
                  <label
                    key={option.value}
                    className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(option.label)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className={`ml-2 text-xs ${isSelected ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                      {option.label}
                    </span>
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelectDropdown;

