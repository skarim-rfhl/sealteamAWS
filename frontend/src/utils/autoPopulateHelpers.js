/**
 * @file autoPopulateHelpers.js - Auto-populate field utilities
 * @purpose Provide reusable logic for auto-populating form fields based on business rules
 *
 * @description
 * This module centralizes auto-populate logic to eliminate code duplication between
 * AddEntry.jsx and EditEntry.jsx. Business rules for when and how to auto-populate
 * fields are defined in config, making them easy to customize per application.
 *
 * **Key Functions:**
 * - shouldAutoPopulate(): Check if auto-populate should trigger
 * - autoPopulateFields(): Apply auto-populate rules to form data
 * - getAutoPopulateValue(): Get value for auto-populate (current time, date, etc.)
 *
 * **Configuration-Driven:**
 * Uses config.autoPopulateRules for trigger conditions and field mappings.
 * Can be customized per deployment without code changes.
 *
 * @usage
 * import { autoPopulateFields } from '../utils/autoPopulateHelpers.js';
 * 
 * // In useEffect when trigger field changes
 * useEffect(() => {
 *   autoPopulateFields(formData, setFormData);
 * }, [formData.function]);
 *
 * @example
 * // LDC Portal: Auto-populate inbox time/date when function = "Loan Funding"
 * // ATS Portal: Auto-populate received time/date when function = "Application Processing"
 * // HR Portal: Disabled (no auto-populate rules)
 *
 * @see configs/app.config.js - Auto-populate rule definitions
 * @see src/pages/AddEntry.jsx - Consumer
 * @see src/pages/EditEntry.jsx - Consumer
 * @see docs/guides/technical/config-driven.md - Configuration guide
 * 
 * @author RFHL Development Team
 * @version 1.0.0
 * @created October 10, 2025
 */

import config from '../../configs/index.js';

// ============================================================================
// AUTO-POPULATE VALUE GENERATORS
// ============================================================================

/**
 * Get value for auto-populate based on value type
 * @param {string} valueType - Type of value ('currentTime', 'currentDate', 'currentDateTime', or literal value)
 * @returns {string|number|null} Generated value
 * 
 * @description
 * Generates values for auto-populate fields based on type:
 * - 'currentTime': Current time in HH:MM format (24-hour)
 * - 'currentDate': Current date in YYYY-MM-DD format
 * - 'currentDateTime': Current datetime in YYYY-MM-DDTHH:MM format
 * - Any other string: Returns the literal value
 * 
 * @example
 * getAutoPopulateValue('currentTime'); // "14:30"
 * getAutoPopulateValue('currentDate'); // "2025-10-10"
 * getAutoPopulateValue('currentDateTime'); // "2025-10-10T14:30"
 * getAutoPopulateValue('default value'); // "default value"
 */
