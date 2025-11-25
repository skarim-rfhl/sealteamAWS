/**
 * @file dynamicChoiceService.js - Dynamic choice field (picklist/optionset) service
 * @purpose Automatically fetch and cache choice field options from Dataverse metadata
 * 
 * @description
 * This service dynamically loads choice field (picklist/optionset) options from Dataverse
 * entity metadata using the Web API. It provides caching, error handling, and supports
 * both global and local option sets.
 * 
 * **Features:**
 * - Automatic metadata fetching from Dataverse
 * - 5-minute cache to reduce API calls
 * - Support for both global and local option sets
 * - XRM Web API integration
 * - Fallback to empty array on error
 * 
 * **Supported Field Types:**
 * - PicklistAttributeMetadata (local option sets)
 * - StateAttributeMetadata (status fields)
 * - StatusAttributeMetadata (status reason fields)
 * 
 * @class DynamicChoiceFieldService
 * @dependencies
 * - Xrm.WebApi (must run in Dataverse context)
 * 
 * @usage
 * import { DynamicChoiceFieldService } from './services/dynamicChoiceService.js';
 * 
 * const service = new DynamicChoiceFieldService();
 * const statusOptions = await service.loadChoiceFieldsForEntity(config.tables.staffEntry);
 * const territories = await service.getChoiceOptions(F.staffEntry.territory, config.tables.staffEntry);
 * 
 * @see src/context/AppContext.jsx - Where this service is instantiated
 * @see docs/guides/technical/dataverse.md - Dataverse API guide
 */

import { F } from '../utils/fieldHelpers.js';
import config from '../../configs/index.js';

export class DynamicChoiceFieldService {
  constructor() {
    this.webApi = null;
    this.choiceFieldCache = new Map();
    this.cacheTimestamp = null;
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes cache
  }

  // Initialize connection to Dataverse
  async initialize() {
    if (this.webApi) return this.webApi;

    let xrmWebApi;
    
    if (typeof window.Xrm !== 'undefined' && window.Xrm.WebApi) {
      xrmWebApi = window.Xrm.WebApi;
    } else if (typeof parent !== 'undefined' && parent.Xrm && parent.Xrm.WebApi) {
      xrmWebApi = parent.Xrm.WebApi;
    } else {
      throw new Error('Xrm.WebApi not available. Must run in Dataverse context.');
    }
    
    // Get the base WebAPI URL for direct fetch calls
    if (!xrmWebApi._webApiUrl) {
      const context = window.Xrm?.Utility?.getGlobalContext?.() || parent.Xrm?.Utility?.getGlobalContext?.();
      if (context) {
        const clientUrl = context.getClientUrl();
        xrmWebApi._webApiUrl = clientUrl + '/api/data/v9.2';
      } else {
        const baseUrl = window.location.origin;
        xrmWebApi._webApiUrl = baseUrl + '/api/data/v9.2';
      }
    }
    
    this.webApi = xrmWebApi;
    return xrmWebApi;
  }

  // Check if cache is valid
  isCacheValid() {
    if (!this.cacheTimestamp) return false;
    return (Date.now() - this.cacheTimestamp) < this.cacheExpiry;
  }

