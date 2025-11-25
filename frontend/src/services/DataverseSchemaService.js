/**
 * @file DataverseSchemaService.js - Dataverse schema CRUD operations
 * @purpose Manage entities, fields, and choice fields via Dataverse Web API
 * 
 * @description
 * This service provides full CRUD operations for Dataverse schema elements:
 * - Create/Read/Update/Delete entities (tables)
 * - Create/Read/Update/Delete attributes (fields)
 * - Create/Read/Update/Delete global option sets (choice fields)
 * 
 * @dependencies
 * - Xrm.WebApi (must run in Dataverse context)
 * - Xrm.Utility (for context and URL)
 * 
 * @apiEndpoints
 * - EntityDefinitions - Entity metadata
 * - GlobalOptionSetDefinitions - Global choice fields
 * - EntityDefinitions(LogicalName='...')/Attributes - Field metadata
 * 
 * @author AI Assistant
 * @created 2025-10-13
 */

export class DataverseSchemaService {
  constructor() {
    this.webApiUrl = null;
  }

  /**
   * Initialize the service and get WebAPI URL
   */
  initialize() {
    if (this.webApiUrl) return this.webApiUrl;

    if (typeof window === 'undefined' || !window.Xrm?.WebApi) {
      throw new Error('Xrm.WebApi not available. Must run in Dataverse context.');
    }

    const context = window.Xrm?.Utility?.getGlobalContext?.() || parent.Xrm?.Utility?.getGlobalContext?.();
    this.webApiUrl = context ? context.getClientUrl() + '/api/data/v9.2' : window.location.origin + '/api/data/v9.2';

    console.log('[LINK] DataverseSchemaService initialized:', this.webApiUrl);
    return this.webApiUrl;
  }

  /**
   * Common headers for metadata API calls
   */
  getHeaders() {
    return {
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
      'Accept': 'application/json',
      'Content-Type': 'application/json; charset=utf-8'
    };
  }

  // ============================================================================
  // GLOBAL CHOICE FIELDS (Option Sets) - CRUD
  // ============================================================================

  /**
   * Get all global choice fields with specific prefix
   * @param {string} prefix - Publisher prefix (e.g., 'sk_')
   * @returns {Promise<Object>} - Choice fields data
   */
  async getAllChoiceFields(prefix = 'sk_') {
    this.initialize();

    console.log(`[DEBUG] Loading all choice fields with prefix: ${prefix}`);

    const url = `${this.webApiUrl}/GlobalOptionSetDefinitions?$select=Name,DisplayName&$orderby=DisplayName/UserLocalizedLabel/Label`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      throw new Error(`Failed to load choice fields: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const choiceFields = {};

    if (data.value && data.value.length > 0) {
      for (const optionSet of data.value) {
        if (optionSet.Name && optionSet.Name.startsWith(prefix)) {
          const displayName = optionSet.DisplayName?.UserLocalizedLabel?.Label || optionSet.Name;

          // Load options for this choice field
          const options = await this.getChoiceFieldOptions(optionSet.Name);

          choiceFields[optionSet.Name] = {
            logicalName: optionSet.Name,
            displayName: displayName,
            options: options
          };

          console.log(`[SUCCESS] Loaded ${options.length} options for ${optionSet.Name}`);
        }
      }
    }

    console.log(`[SUCCESS] Found ${Object.keys(choiceFields).length} choice fields with prefix ${prefix}`);
    return choiceFields;
  }

  /**
   * Get options for a specific choice field
   * @param {string} choiceFieldName - Logical name of choice field
   * @returns {Promise<Array>} - Array of {value, label} objects
   */
  async getChoiceFieldOptions(choiceFieldName) {
    this.initialize();

    const url = `${this.webApiUrl}/GlobalOptionSetDefinitions(Name='${choiceFieldName}')`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      throw new Error(`Failed to load options for ${choiceFieldName}: ${response.status}`);
    }

    const data = await response.json();
    const options = [];

    if (data.Options && data.Options.length > 0) {
      data.Options.forEach(option => {
        options.push({
          value: option.Value,
          label: option.Label.UserLocalizedLabel.Label
        });
      });
    }

    return options;
  }

  /**
   * Create a new global choice field
   * @param {Object} choiceFieldData - Choice field definition
   * @param {string} choiceFieldData.name - Schema name (e.g., 'sk_mychoice')
   * @param {string} choiceFieldData.displayName - Display name
   * @param {string} choiceFieldData.description - Description (optional)
   * @param {Array} choiceFieldData.options - Array of {value, label} objects
   * @returns {Promise<Object>} - Created choice field data
   */
  async createChoiceField(choiceFieldData) {
    this.initialize();

    console.log('[NEW] Creating new choice field:', choiceFieldData.logicalName);

    const payload = {
      "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
      Name: choiceFieldData.logicalName,
      DisplayName: {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        LocalizedLabels: [
          {
            "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
            Label: choiceFieldData.displayName,
            LanguageCode: 1033
          }
        ]
      },
      Description: {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        LocalizedLabels: [
          {
            "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
            Label: choiceFieldData.description || choiceFieldData.displayName,
            LanguageCode: 1033
          }
        ]
      },
      OptionSetType: "Picklist",
      IsGlobal: true,
      Options: choiceFieldData.options.map(opt => ({
        Value: opt.value,
        Label: {
          "@odata.type": "Microsoft.Dynamics.CRM.Label",
          LocalizedLabels: [
            {
              "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
              Label: opt.label,
              LanguageCode: 1033
            }
          ]
        }
      }))
    };

    const url = `${this.webApiUrl}/GlobalOptionSetDefinitions`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create choice field: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Choice field created successfully:', choiceFieldData.name);
    return choiceFieldData;
  }

  /**
   * Update an existing choice field (global option set)
   * NOTE: Display name updates are not supported via API in most Dataverse instances
   * Only updates individual options using UpdateOptionValue
   */
  async updateChoiceField(choiceFieldData) {
    this.initialize();

    console.log('[UPDATE] Updating choice field:', choiceFieldData.logicalName);

    try {
      // Skip display name updates - not supported via API in most instances
      if (choiceFieldData.displayName) {
        console.log('[WARNING] Display name updates not supported via API - skipping:', choiceFieldData.displayName);
        console.log('[INFO] To update display name, use Power Apps maker portal');
      }

      // Update individual options if they have changed
      if (choiceFieldData.options && choiceFieldData.options.length > 0) {
        console.log('[UPDATE] Updating choice field options');
        await this.updateChoiceFieldOptions(choiceFieldData.logicalName, choiceFieldData.options);
      }

      console.log('[SUCCESS] Choice field options updated successfully');
      return true;
      
    } catch (error) {
      console.error(`[ERROR] Failed to update choice field ${choiceFieldData.logicalName}:`, error);
      throw error;
    }
  }

  /**
   * Update choice field display name using UpdateOptionSet action
   * NOTE: PUT/PATCH on GlobalOptionSetDefinitions requires full metadata and often fails
   * Use the UpdateOptionSet action instead (same pattern as UpdateOptionValue)
   */
  async updateChoiceFieldDisplayName(choiceFieldName, newDisplayName) {
    this.initialize();

    try {
      // First, get the full choice field metadata (including MetadataId)
      const currentChoiceField = await this.getChoiceFieldMetadata(choiceFieldName);
      
      if (!currentChoiceField) {
        throw new Error(`Choice field ${choiceFieldName} not found`);
      }

      // Use UpdateOptionSet action (POST) - more reliable than PUT
      const payload = {
        "OptionSet": {
          "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
          "MetadataId": currentChoiceField.MetadataId,
          "DisplayName": {
            "@odata.type": "Microsoft.Dynamics.CRM.Label",
            "LocalizedLabels": [
              {
                "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
                "Label": newDisplayName,
                "LanguageCode": 1033
              }
            ]
          },
          "Name": choiceFieldName, // Must include Name
          "OptionSetType": "Picklist" // Must specify type
        },
        "MergeLabels": false
      };

      const url = `${this.webApiUrl}/UpdateOptionSet`;

      const response = await fetch(url, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update choice field display name: ${response.status} ${errorText}`);
      }

