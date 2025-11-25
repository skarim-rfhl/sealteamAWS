/**
 * @file dataverse-field-types.js - Official Microsoft Dataverse column type definitions
 * @purpose Define standard Dataverse field types and conventions for consistent schema definitions
 * 
 * @description
 * This file documents the official Microsoft Dataverse column types and provides
 * constants for use in schema definitions. It serves as a reference guide for
 * building accurate Dataverse schemas.
 * 
 * **Official Dataverse Column Types:**
 * - Text (Single Line) - StringAttributeMetadata
 * - Text (Multi Line) - MemoAttributeMetadata
 * - Number (Integer) - IntegerAttributeMetadata
 * - Decimal - DecimalAttributeMetadata
 * - Currency - MoneyAttributeMetadata
 * - Date - DateTimeAttributeMetadata
 * - Choice (OptionSet) - PicklistAttributeMetadata
 * - Choice (Multi-select) - MultiSelectPicklistAttributeMetadata
 * - Lookup - LookupAttributeMetadata
 * - Boolean (Yes/No) - BooleanAttributeMetadata
 * - File - FileAttributeMetadata
 * 
 * **JavaScript Type Mapping:**
 * - Text → string
 * - Number → number (integer)
 * - Decimal → number (float)
 * - Currency → number (float, 2 decimal places)
 * - Date/DateTime → Date object or ISO string
 * - Choice → string (option label or value)
 * - Boolean → boolean
 * - Lookup → object with id and name
 * 
 * @usage
 * import { FieldTypes } from './dataverse-field-types.js';
 * 
 * // In schema definitions:
 * {
 *   name: 'customerName',
 *   type: FieldTypes.TEXT,
 *   maxLength: 200
 * }
 * 
 * @see https://learn.microsoft.com/en-us/power-apps/developer/data-platform/entity-attribute-metadata
 * @see configs/schema.config.js - Usage in schema definitions
 * @see src/utils/schemaHelpers.js - Type-based code generation
 */

// ============================================================================
// DATAVERSE FIELD TYPE CONSTANTS
// ============================================================================

export const FieldTypes = {
  // Text Fields
  TEXT: 'Text',                      // Single-line text (max 4000 chars)
  TEXT_MULTI: 'TextMulti',           // Multi-line text (max 1,048,576 chars)
  
  // Numeric Fields
  NUMBER: 'Number',                  // Integer (-2,147,483,648 to 2,147,483,647)
  DECIMAL: 'Decimal',                // Decimal number (precision and scale configurable)
  CURRENCY: 'Currency',              // Money (precision: 2 decimal places)
  
  // Date/Time Fields
  DATE: 'Date',                      // Date only (no time)
  DATETIME: 'DateTime',              // Date and time
  
  // Choice Fields
  CHOICE: 'Choice',                  // Single-select dropdown (OptionSet)
  CHOICE_MULTI: 'ChoiceMulti',       // Multi-select (MultiSelectPicklist)
  
  // Reference Fields
  LOOKUP: 'Lookup',                  // Reference to another table
  
  // Boolean Fields
  BOOLEAN: 'Boolean',                // Yes/No (Two Options)
  
  // Special Fields
  FILE: 'File',                      // File attachment
  EMAIL: 'Email',                    // Email address (validated format)
  PHONE: 'Phone',                    // Phone number
  URL: 'Url',                        // Website URL (validated format)
};

// ============================================================================
// FIELD METADATA TEMPLATES
// ============================================================================

/**
 * Standard field metadata structure for schema definitions
 */
