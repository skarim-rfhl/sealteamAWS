/**
 * @file schemaExporter.js - Export Dataverse schema JSON
 * @purpose Generate Dataverse schema for import tool
 * 
 * This file exports schema that can be used by a web resource
 * to create Dataverse entities, fields, and choices
 */

import config, { fieldMetadata } from '../index.js';

/**
 * Export complete Dataverse schema
 * @returns {Object} Dataverse schema JSON
 */
export function exportDataverseSchema() {
  const schema = {
    solution: {
      name: config.solutionName,
      publisherPrefix: config.prefix,
      version: config.appVersion,
      description: config.appDescription
    },
    
    entities: []
  };
  
  // For each table, build entity definition
  Object.entries(config.tables).forEach(([tableKey, tableName]) => {
    const fields = fieldMetadata[tableKey];
    if (!fields) return;
    
    const entity = {
      logicalName: tableName,
      displayName: tableName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      attributes: []
    };
    
    // For each field, build attribute definition
    Object.entries(fields).forEach(([fieldKey, fieldDef]) => {
      // Skip system fields
      if (fieldDef.isSystemField || !fieldDef.isCustomField) return;
      
      const attribute = {
        logicalName: fieldDef.logicalName,
        displayName: fieldDef.displayName,
        type: fieldDef.dataverseType || fieldDef.type,
        required: fieldDef.required || false,
      };
      
      // Add type-specific properties
      if (fieldDef.maxLength) attribute.maxLength = fieldDef.maxLength;
      if (fieldDef.precision) attribute.precision = fieldDef.precision;
      if (fieldDef.min !== undefined) attribute.min = fieldDef.min;
      if (fieldDef.max !== undefined) attribute.max = fieldDef.max;
      if (fieldDef.format) attribute.format = fieldDef.format;
      if (fieldDef.behavior) attribute.behavior = fieldDef.behavior;
      if (fieldDef.targetEntity) attribute.targetEntity = fieldDef.targetEntity;
      
      // Add wizard metadata for schema generation tool
      if (fieldDef.wizardLabel) {
        attribute.wizardMetadata = {
          label: fieldDef.wizardLabel,
          hint: fieldDef.wizardHint,
          section: fieldDef.wizardSection,
          order: fieldDef.wizardOrder
        };
      }
      
      entity.attributes.push(attribute);
    });
    
    schema.entities.push(entity);
  });
  
  return schema;
}

/**
 * Download schema as JSON file
 */
export function downloadSchema() {
  const schema = exportDataverseSchema();
  const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${config.prefix}dataverse-schema.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Get schema as string
 * @returns {string} JSON string
 */
export function getSchemaJSON() {
  return JSON.stringify(exportDataverseSchema(), null, 2);
}

