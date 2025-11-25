/**
 * @file index.js - Unified configuration export
 * @purpose Build and export complete config from modular pieces
 * 
 * This is the MAIN ENTRY POINT for all configuration.
 * Import this file to get the complete config object.
 * 
 * @example
 * // Import unified config (backward compatible)
 * import config from './configs/index.js';
 * 
 * // Or import specific modules (tree-shakable)
 * import { colors, kpi, tables } from './configs/index.js';
 */

// ===== IMPORT ALL MODULES =====
import identity from './core/identity.js';
import company from './core/company.js';
import { isDataverseEnvironment } from './core/environment.js';

import tables from './schema/tables.js';
import staffEntryFields from './schema/fields/staffEntry.js';
import auditTrailFields from './schema/fields/auditTrail.js';
import staffManagementFields from './schema/fields/staffManagement.js';

import colors from './visual/colors.js';
import kpi from './visual/kpi.js';
import branding from './visual/branding.js';
import pagination from './visual/pagination.js';
import messages from './visual/messages.js';
import chartDefaults from './visual/chartDefaults.js';

import features from './business/features.js';
import rbacBase from './business/rbac.js';
import auditBase from './business/audit.js';
import dateFilteringBase from './business/dateFiltering.js';
import autoPopulateRules from './business/autoPopulate.js';

import routes from './integration/routes.js';
import powerApps from './integration/powerApps.js';

import staffEntryForm from './forms/staffEntryForm.js';
import staffManagementForm from './forms/staffManagementForm.js';
import { choiceFieldOptions } from './schema/choiceFieldOptions.js';

// ===== HELPER: Extract logical names from fields =====
function getFieldLogicalNames(fields) {
  const logicalNames = {};
  Object.entries(fields).forEach(([key, fieldDef]) => {
    logicalNames[key] = fieldDef.logicalName;
  });
  return logicalNames;
}

// ===== BUILD UNIFIED CONFIG =====
const config = {
  // Core identity
  ...identity,
  
  // Company info
  company,
  
  // Tables
  tables,
  
  // Fields (logical names only for backward compatibility)
  fields: {
    staffEntry: getFieldLogicalNames(staffEntryFields),
    auditTrail: getFieldLogicalNames(auditTrailFields),
    staffManagement: getFieldLogicalNames(staffManagementFields),
  },
  
  // Branding
  branding,
  
  // Colors
  colors,
  
  // KPI presets
  kpi,
  
  // Pagination
  pagination,
  
  // Messages
  messages,
  
  // Chart defaults
  chartDefaults,
  
  // Auto-populate rules
  autoPopulateRules,
  
  // Forms
  staffEntryForm,
  staffManagementForm,
  
  // Features
  features,
  
  // Choice field options
  choiceFieldOptions,
  
  // Relationships (now loaded dynamically from Dataverse via useFieldRelationships hook)
  // relationships property removed - see src/hooks/useFieldRelationships.js
  
  // Routes
  routes,
  
  // Power Apps integration
  powerApps,
};

// ===== BUILD DYNAMIC CONFIGS =====
// These reference other parts of the config

// RBAC Configuration
config.rbac = {
  ...rbacBase,
  staffTableName: tables.staffManagement,
  staffNameField: staffManagementFields.name.logicalName,
  roleField: staffManagementFields.position.logicalName,
  departmentField: staffManagementFields.department.logicalName,
};

// Audit Configuration
config.audit = {
  ...auditBase,
  auditTableName: tables.auditTrail,
  entityTableName: tables.staffEntry,
  entityLookupField: auditTrailFields.entryLookup.logicalName,
  actionTypeField: auditTrailFields.actionType.logicalName,
  userField: auditTrailFields.user.logicalName,
  userRoleField: auditTrailFields.userRole.logicalName,
  fieldChangesField: auditTrailFields.fieldChanges.logicalName,
  staffTableName: tables.staffManagement,
  staffNameField: staffManagementFields.name.logicalName,
  roleChoiceFieldName: staffManagementFields.position.logicalName,
  // Build fieldsToTrack from trackedFieldKeys
  fieldsToTrack: auditBase.trackedFieldKeys.map(key => 
    staffEntryFields[key]?.logicalName
  ).filter(Boolean),
};

// Data Defaults Configuration
config.dataDefaults = {
  staffEntry: {
    entityName: tables.staffEntry,
    selectFields: [
      staffEntryFields.name.logicalName,
      staffEntryFields.date.logicalName,
      staffEntryFields.staffName.logicalName,
      staffEntryFields.territory.logicalName,
      staffEntryFields.function.logicalName,
      staffEntryFields.reportFacilityStatus.logicalName,
    ],
    expandFields: [
      `${staffEntryFields.staffName.logicalName}($select=${staffManagementFields.name.logicalName},${staffManagementFields.position.logicalName})`
    ],
    orderBy: `${staffEntryFields.date.logicalName} desc`,
    cache: true,
    cacheExpiry: 5 * 60 * 1000
  },
  staffManagement: {
    entityName: tables.staffManagement,
    selectFields: [
      staffManagementFields.name.logicalName,
      staffManagementFields.position.logicalName,
      staffManagementFields.department.logicalName,
      staffManagementFields.email.logicalName,
      staffManagementFields.active.logicalName,
    ],
    orderBy: `${staffManagementFields.name.logicalName} asc`,
    cache: true,
    cacheExpiry: 10 * 60 * 1000
  }
};

// Date Filtering Configuration
config.dateFiltering = {
  ...dateFilteringBase,
  // Add available date fields with Dataverse field references
  availableDateFields: {
    date: {
      fieldName: 'date',
      dataverseField: staffEntryFields.date.logicalName,
      description: 'User-input date (when work happened)',
      label: 'Entry Date'
    },
    createdOn: {
      fieldName: 'createdOn',
      dataverseField: staffEntryFields.createdOn.logicalName,
      description: 'System created date (when entry was submitted)',
      label: 'Created Date'
    }
  },
};

// ===== EXPORT =====

/**
 * Unified configuration object (backward compatible with app.config.js)
 * @type {Object}
 */
export default config;

/**
 * Export individual modules for tree-shaking
 */
export {
  // Core
  identity,
  company,
  isDataverseEnvironment,
  
  // Schema
  tables,
  staffEntryFields,
  auditTrailFields,
  staffManagementFields,
  
  // Visual
  colors,
  kpi,
  branding,
  pagination,
  messages,
  chartDefaults,
  
  // Business
  features,
  
  // Integration
  routes,
  powerApps,
  
  // Forms
  staffEntryForm,
  staffManagementForm,
};

/**
 * Export full field metadata (for wizard and schema export)
 */
export const fieldMetadata = {
  staffEntry: staffEntryFields,
  auditTrail: auditTrailFields,
  staffManagement: staffManagementFields,
};

