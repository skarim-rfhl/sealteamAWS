/**
 * @file fieldHelpers.js - Modular field access utilities
 * @purpose Provide type-safe, error-resistant field access throughout the application
 * 
 * @description
 * This utility module provides helper functions and constants for accessing Dataverse
 * fields in a type-safe, configuration-driven manner. Instead of hardcoding field names
 * like `entry.sk_staffname`, use `getField(entry, F.staffEntry.staffName)`.
 * 
 * **Benefits:**
 * - [SUCCESS] Type safety: Catch field name errors at development time
 * - [SUCCESS] Autocomplete: IDE suggests available fields
 * - [SUCCESS] Centralized: Change field names in one place
 * - [SUCCESS] Config-driven: Automatically updates when PREFIX changes
 * - [SUCCESS] Error handling: Gracefully handles missing fields
 * 
 * @usage
 * import { F, getField, setField, createFormData } from '../utils/fieldHelpers.js';
 * 
 * // Get field value
 * const staffName = getField(entry, F.staffEntry.staffName);
 * 
 * // Set field value
 * const data = setField({}, F.staffEntry.date, '2025-10-09');
 * 
 * // Create empty form
 * const formData = createFormData('staffEntry');
 * 
 * @see configs/app.config.complete.js - Complete field definitions
 * @see docs/guides/technical/config-driven.md - Configuration guide
 */

import config, { fieldMetadata } from '../../configs/index.js';

// ============================================================================
// FIELD NAME CONSTANTS (F)
// ============================================================================

/**
 * F - Field name constants for type-safe access
 * Use these constants instead of hardcoding field names
 * 
 * @example
 * // [ERROR] BAD (hardcoded):
 * const name = entry.sk_staffname;
 * 
 * // [SUCCESS] GOOD (config-driven):
 * const name = getField(entry, F.staffEntry.staffName);
 */
export const F = {
  staffEntry: {},
  staffManagement: {},
  auditTrail: {},
};

// Populate F object with logical field names from modular config
Object.keys(fieldMetadata).forEach(tableName => {
  Object.keys(fieldMetadata[tableName]).forEach(fieldName => {
    F[tableName][fieldName] = fieldMetadata[tableName][fieldName].logicalName;
  });
});

// ============================================================================
// TABLE NAME CONSTANTS (T)
// ============================================================================

/**
 * T - Table name constants
 * 
 * @example
 * // [ERROR] BAD:
 * await webApi.retrieveMultipleRecords(config.tables.staffEntry, ...);
 * 
 * // [SUCCESS] GOOD:
 * await webApi.retrieveMultipleRecords(T.staffEntry, ...);
 */
export const T = {
  staffEntry: config.tables.staffEntry,
  staffManagement: config.tables.staffManagement,
  auditTrail: config.tables.auditTrail,
};

// ============================================================================
// FIELD ACCESS HELPERS
// ============================================================================

/**
 * Get field value from an entity
 * Safely retrieve field values with fallback
 * 
 * @param {Object} entity - Dataverse entity object
 * @param {string} fieldName - Logical field name (use F constants)
 * @param {any} defaultValue - Default value if field is missing (default: null)
 * @returns {any} Field value or default
 * 
 * @example
 * const staffName = getField(entry, F.staffEntry.staffName, 'Unknown');
 * const amount = getField(entry, F.staffEntry.amount, 0);
 */
export function getField(entity, fieldName, defaultValue = null) {
  if (!entity || !fieldName) return defaultValue;
  
  try {
    const value = entity[fieldName];
    return value !== undefined && value !== null ? value : defaultValue;
  } catch (error) {
    console.warn(`[WARNING] Error getting field ${fieldName}:`, error);
    return defaultValue;
  }
}

/**
 * Get field value or throw error if missing
 * Use for required fields that must be present
 * 
 * @param {Object} entity - Dataverse entity object
 * @param {string} fieldName - Logical field name
 * @param {string} friendlyName - Human-readable field name for error messages
 * @returns {any} Field value
 * @throws {Error} If field is missing or null
 * 
 * @example
 * const id = getFieldOrThrow(entry, F.staffEntry.id, 'Entry ID');
 */
