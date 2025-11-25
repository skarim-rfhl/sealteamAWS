/**
 * RelationshipFilteredDropdown Component
 * A dropdown that automatically filters options based on parent field selections
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRelationshipFiltering } from '../hooks/useRelationshipFiltering.js';
import { useAppContext } from '../hooks/useAppContext.js';
import { relationshipFilteringService } from '../services/RelationshipFilteringService.js';
import config from '../../../../../configs/index.js';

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
  showDebugInfo = false
}) => {
  const {
    getFilteredChoiceOptions,
    hasFieldRelationships,
    loading,
    error
  } = useRelationshipFiltering();

  const [options, setOptions] = useState([]);
  const [hasRelationships, setHasRelationships] = useState(false);
  const [debugInfo, setDebugInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [justOpened, setJustOpened] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState([]);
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

  // Load filtered options when parent value changes
  useEffect(() => {
    let isMounted = true; // Flag to prevent state updates if component unmounts
    
    const loadOptions = async () => {
      if (!fieldName || !isMounted) return;

      setIsLoading(true);
      
      try {
        // Check if this field has relationships
        const hasRel = await hasFieldRelationships(fieldName);
        if (!isMounted) return;
        
        setHasRelationships(hasRel);

        if (hasRel && parentFieldName && parentValue) {
          // Get filtered options
          console.log(`[LINK] Filtering ${fieldName} based on ${parentFieldName}="${parentValue}"`);
          const filteredOptions = await getFilteredChoiceOptions(
            fieldName,
            parentFieldName,
            parentValue,
            entity
          );
          if (!isMounted) return;
          
          console.log(`[LINK] Filtered options for ${fieldName}:`, filteredOptions.length, 'options');
          setOptions(filteredOptions);
        } else {
          // Get all options (no filtering)
          console.log(`[LINK] No filtering for ${fieldName} - hasRel:${hasRel}, parentFieldName:${parentFieldName}, parentValue:${parentValue}`);
          const allOptions = await getChoiceOptions(fieldName, entity);
          if (!isMounted) return;
          
          console.log(`[LINK] All options for ${fieldName}:`, allOptions.length, 'options');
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
  }, [fieldName, parentFieldName, parentValue, entity]); // Removed function dependencies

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
      const singleOption = options[0];
      console.log(`[REFRESH] Auto-populating ${fieldName} with single option:`, singleOption.label);
      onChange(singleOption.value);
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
  }, [searchTerm, options]);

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
      console.log(`[DEBUG] RelationshipFilteredDropdown toggle: ${fieldName} - isOpen: ${isOpen} -> ${!isOpen}`);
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

  const handleOptionSelect = (option) => {
    onChange(option.value || option.label);
    setIsOpen(false);
    setSearchTerm('');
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

  const baseClassName = `relative w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${disabled || loading ? 'bg-gray-100 cursor-not-allowed' : 'cursor-pointer'} ${className}`;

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
          onKeyDown={handleKeyDown}
          tabIndex={0}
          className={baseClassName}
        >
          <span className="block truncate">
            {displayValue || (loading ? 'Loading options...' : placeholder)}
          </span>
          
          {/* Dropdown arrow */}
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
                filteredOptions.map((option) => (
                  <div
                    key={option.value}
                    onClick={() => handleOptionSelect(option)}
                    className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-100 ${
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
