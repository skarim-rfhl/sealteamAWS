/**
 * @file schemaHelpers.js - Auto-generate forms, tables, API calls from schema
 * @purpose Read schema.config.js and automatically build UI components and logic
 * 
 * @description
 * This utility reads your schema definition and automatically generates:
 * - Form fields (with proper input types)
 * - Table columns
 * - OData queries
 * - Validation rules
 * - Empty form data
 * 
 * **NO CODE CHANGES NEEDED** when adding/removing/changing fields - just update schema!
 * 
 * @usage
 * import { generateFormFields, generateTableColumns, getFieldByName } from '../utils/schemaHelpers.js';
 * 
 * // Auto-generate form fields
 * const formFields = generateFormFields('staffEntry');
 * 
 * // Auto-generate table columns
 * const columns = generateTableColumns('staffEntry');
 * 
 * @see configs/schema.config.js - Schema definitions
 */

import schema, { FieldTypes } from '../../configs/schema.config.js';

// ============================================================================
// FIELD LOOKUP HELPERS
// ============================================================================

/**
 * Get table schema by name
 * @param {string} tableName - Table name ('staffEntry', 'staffManagement', etc.)
 * @returns {Object} Table schema
 */
export function getTable(tableName) {
  return schema.tables[tableName];
}

/**
 * Get field definition by name
 * @param {string} tableName - Table name
 * @param {string} fieldName - Field name
 * @returns {Object} Field definition
 */
export function getField(tableName, fieldName) {
  const table = getTable(tableName);
  if (!table) return null;
  return table.fields.find(f => f.name === fieldName);
}

/**
 * Get all fields for a table
 * @param {string} tableName - Table name
 * @param {Object} options - Filter options
 * @returns {Array} Field definitions
 */
export function getFields(tableName, options = {}) {
  const table = getTable(tableName);
  if (!table) return [];
  
  let fields = [...table.fields];
  
  // Filter by showInForm, showInTable, showInFilter
  if (options.showInForm) {
    fields = fields.filter(f => f.showInForm);
  }
  if (options.showInTable) {
    fields = fields.filter(f => f.showInTable);
  }
  if (options.showInFilter) {
    fields = fields.filter(f => f.showInFilter);
  }
  
  // Sort by order
  fields.sort((a, b) => (a.order || 999) - (b.order || 999));
  
  return fields;
}

/**
 * Get logical field names (for OData queries)
 * @param {string} tableName - Table name
 * @returns {Array<string>} Array of logical field names
 */
export function getLogicalFieldNames(tableName) {
  const fields = getFields(tableName);
  return fields.map(f => f.logicalName);
}

// ============================================================================
// FORM GENERATION
// ============================================================================

/**
 * Generate form field configurations from schema
 * @param {string} tableName - Table name
 * @returns {Array} Form field configurations
 * 
 * @example
 * const formFields = generateFormFields('staffEntry');
 * // Returns: [
 * //   { name: 'name', type: 'text', label: 'Entry Name', required: true, ... },
 * //   { name: 'date', type: 'date', label: 'Date', required: true, ... },
 * //   { name: 'amount', type: 'currency', label: 'Amount', ... }
 * // ]
 */
export function generateFormFields(tableName) {
  const fields = getFields(tableName, { showInForm: true });
  
  return fields.map(field => ({
    name: field.name,
    logicalName: field.logicalName,
    label: field.displayName,
    type: getInputType(field.type),
    required: field.required || false,
    maxLength: field.maxLength,
    min: field.min,
    max: field.max,
    precision: field.precision,
    targetTable: field.targetTable,
    targetField: field.targetField,
    order: field.order,
    placeholder: `Enter ${field.displayName}`,
  }));
}

/**
 * Map Dataverse field type to HTML input type
 * @param {string} fieldType - Dataverse field type
 * @returns {string} HTML input type
 */
function getInputType(fieldType) {
  const typeMap = {
    [FieldTypes.TEXT]: 'text',
    [FieldTypes.TEXT_MULTI]: 'textarea',
    [FieldTypes.NUMBER]: 'number',
    [FieldTypes.DECIMAL]: 'number',
    [FieldTypes.CURRENCY]: 'currency',
    [FieldTypes.DATE]: 'date',
    [FieldTypes.DATETIME]: 'datetime-local',
    [FieldTypes.CHOICE]: 'select',
    [FieldTypes.CHOICE_MULTI]: 'multiselect',
    [FieldTypes.LOOKUP]: 'lookup',
    [FieldTypes.BOOLEAN]: 'checkbox',
    [FieldTypes.FILE]: 'file',
    [FieldTypes.EMAIL]: 'email',
    [FieldTypes.PHONE]: 'tel',
    [FieldTypes.URL]: 'url',
  };
  
  return typeMap[fieldType] || 'text';
}