  // Load all choice fields for a specific entity
  async loadChoiceFieldsForEntity(entityName) {
    await this.initialize();
    
    const cacheKey = `entity_${entityName}`;
    if (this.isCacheValid() && this.choiceFieldCache.has(cacheKey)) {
      return this.choiceFieldCache.get(cacheKey);
    }

    try {
      
      // Get entity metadata including choice fields
      const entityMetadataUrl = `/EntityDefinitions(LogicalName='${entityName}')/Attributes/Microsoft.Dynamics.CRM.PicklistAttributeMetadata?$select=LogicalName,DisplayName,OptionSet`;
      
      const response = await fetch(this.webApi._webApiUrl + entityMetadataUrl, {
        headers: {
          'OData-MaxVersion': '4.0',
          'OData-Version': '4.0',
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to load entity metadata: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const choiceFields = {};

      if (data.value && data.value.length > 0) {
        for (const attribute of data.value) {
          if (attribute.OptionSet && attribute.OptionSet.Options) {
            const choices = {};
            attribute.OptionSet.Options.forEach(option => {
              choices[option.Value] = option.Label.UserLocalizedLabel.Label;
            });
            
            choiceFields[attribute.LogicalName] = {
              displayName: attribute.DisplayName?.UserLocalizedLabel?.Label || attribute.LogicalName,
              choices: choices
            };
          }
        }
      }

      this.choiceFieldCache.set(cacheKey, choiceFields);
      this.cacheTimestamp = Date.now();
      
      console.log(`[SUCCESS] Loaded ${Object.keys(choiceFields).length} choice fields for ${entityName}`);
      return choiceFields;
      
    } catch (error) {
      console.error(`[ERROR] Failed to load choice fields for ${entityName}:`, error);
      return {};
    }
  }

  // Get choice field mapping for specific fields
  async getChoiceFieldMappings(entityName, fieldNames = []) {
    const allChoiceFields = await this.loadChoiceFieldsForEntity(entityName);
    
    if (fieldNames.length === 0) {
      return allChoiceFields;
    }
    
    const requestedFields = {};
    fieldNames.forEach(fieldName => {
      if (allChoiceFields[fieldName]) {
        requestedFields[fieldName] = allChoiceFields[fieldName];
      }
    });
    
    return requestedFields;
  }

  // Transform a value using choice field mapping
  transformChoiceValue(fieldName, value, choiceFields) {
    if (!choiceFields[fieldName] || value === null || value === undefined) {
      return value;
    }
    
    return choiceFields[fieldName].choices[value] || `Unknown (${value})`;
  }

  // Transform an entire record's choice fields
  transformRecord(record, choiceFields) {
    const transformedRecord = { ...record };
    
    Object.keys(choiceFields).forEach(fieldName => {
      if (record[fieldName] !== null && record[fieldName] !== undefined) {
        // Create a display field with the text value
        const displayFieldName = `${fieldName}_display`;
        transformedRecord[displayFieldName] = this.transformChoiceValue(fieldName, record[fieldName], choiceFields);
      }
    });
    
    return transformedRecord;
  }

  // Batch transform multiple records
  transformRecords(records, choiceFields) {
    return records.map(record => this.transformRecord(record, choiceFields));
  }

  // Get human-readable filter options for UI
  getFilterOptions(fieldName, choiceFields) {
    if (!choiceFields[fieldName]) {
      return [];
    }
    
    return Object.entries(choiceFields[fieldName].choices).map(([value, label]) => ({
      value: parseInt(value),
      label: label,
      displayText: `${label} (${value})`
    }));
  }

  // Get choice options for a global choice field (e.g. reportfacilitystatus)
  async getChoiceOptions(choiceFieldName, entityName = config.tables.staffEntry) {
    await this.initialize();
    
    try {
      
      // These are entity-specific choice fields, not global option sets
      // Go directly to entity metadata
      
      const localQuery = `EntityDefinitions(LogicalName='${entityName}')/Attributes/Microsoft.Dynamics.CRM.PicklistAttributeMetadata?$filter=LogicalName eq '${choiceFieldName}'&$select=LogicalName,DisplayName,OptionSet&$expand=OptionSet($select=Options)`;
      const localResponse = await fetch(`${this.webApi._webApiUrl}/${localQuery}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'OData-MaxVersion': '4.0',
          'OData-Version': '4.0',
          'Prefer': 'odata.include-annotations="*"'
        }
      });

      if (!localResponse.ok) {
        console.log(`[WARNING] Choice field ${choiceFieldName} not found or not accessible (${localResponse.status})`);
        return [];
      }

      const localData = await localResponse.json();
      
      if (!localData || !localData.value || localData.value.length === 0) {
        console.log(`[WARNING] No choice field found: ${choiceFieldName}`);
        return [];
      }

      const fieldData = localData.value[0];
      if (!fieldData.OptionSet || !fieldData.OptionSet.Options) {
        console.log(`[WARNING] No options found for choice field: ${choiceFieldName}`);
        return [];
      }

      // Transform the options into the format expected by the UI
      const options = fieldData.OptionSet.Options.map(option => ({
        value: option.Value,
        label: option.Label?.UserLocalizedLabel?.Label || `Option ${option.Value}`
      }));

      console.log(`[SUCCESS] Successfully loaded ${options.length} options for ${choiceFieldName}:`, options.map(o => o.label));
      return options;

    } catch (error) {
      console.error(`[ERROR] Error fetching choice field ${choiceFieldName}:`, error);
      return [];
    }
  }

  // Clear cache (useful for testing or when metadata changes)
  clearCache() {
    this.choiceFieldCache.clear();
    this.cacheTimestamp = null;
    console.log('🧹 Choice field cache cleared');
  }

  // Enhanced query builder that includes formatted values
  buildEnhancedQuery(baseQuery, choiceFieldNames = []) {
    // If specific choice fields are provided, we can still get formatted values
    // This is the key insight - we can get both raw values AND formatted values in one query!
    
    let enhancedQuery = baseQuery;
    
    // Add formatted value annotations for choice fields
    if (choiceFieldNames.length > 0) {
      const formatAnnotations = choiceFieldNames
        .map(fieldName => `${fieldName}@OData.Community.Display.V1.FormattedValue`)
        .join(',');
      
      // If query already has $select, append to it
      if (enhancedQuery.includes('$select=')) {
        enhancedQuery = enhancedQuery.replace('$select=', `$select=${formatAnnotations},`);
      } else {
        // Add $select with formatted values
        const separator = enhancedQuery.includes('?') ? '&' : '?';
        enhancedQuery += `${separator}$select=${formatAnnotations}`;
      }
    }
    
    return enhancedQuery;
  }

  // Extract formatted values from OData response
  extractFormattedValues(record, choiceFieldNames = []) {
    const formattedValues = {};
    
    choiceFieldNames.forEach(fieldName => {
      const formattedKey = `${fieldName}@OData.Community.Display.V1.FormattedValue`;
      if (record[formattedKey]) {
        formattedValues[`${fieldName}_display`] = record[formattedKey];
      }
    });
    
    return formattedValues;
  }
}

// Pre-configured service for staff entry entity
export class StaffEntryChoiceService extends DynamicChoiceFieldService {
  constructor() {
    super();
    this.entityName = config.tables.staffEntry;
    this.commonChoiceFields = [
      F.staffEntry.territory,
      F.staffEntry.branch, 
      F.staffEntry.region,
      F.staffManagement.department,
      F.staffManagement.position,
      F.staffEntry.reportFacilityStatus,
      // Note: priority, category, subcategory not in current schema
    ];
  }

  // Load staff entry specific choice fields
  async loadStaffEntryChoices() {
    return await this.getChoiceFieldMappings(this.entityName, this.commonChoiceFields);
  }

  // Build enhanced query for staff entries with all choice field formatting
  buildStaffEntryQuery(additionalFields = []) {
    const allFields = [
      F.staffEntry.id,
      F.staffEntry.name, 
      F.staffEntry.date,
      `_${F.staffManagement.name}_value`,
      ...this.commonChoiceFields,
      ...additionalFields
    ];

    const baseQuery = `?$select=${allFields.join(',')}&$expand=${F.staffManagement.name}($select=${F.staffManagement.name})&$orderby=createdon desc`;
    return this.buildEnhancedQuery(baseQuery, this.commonChoiceFields);
  }

  // Transform staff entry records with all choice fields
  async transformStaffEntryRecords(records) {
    const choiceFields = await this.loadStaffEntryChoices();
    return this.transformRecords(records, choiceFields, this.entityName);
  }
}

// Export singleton instances
export const dynamicChoiceService = new DynamicChoiceFieldService();
export const staffEntryChoiceService = new StaffEntryChoiceService();

// Backward compatibility function for existing code
export async function getChoiceFieldMappings(entityName, fieldNames) {
  return await dynamicChoiceService.getChoiceFieldMappings(entityName, fieldNames);
}

// Transform function for backward compatibility 
export function transformChoiceFields(records, choiceFields) {
  return dynamicChoiceService.transformRecords(records, choiceFields);
}