function getAutoPopulateValue(valueType) {
  const now = new Date();
  
  switch (valueType) {
    case 'currentTime':
      return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    case 'currentDate':
      return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`;
    
    case 'currentDateTime':
      return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}T${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    default:
      // Return literal value if not a special type
      return valueType;
  }
}

// ============================================================================
// TRIGGER CHECKING
// ============================================================================

/**
 * Check if auto-populate should trigger based on current form data
 * @param {Object} formData - Current form data
 * @param {Object} rule - Auto-populate rule from config
 * @returns {boolean} Should auto-populate trigger?
 * 
 * @description
 * Checks if the trigger condition is met for a given rule.
 * Supports:
 * - Single value match: triggerValues = ['Loan Funding']
 * - Multiple value match: triggerValues = ['Loan Funding', 'Equipment Financing']
 * - Case-insensitive matching
 * 
 * @example
 * const rule = {
 *   triggerField: 'function',
 *   triggerValues: ['Loan Funding']
 * };
 * shouldTriggerRule(formData, rule); // true if formData.function === 'Loan Funding'
 */
function shouldTriggerRule(formData, rule) {
  const triggerFieldValue = formData[rule.triggerField];
  
  // No value in trigger field = no trigger
  if (!triggerFieldValue) {
    return false;
  }
  
  // Check if current value matches any trigger value (case-insensitive)
  return rule.triggerValues.some(triggerValue => 
    String(triggerFieldValue).toLowerCase() === String(triggerValue).toLowerCase()
  );
}

// ============================================================================
// MAIN AUTO-POPULATE FUNCTION
// ============================================================================

/**
 * Auto-populate form fields based on configuration rules
 * @param {Object} formData - Current form data
 * @param {Function} setFormData - Form data setter function
 * @param {Object} options - Additional options
 * @param {boolean} options.debug - Enable debug logging
 * @returns {Object} Result object with populated fields
 * 
 * @description
 * Main function that applies all auto-populate rules from config.
 * For each rule:
 * 1. Checks if trigger condition is met
 * 2. Checks which fields need populating (empty fields only)
 * 3. Generates appropriate values
 * 4. Updates form data with new values
 * 
 * Only populates fields that are currently empty to avoid overwriting user input.
 * 
 * @example
 * // In AddEntry or EditEntry useEffect:
 * useEffect(() => {
 *   autoPopulateFields(formData, setFormData, { debug: true });
 * }, [formData.function]); // Trigger when function field changes
 * 
 * @example
 * // Manual invocation:
 * const result = autoPopulateFields(formData, setFormData);
 * console.log('Populated fields:', result.populatedFields);
 */
export function autoPopulateFields(formData, setFormData, options = {}) {
  const { debug = false } = options;
  
  // Check if auto-populate is enabled in config
  if (!config.autoPopulateRules?.enabled) {
    if (debug) console.log('[FIX] Auto-populate disabled in configuration');
    return { populatedFields: [], triggered: false };
  }
  
  const rules = config.autoPopulateRules?.rules || [];
  if (rules.length === 0) {
    if (debug) console.log('[FIX] No auto-populate rules configured');
    return { populatedFields: [], triggered: false };
  }
  
  let anyTriggered = false;
  const allPopulatedFields = [];
  
  // Process each rule
  for (const rule of rules) {
    if (!rule.enabled) {
      if (debug) console.log(`[FIX] Rule "${rule.name}" is disabled, skipping`);
      continue;
    }
    
    // Check if this rule should trigger
    const shouldTrigger = shouldTriggerRule(formData, rule);
    
    if (!shouldTrigger) {
      if (debug) {
        console.log(`[FIX] Rule "${rule.name}" did not trigger`, {
          triggerField: rule.triggerField,
          currentValue: formData[rule.triggerField],
          expectedValues: rule.triggerValues
        });
      }
      continue;
    }
    
    if (debug) {
      console.log(`[SUCCESS] Rule "${rule.name}" triggered!`, {
        triggerField: rule.triggerField,
        currentValue: formData[rule.triggerField]
      });
    }
    
    anyTriggered = true;
    
    // Collect fields to populate
    const updates = {};
    const populatedFields = [];
    
    rule.fieldsToPopulate.forEach(({ field, value }) => {
      // Only populate if field is currently empty
      if (!formData[field]) {
        const generatedValue = getAutoPopulateValue(value);
        updates[field] = generatedValue;
        populatedFields.push({ field, value: generatedValue });
        
        if (debug) {
          console.log(`[FIX] Auto-populating "${field}" with "${generatedValue}"`);
        }
      } else if (debug) {
        console.log(`⏭️  Skipping "${field}" - already has value:`, formData[field]);
      }
    });
    
    // Apply updates if any
    if (Object.keys(updates).length > 0) {
      setFormData(prev => ({ ...prev, ...updates }));
      allPopulatedFields.push(...populatedFields);
      
      if (debug) {
        console.log(`[SUCCESS] Auto-populated ${Object.keys(updates).length} field(s)`, updates);
      }
    }
  }
  
  return {
    populatedFields: allPopulatedFields,
    triggered: anyTriggered
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if a specific field should auto-populate for current form data
 * @param {Object} formData - Current form data
 * @param {string} fieldName - Field name to check
 * @returns {boolean} Should this field auto-populate?
 * 
 * @example
 * if (shouldFieldAutoPopulate(formData, 'inboxTime')) {
 *   console.log('Inbox time will auto-populate');
 * }
 */
export function shouldFieldAutoPopulate(formData, fieldName) {
  if (!config.autoPopulateRules?.enabled) return false;
  
  const rules = config.autoPopulateRules?.rules || [];
  
  return rules.some(rule => {
    if (!rule.enabled) return false;
    if (!shouldTriggerRule(formData, rule)) return false;
    
    return rule.fieldsToPopulate.some(f => f.field === fieldName);
  });
}

/**
 * Get list of all fields that will auto-populate for current form data
 * @param {Object} formData - Current form data
 * @returns {Array<string>} Array of field names that will auto-populate
 * 
 * @example
 * const autoFields = getAutoPopulateFieldList(formData);
 * console.log('These fields will auto-populate:', autoFields);
 */
export function getAutoPopulateFieldList(formData) {
  if (!config.autoPopulateRules?.enabled) return [];
  
  const rules = config.autoPopulateRules?.rules || [];
  const fieldSet = new Set();
  
  rules.forEach(rule => {
    if (!rule.enabled) return;
    if (!shouldTriggerRule(formData, rule)) return;
    
    rule.fieldsToPopulate.forEach(({ field }) => {
      fieldSet.add(field);
    });
  });
  
  return Array.from(fieldSet);
}

/**
 * Get active rule name for current form data (for UI display)
 * @param {Object} formData - Current form data
 * @returns {string|null} Active rule name or null
 * 
 * @example
 * const ruleName = getActiveRuleName(formData);
 * if (ruleName) {
 *   console.log(`Active rule: ${ruleName}`);
 * }
 */
export function getActiveRuleName(formData) {
  if (!config.autoPopulateRules?.enabled) return null;
  
  const rules = config.autoPopulateRules?.rules || [];
  
  for (const rule of rules) {
    if (rule.enabled && shouldTriggerRule(formData, rule)) {
      return rule.name;
    }
  }
  
  return null;
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  autoPopulateFields,
  shouldFieldAutoPopulate,
  getAutoPopulateFieldList,
  getActiveRuleName
};