/**
 * Create empty form data from schema
 * @param {string} tableName - Table name
 * @returns {Object} Empty form data object
 * 
 * @example
 * const formData = createEmptyFormData('staffEntry');
 * // Returns: { name: '', date: '', territory: '', amount: 0, ... }
 */
export function createEmptyFormData(tableName) {
  const fields = getFields(tableName, { showInForm: true });
  const formData = {};
  
  fields.forEach(field => {
    switch (field.type) {
      case FieldTypes.TEXT:
      case FieldTypes.TEXT_MULTI:
      case FieldTypes.EMAIL:
      case FieldTypes.PHONE:
      case FieldTypes.URL:
        formData[field.name] = '';
        break;
      case FieldTypes.NUMBER:
      case FieldTypes.DECIMAL:
      case FieldTypes.CURRENCY:
        formData[field.name] = 0;
        break;
      case FieldTypes.BOOLEAN:
        formData[field.name] = false;
        break;
      case FieldTypes.DATE:
      case FieldTypes.DATETIME:
        formData[field.name] = '';
        break;
      case FieldTypes.CHOICE:
      case FieldTypes.CHOICE_MULTI:
        formData[field.name] = '';
        break;
      case FieldTypes.LOOKUP:
        formData[field.name] = null;
        break;
      default:
        formData[field.name] = null;
    }
  });
  
  return formData;
}

// ============================================================================
// TABLE GENERATION
// ============================================================================

/**
 * Generate table column configurations from schema
 * @param {string} tableName - Table name
 * @returns {Array} Table column configurations
 * 
 * @example
 * const columns = generateTableColumns('staffEntry');
 * // Auto-generates columns for all fields with showInTable: true
 */
export function generateTableColumns(tableName) {
  const fields = getFields(tableName, { showInTable: true });
  
  return fields.map(field => ({
    key: field.name,
    logicalName: field.logicalName,
    header: field.displayName,
    type: field.type,
    sortable: true,
    filterable: field.showInFilter || false,
    width: getColumnWidth(field.type),
    align: getColumnAlign(field.type),
    formatter: getColumnFormatter(field.type),
  }));
}

/**
 * Get default column width based on field type
 */
function getColumnWidth(fieldType) {
  const widthMap = {
    [FieldTypes.DATE]: '120px',
    [FieldTypes.DATETIME]: '180px',
    [FieldTypes.CURRENCY]: '120px',
    [FieldTypes.NUMBER]: '100px',
    [FieldTypes.BOOLEAN]: '80px',
    [FieldTypes.CHOICE]: '150px',
  };
  
  return widthMap[fieldType] || 'auto';
}

/**
 * Get column alignment based on field type
 */
function getColumnAlign(fieldType) {
  if ([FieldTypes.NUMBER, FieldTypes.DECIMAL, FieldTypes.CURRENCY].includes(fieldType)) {
    return 'right';
  }
  if (fieldType === FieldTypes.BOOLEAN) {
    return 'center';
  }
  return 'left';
}

/**
 * Get formatter function for column display
 */
function getColumnFormatter(fieldType) {
  return (value) => {
    if (value === null || value === undefined) return '-';
    
    switch (fieldType) {
      case FieldTypes.CURRENCY:
        return new Intl.NumberFormat('en-US', { 
          style: 'currency', 
          currency: 'USD' 
        }).format(value);
      
      case FieldTypes.DATE:
        return new Date(value).toLocaleDateString();
      
      case FieldTypes.DATETIME:
        return new Date(value).toLocaleString();
      
      case FieldTypes.BOOLEAN:
        return value ? 'Yes' : 'No';
      
      case FieldTypes.NUMBER:
      case FieldTypes.DECIMAL:
        return value.toLocaleString();
      
      default:
        return value.toString();
    }
  };
}

// ============================================================================
// ODATA QUERY GENERATION
// ============================================================================

/**
 * Generate $select string for OData query
 * @param {string} tableName - Table name
 * @returns {string} Comma-separated field list
 * 
 * @example
 * const select = generateSelectQuery('staffEntry');
 * // Returns: "sk_staff_entryid,sk_name,sk_date,sk_territory,..."
 */
