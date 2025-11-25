/**
 * @file validator.js - Configuration validator
 * @purpose Validate all configs for correctness
 */

import config from '../index.js';

/**
 * Validate complete configuration
 * @returns {Object} { valid: boolean, errors: string[], warnings: string[] }
 */
export function validateConfig() {
  const errors = [];
  const warnings = [];
  
  // Validate core identity
  if (!config.prefix) errors.push('identity.prefix is required');
  if (!config.appName) errors.push('identity.appName is required');
  if (!/^[a-z]{2,5}_$/.test(config.prefix)) {
    errors.push('identity.prefix format: 2-5 lowercase letters + underscore');
  }
  
  // Validate tables
  if (!config.tables || Object.keys(config.tables).length === 0) {
    errors.push('At least one table is required');
  }
  
  // Validate fields
  if (!config.fields || Object.keys(config.fields).length === 0) {
    errors.push('Fields configuration is required');
  }
  
  // Validate RBAC if enabled
  if (config.features.rbac) {
    if (!config.rbac.adminRoles || config.rbac.adminRoles.length === 0) {
      warnings.push('RBAC enabled but no admin roles defined');
    }
  }
  
  // Validate audit if enabled
  if (config.features.audit) {
    if (!config.audit.auditTableName) {
      errors.push('Audit enabled but auditTableName not defined');
    }
  }
  
  // Validate colors
  if (!config.colors.primary) {
    errors.push('colors.primary is required');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Log validation results
 */
export function logValidation() {
  const result = validateConfig();
  
  console.log('\n🧪 Configuration Validation');
  console.log('─'.repeat(60));
  
  if (result.valid) {
    console.log('✅ Configuration is valid!');
  } else {
    console.log('❌ Configuration has errors:');
    result.errors.forEach(err => console.log(`  - ${err}`));
  }
  
  if (result.warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    result.warnings.forEach(warn => console.log(`  - ${warn}`));
  }
  
  console.log('─'.repeat(60) + '\n');
  
  return result;
}

// Auto-validate in dev mode
if (import.meta.env?.DEV) {
  logValidation();
}