export function getFieldOrThrow(entity, fieldName, friendlyName = fieldName) {
  const value = getField(entity, fieldName);
  if (value === null || value === undefined) {
    throw new Error(`Required field missing: ${friendlyName} (${fieldName})`);
  }
  return value;
}

/**
 * Set field value in an object
 * Immutably set field values (returns new object)
 * 
 * @param {Object} entity - Target object
 * @param {string} fieldName - Logical field name
 * @param {any} value - Value to set
 * @returns {Object} New object with updated field
 * 
 * @example
 * const updatedData = setField(formData, F.staffEntry.date, '2025-10-09');
 */
export function setField(entity, fieldName, value) {
  return {
    ...entity,
    [fieldName]: value
  };
}

/**
 * Set multiple fields at once
 * 
 * @param {Object} entity - Target object
 * @param {Object} fieldValues - Object mapping field names to values
 * @returns {Object} New object with updated fields
 * 
 * @example
 * const updatedData = setFields(formData, {
 *   [F.staffEntry.date]: '2025-10-09',
 *   [F.staffEntry.amount]: 5000,
 *   [F.staffEntry.customerName]: 'John Doe'
 * });
 */
export function setFields(entity, fieldValues) {
  return {
    ...entity,
    ...fieldValues
  };
}

/**
 * Check if entity has a field
 * 
 * @param {Object} entity - Entity object
 * @param {string} fieldName - Logical field name
 * @returns {boolean} Does field exist and have a value?
 */
export function hasField(entity, fieldName) {
  if (!entity || !fieldName) return false;
  const value = entity[fieldName];
  return value !== undefined && value !== null && value !== '';
}

// ============================================================================
// FORM DATA HELPERS
// ============================================================================

/**
 * Create empty form data for a table
 * 
 * @param {string} tableName - Table name ('staffEntry', 'staffManagement', etc.)
 * @returns {Object} Empty form data object
 * 
 * @example
 * const formData = createFormData('staffEntry');
 * // Returns: { name: '', date: '', territory: '', ... }
 */
export function createFormData(tableName) {
  return config.createEmptyFormData(tableName);
}

/**
 * Convert UI form data to Dataverse format
 * Maps friendly field names to logical names
 * 
 * @param {Object} formData - UI form data (friendly names)
 * @param {string} tableName - Table name
 * @returns {Object} Dataverse-formatted data (logical names)
 * 
 * @example
 * const uiData = { name: 'Test', date: '2025-10-09', amount: 1000 };
 * const dvData = toDataverseFormat(uiData, 'staffEntry');
 * // Returns: { sk_name: 'Test', sk_date: '2025-10-09', sk_amount: 1000 }
 */
export function toDataverseFormat(formData, tableName) {
  const dataverseData = {};
  
  Object.entries(formData).forEach(([friendlyName, value]) => {
    // Skip empty/null values
    if (value === null || value === undefined || value === '') return;
    
    // Get logical field name
    const logicalName = config.getFieldName(tableName, friendlyName);
    if (logicalName) {
      dataverseData[logicalName] = value;
    }
  });
  
  return dataverseData;
}

/**
 * Convert Dataverse format to UI format
 * Maps logical names to friendly field names
 * 
 * @param {Object} dataverseData - Dataverse entity (logical names)
 * @param {string} tableName - Table name
 * @returns {Object} UI-formatted data (friendly names)
 * 
 * @example
 * const dvData = { sk_name: 'Test', sk_date: '2025-10-09', sk_amount: 1000 };
 * const uiData = fromDataverseFormat(dvData, 'staffEntry');
 * // Returns: { name: 'Test', date: '2025-10-09', amount: 1000 }
 */
export function fromDataverseFormat(dataverseData, tableName) {
  const uiData = {};
  const fields = config.fields[tableName];
  
  if (!fields) return {};
  
  Object.entries(fields).forEach(([friendlyName, fieldDef]) => {
    const logicalName = fieldDef.logicalName;
    if (dataverseData[logicalName] !== undefined) {
      uiData[friendlyName] = dataverseData[logicalName];
    }
  });
  
  return uiData;
}

// ============================================================================
// ODATA QUERY HELPERS
// ============================================================================