export function generateSelectQuery(tableName) {
  const fields = getLogicalFieldNames(tableName);
  return fields.join(',');
}

/**
 * Generate $filter string for OData query
 * @param {string} tableName - Table name
 * @param {Object} filters - Filter object { fieldName: value }
 * @returns {string} OData filter string
 * 
 * @example
 * const filter = generateFilterQuery('staffEntry', { 
 *   territory: 'East', 
 *   status: 'Completed' 
 * });
 * // Returns: "sk_territory eq 'East' and sk_reportfacilitystatus eq 'Completed'"
 */
export function generateFilterQuery(tableName, filters) {
  const filterClauses = [];
  
  Object.entries(filters).forEach(([fieldName, value]) => {
    if (!value) return; // Skip empty filters
    
    const field = getField(tableName, fieldName);
    if (!field) return;
    
    const logicalName = field.logicalName;
    
    // Build filter based on field type
    switch (field.type) {
      case FieldTypes.TEXT:
      case FieldTypes.TEXT_MULTI:
      case FieldTypes.EMAIL:
      case FieldTypes.PHONE:
        filterClauses.push(`contains(${logicalName}, '${value}')`);
        break;
      
      case FieldTypes.CHOICE:
        filterClauses.push(`${logicalName} eq '${value}'`);
        break;
      
      case FieldTypes.NUMBER:
      case FieldTypes.DECIMAL:
      case FieldTypes.CURRENCY:
        filterClauses.push(`${logicalName} eq ${value}`);
        break;
      
      case FieldTypes.DATE:
      case FieldTypes.DATETIME:
        filterClauses.push(`${logicalName} eq ${value}`);
        break;
      
      case FieldTypes.BOOLEAN:
        filterClauses.push(`${logicalName} eq ${value}`);
        break;
      
      default:
        filterClauses.push(`${logicalName} eq '${value}'`);
    }
  });
  
  return filterClauses.join(' and ');
}

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Validate field value against schema rules
 * @param {string} tableName - Table name
 * @param {string} fieldName - Field name
 * @param {any} value - Value to validate
 * @returns {Object} { valid: boolean, error: string|null }
 */
export function validateField(tableName, fieldName, value) {
  const field = getField(tableName, fieldName);
  if (!field) {
    return { valid: false, error: `Field not found: ${fieldName}` };
  }
  
  // Check required
  if (field.required && (value === null || value === undefined || value === '')) {
    return { valid: false, error: `${field.displayName} is required` };
  }
  
  // Check maxLength for text fields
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
  
  return { valid: true, error: null };
}

/**
 * Validate entire form data object
 * @param {string} tableName - Table name
 * @param {Object} formData - Form data to validate
 * @returns {Object} { valid: boolean, errors: Object }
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
// DATA TRANSFORMATION
// ============================================================================

/**
 * Convert UI form data to Dataverse format
 * @param {string} tableName - Table name
 * @param {Object} formData - UI form data (friendly names)
 * @returns {Object} Dataverse-formatted data (logical names)
 */
export function toDataverseFormat(tableName, formData) {
  const dataverseData = {};
  
  Object.entries(formData).forEach(([fieldName, value]) => {
    if (value === null || value === undefined || value === '') return;
    
    const field = getField(tableName, fieldName);
    if (!field) return;
    
    dataverseData[field.logicalName] = value;
  });
  
  return dataverseData;
}

/**
 * Convert Dataverse format to UI format
 * @param {string} tableName - Table name
 * @param {Object} dataverseData - Dataverse entity (logical names)
 * @returns {Object} UI-formatted data (friendly names)
 */
export function fromDataverseFormat(tableName, dataverseData) {
  const uiData = {};
  const fields = getFields(tableName);
  
  fields.forEach(field => {
    const value = dataverseData[field.logicalName];
    if (value !== undefined) {
      uiData[field.name] = value;
    }
  });
  
  return uiData;
}

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  // Lookup
  getTable,
  getField,
  getFields,
  getLogicalFieldNames,
  
  // Form generation
  generateFormFields,
  createEmptyFormData,
  
  // Table generation
  generateTableColumns,
  
  // Query generation
  generateSelectQuery,
  generateFilterQuery,
  
  // Validation
  validateField,
  validateFormData,
  
  // Data transformation
  toDataverseFormat,
  fromDataverseFormat,
};