      console.log(`[SUCCESS] Updated choice field display name: ${choiceFieldName} = "${newDisplayName}"`);
      return true;
      
    } catch (error) {
      console.error(`[ERROR] Failed to update choice field display name:`, error);
      throw error;
    }
  }

  /**
   * Get MetadataId for a choice field
   */
  async getChoiceFieldMetadataId(choiceFieldName) {
    this.initialize();

    try {
      const url = `${this.webApiUrl}/GlobalOptionSetDefinitions(Name='${choiceFieldName}')?$select=MetadataId`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to get MetadataId: ${response.status}`);
      }

      const data = await response.json();
      return data.MetadataId;
      
    } catch (error) {
      console.error(`[ERROR] Failed to get MetadataId for ${choiceFieldName}:`, error);
      return null;
    }
  }

  /**
   * Get full metadata for a choice field (including MetadataId, DisplayName, Options)
   * Used for UPDATE operations
   */
  async getChoiceFieldMetadata(choiceFieldName) {
    this.initialize();

    try {
      const url = `${this.webApiUrl}/GlobalOptionSetDefinitions(Name='${choiceFieldName}')`;
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        return data; // Returns full metadata including MetadataId, DisplayName, Options, etc.
      }
      return null;
    } catch (error) {
      console.error(`[ERROR] Failed to get metadata for ${choiceFieldName}:`, error);
      return null;
    }
  }

  /**
   * Update choice field options by comparing and updating individual options
   */
  async updateChoiceFieldOptions(choiceFieldName, newOptions) {
    this.initialize();

    try {
      // Get current choice field to compare options
      const currentChoiceField = await this.getChoiceField(choiceFieldName);
      
      if (!currentChoiceField) {
        throw new Error(`Choice field ${choiceFieldName} not found`);
      }

      const currentOptions = currentChoiceField.options || [];
      
      // Create maps for easier comparison
      const currentOptionsMap = new Map();
      currentOptions.forEach(opt => {
        currentOptionsMap.set(opt.value, opt.label);
      });
      
      const newOptionsMap = new Map();
      newOptions.forEach(opt => {
        newOptionsMap.set(opt.value, opt.label);
      });

      let updatedCount = 0;

      // Update existing options that have changed labels
      for (const [value, newLabel] of newOptionsMap) {
        const currentLabel = currentOptionsMap.get(value);
        if (currentLabel && currentLabel !== newLabel) {
          console.log(`[UPDATE] Updating option ${value}: "${currentLabel}" → "${newLabel}"`);
          await this.updateChoiceOption(choiceFieldName, value, newLabel);
          updatedCount++;
        }
      }

      console.log(`[SUCCESS] Updated ${updatedCount} choice field options`);
      return true;
      
    } catch (error) {
      console.error(`[ERROR] Failed to update choice field options:`, error);
      throw error;
    }
  }

  /**
   * Update a single choice option using UpdateOptionValue action
   */
  async updateChoiceOption(choiceFieldName, value, newLabel) {
    this.initialize();

    const payload = {
      OptionSetName: choiceFieldName,
      Value: parseInt(value),
      Label: {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        LocalizedLabels: [
          {
            "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
            Label: newLabel,
            LanguageCode: 1033
          }
        ]
      },
      MergeLabels: false
    };

    const url = `${this.webApiUrl}/UpdateOptionValue`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update choice option: ${response.status} ${errorText}`);
    }

    console.log(`[SUCCESS] Updated choice option: ${choiceFieldName}[${value}] = "${newLabel}"`);
    return true;
  }

  /**
   * Delete a choice field (global option set)
   */
  async deleteChoiceField(logicalName) {
    this.initialize();

    console.log('[DELETE] Deleting choice field:', logicalName);

    const url = `${this.webApiUrl}/GlobalOptionSetDefinitions(Name='${logicalName}')`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete choice field: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Choice field deleted successfully:', logicalName);
    return true;
  }

  /**
   * Add an option to an existing choice field
   * @param {string} choiceFieldName - Logical name of choice field
   * @param {number} value - Option value
   * @param {string} label - Option label
   * @returns {Promise<void>}
   */
  async addChoiceOption(choiceFieldName, value, label) {
    this.initialize();

    console.log(`[ADD] Adding option to ${choiceFieldName}: ${value} = ${label}`);

    const payload = {
      OptionSetName: choiceFieldName,
      Value: parseInt(value),
      Label: {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        LocalizedLabels: [
          {
            "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
            Label: label,
            LanguageCode: 1033
          }
        ]
      }
    };

    const url = `${this.webApiUrl}/InsertOptionValue`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to add option: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Option added successfully');
  }

  /**
   * Delete a choice option from a choice field
   * @param {string} choiceFieldName - Logical name of choice field
   * @param {number} value - Numerical value of option to delete
   * @returns {Promise<void>}
   */
  async deleteChoiceOption(choiceFieldName, value) {
    this.initialize();

    console.log(`[DELETE] Deleting option from ${choiceFieldName}: ${value}`);

    const payload = {
      OptionSetName: choiceFieldName,
      Value: parseInt(value)
    };

    const url = `${this.webApiUrl}/DeleteOptionValue`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete option: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Option deleted successfully');
  }

  /**
   * Delete a choice field
   * @param {string} choiceFieldName - Logical name of choice field
   * @returns {Promise<void>}
   */
  async deleteChoiceField(choiceFieldName) {
    this.initialize();

    console.log(`[DELETE] Deleting choice field: ${choiceFieldName}`);

    const url = `${this.webApiUrl}/GlobalOptionSetDefinitions(Name='${choiceFieldName}')`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete choice field: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Choice field deleted successfully');
  }

  // ============================================================================
  // ENTITIES (Tables) - CRUD
  // ============================================================================

  /**
   * Get all entities from Dataverse (dynamic loading like test2.html)
   * @param {string} prefix - Optional prefix filter (e.g., 'sk')
   * @returns {Promise<Array>} - Array of entity metadata
   */
  async getAllEntities(prefix = '') {
    this.initialize();

    console.log(`[LOAD] Loading all entities${prefix ? ` with prefix: ${prefix}` : ''}...`);

    try {
      // Use the proven working pattern from test2.html
      const url = `${this.webApiUrl}/EntityDefinitions?$select=LogicalName,SchemaName,DisplayName,IsCustomEntity,ObjectTypeCode`;
      const all = [];
      let nextUrl = url;

      while (nextUrl) {
        const response = await fetch(nextUrl, {
          method: 'GET',
          headers: this.getHeaders()
        });

        if (!response.ok) {
          throw new Error(`Failed to load entities: ${response.status}`);
        }

        const data = await response.json();
        (data.value || []).forEach(entity => {
          const schema = entity.SchemaName || '';
          const entityPrefix = schema.includes('_') ? schema.split('_')[0] : '';
          
          // Apply prefix filter if specified
          if (!prefix || entityPrefix.toLowerCase() === prefix.toLowerCase().replace('_', '')) {
            all.push({
              logicalName: entity.LogicalName || '',
              schemaName: entity.SchemaName || '',
              displayName: entity.DisplayName?.UserLocalizedLabel?.Label || entity.LogicalName,
              pluralName: entity.DisplayCollectionName?.UserLocalizedLabel?.Label || entity.DisplayName?.UserLocalizedLabel?.Label + 's',
              isCustom: !!entity.IsCustomEntity,
              objectTypeCode: entity.ObjectTypeCode,
              prefix: entityPrefix,
              exists: true
            });
          }
        });

        nextUrl = data['@odata.nextLink'] || null;
      }

      console.log(`[SUCCESS] Loaded ${all.length} entities${prefix ? ` with prefix '${prefix}'` : ''}`);
      return all;
    } catch (error) {
      console.error('❌ [DataverseSchemaService] Error loading entities:', error);
      throw error;
    }
  }

  /**
   * Publish schema changes (entities, fields, choice fields)
   * @param {string} entityLogicalName - Optional specific entity to publish. If not provided, publishes all customizations.
   * @returns {Promise<void>}
   */
  async publishChanges(entityLogicalName = null) {
    this.initialize();

    console.log('📢 Publishing schema changes...');

    const publishPayload = entityLogicalName
      ? {
          ParameterXml: `<importexportxml><entities><entity>${entityLogicalName}</entity></entities></importexportxml>`
        }
      : {}; // Empty payload publishes all customizations

    const response = await fetch(`${this.webApiUrl}/PublishXml`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(publishPayload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to publish changes: ${response.status} - ${errorText}`);
    }

    console.log('[SUCCESS] Schema changes published successfully');
  }

  /**
   * Check if entity already exists by SchemaName or LogicalName
   * @param {Object} params - Check parameters
   * @param {string} params.schemaName - Schema name to check
   * @param {string} params.logicalName - Logical name to check
   * @returns {Promise<boolean>} - True if entity exists
   */
  async entityExists({ schemaName, logicalName }) {
    this.initialize();

    try {
      const parts = [];
      if (schemaName) parts.push(`SchemaName eq '${schemaName}'`);
      if (logicalName) parts.push(`LogicalName eq '${logicalName}'`);
      
      if (parts.length === 0) return false;
      
      const filter = parts.join(' or ');
      const url = `${this.webApiUrl}/EntityDefinitions?$select=LogicalName,SchemaName&$filter=${filter}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        console.warn('[WARNING] Could not check entity existence:', response.status);
        return false;
      }

      const data = await response.json();
      return (data.value || []).length > 0;
    } catch (error) {
      console.warn('[WARNING] Error checking entity existence:', error.message);
      return false;
    }
  }

  /**
   * Wait for an entity to be fully created and available
   * Polls Dataverse until entity exists or timeout
   * @param {string} logicalName - Logical name of entity to check
   * @param {number} maxWaitMs - Maximum time to wait in milliseconds (default: 30000)
   * @param {number} pollIntervalMs - Time between checks in milliseconds (default: 1000)
   * @returns {Promise<boolean>} - True if entity exists, false if timeout
   */
  async waitForEntityCreation(logicalName, maxWaitMs = 30000, pollIntervalMs = 1000) {
    this.initialize();

    console.log(`[WAIT] Waiting for entity '${logicalName}' to be available...`);
    
    const startTime = Date.now();
    let attempts = 0;

    while (Date.now() - startTime < maxWaitMs) {
      attempts++;
      
      try {
        const exists = await this.entityExists({ logicalName });
        
        if (exists) {
          console.log(`[SUCCESS] Entity '${logicalName}' is now available (after ${attempts} checks, ${Date.now() - startTime}ms)`);
          return true;
        }
        
        // Wait before next check
        await new Promise(resolve => setTimeout(resolve, pollIntervalMs));
        
      } catch (error) {
        console.warn(`[WARN] Check ${attempts} failed:`, error.message);
        await new Promise(resolve => setTimeout(resolve, pollIntervalMs));
      }
    }

    console.error(`[ERROR] Timeout waiting for entity '${logicalName}' (waited ${maxWaitMs}ms)`);
    return false;
  }

  /**
   * Create a new entity
   * @param {Object} entityData - Entity definition
   * @param {string} entityData.schemaName - Schema name (e.g., 'sk_MyTable')
   * @param {string} entityData.displayName - Display name
   * @param {string} entityData.pluralName - Plural display name
   * @param {string} entityData.description - Description
   * @param {string} entityData.ownershipType - Ownership type (UserOwned/OrganizationOwned)
   * @param {string} entityData.primaryNameField - Primary name field suffix
   * @param {string} entityData.solutionUniqueName - Solution to add to
   * @returns {Promise<Object>} - Created entity data
   */
  /**
   * Create a new entity/table using POST CreateEntity action
   * Based on working playbook pattern
   * @param {Object} entityData - Entity configuration
   * @returns {Promise<Object>} Created entity data
   */
  async createEntity(entityData) {
    this.initialize();

    console.log('[NEW] Creating new entity:', entityData.schemaName);

    const {
      schemaName,
      displayName,
      pluralName,
      description,
      ownershipType = 'UserOwned',
      primaryNameField = 'name',
      solutionUniqueName
    } = entityData;

    // Extract prefix from schema name
    const prefix = schemaName.includes('_') ? schemaName.split('_')[0] : schemaName.substring(0, schemaName.indexOf('_') || schemaName.length);
    const primaryNameSchema = primaryNameField.startsWith(prefix + '_') ? primaryNameField : `${prefix}_${primaryNameField}`;
    const displayPlural = pluralName || (displayName.endsWith('s') ? displayName : `${displayName}s`);
    const logicalName = schemaName.toLowerCase();

    // Preflight: block duplicates by SchemaName or LogicalName
    const exists = await this.entityExists({ schemaName, logicalName });
    if (exists) {
      const msg = `A table with SchemaName '${schemaName}' (or LogicalName '${logicalName}') already exists. ` +
                  `Pick a different name (e.g., ${schemaName}_2).`;
      console.warn('[WARNING]', msg);
      throw new Error(msg);
    }

    // Helper function for localized labels
    const labelObj = (label) => ({
      LocalizedLabels: [{ Label: label, LanguageCode: 1033 }]
    });

    // Build Entity metadata (CORRECT PATTERN from working HTML tool)
    const entityMetadata = {
      "@odata.type": "Microsoft.Dynamics.CRM.EntityMetadata",
      SchemaName: schemaName,
      DisplayName: labelObj(displayName),
      DisplayCollectionName: labelObj(displayPlural),
      Description: labelObj(description || 'Created via Web API'),
      OwnershipType: ownershipType,
      IsActivity: false,
      HasActivities: false,
      HasNotes: true,
      PrimaryNameAttribute: primaryNameSchema, // ✅ STRING reference (not object!)
      Attributes: [
        // ✅ Deep-insert primary name attribute
        {
          "@odata.type": "Microsoft.Dynamics.CRM.StringAttributeMetadata",
          SchemaName: primaryNameSchema,
          RequiredLevel: { Value: "ApplicationRequired" },
          MaxLength: 100,
          DisplayName: labelObj(`${displayName} Name`),
          Description: labelObj("Primary Name"),
          AttributeType: "String",
          AttributeTypeName: { Value: "StringType" },
          IsPrimaryName: true // ✅ Mark as primary name
        }
      ]
    };

    // POST to EntityDefinitions (REST endpoint)
    const url = `${this.webApiUrl}/EntityDefinitions`;
    const headers = {
      ...this.getHeaders(),
      ...(solutionUniqueName 
        ? { "MSCRM.SolutionUniqueName": solutionUniqueName }
        : {}
      )
    };
    
    console.log('[DEBUG] POSTing to EntityDefinitions with payload:', JSON.stringify(entityMetadata, null, 2));
    
    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      credentials: 'same-origin',
      body: JSON.stringify(entityMetadata)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ERROR] EntityDefinitions POST failed:', response.status, errorText);
      throw new Error(`Failed to create entity: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Entity created successfully:', schemaName);
    return entityData;
  }

  /**
   * Update an existing entity using PUT with MetadataId
   */
  async updateEntity(entityData) {
    this.initialize();

    console.log('[UPDATE] Updating entity:', entityData.logicalName);

    try {
      // First, get the MetadataId of the entity
      const metadataId = await this.getEntityMetadataId(entityData.logicalName);
      
      if (!metadataId) {
        throw new Error(`MetadataId not found for entity: ${entityData.logicalName}`);
      }

      const payload = {
        DisplayName: {
          LocalizedLabels: [
            {
              Label: entityData.displayName,
              LanguageCode: 1033
            }
          ]
        }
      };

      const url = `${this.webApiUrl}/EntityDefinitions(${metadataId})`;

      const response = await fetch(url, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update entity: ${response.status} ${errorText}`);
      }

      console.log('[SUCCESS] Entity updated successfully:', entityData.logicalName);
      return true;
      
    } catch (error) {
      console.error(`[ERROR] Failed to update entity:`, error);
      throw error;
    }
  }

  /**
   * Get MetadataId for an entity
   */
  async getEntityMetadataId(entityLogicalName) {
    this.initialize();

    try {
      const url = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')?$select=MetadataId`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to get MetadataId: ${response.status}`);
      }

      const data = await response.json();
      return data.MetadataId;
      
    } catch (error) {
      console.error(`[ERROR] Failed to get MetadataId for ${entityLogicalName}:`, error);
      return null;
    }
  }

  /**
   * Delete an entity
   * @param {string} logicalName - Logical name of entity
   * @returns {Promise<void>}
   */
  async deleteEntity(logicalName) {
    this.initialize();

    console.log(`[DELETE] Deleting entity: ${logicalName}`);

    const url = `${this.webApiUrl}/EntityDefinitions(LogicalName='${logicalName}')`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete entity: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Entity deleted successfully');
  }

  // ============================================================================
  // ATTRIBUTES (Fields) - CRUD
  // ============================================================================

  /**
   * Get all fields for an entity
   * @param {string} entityLogicalName - Entity logical name
   * @returns {Promise<Array>} - Array of field metadata
   */
  async getEntityFields(entityLogicalName) {
    this.initialize();

    console.log(`[DEBUG] Loading fields for entity: ${entityLogicalName}`);

    // NOTE: We skip the complex $select query because most Dataverse instances don't support it
    // Go directly to the simpler API that works reliably
    return await this.getEntityFieldsAlternative(entityLogicalName);
  }

  /**
   * Alternative method to get entity fields using simpler metadata API
   * @param {string} entityLogicalName - Entity logical name
   * @returns {Promise<Array>} - Array of field metadata
   */
  async getEntityFieldsAlternative(entityLogicalName) {
    // Note: This is the primary method for most Dataverse instances due to API limitations
    console.log(`[DEBUG] Loading field metadata for entity: ${entityLogicalName}`);

    try {
      // Try a simpler approach - get entity definition and then get attributes separately
      const entityUrl = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')`;
      const entityResponse = await fetch(entityUrl, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!entityResponse.ok) {
        console.warn(`[WARNING] Could not get entity definition for ${entityLogicalName}: ${entityResponse.status}`);
        return [];
      }

      // Now get attributes with a simpler query
      const attributesUrl = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')/Attributes`;
      const attributesResponse = await fetch(attributesUrl, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!attributesResponse.ok) {
        console.warn(`[WARNING] Could not get attributes for ${entityLogicalName}: ${attributesResponse.status}`);
        return [];
      }

      const data = await attributesResponse.json();
      const fields = [];

      (data.value || []).forEach(attribute => {
        fields.push({
          logicalName: attribute.LogicalName,
          displayName: attribute.DisplayName?.UserLocalizedLabel?.Label || attribute.LogicalName,
          type: attribute.AttributeType || 'String',
          required: attribute.RequiredLevel?.Value === 'ApplicationRequired' || false,
          maxLength: attribute.MaxLength || null,
          precision: attribute.Precision || null,
          minValue: attribute.MinValue || null,
          maxValue: attribute.MaxValue || null,
          sampleValue: null,
          formattedValue: null
        });
      });

      console.log(`✅ Loaded ${fields.length} fields with full metadata for ${entityLogicalName}`);
      return fields;
    } catch (error) {
      console.error(`❌ [DataverseSchemaService] Alternative method failed for ${entityLogicalName}:`, error);
      return [];
    }
  }

  /**
   * Fallback method to get entity fields using discovery approach
   * @param {string} entityLogicalName - Entity logical name
   * @returns {Promise<Array>} - Array of field metadata
   */
  async getEntityFieldsFallback(entityLogicalName) {
    console.log(`[FALLBACK] Using discovery method for entity: ${entityLogicalName}`);

    try {
      // Use discovery method: query with ?$select=*&$top=1
      const result = await window.Xrm.WebApi.retrieveMultipleRecords(entityLogicalName, '?$select=*&$top=1');

      console.log(`[DEBUG] Discovery result for ${entityLogicalName}:`, result);

      if (result.entities.length === 0) {
        console.log(`[WARNING] No entities found for ${entityLogicalName} - table might be empty or not accessible`);
        return [];
      }

      const sampleRecord = result.entities[0];
      const fields = [];

      Object.keys(sampleRecord).forEach(key => {
        if (!key.startsWith('@') && !key.includes('@OData')) {
          fields.push({
            logicalName: key,
            displayName: key, // Use logical name as display name for fallback
            type: typeof sampleRecord[key],
            required: false, // Not available from discovery
            maxLength: null,
            precision: null,
            minValue: null,
            maxValue: null,
            sampleValue: sampleRecord[key],
            formattedValue: sampleRecord[`${key}@OData.Community.Display.V1.FormattedValue`]
          });
        }
      });

      console.log(`[SUCCESS] Found ${fields.length} fields in ${entityLogicalName} (fallback method):`, fields.map(f => f.logicalName));
      return fields;
    } catch (error) {
      console.error(`❌ [DataverseSchemaService] Fallback method failed for ${entityLogicalName}:`, error);
      console.error(`[DEBUG] Error details:`, {
        message: error.message,
        stack: error.stack,
        entityLogicalName
      });
      return [];
    }
  }

  /**
   * Create a new field (attribute) on an entity
   * @param {string} entityLogicalName - Entity logical name
   * @param {Object} fieldData - Field definition
   * @param {string} fieldData.schemaName - Schema name (e.g., 'sk_MyField')
   * @param {string} fieldData.displayName - Display name
   * @param {string} fieldData.type - Field type ('String', 'Integer', 'DateTime', 'Boolean', 'Decimal', 'Picklist', 'Lookup')
   * @param {Object} fieldData.typeSpecificData - Type-specific properties
   * @returns {Promise<Object>} - Created field data
   */
  async createField(entityLogicalName, fieldData) {
    this.initialize();

    // Ensure we have the required SchemaName
    const schemaName = fieldData.schemaName || fieldData.logicalName;
    console.log(`[NEW] Creating new field on ${entityLogicalName}:`, schemaName);

    const basePayload = {
      SchemaName: schemaName,
      DisplayName: {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        LocalizedLabels: [
          {
            "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
            Label: fieldData.displayName,
            LanguageCode: 1033
          }
        ]
      },
      Description: {
        "@odata.type": "Microsoft.Dynamics.CRM.Label",
        LocalizedLabels: [
          {
            "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
            Label: fieldData.description || fieldData.displayName,
            LanguageCode: 1033
          }
        ]
      },
      RequiredLevel: {
        Value: fieldData.required ? "ApplicationRequired" : "None" // ✅ Fixed: removed OptionSetValue wrapper
      }
    };

    let payload;

    // Build type-specific payload
    switch (fieldData.type) {
      case 'String':
        payload = {
          "@odata.type": "Microsoft.Dynamics.CRM.StringAttributeMetadata",
          ...basePayload,
          MaxLength: fieldData.typeSpecificData?.maxLength || 100,
          FormatName: {
            Value: "Text"
          }
        };
        break;

      case 'Integer':
        payload = {
          "@odata.type": "Microsoft.Dynamics.CRM.IntegerAttributeMetadata",
          ...basePayload,
          Format: "None",
          MinValue: fieldData.typeSpecificData?.minValue || -2147483648,
          MaxValue: fieldData.typeSpecificData?.maxValue || 2147483647
        };
        break;

      case 'Decimal':
        payload = {
          "@odata.type": "Microsoft.Dynamics.CRM.DecimalAttributeMetadata",
          ...basePayload,
          Precision: fieldData.typeSpecificData?.precision || 2,
          MinValue: fieldData.typeSpecificData?.minValue || -100000000000,
          MaxValue: fieldData.typeSpecificData?.maxValue || 100000000000
        };
        break;

      case 'DateTime':
        payload = {
          "@odata.type": "Microsoft.Dynamics.CRM.DateTimeAttributeMetadata",
          ...basePayload,
          Format: fieldData.typeSpecificData?.format || "DateOnly"
        };
        break;

      case 'Boolean':
        payload = {
          "@odata.type": "Microsoft.Dynamics.CRM.BooleanAttributeMetadata",
          ...basePayload,
          OptionSet: {
            TrueOption: {
              Value: 1,
              Label: {
                "@odata.type": "Microsoft.Dynamics.CRM.Label",
                LocalizedLabels: [
                  {
                    "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
                    Label: fieldData.typeSpecificData?.trueLabel || "Yes",
                    LanguageCode: 1033
                  }
                ]
              }
            },
            FalseOption: {
              Value: 0,
              Label: {
                "@odata.type": "Microsoft.Dynamics.CRM.Label",
                LocalizedLabels: [
                  {
                    "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
                    Label: fieldData.typeSpecificData?.falseLabel || "No",
                    LanguageCode: 1033
                  }
                ]
              }
            }
          }
        };
        break;

      case 'Picklist':
        if (fieldData.typeSpecificData?.globalOptionSetName || fieldData.globalOptionSetName) {
          // GLOBAL CHOICE FIELD: Reference existing global option set
          const globalOptionSetName = fieldData.typeSpecificData?.globalOptionSetName || fieldData.globalOptionSetName;
          console.log(`[INFO] Creating field with global option set: ${globalOptionSetName}`);
          
          // Verify the global option set exists
          const globalOptionSetMetadataId = await this.getGlobalOptionSetMetadataId(globalOptionSetName);
          if (!globalOptionSetMetadataId) {
            console.warn(`⚠️ Global option set '${globalOptionSetName}' not found — field creation skipped.`);
            throw new Error(`Global option set not found: ${globalOptionSetName}`);
          }
          console.log(`[INFO] Using global option set MetadataId: ${globalOptionSetMetadataId}`);
          
          // ✅ FINAL SOLUTION: Use Name-based binding (NO GUID, NO slash)
          // Based on comprehensive Dataverse guide - this is the correct approach
          payload = {
            "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
            SchemaName: schemaName,
            DisplayName: {
              "@odata.type": "Microsoft.Dynamics.CRM.Label",
              LocalizedLabels: [
                {
                  "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
                  Label: fieldData.displayName,
                  LanguageCode: 1033
                }
              ]
            },
            Description: {
              "@odata.type": "Microsoft.Dynamics.CRM.Label",
              LocalizedLabels: [
                {
                  "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
                  Label: fieldData.description || fieldData.displayName,
                  LanguageCode: 1033
                }
              ]
            },
            RequiredLevel: {
              "@odata.type": "Microsoft.Dynamics.CRM.AttributeRequiredLevelManagedProperty",
              Value: fieldData.required ? "ApplicationRequired" : "None"
            },
            AttributeTypeName: {
              Value: "PicklistType"
            },
            // ✅ CORRECT: Use Name-based binding (NO GUID, NO slash)
            "OptionSet@odata.bind": `GlobalOptionSetDefinitions(Name='${globalOptionSetName}')`
          };
          
          // Debug: Log the exact payload being sent
          console.log('[DEBUG] Global choice field payload:', JSON.stringify(payload, null, 2));
          console.log('[DEBUG] OptionSet@odata.bind value:', payload["OptionSet@odata.bind"]);
        } else {
          // LOCAL CHOICE FIELD: Create new local option set
          payload = {
            "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
            ...basePayload,
            OptionSet: {
              "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
              IsGlobal: false,
              OptionSetType: "Picklist",
              Options: []
            }
          };
        }
        break;

      default:
        throw new Error(`Unsupported field type: ${fieldData.type}`);
    }

    const url = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')/Attributes`;

    // Use LDC_Rejected solution (working solution from the environment)
    // Alternative solutions: BSS_ANALYTICS, Crdf330
    // Do NOT use "Default" - it can cause GUID validation errors
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Accept': 'application/json',
        'OData-Version': '4.0',
        'OData-MaxVersion': '4.0',
        'MSCRM.SolutionUniqueName': 'LDC_Rejected'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ERROR] Field creation failed:', errorText);
      throw new Error(`Failed to create field: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Field created successfully:', fieldData.schemaName);
    
    // TODO: Optional - Publish the entity after field creation
    // POST /api/data/v9.2/PublishXml
    // Body: { "ParameterXml": "<importexportxml><entities><entity>ENTITY_NAME</entity></entities></importexportxml>" }
    
    return fieldData;
  }

  /**
   * Get the MetadataId of a global option set by its name
   * @param {string} optionSetName - The name of the global option set
   * @returns {Promise<string|null>} - The MetadataId (GUID) or null if not found
   */
  async getGlobalOptionSetMetadataId(optionSetName) {
    this.initialize();
    try {
      const url = `${this.webApiUrl}/GlobalOptionSetDefinitions(Name='${optionSetName}')?$select=MetadataId,Name`;
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });
      
      if (!response.ok) {
        console.error(`[ERROR] Failed to get global option set MetadataId: ${response.status}`);
        return null;
      }
      
      const data = await response.json();
      return data.MetadataId;
    } catch (error) {
      console.error(`[ERROR] Failed to get global option set MetadataId for ${optionSetName}:`, error);
      return null;
    }
  }

  /**
   * Delete a field from an entity
   * @param {string} entityLogicalName - Entity logical name
   * @param {string} fieldLogicalName - Field logical name
   * @returns {Promise<void>}
   */
  async deleteField(entityLogicalName, fieldLogicalName) {
    this.initialize();

    console.log(`[DELETE] Deleting field: ${entityLogicalName}.${fieldLogicalName}`);

    const url = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')/Attributes(LogicalName='${fieldLogicalName}')`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete field: ${response.status} ${errorText}`);
    }

    console.log('[SUCCESS] Field deleted successfully');
  }

  /**
   * Get all solutions from Dataverse
   * @returns {Promise<Array>} Array of solution objects
   */
  async getSolutions() {
    this.initialize();

    try {
      console.log('[LOAD] Loading solutions...');
      
      const url = `${this.webApiUrl}/solutions?$select=solutionid,uniquename,friendlyname&$filter=ismanaged eq false`;
      const all = [];
      let nextUrl = url;

      while (nextUrl) {
        const response = await fetch(nextUrl, {
          method: 'GET',
          headers: this.getHeaders()
        });

        if (!response.ok) {
          throw new Error(`Failed to load solutions: ${response.status}`);
        }

        const data = await response.json();
        (data.value || []).forEach(solution => {
          if (solution.uniquename) {
            all.push({
              solutionId: solution.solutionid,
              uniqueName: solution.uniquename,
              friendlyName: solution.friendlyname || solution.uniquename
            });
          }
        });

        nextUrl = data['@odata.nextLink'] || null;
      }

      console.log(`[SUCCESS] Loaded ${all.length} solutions`);
      return all;
    } catch (error) {
      console.error('❌ [DataverseSchemaService] Error loading solutions:', error);
      throw error;
    }
  }

  /**
   * Get all relationships for an entity
   * @param {string} entityLogicalName - Entity logical name
   * @returns {Promise<Array>} Array of relationship metadata
   */
  async getEntityRelationships(entityLogicalName) {
    this.initialize();

    console.log(`[DEBUG] Loading relationships for entity: ${entityLogicalName}`);

    try {
      const url = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')/OneToManyRelationships?$select=SchemaName,ReferencedEntity,ReferencingEntity,ReferencedAttribute,ReferencingAttribute`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to load relationships: ${response.status}`);
      }

      const data = await response.json();
      const relationships = (data.value || []).map(rel => ({
        schemaName: rel.SchemaName,
        referencedEntity: rel.ReferencedEntity,
        referencingEntity: rel.ReferencingEntity,
        referencedAttribute: rel.ReferencedAttribute,
        referencingAttribute: rel.ReferencingAttribute,
        type: 'OneToMany'
      }));

      console.log(`[SUCCESS] Found ${relationships.length} relationships for ${entityLogicalName}`);
      return relationships;
    } catch (error) {
      console.error('❌ [DataverseSchemaService] Error loading relationships:', error);
      throw error;
    }
  }

  /**
   * Get all relationships across all entities
   * @returns {Promise<Array>} Array of all relationship metadata
   */
  async getAllRelationships() {
    this.initialize();

    console.log('[DEBUG] Loading all relationships...');

    try {
      // Use the correct EntityDefinitions API to get relationships
      const url = `${this.webApiUrl}/EntityDefinitions?$select=LogicalName,DisplayName&$expand=OneToManyRelationships($select=SchemaName,ReferencedEntity,ReferencingEntity,ReferencedAttribute,ReferencingAttribute)`;
      const all = [];
      let nextUrl = url;

      while (nextUrl) {
        const response = await fetch(nextUrl, {
          method: 'GET',
          headers: this.getHeaders()
        });

        if (!response.ok) {
          console.warn(`[WARNING] Relationships API failed (${response.status}), returning empty array`);
          return [];
        }

        const data = await response.json();
        (data.value || []).forEach(entity => {
          if (entity.OneToManyRelationships) {
            entity.OneToManyRelationships.forEach(rel => {
              all.push({
                schemaName: rel.SchemaName,
                referencedEntity: rel.ReferencedEntity,
                referencingEntity: rel.ReferencingEntity,
                referencedAttribute: rel.ReferencedAttribute,
                referencingAttribute: rel.ReferencingAttribute,
                type: 'OneToMany'
              });
            });
          }
        });

        nextUrl = data['@odata.nextLink'] || null;
      }

      console.log(`[SUCCESS] Loaded ${all.length} relationships`);
      return all;
    } catch (error) {
      console.error('❌ [DataverseSchemaService] Error loading all relationships:', error);
      // Don't throw - just return empty array so the page doesn't crash
      return [];
    }
  }

  /**
   * Get a specific choice field by logical name
   * @param {string} logicalName - Choice field logical name
   * @returns {Promise<Object|null>} - Choice field data or null if not found
   */
  async getChoiceField(logicalName) {
    this.initialize();

    try {
      const url = `${this.webApiUrl}/GlobalOptionSetDefinitions(Name='${logicalName}')`;
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        return {
          logicalName: data.LogicalName,
          displayName: data.DisplayName?.UserLocalizedLabel?.Label || data.LogicalName,
          description: data.Description?.UserLocalizedLabel?.Label || '',
          options: data.Options?.map(option => ({
            value: option.Value,
            label: option.Label?.UserLocalizedLabel?.Label || option.Value.toString()
          })) || []
        };
      } else if (response.status === 404) {
        return null; // Choice field doesn't exist
      } else {
        throw new Error(`Failed to get choice field: ${response.status}`);
      }
    } catch (error) {
      console.error(`❌ [DataverseSchemaService] Error getting choice field ${logicalName}:`, error);
      return null;
    }
  }

  /**
   * Check if an attribute exists on an entity
   * @param {string} entityLogicalName - Entity logical name
   * @param {string} attributeLogicalName - Attribute logical name
   * @returns {Promise<boolean>} - True if attribute exists
   */
  async attributeExists(entityLogicalName, attributeLogicalName) {
    this.initialize();

    try {
      const url = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')/Attributes(LogicalName='${attributeLogicalName}')`;
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });

      return response.ok;
    } catch (error) {
      console.error(`❌ [DataverseSchemaService] Error checking attribute existence:`, error);
      return false;
    }
  }

  /**
   * Get all publishers from Dataverse
   * @returns {Promise<Array>} Array of publisher objects
   */
  async getPublishers() {
    this.initialize();

    try {
      console.log('[LOAD] Loading publishers...');
      
      const url = `${this.webApiUrl}/publishers?$select=customizationprefix,friendlyname`;
      const all = [];
      let nextUrl = url;

      while (nextUrl) {
        const response = await fetch(nextUrl, {
          method: 'GET',
          headers: this.getHeaders()
        });

        if (!response.ok) {
          throw new Error(`Failed to load publishers: ${response.status}`);
        }

        const data = await response.json();
        (data.value || []).forEach(publisher => {
          if (publisher.customizationprefix) {
            all.push({
              customizationprefix: publisher.customizationprefix.toLowerCase(),
              friendlyname: publisher.friendlyname
            });
          }
        });

        nextUrl = data['@odata.nextLink'] || null;
      }

      console.log(`[SUCCESS] Loaded ${all.length} publishers`);
      return all;
    } catch (error) {
      console.error('❌ [DataverseSchemaService] Error loading publishers:', error);
      throw error;
    }
  }

  /**
   * Update an existing field
   */
  async updateField(entityLogicalName, fieldData) {
    this.initialize();

    console.log(`[UPDATE] Updating field ${entityLogicalName}.${fieldData.logicalName}`);

    try {
      // Get field metadata ID
      const metadataId = await this.getFieldMetadataId(entityLogicalName, fieldData.logicalName);
      if (!metadataId) {
        throw new Error(`MetadataId not found for field: ${fieldData.logicalName}`);
      }

      // Build update payload
      const payload = this.buildFieldUpdatePayload(fieldData);

      // Use PUT with MetadataId
      const url = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')/Attributes(${metadataId})`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update field: ${response.status} ${errorText}`);
      }

      console.log(`[SUCCESS] Updated field: ${fieldData.logicalName}`);
      return true;
    } catch (error) {
      console.error(`[ERROR] Failed to update field ${fieldData.logicalName}:`, error);
      throw error;
    }
  }

  /**
   * Get field metadata ID
   */
  async getFieldMetadataId(entityLogicalName, fieldLogicalName) {
    this.initialize();
    
    try {
      const url = `${this.webApiUrl}/EntityDefinitions(LogicalName='${entityLogicalName}')/Attributes(LogicalName='${fieldLogicalName}')?$select=MetadataId`;
      const response = await fetch(url, {
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to get field metadata: ${response.status}`);
      }

      const data = await response.json();
      return data.MetadataId;
    } catch (error) {
      console.error(`[ERROR] Failed to get field metadata ID:`, error);
      return null;
    }
  }

  /**
   * Build field update payload
   */
  buildFieldUpdatePayload(fieldData) {
    const payload = {};

    // Update DisplayName if provided
    if (fieldData.displayName) {
      payload.DisplayName = {
        LocalizedLabels: [
          {
            Label: fieldData.displayName,
            LanguageCode: 1033
          }
        ]
      };
    }

    // Update Description if provided
    if (fieldData.description) {
      payload.Description = {
        LocalizedLabels: [
          {
            Label: fieldData.description,
            LanguageCode: 1033
          }
        ]
      };
    }

    // Update RequiredLevel if provided
    if (fieldData.required !== undefined) {
      payload.RequiredLevel = {
        Value: fieldData.required ? "ApplicationRequired" : "None"
      };
    }

    // Update MaxLength for String fields
    if (fieldData.type === 'String' && fieldData.maxLength !== undefined) {
      payload.MaxLength = fieldData.maxLength;
    }

    // Update Precision for Decimal fields
    if (fieldData.type === 'Decimal' && fieldData.precision !== undefined) {
      payload.Precision = fieldData.precision;
    }

    // Update MinValue and MaxValue for Decimal fields
    if (fieldData.type === 'Decimal') {
      if (fieldData.minValue !== undefined) {
        payload.MinValue = fieldData.minValue;
      }
      if (fieldData.maxValue !== undefined) {
        payload.MaxValue = fieldData.maxValue;
      }
    }

    return payload;
  }


  /**
   * Create a relationship
   */
  async createRelationship(relationshipData) {
    this.initialize();
    
    console.log(`[CREATE] Creating relationship ${relationshipData.schemaName}`);
    
    // Determine relationship type and endpoint
    const isOneToMany = relationshipData.type === 'OneToMany' || relationshipData.relationshipType === 'OneToManyRelationship';
    const isManyToMany = relationshipData.type === 'ManyToMany' || relationshipData.relationshipType === 'ManyToManyRelationship';
    const isManyToOne = relationshipData.type === 'ManyToOne' || relationshipData.relationshipType === 'ManyToOneRelationship';
    
    let endpoint;
    let payload;
    
    if (isOneToMany || isManyToOne) {
      // One-to-Many relationship
      endpoint = `${this.webApiUrl}/RelationshipDefinitions`;
      payload = {
        "@odata.type": "Microsoft.Dynamics.CRM.OneToManyRelationshipMetadata",
        "SchemaName": relationshipData.schemaName,
        "ReferencedEntity": relationshipData.referencedEntity,
        "ReferencedAttribute": relationshipData.referencedAttribute || `${relationshipData.referencedEntity}id`,
        "ReferencingEntity": relationshipData.referencingEntity,
        // Don't specify ReferencingAttribute - Dataverse creates it automatically from the Lookup field
        "Lookup": {
          "@odata.type": "Microsoft.Dynamics.CRM.LookupAttributeMetadata",
          "SchemaName": relationshipData.lookupFieldSchemaName || relationshipData.schemaName.replace(/^(lk_|new_)/, ''),
          "DisplayName": {
            "LocalizedLabels": [{
              "Label": relationshipData.displayName || relationshipData.schemaName,
              "LanguageCode": 1033
            }]
          },
          "RequiredLevel": { "Value": "None" },
          "Description": {
            "LocalizedLabels": [{
              "Label": relationshipData.description || "Lookup field",
              "LanguageCode": 1033
            }]
          }
        }
      };
    } else if (isManyToMany) {
      // Many-to-Many relationship
      endpoint = `${this.webApiUrl}/RelationshipDefinitions`;
      payload = {
        "@odata.type": "Microsoft.Dynamics.CRM.ManyToManyRelationshipMetadata",
        "SchemaName": relationshipData.schemaName,
        "Entity1LogicalName": relationshipData.entity1LogicalName || relationshipData.referencedEntity,
        "Entity2LogicalName": relationshipData.entity2LogicalName || relationshipData.referencingEntity,
        "IntersectEntityName": relationshipData.intersectEntityName || `${relationshipData.referencedEntity}_${relationshipData.referencingEntity}`,
        "Entity1AssociatedMenuConfiguration": {
          "Behavior": "UseCollectionName",
          "Group": "Details",
          "Label": null,
          "Order": 10000
        },
        "Entity2AssociatedMenuConfiguration": {
          "Behavior": "UseCollectionName",
          "Group": "Details",
          "Label": null,
          "Order": 10000
        }
      };
    } else {
      throw new Error(`Unknown relationship type: ${relationshipData.type || relationshipData.relationshipType}`);
    }
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create relationship: ${response.status} ${errorText}`);
    }
    
    console.log('[SUCCESS] Relationship created successfully');
    return relationshipData;
  }

  /**
   * Update a relationship
   */
  async updateRelationship(relationshipData) {
    this.initialize();
    
    console.log(`[UPDATE] Updating relationship ${relationshipData.schemaName}`);
    
    // Most relationship properties are immutable, but we can update display names
    // This requires fetching the MetadataId first
    const metadataId = relationshipData.metadataId;
    
    if (!metadataId) {
      console.warn(`[UPDATE] No MetadataId provided for ${relationshipData.schemaName}, skipping update`);
      return relationshipData;
    }
    
    const url = `${this.webApiUrl}/RelationshipDefinitions(${metadataId})`;
    
    // Can only update limited properties like associated menu configuration
    const payload = {
      "@odata.type": relationshipData.relationshipType || "Microsoft.Dynamics.CRM.OneToManyRelationshipMetadata"
      // Add updateable properties here if needed
    };
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        ...this.getHeaders(),
        'If-Match': '*'
      },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update relationship: ${response.status} ${errorText}`);
    }
    
    console.log('[SUCCESS] Relationship updated successfully');
    return relationshipData;
  }

  /**
   * Delete a relationship
   */
  async deleteRelationship(schemaName) {
    this.initialize();
    
    console.log(`[DELETE] Deleting relationship: ${schemaName}`);
    
    // Need to get MetadataId first by querying relationships
    const queryUrl = `${this.webApiUrl}/RelationshipDefinitions?$select=MetadataId,SchemaName&$filter=SchemaName eq '${schemaName}'`;
    
    const queryResponse = await fetch(queryUrl, {
      method: 'GET',
      headers: this.getHeaders()
    });
    
    if (!queryResponse.ok) {
      const errorText = await queryResponse.text();
      throw new Error(`Failed to query relationship: ${queryResponse.status} ${errorText}`);
    }
    
    const queryData = await queryResponse.json();
    
    if (!queryData.value || queryData.value.length === 0) {
      console.warn(`[DELETE] Relationship ${schemaName} not found, may already be deleted`);
      return true;
    }
    
    const metadataId = queryData.value[0].MetadataId;
    
    // Now delete using MetadataId
    const deleteUrl = `${this.webApiUrl}/RelationshipDefinitions(${metadataId})`;
    
    const deleteResponse = await fetch(deleteUrl, {
      method: 'DELETE',
      headers: this.getHeaders()
    });
    
    if (!deleteResponse.ok) {
      const errorText = await deleteResponse.text();
      throw new Error(`Failed to delete relationship: ${deleteResponse.status} ${errorText}`);
    }
    
    console.log('[SUCCESS] Relationship deleted successfully');
    return true;
  }
}

// Export singleton instance
export const dataverseSchemaService = new DataverseSchemaService();

