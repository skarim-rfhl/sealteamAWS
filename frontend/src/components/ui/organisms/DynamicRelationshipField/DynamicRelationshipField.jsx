/**
 * DynamicRelationshipField Component
 * Automatically determines parent-child relationships and renders appropriate field type
 */

import React, { useState, useEffect } from 'react';
import { useFieldRelationships } from '../hooks/useFieldRelationships.js';
import { useAppContext } from '../hooks/useAppContext.js';
import RelationshipFilteredDropdown from './RelationshipFilteredDropdown.jsx';
import SearchableDropdown from './SearchableDropdown.jsx';
import config from '../../configs/index.js';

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
  ...props
}) => {
  const { getParentField, hasRelationships, loading } = useFieldRelationships();
  const { getChoiceOptions } = useAppContext();
  const [fieldOptions, setFieldOptions] = useState(options);
  const [optionsLoading, setOptionsLoading] = useState(false);
  
  // Get the parent field for this field
  const parentFieldName = getParentField(fieldName);
  const isFiltered = hasRelationships(fieldName) && parentFieldName && parentValue;
  
  console.log(`[DEBUG] DynamicRelationshipField ${fieldName}:`, {
    parentFieldName,
    parentValue,
    hasRelationships: hasRelationships(fieldName),
    isFiltered,
    loading,
    fieldOptionsCount: fieldOptions.length
  });

  // Load choice field options when no relationships are available
  useEffect(() => {
    if (!loading && !isFiltered && fieldOptions.length === 0) {
      const loadOptions = async () => {
        setOptionsLoading(true);
        try {
          console.log(`[DEBUG] Loading options for ${fieldName} (no relationships)`);
          const choiceOptions = await getChoiceOptions(fieldName, entity);
          setFieldOptions(choiceOptions);
          console.log(`[DEBUG] Loaded ${choiceOptions.length} options for ${fieldName}`);
        } catch (error) {
          console.error(`[ERROR] Error loading options for ${fieldName}:`, error);
          setFieldOptions([]);
        } finally {
          setOptionsLoading(false);
        }
      };
      loadOptions();
    }
  }, [loading, isFiltered, fieldName, entity, getChoiceOptions, fieldOptions.length]);
  
  // Show loading state while relationships are loading
  if (loading) {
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
  
  // If this field has a parent relationship, use RelationshipFilteredDropdown
  if (isFiltered) {
    return (
      <RelationshipFilteredDropdown
        fieldName={fieldName}
        parentFieldName={parentFieldName}
        parentValue={parentValue}
        entity={entity}
        label={label}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        disabled={disabled}
        className={className}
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
      {...props}
    />
  );
};

export default DynamicRelationshipField;
