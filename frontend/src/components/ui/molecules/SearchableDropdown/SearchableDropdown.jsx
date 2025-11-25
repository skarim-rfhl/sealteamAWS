/**
 * @file SearchableDropdown.jsx - Searchable dropdown component with filtering
 * @purpose Provide a dropdown select with built-in search/filter functionality
 * 
 * @description
 * An enhanced dropdown component that allows users to search through options
 * before selecting. Useful for large lists of options where scrolling would
 * be cumbersome.
 * 
 * **Features:**
 * - Search/filter options by typing
 * - Click outside to close
 * - Keyboard navigation support
 * - Dark mode support
 * - Disabled state
 * - Optional label
 * - Required field support
 * - Auto-focus search input when opened
 * 
 * @component SearchableDropdown
 * 
 * @props
 * - options {Array<{label: string, value: any}>} - Options to display
 * - value {any} - Current selected value
 * - onChange {function} - Callback when selection changes
 * - placeholder {string} - Placeholder text when no selection (default: "Select option...")
 * - searchPlaceholder {string} - Placeholder for search input (default: "Search...")
 * - disabled {boolean} - Whether dropdown is disabled (default: false)
 * - className {string} - Additional CSS classes
 * - required {boolean} - Whether field is required (default: false)
 * - name {string} - Form field name
 * - label {string} - Field label
 * 
 * @example
 * <SearchableDropdown
 *   options={[
 *     { label: 'Option 1', value: '1' },
 *     { label: 'Option 2', value: '2' }
 *   ]}
 *   value={selectedValue}
 *   onChange={(value) => setSelectedValue(value)}
 *   placeholder="Select an option"
 *   label="My Dropdown"
 *   required={true}
 * />
 * 
 * @see src/components/Select/Select.jsx - Simple select component without search
 * @see src/pages/AddEntry.jsx - Usage in forms
 */
import React, { useState, useEffect, useRef } from 'react';
import styles from './FormField/FormField.module.css';

// ============================================================================
// COMPONENT: SearchableDropdown
// ============================================================================
const SearchableDropdown = ({ 
  options = [], 
  value, 
  onChange, 
  placeholder = "Select option...",
  searchPlaceholder = "Search...",
  disabled = false,
  className = "",
  required = false,
  name = "",
  label = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOptions, setFilteredOptions] = useState(options);
  const [justOpened, setJustOpened] = useState(false);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Filter options based on search term
  useEffect(() => {
    if (!searchTerm) {
      setFilteredOptions(options);
    } else {
      const filtered = options.filter(option =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredOptions(filtered);
    }
  }, [searchTerm, options]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Don't close if we just opened the dropdown
      if (justOpened) {
        return;
      }
      
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        console.log(`[DEBUG] SearchableDropdown click outside: ${name} - closing dropdown`);
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [name, justOpened]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Get display text for selected value
  const getDisplayText = () => {
    if (!value) return placeholder;
    const selectedOption = options.find(option => option.value === value || option.label === value);
    return selectedOption ? selectedOption.label : value;
  };

  const handleOptionSelect = (option) => {
    onChange(option.value || option.label);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      console.log(`[DEBUG] SearchableDropdown toggle: ${name} - isOpen: ${isOpen} -> ${!isOpen}`);
      const newIsOpen = !isOpen;
      setIsOpen(newIsOpen);
      setSearchTerm('');
      
      // Mark as just opened to prevent immediate closure
      if (newIsOpen) {
        setJustOpened(true);
        // Reset the flag after a short delay
        setTimeout(() => setJustOpened(false), 100);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setSearchTerm('');
    } else if (e.key === 'Enter' && filteredOptions.length === 1) {
      e.preventDefault();
      handleOptionSelect(filteredOptions[0]);
    }
  };

  const baseClassName = `${styles.input} ${disabled ? styles.disabled : ''} ${isOpen ? 'ring-2 ring-blue-500' : ''} cursor-pointer ${className}`;

  return (
    <div className={`relative ${label ? styles.fieldContainer : ''}`} ref={dropdownRef}>
      {label && (
        <label className={styles.label}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      {/* Main dropdown button */}
      <div
        className={baseClassName}
        onClick={handleToggle}
        onKeyDown={(e) => e.key === 'Enter' && handleToggle()}
        tabIndex={disabled ? -1 : 0}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <div className="flex items-center justify-between">
          <span className={!value ? 'text-gray-500 dark:text-gray-400' : ''}>
            {getDisplayText()}
          </span>
          <svg
            className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''} ${disabled ? 'text-gray-400' : 'text-gray-600 dark:text-gray-300'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute z-[100] w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden">
          {/* Search input */}
          <div className="p-3 border-b border-gray-200">
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={searchPlaceholder}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          {/* Options list */}
          <div className="max-h-48 overflow-y-auto pb-4" role="listbox">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No options found
              </div>
            ) : (
              filteredOptions.map((option, index) => (
                <div
                  key={option.value || index}
                  className="px-3 py-3 text-sm cursor-pointer hover:bg-gray-100 transition-colors duration-150"
                  onClick={() => handleOptionSelect(option)}
                  role="option"
                  aria-selected={value === option.value}
                >
                  <div className="flex items-center">
                    <span className={value === option.value ? 'font-semibold text-indigo-600' : ''}>
                      {option.label}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableDropdown;