export const FieldMetadata = {
  // Required for all fields
  name: '',                          // Friendly field name (camelCase)
  logicalName: '',                   // Dataverse logical name (lowercase, with prefix)
  displayName: '',                   // User-facing label
  type: '',                          // FieldTypes constant
  
  // Common optional properties
  required: false,                   // Is field required?
  description: '',                   // Field description (for documentation)
  
  // Type-specific properties
  maxLength: null,                   // For TEXT fields (max: 4000)
  precision: null,                   // For DECIMAL/CURRENCY (max: 10)
  scale: null,                       // For DECIMAL (max: 10)
  min: null,                         // For NUMBER fields
  max: null,                         // For NUMBER fields
  
  // Choice field properties
  options: [],                       // For CHOICE fields: [{ label, value }]
  
  // Lookup field properties
  targetTable: '',                   // For LOOKUP fields: target table name
  targetField: '',                   // For LOOKUP fields: display field
  
  // UI properties
  showInTable: true,                 // Show in data tables?
  showInForm: true,                  // Show in add/edit forms?
  showInFilter: false,               // Show in filter panels?
  order: 999,                        // Display order (lower = first)
};

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Validate field definition against Dataverse constraints
 * @param {Object} field - Field definition
 * @returns {Object} { valid: boolean, errors: Array<string> }
 */
export function validateFieldDefinition(field) {
  const errors = [];
  
  // Check required properties
  if (!field.name) errors.push('Field name is required');
  if (!field.logicalName) errors.push('Logical name is required');
  if (!field.displayName) errors.push('Display name is required');
  if (!field.type) errors.push('Field type is required');
  
  // Check logical name format (must be lowercase, alphanumeric + underscore)
  if (field.logicalName && !/^[a-z0-9_]+$/.test(field.logicalName)) {
    errors.push('Logical name must be lowercase alphanumeric with underscores only');
  }
  
  // Check logical name length (max 128 characters)
  if (field.logicalName && field.logicalName.length > 128) {
    errors.push('Logical name must be 128 characters or less');
  }
  
  // Type-specific validation
  if (field.type === FieldTypes.TEXT && field.maxLength > 4000) {
    errors.push('Text field maxLength cannot exceed 4000');
  }
  
  if (field.type === FieldTypes.DECIMAL && field.precision > 10) {
    errors.push('Decimal field precision cannot exceed 10');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

// ============================================================================
// NAMING CONVENTIONS
// ============================================================================

/**
 * Dataverse naming conventions and best practices
 */
export const NamingConventions = {
  // Prefix format
  prefixFormat: /^[a-z]{2,5}_$/,     // e.g., "sk_", "rfhl_", "atsp_"
  
  // Logical name format
  logicalNameFormat: /^[a-z0-9_]+$/, // lowercase, numbers, underscores only
  
  // Max lengths
  maxLogicalNameLength: 128,
  maxDisplayNameLength: 256,
  maxTextLength: 4000,
  maxMemoLength: 1048576,            // Multi-line text
  
  // Reserved prefixes
  reservedPrefixes: ['new_', 'cr_', 'msus_'], // Microsoft reserved
  
  /**
   * Generate logical name from friendly name and prefix
   * @param {string} friendlyName - Camel case name (e.g., 'customerName')
   * @param {string} prefix - Publisher prefix (e.g., 'sk_')
   * @returns {string} Logical name (e.g., 'sk_customername')
   */
  toLogicalName: (friendlyName, prefix) => {
    const lowercase = friendlyName
      .replace(/([A-Z])/g, '_$1')      // Insert underscore before capitals
      .toLowerCase()
      .replace(/^_/, '');              // Remove leading underscore
    return `${prefix}${lowercase}`;
  },
};

// ============================================================================
// SYSTEM FIELDS
// ============================================================================

/**
 * System fields automatically added by Dataverse (DO NOT define in schema)
 */
export const SystemFields = [
  'createdon',                       // Date record was created
  'createdby',                       // User who created record
  'modifiedon',                      // Date record was last modified
  'modifiedby',                      // User who last modified record
  'statecode',                       // Record state (Active/Inactive)
  'statuscode',                      // Status reason
  'ownerid',                         // Record owner
];

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  FieldTypes,
  FieldMetadata,
  NamingConventions,
  SystemFields,
  validateFieldDefinition,
};
