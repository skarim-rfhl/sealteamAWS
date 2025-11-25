/**
 * Form Editor Service
 * Manages field visibility rules configuration in Dataverse
 * REUSES the same sk_relationshipconfiguration table as field relationships
 * 
 * Field Mapping for Visibility Rules:
 * - sk_name: Rule name (e.g., "Hide Amount for Credit Checks")
 * - sk_parentfield: Trigger field (e.g., "sk_function")
 * - sk_childfield: Action ("hide" or "show")
 * - sk_parentlabel: Trigger field display name (e.g., "Function")
 * - sk_childlabel: Trigger value (e.g., "Credit Checks" or numeric value)
 * - sk_mappings: JSON array of target fields to hide/show
 * - sk_active: Active status ("Yes"/"No")
 */

export class FormEditorService {
  constructor() {
    this.tableName = 'sk_relationshipconfiguration'; // REUSE existing table!
    this.ruleType = 'visibility'; // Distinguish from relationship configs
    this.cache = null;
    this.lastLoadTime = null;
    this.setupAutoRefresh();
  }

  /**
   * Load visibility rules from Dataverse table
   */
  async loadRules() {
    try {
      console.log('[FORM EDITOR] Loading visibility rules from Dataverse...');
      
      // Check cache first (10 seconds)
      if (this.cache && this.lastLoadTime && (Date.now() - this.lastLoadTime) < 10000) {
        console.log('[FORM EDITOR] Using cached visibility rules');
        return this.cache;
      }

      const webApi = await this.getWebApi();
      
      // Load visibility rules from the table (filter by name prefix to distinguish from relationships)
      // Visibility rules have names starting with "VIS:"
      const records = await webApi.retrieveMultipleRecords(
        this.tableName,
        `?$filter=sk_active eq 'Yes' and startswith(sk_name, 'VIS:')&$select=sk_name,sk_parentfield,sk_childfield,sk_parentlabel,sk_childlabel,sk_mappings&$orderby=sk_name`
      );

      console.log(`[FORM EDITOR] Found ${records.entities.length} visibility rules`);

      // Transform table records into the expected format
      // Field mapping:
      // - sk_parentfield = trigger field (e.g., "sk_function")
      // - sk_childfield = action ("hide" or "show")
      // - sk_parentlabel = trigger field display name (e.g., "Function")
      // - sk_childlabel = trigger value (e.g., "Credit Checks" or numeric value)
      // - sk_mappings = JSON array of target fields
      const rules = records.entities.map((record, index) => {
        let targetFields = [];
        try {
          targetFields = JSON.parse(record.sk_mappings || '[]');
        } catch (parseError) {
          console.warn('[FORM EDITOR] Could not parse target fields for rule:', record.sk_name, parseError);
          targetFields = [];
        }

        return {
          id: index + 1,
          name: record.sk_name.replace('VIS:', '').trim(), // Remove prefix for display
          triggerField: record.sk_parentfield,
          triggerFieldLabel: record.sk_parentlabel,
          triggerValue: record.sk_childlabel,
          targetFields: targetFields,
          action: record.sk_childfield || 'hide'
        };
      });

      const config = {
        rules: rules,
        lastUpdated: new Date().toISOString(),
        version: '1.0'
      };

      this.cache = config;
      this.lastLoadTime = Date.now();
      
      console.log('[FORM EDITOR] Visibility rules loaded:', config);
      return config;
      
    } catch (error) {
      console.error('[FORM EDITOR] Error loading visibility rules:', error);
      // Return empty configuration
      console.log('[FORM EDITOR] No visibility rules available');
      return { rules: [] };
    }
  }

