/**
 * @file DataverseSchemaService.js - Dataverse Schema Export/Import Service
 * @purpose Generate complete Dataverse schema JSON for Phase 3 deployment
 * 
 * This service creates a comprehensive Dataverse schema that includes:
 * - Entity definitions with all metadata
 * - Field definitions with types and constraints
 * - Choice fields (option sets) with all values
 * - Relationships with cardinality and behaviors
 * - Security roles and permissions
 */

import { writeFile } from 'fs/promises';
import { join } from 'path';
import ConfigParser from './ConfigParser.js';

class DataverseSchemaService {
  constructor() {
    this.parser = new ConfigParser();
  }

  /**
   * Generate complete Dataverse schema
   */
  async generateCompleteSchema() {
    try {
      const schema = {
        metadata: {
          schemaVersion: '1.0.0',
          generatedAt: new Date().toISOString(),
          generator: 'RFHL Portal CMS',
          description: 'Complete Dataverse schema for RFHL Portal',
          targetEnvironment: 'Dataverse',
          deploymentType: 'managed-solution'
        },
        entities: await this.generateEntities(),
        choiceFields: await this.generateChoiceFields(),
        relationships: await this.generateRelationships(),
        securityRoles: await this.generateSecurityRoles(),
        webResources: this.generateWebResourceDefinitions(),
        solutionInfo: this.generateSolutionInfo()
      };

      return {
        success: true,
        schema,
        stats: {
          entities: schema.entities.length,
          choiceFields: schema.choiceFields.length,
          relationships: schema.relationships.length,
          totalFields: schema.entities.reduce((sum, e) => sum + e.fields.length, 0)
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate entity definitions
   */
  async generateEntities() {
    const entities = [];

    // Staff Entry Entity
    entities.push({
      logicalName: 'sk_staff_entry',
      displayName: 'Staff Entry',
      pluralName: 'Staff Entries',
      description: 'Track daily staff activities and time entries',
      ownership: 'UserOwned',
      primaryNameField: 'sk_name',
      fields: [
        {
          logicalName: 'sk_name',
          displayName: 'Entry Name',
          type: 'String',
          maxLength: 200,
          required: true,
          isPrimaryName: true
        },
        {
          logicalName: 'sk_date',
          displayName: 'Date',
          type: 'DateTime',
          format: 'DateOnly',
          required: true
        },
        {
          logicalName: 'sk_territory',
          displayName: 'Territory',
          type: 'Picklist',
          required: false,
          optionSetName: 'sk_territory'
        },
        {
          logicalName: 'sk_region',
          displayName: 'Region',
          type: 'Picklist',
          required: false,
          optionSetName: 'sk_region'
        },
        {
          logicalName: 'sk_branch',
          displayName: 'Branch',
          type: 'Picklist',
          required: false,
          optionSetName: 'sk_branch'
        },
        {
          logicalName: 'sk_function',
          displayName: 'Function',
          type: 'Picklist',
          required: true,
          optionSetName: 'sk_function'
        },
        {
          logicalName: 'sk_reportfacilitystatus',
          displayName: 'Report Facility Status',
          type: 'Picklist',
          required: true,
          optionSetName: 'sk_reportfacilitystatus'
        },
        {
          logicalName: 'sk_reportfacilitytype',
          displayName: 'Report Facility Type',
          type: 'Picklist',
          required: true,
          optionSetName: 'sk_reportfacilitytype'
        },
        {
          logicalName: 'sk_firsttimesubmissionloanfundingonly',
          displayName: 'First Time Submission',
          type: 'Picklist',
          required: false,
          optionSetName: 'sk_firsttimesubmissionloanfundingonly'
        },
        {
          logicalName: 'sk_customername',
          displayName: 'Customer Name',
          type: 'String',
          maxLength: 200,
          required: false
        },
        {
          logicalName: 'sk_customerrim',
          displayName: 'Customer RIM',
          type: 'Integer',
          required: false
        },
        {
          logicalName: 'sk_ticketnumberaccountnumberasapplicable',
          displayName: 'Ticket/Account Number',
          type: 'String',
          maxLength: 200,
          required: false
        },
        {
          logicalName: 'sk_officerstarttime',
          displayName: 'Officer Start Time',
          type: 'String',
          maxLength: 50,
          required: false
        },
        {
          logicalName: 'sk_officerworkingminutes',
          displayName: 'Officer Working Minutes',
          type: 'Integer',
          required: false
        },
        {
          logicalName: 'sk_inboxtimeasapplicableeg105pm',
          displayName: 'Inbox Time',
          type: 'String',
          maxLength: 50,
          required: false
        },
        {
          logicalName: 'sk_timecompletedsubmittedrejected',
          displayName: 'Time Completed',
          type: 'String',
          maxLength: 50,
          required: false
        },
        {
          logicalName: 'sk_actiontakencommentsreasonforrejectorfai',
          displayName: 'Action Comments',
          type: 'Memo',
          maxLength: 2000,
          required: false
        },
        {
          logicalName: 'sk_staffname',
          displayName: 'Staff Name',
          type: 'Lookup',
          required: false,
          targetEntity: 'sk_staff_management',
          relationshipName: 'sk_staffentry_staffname_lookup'
        }
      ]
    });

    // Staff Management Entity
    entities.push({
      logicalName: 'sk_staff_management',
      displayName: 'Staff Management',
      pluralName: 'Staff Management',
      description: 'Manage staff members and their roles',
      ownership: 'UserOwned',
      primaryNameField: 'sk_name',
      fields: [
        {
          logicalName: 'sk_name',
          displayName: 'Full Name',
          type: 'String',
          maxLength: 200,
          required: true,
          isPrimaryName: true
        },
        {
          logicalName: 'sk_position',
          displayName: 'Position/Role',
          type: 'Picklist',
          required: false,
          optionSetName: 'sk_position'
        },
        {
          logicalName: 'sk_department',
          displayName: 'Department',
          type: 'String',
          maxLength: 100,
          required: false
        },
        {
          logicalName: 'sk_email',
          displayName: 'Email',
          type: 'String',
          maxLength: 100,
          required: false
        },
        {
          logicalName: 'sk_active',
          displayName: 'Active',
          type: 'Boolean',
          required: false,
          defaultValue: true
        }
      ]
    });

    // Audit Trail Entity
    entities.push({
      logicalName: 'sk_audit_trail',
      displayName: 'Audit Trail',
      pluralName: 'Audit Trail',
      description: 'Track all changes made to staff entries',
      ownership: 'UserOwned',
      primaryNameField: 'sk_actiontype',
      fields: [
        {
          logicalName: 'sk_actiontype',
          displayName: 'Action Type',
          type: 'String',
          maxLength: 50,
          required: true,
          isPrimaryName: true
        },
        {
          logicalName: 'sk_user',
          displayName: 'User',
          type: 'String',
          maxLength: 200,
          required: true
        },
        {
          logicalName: 'sk_userrole',
          displayName: 'User Role',
          type: 'String',
          maxLength: 50,
          required: false
        },
        {
          logicalName: 'sk_fieldchanges',
          displayName: 'Field Changes',
          type: 'Memo',
          maxLength: 5000,
          required: false
        },
        {
          logicalName: 'sk_entrylookup',
          displayName: 'Related Entry',
          type: 'Lookup',
          required: false,
          targetEntity: 'sk_staff_entry',
          relationshipName: 'sk_audittrail_entry_lookup'
        }
      ]
    });

    return entities;
  }

  /**
   * Generate choice field (option set) definitions
   */
  async generateChoiceFields() {
    const choiceFieldOptions = await this.parser.extractChoiceFieldOptions();
    const choiceFields = [];

    for (const [fieldName, fieldData] of Object.entries(choiceFieldOptions)) {
      choiceFields.push({
        logicalName: fieldData.fieldName,
        displayName: fieldData.displayName,
        description: fieldData.description,
        isGlobal: true, // Can be used across multiple entities
        options: fieldData.options.map(opt => ({
          value: opt.value,
          label: opt.label,
          color: null // Dataverse can assign colors
        }))
      });
    }

    return choiceFields;
  }

  /**
   * Generate relationship definitions
   */
  async generateRelationships() {
    const relationships = [];

    // Staff Entry → Staff Management (Many-to-One)
    relationships.push({
      name: 'sk_staffentry_staffname_lookup',
      type: 'OneToMany',
      primaryEntity: 'sk_staff_management',
      relatedEntity: 'sk_staff_entry',
      primaryField: 'sk_staff_managementid',
      relatedField: 'sk_staffname',
      cascadeConfiguration: {
        assign: 'NoCascade',
        delete: 'RemoveLink',
        merge: 'NoCascade',
        reparent: 'NoCascade',
        share: 'NoCascade',
        unshare: 'NoCascade'
      }
    });

    // Audit Trail → Staff Entry (Many-to-One)
    relationships.push({
      name: 'sk_audittrail_entry_lookup',
      type: 'OneToMany',
      primaryEntity: 'sk_staff_entry',
      relatedEntity: 'sk_audit_trail',
      primaryField: 'sk_staff_entryid',
      relatedField: 'sk_entrylookup',
      cascadeConfiguration: {
        assign: 'NoCascade',
        delete: 'Cascade', // Delete audit when entry is deleted
        merge: 'NoCascade',
        reparent: 'NoCascade',
        share: 'NoCascade',
        unshare: 'NoCascade'
      }
    });

    return relationships;
  }

  /**
   * Generate security role definitions
   */
  async generateSecurityRoles() {
    return [
      {
        name: 'RFHL Portal - Manager',
        description: 'Full access to all portal features',
        privileges: {
          sk_staff_entry: ['Read', 'Write', 'Create', 'Delete', 'Append', 'AppendTo'],
          sk_staff_management: ['Read', 'Write', 'Create', 'Delete'],
          sk_audit_trail: ['Read']
        }
      },
      {
        name: 'RFHL Portal - Supervisor',
        description: 'Can view and approve entries',
        privileges: {
          sk_staff_entry: ['Read', 'Write'],
          sk_staff_management: ['Read'],
          sk_audit_trail: ['Read']
        }
      },
      {
        name: 'RFHL Portal - Staff',
        description: 'Can create and edit own entries',
        privileges: {
          sk_staff_entry: ['Read', 'Write', 'Create'],
          sk_staff_management: ['Read'],
          sk_audit_trail: []
        }
      }
    ];
  }

  /**
   * Generate web resource definitions
   */
  generateWebResourceDefinitions() {
    return {
      name: 'sk_rfhl_portal',
      displayName: 'RFHL Portal',
      description: 'RFHL Staff Portal Web Resource',
      webResourceType: 'HTML',
      content: {
        indexHtml: 'dist/index.html',
        assets: [
          'dist/assets/**/*.js',
          'dist/assets/**/*.css',
          'dist/rfhl_logo.svg'
        ]
      },
      dependencies: []
    };
  }

  /**
   * Generate solution information
   */
  generateSolutionInfo() {
    return {
      uniqueName: 'RFHLPortal',
      friendlyName: 'RFHL Portal Solution',
      version: '1.0.0.0',
      publisher: {
        uniqueName: 'rfhl',
        friendlyName: 'RBL Financial Holdings Limited',
        description: 'RFHL Portal Publisher'
      },
      description: 'Complete RFHL Portal solution with entities, web resources, and configurations'
    };
  }

  /**
   * Export schema to file
   */
  async exportToFile(filePath) {
    const result = await this.generateCompleteSchema();
    
    if (!result.success) {
      throw new Error(result.error);
    }

    await writeFile(filePath, JSON.stringify(result.schema, null, 2));

    return {
      success: true,
      filePath,
      stats: result.stats
    };
  }

  /**
   * Import Dataverse schema
   * This would connect to a Dataverse instance and read its schema
   */
  async importFromDataverse(connectionConfig) {
    // This would use the Dataverse Web API to retrieve schema
    // For now, return a placeholder
    throw new Error('Dataverse import not yet implemented - requires Web API connection');
  }

  /**
   * Compare local schema with Dataverse schema
   */
  async compareSchemas(dataverseSchema) {
    const localSchema = await this.generateCompleteSchema();
    
    const differences = {
      entitiesAdded: [],
      entitiesRemoved: [],
      entitiesModified: [],
      fieldsAdded: [],
      fieldsRemoved: [],
      fieldsModified: [],
      choiceFieldsModified: []
    };

    // This would perform a deep comparison
    // For now, return empty differences
    
    return {
      success: true,
      differences,
      hasChanges: false
    };
  }
}

export default DataverseSchemaService;



