/**
 * RelationshipFilteredDropdown Component
 * A dropdown that automatically filters options based on parent field selections
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRelationshipFiltering } from '../../hooks/useRelationshipFiltering.js';
import { useFieldRelationships } from '../../hooks/useFieldRelationships.js';
import { useAppContext } from '../../hooks/useAppContext.js';
import { relationshipFilteringService } from '../../services/RelationshipFilteringService.js';
import config from '../../../configs/index.js';

const RelationshipFilteredDropdown = ({
  fieldName,
  parentFieldName,
  parentValue,
  entity = null,
  value,
  onChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Search options...",
  className = "",
  disabled = false,
  required = false,
  label = "",
  showDebugInfo = false,
  variant = "default", // "default" | "excel"
  onOpen = null, // Callback when dropdown opens
  onClose = null, // Callback when dropdown closes
  forceOpen = null, // External control for dropdown state
  forceClose = false, // External signal to close dropdown
  options: propOptions = [] // Pre-loaded options from parent (avoids API calls)
}) => {
  const {
    getFilteredChoiceOptions,
    hasFieldRelationships,
    loading,
    error
  } = useRelationshipFiltering();

  const { relationships } = useFieldRelationships();

  const [options, setOptions] = useState(propOptions);
  const [hasRelationships, setHasRelationships] = useState(false);
  const [debugInfo, setDebugInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [justOpened, setJustOpened] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  const { getChoiceOptions } = useAppContext();

  // Get human-readable field name from config
  const getFieldDisplayName = (logicalName) => {
    if (!logicalName) return '';
    
    // Search in staff entry fields
    const fields = config.fields.staffEntry;
    for (const [key, fieldConfig] of Object.entries(fields)) {
      if (fieldConfig.logicalName === logicalName) {
        return fieldConfig.displayName;
      }
    }
    
    // Fallback: convert logical name to readable format
    // e.g., sk_function -> Function
    return logicalName
      .replace(/^sk_/, '')
      .replace(/_/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Load filtered options when parent value changes or propOptions change
  useEffect(() => {
    // If pre-loaded options provided, use them immediately (synchronous)
    if (propOptions && propOptions.length > 0) {
      // If we have a parent value, filter the options client-side
      if (parentValue && parentFieldName) {
        // Find the relationship configuration from useFieldRelationships
        const relationship = relationships.find(rel => 
          rel.parentField === parentFieldName && rel.childField === fieldName
        );
        
        if (relationship && relationship.mappings) {
          // Use mappings from Dataverse configuration table
          const validValues = relationship.mappings[parentValue];
          
          // Ensure validValues is always an array
          const validValuesArray = Array.isArray(validValues) ? validValues : (validValues ? [validValues] : []);
          
          // Filter propOptions to only include valid values
          const filtered = propOptions.filter(opt => validValuesArray.includes(opt.value));
          setOptions(filtered);
        } else {
          // No mapping found, use all options
          setOptions(propOptions);
        }
      } else {
        // No parent value, show all options
        setOptions(propOptions);
      }
      setIsLoading(false); // Ensure loading is false
      return; // Early exit - don't run async code below
    }
    
    // Only run async loading if we don't have pre-loaded options
    // This should rarely happen in production since options are passed from AppContext
    if (!propOptions || propOptions.length === 0) {
      let isMounted = true;
      
      const loadOptions = async () => {
        if (!fieldName || !isMounted) return;

        setIsLoading(true);
        
        try {
          // Check if this field has relationships
          const hasRel = await hasFieldRelationships(fieldName);
          if (!isMounted) return;
          
          setHasRelationships(hasRel);

          if (hasRel && parentFieldName && parentValue) {
            // Get filtered options via API
            const filteredOptions = await getFilteredChoiceOptions(
              fieldName,
              parentFieldName,
              parentValue,
              entity
            );
            if (!isMounted) return;
            
            setOptions(filteredOptions);
          } else {
            // Get all options (no filtering)
            const allOptions = await getChoiceOptions(fieldName, entity);
            if (!isMounted) return;
            
            setOptions(allOptions);
          }
        } catch (err) {
          console.error('[ERROR] Error loading options:', err);
          if (isMounted) {
            setOptions([]);
          }
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
      };

      loadOptions();
      
      return () => {
        isMounted = false; // Cleanup function
      };
    }
  }, [fieldName, parentFieldName, parentValue, entity, propOptions, getChoiceOptions, getFilteredChoiceOptions, hasFieldRelationships, relationships]);

  // Debug info for development
  useEffect(() => {
    if (showDebugInfo) {
      const loadDebugInfo = async () => {
        try {
          const info = await relationshipFilteringService.getDebugInfo();
          setDebugInfo(info);
        } catch (err) {
          console.error('[ERROR] Error loading debug info:', err);
        }
      };
      loadDebugInfo();
    }
  }, [showDebugInfo]);

  // Auto-populate if only one option is available (only in Add forms, not Edit forms)
  useEffect(() => {
    // Only auto-populate if:
    // 1. There's exactly one option
    // 2. The field is currently empty
    // 3. We're not in loading state
    if (options.length === 1 && !value && !isLoading) {
      // Small delay to ensure filtering is complete
      const timer = setTimeout(() => {
        const singleOption = options[0];
        onChange(singleOption.value);
      }, 50); // 50ms delay to ensure state is stable
      
      return () => clearTimeout(timer);
    }
  }, [options, value, isLoading, fieldName, onChange]);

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
    // Reset selected index when search term changes
    setSelectedIndex(-1);
  }, [searchTerm, options]);

  // Handle external control of dropdown state (close)
  useEffect(() => {
    if (forceClose && isOpen) {
      setIsOpen(false);
      setSearchTerm('');
      if (onClose) onClose();
    }
  }, [forceClose, isOpen, onClose]);

  // Handle external control of dropdown state (open)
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
        console.log(`[DEBUG] RelationshipFilteredDropdown click outside: ${fieldName} - closing dropdown`);
        setIsOpen(false);
        setSearchTerm('');
        if (onClose) onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [fieldName, justOpened]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Get selected option label
  const selectedOption = options.find(option => option.value === value);
  const displayValue = selectedOption ? selectedOption.label : '';

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !loading) {
      const newIsOpen = !isOpen;
      setIsOpen(newIsOpen);
      setSearchTerm('');
      setSelectedIndex(-1); // Reset selection when toggling
      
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

  const handleOptionSelect = (option) => {
    onChange(option.value || option.label);
    setIsOpen(false);
    setSearchTerm('');
    setSelectedIndex(-1); // Reset selection after selecting
    if (onClose) onClose();
  };

  const handleKeyDown = (e) => {
    // This is for the search input inside the dropdown
    if (e.key === 'Escape') {
      e.stopPropagation();
      setIsOpen(false);
      setSearchTerm('');
      setSelectedIndex(-1);
      if (onClose) onClose();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (selectedIndex >= 0 && selectedIndex < filteredOptions.length) {
        // Select the highlighted option
        handleOptionSelect(filteredOptions[selectedIndex]);
      } else if (filteredOptions.length === 1) {
        // If only one option and nothing selected, select it
        handleOptionSelect(filteredOptions[0]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      setSelectedIndex(prev => {
        const next = prev + 1;
        return next >= filteredOptions.length ? 0 : next;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      setSelectedIndex(prev => {
        const next = prev - 1;
        return next < 0 ? filteredOptions.length - 1 : next;
      });
    }
  };

  const handleButtonKeyDown = (e) => {
    // This is for the main button/trigger - only handle Enter to open
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleToggle(e);
    }
  };

  // Get base styles based on variant
  const getVariantStyles = () => {
    if (variant === 'excel') {
      return `relative w-full h-8 px-2 py-1 text-sm border-0 rounded-none shadow-none focus:ring-2 focus:ring-blue-500 focus:outline-2 focus:outline-blue-500 focus:outline-offset-[-2px] bg-transparent ${disabled || loading ? 'cursor-not-allowed' : 'cursor-pointer'}`;
    }
    return `relative w-full px-3 py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${disabled || loading ? 'bg-gray-100 cursor-not-allowed' : 'cursor-pointer'}`;
  };

  const baseClassName = `${getVariantStyles()} ${className}`;

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
          {hasRelationships && (
            <span className="ml-2 text-xs text-blue-600">
              ({getFieldDisplayName(parentFieldName)})
            </span>
          )}
        </label>
      )}

      <div className="relative" ref={dropdownRef}>
        {/* Main input field - shows selected value or placeholder */}
        <div
          onClick={handleToggle}
          onKeyDown={handleButtonKeyDown}
          tabIndex={0}
          className={baseClassName}
        >
          <span className="block truncate">
            {displayValue || (loading ? 'Loading options...' : (variant === 'excel' ? 'N/A' : placeholder))}
          </span>
          
          {/* Dropdown arrow - hidden for Excel variant */}
          {variant !== 'excel' && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          )}
        </div>

        {/* Dropdown menu */}
        {isOpen && (
          <>
            {variant === 'excel' ? (
              /* Excel variant: Inline search within cell */
              <div 
                className="fixed z-[9999] w-full bg-white border border-blue-500 shadow-lg max-h-60 overflow-hidden" 
                style={{ 
                  top: dropdownRef.current?.getBoundingClientRect().bottom || 0, 
                  left: dropdownRef.current?.getBoundingClientRect().left || 0, 
                  width: dropdownRef.current?.getBoundingClientRect().width || 'auto' 
                }}
              >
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
                <div className="max-h-48 overflow-y-auto border-t border-gray-200">
                  {filteredOptions.length === 0 ? (
                    <div className="px-2 py-1 text-xs text-gray-500">
                      {searchTerm ? 'No options found' : 'No options available'}
                    </div>
                  ) : (
                    filteredOptions.map((option, index) => (
                      <div
                        key={option.value}
                        onClick={() => handleOptionSelect(option)}
                        className={`px-2 py-1 text-xs cursor-pointer hover:bg-blue-100 border-b border-gray-100 ${
                          index === selectedIndex ? 'bg-blue-200 text-blue-900' : 
                          option.value === value ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-900'
                        }`}
                      >
                        {option.label}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              /* Default variant: External dropdown */
              <div 
                className="fixed z-[9999] w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden" 
                style={{ 
                  top: dropdownRef.current?.getBoundingClientRect().bottom || 0, 
                  left: dropdownRef.current?.getBoundingClientRect().left || 0, 
                  width: dropdownRef.current?.getBoundingClientRect().width || 'auto' 
                }}
              >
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
                    autoFocus
                  />
                </div>
                
                {/* Options list */}
                <div className="max-h-48 overflow-y-auto">
                  {filteredOptions.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-gray-500">
                      {searchTerm ? 'No options found' : 'No options available'}
                    </div>
                  ) : (
                    filteredOptions.map((option, index) => (
                      <div
                        key={option.value}
                        onClick={() => handleOptionSelect(option)}
                        className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-100 ${
                          index === selectedIndex ? 'bg-blue-200 text-blue-900' :
                          option.value === value ? 'bg-indigo-50 text-indigo-600' : 'text-gray-900'
                        }`}
                      >
                        {option.label}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600">
          Error loading options: {error}
        </p>
      )}

      {showDebugInfo && debugInfo && (
        <div className="mt-2 p-2 bg-gray-100 rounded text-xs">
          <strong>Debug Info:</strong>
          <br />
          Field: {fieldName}
          <br />
          Parent: {parentFieldName} = "{parentValue}"
          <br />
          Has Relationships: {hasRelationships ? 'Yes' : 'No'}
          <br />
          Options Count: {options.length}
          <br />
          Total Relationships: {debugInfo.relationshipCount}
        </div>
      )}
    </div>
  );
};

export default RelationshipFilteredDropdown;
