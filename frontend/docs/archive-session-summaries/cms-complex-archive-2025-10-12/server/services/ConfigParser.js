/**
 * @file ConfigParser.js - Config File Parser
 * @purpose Parse JavaScript config files without executing them
 * 
 * This service reads JavaScript config files as text and extracts
 * the configuration data using AST parsing or regex patterns.
 */

import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..', '..', '..');

class ConfigParser {
  constructor() {
    this.projectRoot = PROJECT_ROOT;
  }

  /**
   * Extract choice field options from choiceFieldOptions.js
   */
  async extractChoiceFieldOptions() {
    try {
      const filePath = join(this.projectRoot, 'configs', 'schema', 'choiceFieldOptions.js');
      const content = await readFile(filePath, 'utf-8');
      
      // Extract the choiceFieldOptions object
      const optionsMatch = content.match(/export const choiceFieldOptions = \{([\s\S]*?)\n\};/);
      
      if (!optionsMatch) {
        console.warn('Could not parse choiceFieldOptions');
        return {};
      }
      
      const choiceFields = {};
      
      // Extract each field and its options
      const fieldRegex = /(\w+):\s*\[([\s\S]*?)\]/g;
      let match;
      
      while ((match = fieldRegex.exec(optionsMatch[1])) !== null) {
        const fieldName = match[1];
        const optionsStr = match[2];
        
        // Extract individual options
        const options = [];
        const optionRegex = /\{\s*value:\s*(\d+),\s*label:\s*"([^"]*)"\s*\}/g;
        let optMatch;
        
        while ((optMatch = optionRegex.exec(optionsStr)) !== null) {
          options.push({
            value: parseInt(optMatch[1]),
            label: optMatch[2]
          });
        }
        
        choiceFields[fieldName] = {
          fieldName: `sk_${fieldName}`,
          displayName: this.humanize(fieldName),
          description: `Choice field for ${this.humanize(fieldName)}`,
          options: options
        };
      }
      
      return choiceFields;
    } catch (error) {
      console.error('Error extracting choice field options:', error);
      return {};
    }
  }

  /**
   * Extract relationship mappings from relationshipMappings.js
   */
  async extractRelationshipMappings() {
    try {
      const filePath = join(this.projectRoot, 'configs', 'schema', 'relationshipMappings.js');
      const content = await readFile(filePath, 'utf-8');
      
      // Extract the relationshipMappings object
      const mappingsMatch = content.match(/export const relationshipMappings = \{([\s\S]*?)\n\};/);
      
      if (!mappingsMatch) {
        console.warn('Could not parse relationshipMappings');
        return {};
      }
      
      const relationships = {};
      
      // For now, return the pattern matches
      // In a production system, we'd use a proper JavaScript parser like @babel/parser
      
      // Extract each relationship by finding object patterns
      const relRegex = /(\w+):\s*\{[\s\S]*?sourceField:\s*"([^"]*)"[\s\S]*?targetField:\s*"([^"]*)"[\s\S]*?description:\s*"([^"]*)"[\s\S]*?mappings:\s*\{([\s\S]*?)\n\s{4}\}/g;
      let match;
      
      while ((match = relRegex.exec(mappingsMatch[1])) !== null) {
        const [, relName, sourceField, targetField, description, mappingsStr] = match;
        
        // Parse the mappings object
        const mappings = {};
        const mappingRegex = /(\d+):\s*(?:\[([^\]]*)\]|(\d+))/g;
        let mapMatch;
        
        while ((mapMatch = mappingRegex.exec(mappingsStr)) !== null) {
          const key = parseInt(mapMatch[1]);
          
          if (mapMatch[2]) {
            // Array of values
            const values = mapMatch[2].split(',').map(v => parseInt(v.trim())).filter(Boolean);
            mappings[key] = values;
          } else if (mapMatch[3]) {
            // Single value
            mappings[key] = parseInt(mapMatch[3]);
          }
        }
        
        relationships[relName] = {
          sourceField,
          targetField,
          description,
          mappings
        };
      }
      
      return relationships;
    } catch (error) {
      console.error('Error extracting relationship mappings:', error);
      return {};
    }
  }

  /**
   * Extract field metadata from field definition files
   */
  async extractFieldMetadata(entityName) {
    try {
      const filePath = join(this.projectRoot, 'configs', 'schema', 'fields', `${entityName}.js`);
      const content = await readFile(filePath, 'utf-8');
      
      // This would require a proper JavaScript parser
      // For now, return empty object
      // In production, use @babel/parser to parse the AST
      
      return {};
    } catch (error) {
      console.error(`Error extracting field metadata for ${entityName}:`, error);
      return {};
    }
  }

  /**
   * Helper: Humanize field name
   */
  humanize(str) {
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, s => s.toUpperCase())
      .trim();
  }
}

export default ConfigParser;
