/**
 * Relationship Configuration Service
 * Manages loading and saving relationship filtering data to/from Dataverse table
 */

export class RelationshipConfigService {
  constructor() {
    this.tableName = 'sk_relationshipconfiguration';
    this.cache = null;
    this.lastLoadTime = null;
    this.setupAutoRefresh();
  }

  /**
   * Load relationship configuration from Dataverse table
   */
  async loadConfiguration() {
    try {
      
      // Check cache first (10 seconds for more responsive updates)
      if (this.cache && this.lastLoadTime && (Date.now() - this.lastLoadTime) < 10000) {
        console.log('[SUCCESS] Using cached relationship configuration');
        return this.cache;
      }

      const webApi = await this.getWebApi();
      
      // Load all relationship configurations from the table
      const records = await webApi.retrieveMultipleRecords(
        this.tableName,
        `?$filter=sk_active eq 'Yes'&$select=sk_name,sk_parentfield,sk_childfield,sk_parentlabel,sk_childlabel,sk_mappings&$orderby=sk_name`
      );


      // Transform table records into the expected format
      const relationships = records.entities.map((record, index) => {
        let mappings = {};
        try {
          mappings = JSON.parse(record.sk_mappings || '{}');
        } catch (parseError) {
          console.warn('[WARNING] Could not parse mappings for record:', record.sk_name, parseError);
          mappings = {};
        }

        return {
          id: index + 1,
          parentField: record.sk_parentfield,
          childField: record.sk_childfield,
          parentLabel: record.sk_parentlabel || record.sk_parentfield,
          childLabel: record.sk_childlabel || record.sk_childfield,
          mappings: mappings
        };
      });

      const config = {
        relationships: relationships,
        lastUpdated: new Date().toISOString(),
        version: '2.0'
      };

      this.cache = config;
      this.lastLoadTime = Date.now();
      
      console.log('[SUCCESS] Relationship configuration loaded from Dataverse table:', config);
      return config;
      
    } catch (error) {
      console.error('[ERROR] Error loading relationship configuration:', error);
      // Return empty configuration - no hardcoded data
      return { relationships: [] };
    }
  }


  /**
   * Save relationship configuration to Dataverse table
   */
  async saveConfiguration(config) {
    try {
      console.log('[SAVE] Saving relationship configuration to Dataverse table...');
      console.log('[DEBUG] Saving configuration:', config);
      
      const webApi = await this.getWebApi();
      
      // Process each relationship
      for (const relationship of config.relationships) {
        
        // Check if this relationship already exists
        const existingRecords = await webApi.retrieveMultipleRecords(
          this.tableName,
          `?$filter=sk_parentfield eq '${relationship.parentField}' and sk_childfield eq '${relationship.childField}'&$select=${this.tableName}id`
        );

        const recordData = {
          sk_name: `${relationship.parentLabel} to ${relationship.childLabel}`,
          sk_parentfield: relationship.parentField,
          sk_childfield: relationship.childField,
          sk_parentlabel: relationship.parentLabel,
          sk_childlabel: relationship.childLabel,
          sk_mappings: JSON.stringify(relationship.mappings),
          sk_active: 'Yes'
        };

        if (existingRecords.entities.length > 0) {
          // Update existing record
          const recordId = existingRecords.entities[0][`${this.tableName}id`];
          console.log(`[NOTE] Updating existing record: ${recordId}`);
          await webApi.updateRecord(this.tableName, recordId, recordData);
          console.log(`[SUCCESS] Updated relationship: ${relationship.parentField} -> ${relationship.childField}`);
        } else {
          // Create new record
          console.log(`[NOTE] Creating new record for: ${relationship.parentField} -> ${relationship.childField}`);
          await webApi.createRecord(this.tableName, recordData);
          console.log(`[SUCCESS] Created relationship: ${relationship.parentField} -> ${relationship.childField}`);
        }
      }

      // Clear cache to force reload
      this.cache = null;
      this.lastLoadTime = null;
      
      console.log('[SUCCESS] All relationships saved to Dataverse table successfully');
      return { success: true };
      
    } catch (error) {
      console.error('[ERROR] Error saving relationship configuration:', error);
      throw new Error(`Failed to save configuration: ${error.message}`);
    }
  }

  /**
   * Get Dataverse Web API instance
   */
  async getWebApi() {
    if (typeof window !== 'undefined' && window.Xrm?.WebApi) {
      return window.Xrm.WebApi;
    }
    if (typeof parent !== 'undefined' && parent.Xrm?.WebApi) {
      return parent.Xrm.WebApi;
    }
    throw new Error('Xrm.WebApi not available. Make sure this is running in a Dataverse context.');
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache = null;
    this.lastLoadTime = null;
  }

  /**
   * Delete a relationship from Dataverse table
   */
  async deleteRelationship(parentField, childField) {
    try {
      console.log(`[DELETE] Deleting relationship: ${parentField} -> ${childField}`);
      
      const webApi = await this.getWebApi();
      
      // Find the relationship record to delete
      const existingRecords = await webApi.retrieveMultipleRecords(
        this.tableName,
        `?$filter=sk_parentfield eq '${parentField}' and sk_childfield eq '${childField}'&$select=${this.tableName}id`
      );

      if (existingRecords.entities.length > 0) {
        const recordId = existingRecords.entities[0][`${this.tableName}id`];
        console.log(`[DELETE] Deleting record: ${recordId}`);
        
        await webApi.deleteRecord(this.tableName, recordId);
        console.log(`[SUCCESS] Deleted relationship: ${parentField} -> ${childField}`);
        
        // Clear cache to force reload
        this.cache = null;
        this.lastLoadTime = null;
        
        return { success: true };
      } else {
        console.log(`[WARNING] No relationship found to delete: ${parentField} -> ${childField}`);
        return { success: false, message: 'Relationship not found' };
      }
      
    } catch (error) {
      console.error('[ERROR] Error deleting relationship:', error);
      throw new Error(`Failed to delete relationship: ${error.message}`);
    }
  }

  /**
   * Setup auto-refresh when user returns to the app
   */
  setupAutoRefresh() {
    // Auto-refresh when user returns to the app (after being away for more than 30 seconds)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        const timeAway = Date.now() - (this.lastLoadTime || 0);
        const awayForMoreThan30Seconds = timeAway > 30000; // 30 seconds
        
        if (awayForMoreThan30Seconds) {
          this.clearCache();
        }
      }
    });

    // Also refresh when the page regains focus (additional safety)
    window.addEventListener('focus', () => {
      const timeAway = Date.now() - (this.lastLoadTime || 0);
      const awayForMoreThan30Seconds = timeAway > 30000; // 30 seconds
      
      if (awayForMoreThan30Seconds) {
        this.clearCache();
      }
    });
  }

  /**
   * Manually refresh the relationship data
   */
  async refresh() {
    console.log('[REFRESH] Manual refresh requested...');
    this.clearCache();
    return await this.loadConfiguration();
  }

  /**
   * Get cached configuration
   */
  getCachedConfiguration() {
    return this.cache;
  }
}

// Create singleton instance
export const relationshipConfigService = new RelationshipConfigService();