/**
 * Get $select string for OData query
 * 
 * @param {string} tableName - Table name
 * @param {boolean} includeSystem - Include system fields? (default: true)
 * @returns {string} Comma-separated field list
 * 
 * @example
 * const selectFields = getSelectFields('staffEntry');
 * const query = `?$select=${selectFields}&$orderby=sk_date desc`;
 */
export function getSelectFields(tableName, includeSystem = true) {
  return config.getSelectFields(tableName, includeSystem);
}

/**
 * Build OData filter string
 * 
 * @param {string} tableName - Table name
 * @param {string} fieldName - Friendly field name
 * @param {string} operator - Operator ('eq', 'ne', 'contains', 'ge', 'le', etc.)
 * @param {any} value - Filter value
 * @returns {string} OData filter string
 * 
 * @example
 * const filter = buildFilter('staffEntry', 'territory', 'eq', 'East');
 * // Returns: "sk_territory eq 'East'"
 */
export function buildFilter(tableName, fieldName, operator, value) {
  const logicalName = config.getFieldName(tableName, fieldName);
  if (!logicalName) return '';
  
  // Format value based on type
  const fieldType = config.getFieldType(tableName, fieldName);
  let formattedValue = value;
  
  if (typeof value === 'string' && !['contains', 'startswith', 'endswith'].includes(operator)) {
    formattedValue = `'${value}'`;
  }
  
  if (operator === 'contains') {
    return `contains(${logicalName}, '${value}')`;
  }
  
  return `${logicalName} ${operator} ${formattedValue}`;
}

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Validate field value against Dataverse constraints
 * 
 * @param {string} tableName - Table name
 * @param {string} fieldName - Friendly field name
 * @param {any} value - Value to validate
 * @returns {Object} { valid: boolean, error: string|null }
 * 
 * @example
 * const result = validateField('staffEntry', 'customerName', 'John Doe');
 * if (!result.valid) {
 *   console.error(result.error);
 * }
 */
export function validateField(tableName, fieldName, value) {
  const field = config.fields[tableName]?.[fieldName];
  if (!field) {
    return { valid: false, error: `Field not found: ${tableName}.${fieldName}` };
  }
  
  // Check required
  if (field.required && (value === null || value === undefined || value === '')) {
    return { valid: false, error: `${field.displayName} is required` };
  }
  
  // Check max length for text fields
  if (field.maxLength && typeof value === 'string' && value.length > field.maxLength) {
    return { valid: false, error: `${field.displayName} must be ${field.maxLength} characters or less` };
  }
  
  // Check number ranges
  if (typeof value === 'number') {
    if (field.min !== undefined && value < field.min) {
      return { valid: false, error: `${field.displayName} must be at least ${field.min}` };
    }
    if (field.max !== undefined && value > field.max) {
      return { valid: false, error: `${field.displayName} must be at most ${field.max}` };
    }
  }
  
  // Check validation regex
  if (field.validation && typeof value === 'string' && !field.validation.test(value)) {
    return { valid: false, error: `${field.displayName} format is invalid` };
  }
  
  return { valid: true, error: null };
}

/**
 * Validate entire form data object
 * 
 * @param {string} tableName - Table name
 * @param {Object} formData - Form data to validate
 * @returns {Object} { valid: boolean, errors: Object }
 * 
 * @example
 * const result = validateFormData('staffEntry', formData);
 * if (!result.valid) {
 *   Object.entries(result.errors).forEach(([field, error]) => {
 *     console.error(`${field}: ${error}`);
 *   });
 * }
 */
export function validateFormData(tableName, formData) {
  const errors = {};
  let valid = true;
  
  Object.entries(formData).forEach(([fieldName, value]) => {
    const result = validateField(tableName, fieldName, value);
    if (!result.valid) {
      errors[fieldName] = result.error;
      valid = false;
    }
  });
  
  return { valid, errors };
}

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  // Constants
  F,
  T,
  
  // Field access
  getField,
  getFieldOrThrow,
  setField,
  setFields,
  hasField,
  
  // Form data
  createFormData,
  toDataverseFormat,
  fromDataverseFormat,
  
  // OData
  getSelectFields,
  buildFilter,
  
  // Validation
  validateField,
  validateFormData,
};

