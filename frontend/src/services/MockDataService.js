/**
 * @file MockDataService.js - Mock Data Service with OData-like API
 * @purpose Provide Dataverse-compatible API for local mock data
 * 
 * This service mirrors the DataService API but works with local JSON files.
 * It supports:
 * - CRUD operations
 * - Filtering, sorting, pagination
 * - Relationship expansion
 * - OData-like queries
 */

import config from '../../configs/index.js';
import LocalDatabase from '../database/index.js';

class MockDataService {
  constructor() {
    this.db = LocalDatabase;
    this.config = config;
  }

  /**
   * Get all records for an entity
   */
  async getAll(entityName, options = {}) {
    try {
      const {
        select = [],
        filter = null,
        orderBy = null,
        top = 5000,
        expand = []
      } = options;

      // Get entity data
      let records = await this.getEntityRecords(entityName);
      
      // Apply filters
      if (filter) {
        records = this.applyFilter(records, filter);
      }
      
      // Apply sorting
      if (orderBy) {
        records = this.applySorting(records, orderBy);
      }
      
      // Apply pagination
      if (top) {
        records = records.slice(0, top);
      }
      
      // Apply expansion
      if (expand.length > 0) {
        records = await this.applyExpansion(records, expand, entityName);
      }
      
      // Apply field selection
      if (select.length > 0) {
        records = this.applySelection(records, select);
      }
      
      return records;
    } catch (error) {
      console.error('MockDataService.getAll error:', error);
      return [];
    }
  }

  /**
   * Get a single record by ID
   */
  async getById(entityName, id, options = {}) {
    try {
      const records = await this.getEntityRecords(entityName);
      const idField = this.getIdField(entityName);
      
      const record = records.find(r => r[idField] === id);
      
      if (!record) {
        return null;
      }
      
      // Apply expansion if specified
      if (options.expand && options.expand.length > 0) {
        const expanded = await this.applyExpansion([record], options.expand, entityName);
        return expanded[0];
      }
      
      return record;
    } catch (error) {
      console.error('MockDataService.getById error:', error);
      return null;
    }
  }

  /**
   * Create a new record
   */
  async create(entityName, data) {
    try {
      const records = await this.getEntityRecords(entityName);
      const idField = this.getIdField(entityName);
      
      // Generate new ID
      const newId = this.generateGuid();
      
      const newRecord = {
        [idField]: newId,
        ...data,
        createdon: new Date().toISOString(),
        modifiedon: new Date().toISOString(),
        statecode: 0,
        statuscode: 1
      };
      
      records.push(newRecord);
      
      // In a real implementation, we'd write back to the file
      // For now, we'll just return the created record
      console.log('MockDataService: Created record (not persisted):', newId);
      
      return newRecord;
    } catch (error) {
      console.error('MockDataService.create error:', error);
      throw error;
    }
  }

  /**
   * Update an existing record
   */
  async update(entityName, id, data) {
    try {
      const records = await this.getEntityRecords(entityName);
      const idField = this.getIdField(entityName);
      
      const index = records.findIndex(r => r[idField] === id);
      
      if (index === -1) {
        throw new Error(`Record not found: ${id}`);
      }
      
      records[index] = {
        ...records[index],
        ...data,
        modifiedon: new Date().toISOString()
      };
      
      // In a real implementation, we'd write back to the file
      console.log('MockDataService: Updated record (not persisted):', id);
      
      return records[index];
    } catch (error) {
      console.error('MockDataService.update error:', error);
      throw error;
    }
  }

  /**
   * Delete a record
   */
  async delete(entityName, id) {
    try {
      const records = await this.getEntityRecords(entityName);
      const idField = this.getIdField(entityName);
      
      const index = records.findIndex(r => r[idField] === id);
      
      if (index === -1) {
        throw new Error(`Record not found: ${id}`);
      }
      
      records.splice(index, 1);
      
      // In a real implementation, we'd write back to the file
      console.log('MockDataService: Deleted record (not persisted):', id);
      
      return { success: true };
    } catch (error) {
      console.error('MockDataService.delete error:', error);
      throw error;
    }
  }

