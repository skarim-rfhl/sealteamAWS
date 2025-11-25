/**
 * @file ConfigService.js - Configuration File Management Service
 * @purpose Handle reading and writing portal config files
 */

import { readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import ConfigParser from './ConfigParser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get project root (go up from cms/server/services/)
const PROJECT_ROOT = join(__dirname, '..', '..', '..');

class ConfigService {
  
  /**
   * Get the full path to a config file
   */
  getConfigPath(relativePath) {
    return join(PROJECT_ROOT, relativePath);
  }

  /**
   * Read a JSON config file
   */
  async readConfig(relativePath) {
    try {
      const fullPath = this.getConfigPath(relativePath);
      const content = await readFile(fullPath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      console.error(`Error reading config ${relativePath}:`, error);
      throw new Error(`Failed to read config: ${error.message}`);
    }
  }

  /**
   * Write a JSON config file
   */
  async writeConfig(relativePath, data) {
    try {
      const fullPath = this.getConfigPath(relativePath);
      const content = JSON.stringify(data, null, 2);
      await writeFile(fullPath, content, 'utf-8');
      return { success: true, path: relativePath };
    } catch (error) {
      console.error(`Error writing config ${relativePath}:`, error);
      throw new Error(`Failed to write config: ${error.message}`);
    }
  }

  /**
   * Get all choice fields from the actual config schema
   */
  async getAllChoiceFields() {
    try {
      // Use ConfigParser to safely extract choice field options
      const parser = new ConfigParser();
      const choiceFields = await parser.extractChoiceFieldOptions();
      
      if (Object.keys(choiceFields).length === 0) {
        console.warn('No choice fields found in config, using fallback');
        return this.getMockChoiceFields();
      }

      return choiceFields;
    } catch (error) {
      console.error('Error loading choice fields from schema:', error);
      // Fallback to mock data
      return this.getMockChoiceFields();
    }
  }

  /**
   * Fallback mock choice fields if real config fails to load
   */
  getMockChoiceFields() {
    return {
      sk_branch: {
        fieldName: 'sk_branch',
        displayName: 'Branch',
        description: 'Branch locations',
        options: []
      },
      sk_territory: {
        fieldName: 'sk_territory',
        displayName: 'Territory',
        description: 'Geographic territories',
        options: []
      },
      sk_region: {
        fieldName: 'sk_region',
        displayName: 'Region',
        description: 'Branch regions',
        options: []
      }
    };
  }

  /**
   * Update a choice field
   */
  async updateChoiceField(fieldName, data) {
    return await this.writeConfig(`src/database/choiceFields/${fieldName}.json`, data);
  }

  /**
   * Get all relationships from the actual config
   */
  async getAllRelationships() {
    try {
      // Use ConfigParser to safely extract relationships
      const parser = new ConfigParser();
      const relationships = await parser.extractRelationshipMappings();
      
      if (Object.keys(relationships).length === 0) {
        console.warn('No relationships found in config');
      }
      
      return relationships;
    } catch (error) {
      console.error('Error loading relationships from config:', error);
      // Fallback to empty object if config not available
      return {};
    }
  }

  /**
   * Update a relationship
   */
  async updateRelationship(relationshipName, data) {
    return await this.writeConfig(`src/database/relationships/${relationshipName}.json`, data);
  }

  /**
   * Get schema tables
   */
  async getTables() {
    return await this.readConfig('src/database/schema/tables.json');
  }

  /**
   * Update schema tables
   */
  async updateTables(data) {
    return await this.writeConfig('src/database/schema/tables.json', data);
  }

  /**
   * Get core identity config
   */
  async getIdentity() {
    // Read the JS config file (will need special handling)
    const content = await readFile(
      this.getConfigPath('configs/core/identity.js'),
      'utf-8'
    );
    // For now, return raw content
    // Later we'll parse it properly
    return { content };
  }

  /**
   * Get branding config
   */
  async getBranding() {
    // Read the JS config file (will need special handling)
    const content = await readFile(
      this.getConfigPath('configs/visual/branding.js'),
      'utf-8'
    );
    return { content };
  }

  /**
   * Load a config file (tries JSON first, then falls back to JS)
   * Alias: readConfigFile for backwards compatibility
   */
  async loadConfigFile(relativePath) {
    try {
      // Try JSON first (easier and faster)
      const jsonPath = relativePath.replace(/\.js$/, '.json');
      try {
        const jsonContent = await readFile(this.getConfigPath(jsonPath), 'utf-8');
        return JSON.parse(jsonContent);
      } catch (jsonError) {
        // JSON doesn't exist or is invalid, try JS file
      }
      
      // Fall back to JS file parsing
      const parser = new ConfigParser();
      const content = await readFile(this.getConfigPath(relativePath), 'utf-8');
      
      // Special handling for tables.js - extract the object properties
      if (relativePath.includes('tables')) {
        const tableMatches = content.match(/(\w+):\s*table\(["']([^"']+)["']\)/g);
        if (tableMatches) {
          const tables = {};
          tableMatches.forEach(match => {
            const [, key, value] = match.match(/(\w+):\s*table\(["']([^"']+)["']\)/);
            tables[key] = value;
          });
          return tables;
        }
      }
      
      // Try to extract the default export object for other files
      const match = content.match(/export\s+default\s*(\{[\s\S]*?\});?$/m);
      if (match) {
        try {
          return JSON.parse(match[1].replace(/(\w+):/g, '"$1":'));
        } catch (parseError) {
          console.warn(`Could not parse config file ${relativePath}, returning raw content`);
          return { content };
        }
      }
      
      // If no default export found, return raw content
      return { content };
    } catch (error) {
      console.error(`Error loading config file ${relativePath}:`, error);
      throw new Error(`Failed to load config file: ${error.message}`);
    }
  }

  /**
   * Get all entities from the configuration
   */
  async getAllEntities() {
    try {
      // Read from actual table configurations
      const tablesConfig = await this.loadConfigFile('configs/schema/tables.js');
      
      if (!tablesConfig) {
        // Fallback to mock data
        return [
          {
            name: 'staff_entry',
            displayName: 'Staff Entry',
            description: 'Staff entry records',
            primaryField: 'sk_customername',
            ownership: 'User',
            isActivity: false
          },
          {
            name: 'staff_management',
            displayName: 'Staff Management',
            description: 'Staff management records',
            primaryField: 'sk_staffname',
            ownership: 'User',
            isActivity: false
          }
        ];
      }
      
      // Parse entities from tables config - it's a simple object with table names
      const entityDefinitions = {
        staffEntry: {
          displayName: 'Staff Entry',
          description: 'Staff entry records',
          primaryField: 'sk_customername',
          ownership: 'User',
          isActivity: false
        },
        staffManagement: {
          displayName: 'Staff Management',
          description: 'Staff management records',
          primaryField: 'sk_staffname',
          ownership: 'User',
          isActivity: false
        },
        auditTrail: {
          displayName: 'Audit Trail',
          description: 'Audit trail records',
          primaryField: 'sk_auditid',
          ownership: 'Organization',
          isActivity: false
        }
      };
      
      return Object.keys(tablesConfig).map(tableKey => ({
        name: tableKey,
        logicalName: tablesConfig[tableKey], // The actual table name from config
        ...entityDefinitions[tableKey]
      }));
    } catch (error) {
      console.error('❌ Error loading entities:', error);
      return [];
    }
  }

  /**
   * Get single entity
   */
  async getEntity(name) {
    try {
      const entities = await this.getAllEntities();
      return entities.find(entity => entity.name === name);
    } catch (error) {
      console.error('❌ Error loading entity:', error);
      return null;
    }
  }

  /**
   * Get all fields from all entities
   */
  async getAllFields() {
    try {
      const entities = await this.getAllEntities();
      const allFields = [];
      
      for (const entity of entities) {
        const fields = await this.getAllFieldsForEntity(entity.name);
        allFields.push(...fields);
      }
      
      return allFields;
    } catch (error) {
      console.error('❌ Error loading fields:', error);
      return [];
    }
  }

  /**
   * Get all fields for a specific entity
   */
  async getAllFieldsForEntity(entityName) {
    try {
      // This would read from the actual field configuration files
      // For now, return mock data
      const mockFields = {
        staff_entry: [
          {
            name: 'sk_customername',
            displayName: 'Customer Name',
            type: 'SingleLine.Text',
            required: true,
            entity: 'staff_entry',
            maxLength: 100
          },
          {
            name: 'sk_territory',
            displayName: 'Territory',
            type: 'Choice',
            required: false,
            entity: 'staff_entry',
            options: [
              { value: 1, label: "North" },
              { value: 2, label: "South" },
              { value: 3, label: "East" },
              { value: 4, label: "West" }
            ]
          }
        ],
        staff_management: [
          {
            name: 'sk_staffname',
            displayName: 'Staff Name',
            type: 'SingleLine.Text',
            required: true,
            entity: 'staff_management',
            maxLength: 100
          },
          {
            name: 'sk_position',
            displayName: 'Position',
            type: 'Choice',
            required: false,
            entity: 'staff_management',
            options: [
              { value: 1, label: "Manager" },
              { value: 2, label: "Supervisor" },
              { value: 3, label: "Staff" }
            ]
          }
        ]
      };
      
      return mockFields[entityName] || [];
    } catch (error) {
      console.error('❌ Error loading fields for entity:', error);
      return [];
    }
  }

  /**
   * Get all relationships for schema editor
   */
  async getAllRelationshipsForSchema() {
    try {
      // Use the existing getAllRelationships method from ConfigParser
      const relationships = await this.getAllRelationships();
      
      if (!relationships || relationships.length === 0) {
        // Fallback to mock data
        return [
          {
            name: 'staff_entry_to_staff_management',
            from: 'staff_entry',
            to: 'staff_management',
            type: 'Many-to-One'
          },
          {
            name: 'staff_management_to_staff_entry',
            from: 'staff_management',
            to: 'staff_entry',
            type: 'One-to-Many'
          }
        ];
      }
      
      return relationships;
    } catch (error) {
      console.error('❌ Error loading relationships:', error);
      return [];
    }
  }

  /**
   * Backwards compatibility alias
   */
  async readConfigFile(relativePath) {
    return this.loadConfigFile(relativePath);
  }
}

export default ConfigService;

