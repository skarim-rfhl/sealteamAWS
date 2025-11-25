/**
 * @file index.js - Browser-Compatible Local Database Interface
 * @purpose Central interface for accessing local database files in the browser
 * 
 * This provides a clean API for the portal and CMS to access
 * the local database that mirrors Dataverse structure.
 */

// Static imports for browser compatibility
import branchChoices from './choiceFields/branch.json';
import regionChoices from './choiceFields/region.json';
import territoryChoices from './choiceFields/territory.json';
import functionChoices from './choiceFields/function.json';
import positionChoices from './choiceFields/position.json';
import currencyChoices from './choiceFields/currency.json';
import departmentChoices from './choiceFields/department.json';
import reportFacilityTypeChoices from './choiceFields/reportFacilityType.json';
import reportFacilityStatusChoices from './choiceFields/reportFacilityStatus.json';
import firstTimeSubmissionChoices from './choiceFields/firstTimeSubmissionLoanFundingOnly.json';

import branchToRegionRel from './relationships/branchToRegion.json';
import functionToReportTypeRel from './relationships/functionToReportType.json';
import territoryToBranchRel from './relationships/territoryToBranch.json';

import staffEntryData from './entities/staffEntry.json';
import staffManagementData from './entities/staffManagement.json';
import auditTrailData from './entities/auditTrail.json';

import tablesSchema from './schema/tables.json';

/**
 * Browser-Compatible Local Database Interface
 * Provides methods to access choice fields, relationships, and entity data
 */
export class LocalDatabase {
  
  /**
   * Get choice field options by field name
   * @param {string} fieldName - Choice field name (e.g., 'branch', 'region')
   * @returns {Object} Choice field options
   */
  getChoiceField(fieldName) {
    const choiceFields = {
      'branch': branchChoices,
      'region': regionChoices,
      'territory': territoryChoices,
      'function': functionChoices,
      'position': positionChoices,
      'currency': currencyChoices,
      'department': departmentChoices,
      'reportFacilityType': reportFacilityTypeChoices,
      'reportFacilityStatus': reportFacilityStatusChoices,
      'firstTimeSubmissionLoanFundingOnly': firstTimeSubmissionChoices
    };
    
    return choiceFields[fieldName] || { options: [] };
  }

  /**
   * Get all choice fields
   * @returns {Object} All choice fields
   */
  getAllChoiceFields() {
    return {
      'branch': branchChoices,
      'region': regionChoices,
      'territory': territoryChoices,
      'function': functionChoices,
      'position': positionChoices,
      'currency': currencyChoices,
      'department': departmentChoices,
      'reportFacilityType': reportFacilityTypeChoices,
      'reportFacilityStatus': reportFacilityStatusChoices,
      'firstTimeSubmissionLoanFundingOnly': firstTimeSubmissionChoices
    };
  }

  /**
   * Get relationship mapping by name
   * @param {string} relationshipName - Relationship name (e.g., 'branchToRegion')
   * @returns {Object} Relationship mappings
   */
  getRelationship(relationshipName) {
    const relationships = {
      'branchToRegion': branchToRegionRel,
      'functionToReportType': functionToReportTypeRel,
      'territoryToBranch': territoryToBranchRel
    };
    
    return relationships[relationshipName] || { mappings: {} };
  }

  /**
   * Get all relationships
   * @returns {Object} All relationships
   */
  getAllRelationships() {
    return {
      'branchToRegion': branchToRegionRel,
      'functionToReportType': functionToReportTypeRel,
      'territoryToBranch': territoryToBranchRel
    };
  }

  /**
   * Get entity data by name
   * @param {string} entityName - Entity name (e.g., 'staffEntry')
   * @returns {Array} Entity records
   */
  getEntityData(entityName) {
    const entities = {
      'staffEntry': staffEntryData,
      'staffManagement': staffManagementData,
      'auditTrail': auditTrailData
    };
    
    return entities[entityName] || [];
  }

  /**
   * Get schema definitions
   * @param {string} schemaType - Schema type ('tables', 'fields', 'indexes')
   * @returns {Object} Schema definitions
   */
  getSchema(schemaType) {
    if (schemaType === 'tables') {
      return tablesSchema;
    }
    return {};
  }

  /**
   * Get complete database snapshot
   * @returns {Object} Complete database
   */
  getCompleteDatabase() {
    return {
      choiceFields: this.getAllChoiceFields(),
      relationships: this.getAllRelationships(),
      schema: this.getSchema('tables'),
      entities: {
        staffEntry: this.getEntityData('staffEntry'),
        staffManagement: this.getEntityData('staffManagement'),
        auditTrail: this.getEntityData('auditTrail')
      }
    };
  }
}

// Singleton instance for global use
export const db = new LocalDatabase();

// Convenience exports
export default db;