  /**
   * Query with advanced options
   */
  async query(entityName, options = {}) {
    return await this.getAll(entityName, options);
  }

  /**
   * Get filtered choice options
   */
  async getFilteredChoices(sourceField, sourceValue, targetField) {
    try {
      // Use relationship mappings from config
      const mappingsPath = '../../configs/schema/relationshipMappings.js';
      const { getFilteredOptions } = await import(mappingsPath);
      
      // Find the appropriate mapping
      let mappingName = null;
      if (sourceField === 'sk_territory' && targetField === 'sk_branch') {
        mappingName = 'territoryToBranch';
      } else if (sourceField === 'sk_branch' && targetField === 'sk_region') {
        mappingName = 'branchToRegion';
      } else if (sourceField === 'sk_reportfacilitytype' && targetField === 'sk_function') {
        mappingName = 'functionToReportType';
      }
      
      if (mappingName) {
        const validValues = getFilteredOptions(mappingName, sourceValue);
        
        // Get full choice options
        const optionsPath = '../../configs/schema/choiceFieldOptions.js';
        const { default: choiceFieldOptions } = await import(optionsPath);
        
        // Get target field name (remove sk_ prefix)
        const fieldName = targetField.replace('sk_', '');
        const allOptions = choiceFieldOptions[fieldName] || [];
        
        // Filter to only valid values
        return allOptions.filter(opt => validValues.includes(opt.value));
      }
      
      return [];
    } catch (error) {
      console.error('MockDataService.getFilteredChoices error:', error);
      return [];
    }
  }

  /**
   * Get entity records from local database
   */
  async getEntityRecords(entityName) {
    try {
      switch (entityName) {
        case 'staffEntry':
        case config.tables.staffEntry:
          return await this.db.getStaffEntries();
        case 'staffManagement':
        case config.tables.staffManagement:
          return await this.db.getStaffManagement();
        case 'auditTrail':
        case config.tables.auditTrail:
          return await this.db.getAuditTrail();
        default:
          console.warn(`Unknown entity: ${entityName}`);
          return [];
      }
    } catch (error) {
      console.error('Error getting entity records:', error);
      return [];
    }
  }

  /**
   * Get ID field for entity
   */
  getIdField(entityName) {
    const idFields = {
      staffEntry: 'sk_staff_entryid',
      staffManagement: 'sk_staff_managementid',
      auditTrail: 'sk_audit_trailid'
    };
    
    return idFields[entityName] || `${entityName}id`;
  }

  /**
   * Apply OData-like filter
   */
  applyFilter(records, filter) {
    // Basic filter implementation
    // In a real implementation, this would parse OData filter syntax
    return records.filter(record => {
      for (const [field, value] of Object.entries(filter)) {
        if (record[field] !== value) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * Apply sorting
   */
  applySorting(records, orderBy) {
    const [field, direction = 'asc'] = orderBy.split(' ');
    
    return [...records].sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];
      
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      
      const comparison = aVal < bVal ? -1 : 1;
      return direction.toLowerCase() === 'desc' ? -comparison : comparison;
    });
  }

  /**
   * Apply field selection
   */
  applySelection(records, select) {
    return records.map(record => {
      const selected = {};
      for (const field of select) {
        if (record.hasOwnProperty(field)) {
          selected[field] = record[field];
        }
      }
      return selected;
    });
  }

  /**
   * Apply relationship expansion
   */
  async applyExpansion(records, expand, entityName) {
    // This would expand lookup fields
    // For now, return records as-is
    return records;
  }

  /**
   * Generate GUID
   */
  generateGuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Get service mode
   */
  getMode() {
    return this.mode;
  }

  /**
   * Get service info
   */
  getInfo() {
    return {
      mode: this.mode,
      useMock: this.useMock,
      dataverseAvailable: !this.useMock,
      service: this.useMock ? 'MockDataService' : 'DataService'
    };
  }
}

export default UnifiedDataService;