  /**
   * Save visibility rules to Dataverse table
   */
  async saveRules(rules) {
    try {
      console.log('[FORM EDITOR] Saving visibility rules to Dataverse...');
      console.log('[FORM EDITOR] Saving rules:', rules);
      
      const webApi = await this.getWebApi();
      
      // Process each rule
      for (const rule of rules) {
        console.log(`[FORM EDITOR] Processing rule: ${rule.name}`);
        
        // Add "VIS:" prefix to distinguish from relationship configs
        const fullName = `VIS: ${rule.name}`;
        
        // Check if this rule already exists
        const existingRecords = await webApi.retrieveMultipleRecords(
          this.tableName,
          `?$filter=sk_name eq '${fullName}'&$select=${this.tableName}id`
        );

        // Map fields to reuse relationship table structure
        const recordData = {
          sk_name: fullName,                              // "VIS: Hide Amount for Credit Checks"
          sk_parentfield: rule.triggerField,              // "sk_function"
          sk_childfield: rule.action || 'hide',           // "hide" or "show"
          sk_parentlabel: rule.triggerFieldLabel || '',   // "Function"
          sk_childlabel: rule.triggerValue,               // "Credit Checks" or numeric value
          sk_mappings: JSON.stringify(rule.targetFields), // ["sk_amount", "sk_currencytype"]
          sk_active: 'Yes'
        };

        if (existingRecords.entities.length > 0) {
          // Update existing record
          const recordId = existingRecords.entities[0][`${this.tableName}id`];
          await webApi.updateRecord(this.tableName, recordId, recordData);
          console.log(`[FORM EDITOR] Updated existing rule: ${rule.name}`);
        } else {
          // Create new record
          await webApi.createRecord(this.tableName, recordData);
          console.log(`[FORM EDITOR] Created new rule: ${rule.name}`);
        }
      }

      // Clear cache to force refresh
      this.cache = null;
      this.lastLoadTime = null;
      
      console.log('[FORM EDITOR] Successfully saved visibility rules');
      return { success: true };
      
    } catch (error) {
      console.error('[FORM EDITOR] Error saving visibility rules:', error);
      throw error;
    }
  }

  /**
   * Delete a visibility rule
   */
  async deleteRule(ruleName) {
    try {
      console.log(`[FORM EDITOR] Deleting rule: ${ruleName}`);
      
      const webApi = await this.getWebApi();
      
      // Add "VIS:" prefix to find the record
      const fullName = `VIS: ${ruleName}`;
      
      // Find the record
      const records = await webApi.retrieveMultipleRecords(
        this.tableName,
        `?$filter=sk_name eq '${fullName}'&$select=${this.tableName}id`
      );

      if (records.entities.length > 0) {
        const recordId = records.entities[0][`${this.tableName}id`];
        await webApi.deleteRecord(this.tableName, recordId);
        console.log(`[FORM EDITOR] Deleted rule: ${ruleName}`);
        
        // Clear cache
        this.cache = null;
        this.lastLoadTime = null;
        
        return { success: true };
      } else {
        console.warn(`[FORM EDITOR] Rule not found: ${ruleName}`);
        return { success: false, message: 'Rule not found' };
      }
      
    } catch (error) {
      console.error('[FORM EDITOR] Error deleting rule:', error);
      throw error;
    }
  }

  /**
   * Get Xrm.WebApi instance
   */
  async getWebApi() {
    return new Promise((resolve, reject) => {
      if (typeof Xrm !== 'undefined' && Xrm.WebApi) {
        resolve(Xrm.WebApi);
      } else {
        const checkXrm = setInterval(() => {
          if (typeof Xrm !== 'undefined' && Xrm.WebApi) {
            clearInterval(checkXrm);
            resolve(Xrm.WebApi);
          }
        }, 100);

        setTimeout(() => {
          clearInterval(checkXrm);
          reject(new Error('Xrm.WebApi not available'));
        }, 10000);
      }
    });
  }

  /**
   * Setup auto-refresh every 30 seconds
   */
  setupAutoRefresh() {
    setInterval(() => {
      if (this.cache) {
        console.log('[FORM EDITOR] Auto-refreshing visibility rules...');
        this.loadRules();
      }
    }, 30000); // 30 seconds
  }

  /**
   * Clear cache manually
   */
  clearCache() {
    this.cache = null;
    this.lastLoadTime = null;
    console.log('[FORM EDITOR] Cache cleared');
  }
}

export const formEditorService = new FormEditorService();

