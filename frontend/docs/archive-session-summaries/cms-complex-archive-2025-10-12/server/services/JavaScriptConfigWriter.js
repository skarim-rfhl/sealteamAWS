/**
 * JavaScriptConfigWriter - Safely writes back to JavaScript config files
 * Handles the complex task of modifying JavaScript modules while preserving
 * formatting, comments, and syntax integrity.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class JavaScriptConfigWriter {
  constructor() {
    this.projectRoot = path.resolve(__dirname, '../../..');
    this.configsDir = path.join(this.projectRoot, 'configs');
  }

  /**
   * Write choice field options back to the choiceFieldOptions.js file
   */
  async writeChoiceFieldOptions(fieldName, options) {
    try {
      const filePath = path.join(this.configsDir, 'schema', 'choiceFieldOptions.js');
      const content = await fs.readFile(filePath, 'utf8');
      
      // Parse existing content to preserve structure
      const updatedContent = this.updateChoiceFieldOptions(content, fieldName, options);
      
      // Create backup
      await this.createBackup(filePath);
      
      // Write updated content
      await fs.writeFile(filePath, updatedContent, 'utf8');
      
      return { success: true, message: `Updated ${fieldName} options` };
    } catch (error) {
      console.error('❌ Error writing choice field options:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Write relationship mappings back to relationshipMappings.js
   */
  async writeRelationshipMappings(relationships) {
    try {
      const filePath = path.join(this.configsDir, 'schema', 'relationshipMappings.js');
      const content = await fs.readFile(filePath, 'utf8');
      
      const updatedContent = this.updateRelationshipMappings(content, relationships);
      
      await this.createBackup(filePath);
      await fs.writeFile(filePath, updatedContent, 'utf8');
      
      return { success: true, message: 'Updated relationship mappings' };
    } catch (error) {
      console.error('❌ Error writing relationship mappings:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Write field configuration to specific field files
   */
  async writeFieldConfig(tableName, fieldName, fieldConfig) {
    try {
      const fieldFilePath = path.join(this.configsDir, 'schema', 'fields', `${tableName}.js`);
      
      // Check if file exists
      try {
        await fs.access(fieldFilePath);
      } catch {
        // File doesn't exist, create it
        return await this.createNewFieldFile(tableName, fieldName, fieldConfig);
      }
      
      const content = await fs.readFile(fieldFilePath, 'utf8');
      const updatedContent = this.updateFieldConfig(content, fieldName, fieldConfig);
      
      await this.createBackup(fieldFilePath);
      await fs.writeFile(fieldFilePath, updatedContent, 'utf8');
      
      return { success: true, message: `Updated ${fieldName} in ${tableName}` };
    } catch (error) {
      console.error('❌ Error writing field config:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update choice field options in the content string
   */
  updateChoiceFieldOptions(content, fieldName, options) {
    // Convert options to the correct format
    const optionsString = options.map(opt => 
      typeof opt === 'string' ? `"${opt}"` : `{ value: ${opt.value}, label: "${opt.label}" }`
    ).join(',\n    ');

    // Create the field entry
    const fieldEntry = `  ${fieldName}: [\n    ${optionsString}\n  ]`;

    // Check if field already exists
    const fieldRegex = new RegExp(`\\s+${fieldName}:\\s*\\[[\\s\\S]*?\\]`, 'g');
    
    if (fieldRegex.test(content)) {
      // Replace existing field
      return content.replace(fieldRegex, fieldEntry);
    } else {
      // Add new field before the closing brace
      const insertPoint = content.lastIndexOf('}');
      if (insertPoint !== -1) {
        return content.slice(0, insertPoint) + 
               (content[insertPoint - 1] !== '\n' ? ',\n' : '') +
               fieldEntry + '\n' + 
               content.slice(insertPoint);
      }
    }
    
    return content;
  }

  /**
   * Update relationship mappings in the content string
   */
  updateRelationshipMappings(content, relationships) {
    // Convert relationships to the correct format
    const relationshipsString = relationships.map(rel => 
      `  "${rel.name}": {\n` +
      `    from: "${rel.from}",\n` +
      `    to: "${rel.to}",\n` +
      `    type: "${rel.type}"\n` +
      `  }`
    ).join(',\n');

    // Replace the entire relationships object
    const relationshipsRegex = /export\s+const\s+relationshipMappings\s*=\s*\{([\s\S]*?)\};/;
    
    const newContent = `export const relationshipMappings = {\n${relationshipsString}\n};`;
    
    if (relationshipsRegex.test(content)) {
      return content.replace(relationshipsRegex, newContent);
    } else {
      // If no existing mappings, add at the end
      return content + '\n\n' + newContent;
    }
  }

  /**
   * Update field configuration in the content string
   */
  updateFieldConfig(content, fieldName, fieldConfig) {
    // Convert field config to the correct format
    const fieldString = this.generateFieldConfigString(fieldName, fieldConfig);
    
    // Check if field already exists
    const fieldRegex = new RegExp(`\\s+${fieldName}:\\s*\\{[\\s\\S]*?\\}`, 'g');
    
    if (fieldRegex.test(content)) {
      // Replace existing field
      return content.replace(fieldRegex, fieldString);
    } else {
      // Add new field before the closing brace
      const insertPoint = content.lastIndexOf('}');
      if (insertPoint !== -1) {
        return content.slice(0, insertPoint) + 
               (content[insertPoint - 1] !== '\n' ? ',\n' : '') +
               fieldString + '\n' + 
               content.slice(insertPoint);
      }
    }
    
    return content;
  }

  /**
   * Generate field configuration string
   */
  generateFieldConfigString(fieldName, config) {
    const lines = [`  ${fieldName}: {`];
    
    // Add basic properties
    if (config.logicalName) lines.push(`    logicalName: "${config.logicalName}",`);
    if (config.displayName) lines.push(`    displayName: "${config.displayName}",`);
    if (config.type) lines.push(`    type: "${config.type}",`);
    if (config.required !== undefined) lines.push(`    required: ${config.required},`);
    if (config.maxLength) lines.push(`    maxLength: ${config.maxLength},`);
    
    // Add options if present
    if (config.options && config.options.length > 0) {
      const optionsString = config.options.map(opt => 
        typeof opt === 'string' ? `"${opt}"` : `{ value: ${opt.value}, label: "${opt.label}" }`
      ).join(',\n      ');
      lines.push(`    options: [\n      ${optionsString}\n    ],`);
    }
    
    // Add validation rules
    if (config.validation) {
      lines.push(`    validation: ${JSON.stringify(config.validation, null, 6).replace(/^/gm, '    ')},`);
    }
    
    lines.push('  }');
    return lines.join('\n');
  }

  /**
   * Create a new field file
   */
  async createNewFieldFile(tableName, fieldName, fieldConfig) {
    const filePath = path.join(this.configsDir, 'schema', 'fields', `${tableName}.js`);
    
    const content = `/**
 * ${tableName} field configurations
 * Generated by RFHL Portal CMS
 */

import { choiceFieldOptions } from '../choiceFieldOptions.js';

export const ${tableName}Fields = {
${this.generateFieldConfigString(fieldName, fieldConfig)}
};
`;

    await this.createBackup(filePath);
    await fs.writeFile(filePath, content, 'utf8');
    
    return { success: true, message: `Created new field file for ${tableName}` };
  }

  /**
   * Create backup of file before modification
   */
  async createBackup(filePath) {
    try {
      const backupDir = path.join(this.projectRoot, '.cms-backups');
      await fs.mkdir(backupDir, { recursive: true });
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = path.basename(filePath);
      const backupPath = path.join(backupDir, `${fileName}.${timestamp}.backup`);
      
      const content = await fs.readFile(filePath, 'utf8');
      await fs.writeFile(backupPath, content, 'utf8');
      
      console.log(`✅ Backup created: ${backupPath}`);
    } catch (error) {
      console.error('❌ Failed to create backup:', error);
      // Don't throw - backup failure shouldn't stop the operation
    }
  }

  /**
   * Restore from backup
   */
  async restoreFromBackup(filePath) {
    try {
      const backupDir = path.join(this.projectRoot, '.cms-backups');
      const fileName = path.basename(filePath);
      
      // Find the most recent backup
      const files = await fs.readdir(backupDir);
      const backupFiles = files
        .filter(f => f.startsWith(fileName) && f.endsWith('.backup'))
        .sort()
        .reverse();
      
      if (backupFiles.length === 0) {
        return { success: false, error: 'No backup found' };
      }
      
      const latestBackup = path.join(backupDir, backupFiles[0]);
      const backupContent = await fs.readFile(latestBackup, 'utf8');
      await fs.writeFile(filePath, backupContent, 'utf8');
      
      return { success: true, message: `Restored from ${backupFiles[0]}` };
    } catch (error) {
      console.error('❌ Error restoring backup:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * List available backups for a file
   */
  async listBackups(filePath) {
    try {
      const backupDir = path.join(this.projectRoot, '.cms-backups');
      const fileName = path.basename(filePath);
      
      const files = await fs.readdir(backupDir);
      const backupFiles = files
        .filter(f => f.startsWith(fileName) && f.endsWith('.backup'))
        .sort()
        .reverse()
        .map(f => ({
          name: f,
          path: path.join(backupDir, f),
          created: f.split('.').slice(-2, -1)[0].replace(/-/g, ':').replace('T', ' ')
        }));
      
      return { success: true, backups: backupFiles };
    } catch (error) {
      console.error('❌ Error listing backups:', error);
      return { success: false, error: error.message };
    }
  }
}

export default JavaScriptConfigWriter;


