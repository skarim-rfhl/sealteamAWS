/**
 * Relationship Filtering Service
 * Integrates with CentralizedDataManager to filter choice options based on relationships
 */

import { relationshipConfigService } from './RelationshipConfigService.js';

export class RelationshipFilteringService {
  constructor() {
    this.relationships = [];
    this.loaded = false;
    this.cache = new Map();
  }

  /**
   * Load relationship configurations
   */
  async loadRelationships() {
    if (this.loaded) return;
    
    try {
      const config = await relationshipConfigService.loadConfiguration();
      this.relationships = config.relationships || [];
      this.loaded = true;
      console.log('[LINK] Relationship filtering loaded:', this.relationships.length, 'relationships');
    } catch (error) {
      console.error('[ERROR] Error loading relationship filtering:', error);
      this.relationships = [];
    }
  }

  /**
   * Get filtered choice options based on parent field value
   * @param {string} childFieldName - The field to get filtered options for
   * @param {string} parentFieldName - The parent field name
   * @param {string} parentValue - The selected parent value
   * @param {Array} allOptions - All available options for the child field
   * @returns {Array} Filtered options
   */
  async getFilteredOptions(childFieldName, parentFieldName, parentValue, allOptions = []) {
    await this.loadRelationships();
    
    console.log(`[LINK] getFilteredOptions called:`, {
      childFieldName,
      parentFieldName,
      parentValue,
      parentValueType: typeof parentValue,
      allOptionsCount: allOptions.length,
      relationshipsCount: this.relationships.length
    });

    if (!parentValue || !parentFieldName || !childFieldName) {
      console.log(`[LINK] No filtering - missing values:`, { parentValue, parentFieldName, childFieldName });
      return allOptions;
    }

    // Find the relationship
    const relationship = this.relationships.find(rel => 
      rel.parentField === parentFieldName && rel.childField === childFieldName
    );

    console.log(`[LINK] Found relationship:`, relationship);

    if (!relationship || !relationship.mappings) {
      console.log(`[LINK] No relationship or mappings found for ${parentFieldName} -> ${childFieldName}`);
      return allOptions;
    }

    // Convert parent value to string label if it's an integer
    let parentLabel = parentValue;
    let allowedValues = relationship.mappings[parentValue] || [];
    
    // If no direct match found and parentValue is numeric, try to find by label
    if (allowedValues.length === 0 && (typeof parentValue === 'number' || /^\d+$/.test(parentValue))) {
      console.log(`[LINK] No direct mapping for "${parentValue}", trying to find by label...`);
      
      // Get parent field options to find the label for this value
      try {
        const parentOptions = await this.getParentFieldOptions(parentFieldName);
        const parentOption = parentOptions.find(opt => opt.value == parentValue);
        
        if (parentOption) {
          parentLabel = parentOption.label;
          allowedValues = relationship.mappings[parentLabel] || [];
          console.log(`[LINK] Found parent label "${parentLabel}" for value "${parentValue}"`);
        } else {
          console.log(`[LINK] Could not find parent label for value "${parentValue}"`);
        }
      } catch (error) {
        console.error(`[LINK] Error getting parent field options:`, error);
      }
    }
    
    console.log(`[LINK] Using parent label "${parentLabel}" with allowed values:`, allowedValues);
    
    if (allowedValues.length === 0) {
      console.log(`[LINK] No mappings defined for "${parentValue}" - showing all options`);
      return allOptions; // No filtering if no mappings defined
    }

    // Filter the options based on allowed values
    const filteredOptions = allOptions.filter(option => 
      allowedValues.includes(option.label) || allowedValues.includes(option.value)
    );

    console.log(`[LINK] Filtered ${childFieldName} options for ${parentFieldName}="${parentValue}":`, {
      total: allOptions.length,
      filtered: filteredOptions.length,
      allowed: allowedValues,
      sampleOptions: allOptions.slice(0, 3).map(o => o.label),
      sampleFiltered: filteredOptions.slice(0, 3).map(o => o.label)
    });

    return filteredOptions;
  }

  /**
   * Get parent field options to convert value to label
   * @param {string} parentFieldName - The parent field name
   * @returns {Array} Array of parent field options
   */
  async getParentFieldOptions(parentFieldName) {
    try {
      // Get options dynamically from the choice field service
      // This should be injected or accessed through a service
      console.log(`[LINK] Getting parent field options for: ${parentFieldName}`);
      
      // For now, return empty array - the filtering will work without this
      // In a real implementation, this would call the choice field service
      return [];
    } catch (error) {
      console.error(`[LINK] Error getting parent field options:`, error);
      return [];
    }
  }

  /**
   * Get all parent-child relationships for a given field
   * @param {string} fieldName - The field name to check
   * @returns {Array} Array of relationships where this field is involved
   */
  async getFieldRelationships(fieldName) {
    await this.loadRelationships();
    
    return this.relationships.filter(rel => 
      rel.parentField === fieldName || rel.childField === fieldName
    );
  }

  /**
   * Check if a field has any relationships
   * @param {string} fieldName - The field name to check
   * @returns {boolean} True if field has relationships
   */
  async hasRelationships(fieldName) {
    await this.loadRelationships();
    
    return this.relationships.some(rel => 
      rel.parentField === fieldName || rel.childField === fieldName
    );
  }

  /**
   * Get parent fields that affect a given child field
   * @param {string} childFieldName - The child field name
   * @returns {Array} Array of parent field names
   */
  async getParentFields(childFieldName) {
    await this.loadRelationships();
    
    return this.relationships
      .filter(rel => rel.childField === childFieldName)
      .map(rel => rel.parentField);
  }

  /**
   * Get child fields that are affected by a given parent field
   * @param {string} parentFieldName - The parent field name
   * @returns {Array} Array of child field names
   */
  async getChildFields(parentFieldName) {
    await this.loadRelationships();
    
    return this.relationships
      .filter(rel => rel.parentField === parentFieldName)
      .map(rel => rel.childField);
  }

  /**
   * Clear cache and reload relationships
   */
  async refresh() {
    this.loaded = false;
    this.cache.clear();
    await this.loadRelationships();
  }

  /**
   * Get relationship configuration for debugging
   */
  async getDebugInfo() {
    await this.loadRelationships();
    
    return {
      loaded: this.loaded,
      relationshipCount: this.relationships.length,
      relationships: this.relationships.map(rel => ({
        id: rel.id,
        parentField: rel.parentField,
        childField: rel.childField,
        mappingCount: Object.keys(rel.mappings || {}).length
      }))
    };
  }
}

// Create singleton instance
export const relationshipFilteringService = new RelationshipFilteringService();
