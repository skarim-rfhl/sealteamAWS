/**
 * DynamicRelationshipField Component
 * Automatically determines parent-child relationships and renders appropriate field type
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useFieldRelationships } from '../../hooks/useFieldRelationships.js';
import { useAppContext } from '../../hooks/useAppContext.js';
import RelationshipFilteredDropdown from '../RelationshipFilteredDropdown';
import SearchableDropdown from '../SearchableDropdown';
import config from '../../../configs/index.js';

const DynamicRelationshipField = ({
  fieldName,
  parentValue,
  entity = config.tables.staffEntry,
  value,
  onChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Search options...",
  className = "",
  disabled = false,
  required = false,
  label = "",
  options = [],
  variant = "default", // "default" | "excel"
  onOpen = null, // Callback when dropdown opens
  onClose = null, // Callback when dropdown closes
  forceOpen = null, // External control for dropdown state
  forceClose = false, // External signal to close dropdown
  ...props
}) => {
  
  const { getParentField, hasRelationships, loading } = useFieldRelationships();
  const { 
    getChoiceOptions, 
    choiceFieldsLoaded,
    functionChoices,
    reportFacilityTypeChoices,
    territoryChoices,
    branchChoices,
    regionChoices,
    statusChoices,
    currencyTypeChoices,
    firstTimeSubmissionChoices
  } = useAppContext();
  const [fieldOptions, setFieldOptions] = useState(options);
  const [optionsLoading, setOptionsLoading] = useState(false);
  
  // Get the parent field for this field
  const parentFieldName = getParentField(fieldName);
  const hasFieldRelationships = hasRelationships(fieldName);
  
  // Get the correct pre-loaded choice field based on field name - MEMOIZED for performance
  const preLoadedOptions = useMemo(() => {
    if (!choiceFieldsLoaded) return [];
    
    // Map field names to their corresponding choice arrays
    const fieldToChoices = {
      'sk_function': functionChoices,
      'sk_reportfacilitytype': reportFacilityTypeChoices,
      'sk_territory': territoryChoices,
      'sk_branch': branchChoices,
      'sk_region': regionChoices,
      'sk_reportfacilitystatus': statusChoices,
      'sk_currencytype': currencyTypeChoices,
      'sk_firsttimesubmissionloan': firstTimeSubmissionChoices
    };
    
    return fieldToChoices[fieldName] || [];
  }, [choiceFieldsLoaded, fieldName, functionChoices, reportFacilityTypeChoices, territoryChoices, branchChoices, regionChoices, statusChoices, currencyTypeChoices, firstTimeSubmissionChoices]);
  
  // Load choice field options when no relationships are available
  useEffect(() => {
    // Skip if this field has relationships (will be handled by RelationshipFilteredDropdown)
    if (hasFieldRelationships && parentFieldName) {
      return;
    }
    
    // If options are passed as props, use them directly (no API call needed)
    if (options && options.length > 0) {
      setFieldOptions(options);
      return;
    }
    
    // Only load options via API if no options are passed and no relationships
    if (!loading && fieldOptions.length === 0) {
      // First, try to use pre-loaded choice fields (memoized)
      if (preLoadedOptions.length > 0) {
        setFieldOptions(preLoadedOptions);
        return;
      }
      
      // Fallback to API call if pre-loaded options are not available
      const loadOptions = async () => {
        setOptionsLoading(true);
        try {
          const choiceOptions = await getChoiceOptions(fieldName, entity);
          setFieldOptions(choiceOptions);
        } catch (error) {
          console.error(`[ERROR] Error loading options for ${fieldName}:`, error);
          setFieldOptions([]);
        } finally {
          setOptionsLoading(false);
        }
      };
      loadOptions();
    }
  }, [loading, hasFieldRelationships, parentFieldName, fieldName, entity, getChoiceOptions, fieldOptions.length, preLoadedOptions, options]);
  
  // Show loading state while relationships are loading OR while choice fields are loading
  if (loading || (!choiceFieldsLoaded && !optionsLoading && fieldOptions.length === 0 && !hasFieldRelationships)) {
    // For Excel variant, show a subtle loading state
    if (variant === 'excel') {
      return (
        <div className="relative w-full h-full min-h-[80px] px-2 py-1 border-0 rounded-none shadow-none bg-transparent flex items-center">
          <span className="text-gray-400 text-sm">...</span>
        </div>
      );
    }
    
    // For default variant, show the full loading state
    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
            <span className="ml-2 text-xs text-gray-500">Loading relationships...</span>
          </label>
        )}
        <div className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-500">
          Loading field options...
        </div>
      </div>
    );
  }
  
  // Use RelationshipFilteredDropdown if this field has ANY relationships
  // (parent or child), even if parentValue is currently empty
  if (hasFieldRelationships && parentFieldName) {
    return (
      <RelationshipFilteredDropdown
        fieldName={fieldName}
        parentFieldName={parentFieldName}
        parentValue={parentValue || null} // Pass null instead of empty string
        entity={entity}
        label={label}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        disabled={disabled}
        className={className}
        variant={variant}
        onOpen={onOpen}
        onClose={onClose}
        forceOpen={forceOpen}
        forceClose={forceClose}
        options={options} // Explicitly pass pre-loaded options
        {...props}
      />
    );
  }
  
  // If no parent relationship, use regular SearchableDropdown
  return (
    <SearchableDropdown
      label={label}
      required={required}
      options={fieldOptions}
      value={value}
      onChange={onChange}
      placeholder={optionsLoading ? "Loading options..." : placeholder}
      disabled={disabled || optionsLoading}
      className={className}
      searchPlaceholder={searchPlaceholder}
      name={fieldName}
      variant={variant}
      onOpen={onOpen}
      onClose={onClose}
      forceOpen={forceOpen}
      forceClose={forceClose}
      {...props}
    />
  );
};

export default DynamicRelationshipField;
