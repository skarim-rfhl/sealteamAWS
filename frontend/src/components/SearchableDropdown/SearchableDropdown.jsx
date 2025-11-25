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
import styles from '../FormField/FormField.module.css';
import dropdownStyles from './SearchableDropdown.module.css';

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
  label = "",
  variant = "default", // "default" | "excel"
  onOpen = null, // Callback when dropdown opens
  onClose = null, // Callback when dropdown closes
  forceOpen = null, // External control for dropdown state
  forceClose = false // External signal to close dropdown
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOptions, setFilteredOptions] = useState(options);
  const [justOpened, setJustOpened] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1); // For keyboard navigation
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const optionRefs = useRef({}); // Store refs to option elements for scrolling
  const lastArrowKeyTime = useRef(0); // Throttle arrow key navigation
  const ARROW_KEY_THROTTLE_MS = 30; // 30ms delay between arrow key moves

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
    // Reset selected index when options change, but only if dropdown is not open
    if (!isOpen) {
      setSelectedIndex(-1);
    }
  }, [searchTerm, options, isOpen]);

  // Auto-highlight first option when dropdown opens or when filtered options change
  useEffect(() => {
    if (isOpen && filteredOptions.length > 0) {
      // Always ensure first option is highlighted when dropdown is open
      setSelectedIndex(0);
    }
  }, [isOpen, filteredOptions.length]);

  // Handle external control of dropdown state
  useEffect(() => {
    if (forceClose && isOpen) {
      setIsOpen(false);
      setSearchTerm('');
      if (onClose) onClose();
    }
  }, [forceClose, isOpen, onClose]);

  // Handle external force open
  useEffect(() => {
    if (forceOpen && !isOpen) {
      setIsOpen(true);
      setSearchTerm('');
      setJustOpened(true);
      setTimeout(() => setJustOpened(false), 100);
      if (onOpen) onOpen();
    }
  }, [forceOpen, isOpen, onOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Don't close if we just opened the dropdown
      if (justOpened) {
        return;
      }
      
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
        if (onClose) onClose();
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

  // Scroll selected option into view when navigating with keyboard
  useEffect(() => {
    if (selectedIndex >= 0 && optionRefs.current[selectedIndex]) {
      optionRefs.current[selectedIndex].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }, [selectedIndex]);

  // Get display text for selected value
  const getDisplayText = () => {
    if (!value) return variant === 'excel' ? 'N/A' : placeholder;
    const selectedOption = options.find(option => option.value === value || option.label === value);
    return selectedOption ? selectedOption.label : value;
  };

  const handleOptionSelect = (option) => {
    onChange(option.value || option.label);
    setIsOpen(false);
    setSearchTerm('');
    if (onClose) onClose();
  };

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      const newIsOpen = !isOpen;
      setIsOpen(newIsOpen);
      setSearchTerm('');
      
      // Call callbacks
      if (newIsOpen && onOpen) {
        onOpen();
      } else if (!newIsOpen && onClose) {
        onClose();
      }
      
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
      setSelectedIndex(-1);
      if (onClose) onClose();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < filteredOptions.length) {
        // Select the highlighted option
        handleOptionSelect(filteredOptions[selectedIndex]);
      } else if (filteredOptions.length === 1) {
        // If only one option and nothing selected, select it
        handleOptionSelect(filteredOptions[0]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      // Throttle arrow key navigation
      const now = Date.now();
      if (now - lastArrowKeyTime.current < ARROW_KEY_THROTTLE_MS) {
        return; // Too soon, ignore
      }
      lastArrowKeyTime.current = now;
      
      setSelectedIndex(prev => {
        const next = prev + 1;
        return next >= filteredOptions.length ? 0 : next; // Wrap to beginning
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      // Throttle arrow key navigation
      const now = Date.now();
      if (now - lastArrowKeyTime.current < ARROW_KEY_THROTTLE_MS) {
        return; // Too soon, ignore
      }
      lastArrowKeyTime.current = now;
      
      setSelectedIndex(prev => {
        const next = prev - 1;
        return next < 0 ? filteredOptions.length - 1 : next; // Wrap to end
      });
    }
  };

  // Get base styles based on variant
  const getVariantStyles = () => {
    if (variant === 'excel') {
      return `${dropdownStyles.excel} ${disabled ? dropdownStyles.disabled : ''}`;
    }
    return `${dropdownStyles.default} ${disabled ? dropdownStyles.disabled : ''}`;
  };

  const baseClassName = `${getVariantStyles()} ${isOpen ? 'ring-2 ring-blue-500' : ''} cursor-pointer ${className}`;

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
          {variant !== 'excel' && (
            <svg
              className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''} ${disabled ? 'text-gray-400' : 'text-gray-600 dark:text-gray-300'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </div>
      </div>

      {/* Dropdown menu */}
      {isOpen && (
        <>
          {variant === 'excel' ? (
            /* Excel variant: Inline search within cell */
            <div className="fixed z-[9999] w-full bg-white border border-blue-500 shadow-lg max-h-60 overflow-hidden" style={{ top: dropdownRef.current?.getBoundingClientRect().bottom || 0, left: dropdownRef.current?.getBoundingClientRect().left || 0, width: dropdownRef.current?.getBoundingClientRect().width || 'auto' }}>
              {/* Inline search input */}
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                className="w-full h-8 px-2 text-sm border-0 focus:outline-none focus:ring-0 bg-white"
                autoFocus
              />
              
              {/* Options list - compact for Excel */}
              <div className="max-h-48 overflow-y-auto border-t border-gray-200" role="listbox">
                {filteredOptions.length === 0 ? (
                  <div className="px-2 py-1 text-xs text-gray-500">
                    No options found
                  </div>
                ) : (
                  filteredOptions.map((option, index) => (
                    <div
                      key={option.value || index}
                      ref={(el) => optionRefs.current[index] = el}
                      className={`px-2 py-1 text-xs cursor-pointer transition-colors duration-150 border-b border-gray-100 ${
                        index === selectedIndex 
                          ? 'bg-blue-200 text-blue-900' 
                          : 'hover:bg-blue-100'
                      }`}
                      onClick={() => handleOptionSelect(option)}
                      role="option"
                      aria-selected={value === option.value}
                    >
                      <span className={value === option.value ? 'font-semibold text-blue-600' : ''}>
                        {option.label}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            /* Default variant: External dropdown */
            <div className="fixed z-[9999] w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden" style={{ top: dropdownRef.current?.getBoundingClientRect().bottom || 0, left: dropdownRef.current?.getBoundingClientRect().left || 0, width: dropdownRef.current?.getBoundingClientRect().width || 'auto' }}>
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
                      ref={(el) => optionRefs.current[index] = el}
                      className={`px-3 py-3 text-sm cursor-pointer transition-colors duration-150 ${
                        index === selectedIndex 
                          ? 'bg-blue-200 text-blue-900' 
                          : 'hover:bg-gray-100'
                      }`}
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
        </>
      )}
    </div>
  );
};

export default SearchableDropdown;

