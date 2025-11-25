/**
 * @file ExportImportService.js - Advanced Export/Import Service
 * @purpose Handle multiple export formats, selective exports, and backup/restore operations
 */

import { readFile, writeFile, mkdir, readdir } from 'fs/promises';
import { join, dirname, extname, basename } from 'path';
import { fileURLToPath } from 'url';
import ConfigService from './ConfigService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get project root (go up from cms/server/services/)
const PROJECT_ROOT = join(__dirname, '..', '..', '..');

class ExportImportService {
  constructor() {
    this.configService = new ConfigService();
    this.projectRoot = PROJECT_ROOT;
  }

  /**
   * Get all available export formats
   */
  getAvailableFormats() {
    return [
      {
        id: 'json',
        name: 'JSON',
        description: 'Complete configuration in JSON format',
        extension: '.json',
        mimeType: 'application/json'
      },
      {
        id: 'yaml',
        name: 'YAML',
        description: 'Human-readable YAML format',
        extension: '.yaml',
        mimeType: 'application/x-yaml'
      },
      {
        id: 'csv',
        name: 'CSV',
        description: 'Tabular data for spreadsheet applications',
        extension: '.csv',
        mimeType: 'text/csv'
      },
      {
        id: 'zip',
        name: 'ZIP Archive',
        description: 'Complete project backup with all files',
        extension: '.zip',
        mimeType: 'application/zip'
      },
      {
        id: 'dataverse',
        name: 'Dataverse Schema',
        description: 'Ready-to-deploy Dataverse schema JSON',
        extension: '.json',
        mimeType: 'application/json'
      }
    ];
  }

  /**
   * Export all configurations in specified format
   */
  async exportAll(format = 'json', options = {}) {
    const formats = this.getAvailableFormats();
    const formatInfo = formats.find(f => f.id === format);
    
    if (!formatInfo) {
      throw new Error(`Unsupported export format: ${format}`);
    }

    // Collect all configuration data
    const data = await this.collectAllConfigurations();
    
    switch (format) {
      case 'json':
        return await this.exportAsJSON(data, options);
      case 'yaml':
        return await this.exportAsYAML(data, options);
      case 'csv':
        return await this.exportAsCSV(data, options);
      case 'zip':
        return await this.exportAsZIP(data, options);
      case 'dataverse':
        return await this.exportAsDataverse(data, options);
      default:
        throw new Error(`Export format ${format} not implemented`);
    }
  }

  /**
   * Selective export based on categories
   */
  async exportSelective(categories, format = 'json', options = {}) {
    const data = await this.collectSelectiveConfigurations(categories);
    
    switch (format) {
      case 'json':
        return await this.exportAsJSON(data, options);
      case 'yaml':
        return await this.exportAsYAML(data, options);
      case 'csv':
        return await this.exportAsCSV(data, options);
      default:
        throw new Error(`Selective export format ${format} not implemented`);
    }
  }

  /**
   * Import configuration from file
   */
  async importConfiguration(filePath, format = 'json', options = {}) {
    const formats = this.getAvailableFormats();
    const formatInfo = formats.find(f => f.id === format);
    
    if (!formatInfo) {
      throw new Error(`Unsupported import format: ${format}`);
    }

    let data;
    switch (format) {
      case 'json':
        data = await this.importFromJSON(filePath, options);
        break;
      case 'yaml':
        data = await this.importFromYAML(filePath, options);
        break;
      case 'csv':
        data = await this.importFromCSV(filePath, options);
        break;
      default:
        throw new Error(`Import format ${format} not implemented`);
    }

    // Apply the imported data
    return await this.applyImportedData(data, options);
  }

  /**
   * Create a backup of current configuration
   */
  async createBackup(backupName = null) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const name = backupName || `backup-${timestamp}`;
    
    const backupDir = join(this.projectRoot, 'backups', name);
    await mkdir(backupDir, { recursive: true });

    const data = await this.collectAllConfigurations();
    
    // Save backup metadata
    const metadata = {
      name,
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      description: `Backup created at ${new Date().toLocaleString()}`,
      files: Object.keys(data).length
    };

    await writeFile(
      join(backupDir, 'metadata.json'),
      JSON.stringify(metadata, null, 2)
    );

    // Save all configuration files
    for (const [category, files] of Object.entries(data)) {
      const categoryDir = join(backupDir, category);
      await mkdir(categoryDir, { recursive: true });
      
      for (const [fileName, content] of Object.entries(files)) {
        await writeFile(
          join(categoryDir, fileName),
          JSON.stringify(content, null, 2)
        );
      }
    }

    return {
      success: true,
      backupName: name,
      backupPath: backupDir,
      metadata
    };
  }

  /**
   * List all available backups
   */
  async listBackups() {
    const backupsDir = join(this.projectRoot, 'backups');
    
    try {
      const entries = await readdir(backupsDir, { withFileTypes: true });
      const backupDirs = entries.filter(entry => entry.isDirectory());
      
      const backups = await Promise.all(
        backupDirs.map(async (dir) => {
          try {
            const metadataPath = join(backupsDir, dir.name, 'metadata.json');
            const metadata = JSON.parse(await readFile(metadataPath, 'utf-8'));
            return {
              name: dir.name,
              path: join(backupsDir, dir.name),
              ...metadata
            };
          } catch (error) {
            return {
              name: dir.name,
              path: join(backupsDir, dir.name),
              timestamp: dir.name.split('-').slice(1).join('-'),
              description: 'Legacy backup (no metadata)'
            };
          }
        })
      );

      return backups.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    } catch (error) {
      return [];
    }
  }

  /**
   * Restore from backup
   */
  async restoreFromBackup(backupName, options = {}) {
    const backupPath = join(this.projectRoot, 'backups', backupName);
    const metadataPath = join(backupPath, 'metadata.json');
    
    try {
      const metadata = JSON.parse(await readFile(metadataPath, 'utf-8'));
      
      // Read all files from backup
      const data = await this.collectBackupData(backupPath);
      
      // Apply the backup data
      return await this.applyImportedData(data, {
        ...options,
        backupRestore: true,
        backupMetadata: metadata
      });
    } catch (error) {
      throw new Error(`Failed to restore backup: ${error.message}`);
    }
  }

  /**
   * Collect all configuration data
   */
  async collectAllConfigurations() {
    const data = {
      choiceFields: {},
      relationships: {},
      schema: {},
      business: {},
      visual: {},
      forms: {},
      integration: {}
    };

    // Choice Fields
    try {
      const choiceFields = await this.configService.getAllChoiceFields();
      data.choiceFields = choiceFields;
    } catch (error) {
      console.warn('Failed to collect choice fields:', error.message);
    }

    // Relationships
    try {
      const relationships = await this.configService.getAllRelationships();
      data.relationships = relationships;
    } catch (error) {
      console.warn('Failed to collect relationships:', error.message);
    }

    // Schema
    try {
      const tables = await this.configService.getTables();
      data.schema.tables = tables;
    } catch (error) {
      console.warn('Failed to collect schema:', error.message);
    }

    // Business rules, visual, forms, integration would be added here
    // For now, we'll add placeholder structures
    data.business = { placeholder: 'Business rules collection not implemented' };
    data.visual = { placeholder: 'Visual configuration collection not implemented' };
    data.forms = { placeholder: 'Forms collection not implemented' };
    data.integration = { placeholder: 'Integration collection not implemented' };

    return data;
  }

  /**
   * Collect selective configuration data
   */
  async collectSelectiveConfigurations(categories) {
    const allData = await this.collectAllConfigurations();
    const selectedData = {};

    for (const category of categories) {
      if (allData[category]) {
        selectedData[category] = allData[category];
      }
    }

    return selectedData;
  }

  /**
   * Export as JSON
   */
  async exportAsJSON(data, options = {}) {
    const exportData = {
      metadata: {
        exportDate: new Date().toISOString(),
        version: '1.0.0',
        format: 'json',
        categories: Object.keys(data)
      },
      data
    };

    const content = JSON.stringify(exportData, null, 2);
    
    if (options.saveToFile) {
      const fileName = options.fileName || `export-${Date.now()}.json`;
      const filePath = join(this.projectRoot, 'exports', fileName);
      await mkdir(dirname(filePath), { recursive: true });
      await writeFile(filePath, content);
      return { success: true, filePath, content };
    }

    return { success: true, content };
  }

  /**
   * Export as YAML (placeholder - would need yaml library)
   */
  async exportAsYAML(data, options = {}) {
    // This would require a YAML library like 'js-yaml'
    throw new Error('YAML export not implemented - requires js-yaml library');
  }

  /**
   * Export as CSV (placeholder - would need csv library)
   */
  async exportAsCSV(data, options = {}) {
    // This would require a CSV library like 'csv-writer'
    throw new Error('CSV export not implemented - requires csv-writer library');
  }

  /**
   * Export as ZIP (placeholder - would need archiver library)
   */
  async exportAsZIP(data, options = {}) {
    // This would require an archiver library like 'archiver'
    throw new Error('ZIP export not implemented - requires archiver library');
  }

  /**
   * Export as Dataverse schema
   */
  async exportAsDataverse(data, options = {}) {
    // Generate Dataverse-ready schema
    const schema = {
      entities: [],
      relationships: [],
      choiceFields: [],
      metadata: {
        generatedAt: new Date().toISOString(),
        version: '1.0.0',
        source: 'RFHL Portal CMS'
      }
    };

    // Convert choice fields to Dataverse format
    if (data.choiceFields) {
      for (const [fieldName, fieldData] of Object.entries(data.choiceFields)) {
        schema.choiceFields.push({
          logicalName: fieldData.fieldName,
          displayName: fieldData.displayName,
          description: fieldData.description,
          options: fieldData.options.map(opt => ({
            value: opt.value,
            label: opt.label
          }))
        });
      }
    }

    // Convert relationships
    if (data.relationships) {
      for (const [relName, relData] of Object.entries(data.relationships)) {
        schema.relationships.push({
          name: relName,
          sourceField: relData.sourceField,
          targetField: relData.targetField,
          mappings: relData.mappings
        });
      }
    }

    const content = JSON.stringify(schema, null, 2);
    
    if (options.saveToFile) {
      const fileName = options.fileName || `dataverse-schema-${Date.now()}.json`;
      const filePath = join(this.projectRoot, 'exports', fileName);
      await mkdir(dirname(filePath), { recursive: true });
      await writeFile(filePath, content);
      return { success: true, filePath, content };
    }

    return { success: true, content };
  }

  /**
   * Import from JSON
   */
  async importFromJSON(filePath, options = {}) {
    const content = await readFile(filePath, 'utf-8');
    const importData = JSON.parse(content);
    
    if (importData.metadata && importData.data) {
      return importData.data;
    }
    
    return importData;
  }

  /**
   * Import from YAML (placeholder)
   */
  async importFromYAML(filePath, options = {}) {
    throw new Error('YAML import not implemented - requires js-yaml library');
  }

  /**
   * Import from CSV (placeholder)
   */
  async importFromCSV(filePath, options = {}) {
    throw new Error('CSV import not implemented - requires csv-parser library');
  }

  /**
   * Apply imported data to configuration files
   */
  async applyImportedData(data, options = {}) {
    const results = [];
    
    try {
      // Apply choice fields
      if (data.choiceFields) {
        for (const [fieldName, fieldData] of Object.entries(data.choiceFields)) {
          await this.configService.updateChoiceField(fieldName, fieldData);
          results.push(`Updated choice field: ${fieldName}`);
        }
      }

      // Apply relationships
      if (data.relationships) {
        for (const [relName, relData] of Object.entries(data.relationships)) {
          await this.configService.updateRelationship(relName, relData);
          results.push(`Updated relationship: ${relName}`);
        }
      }

      // Apply schema
      if (data.schema && data.schema.tables) {
        await this.configService.updateTables(data.schema.tables);
        results.push('Updated schema tables');
      }

      return {
        success: true,
        message: `Successfully imported ${results.length} configurations`,
        results
      };
    } catch (error) {
      throw new Error(`Failed to apply imported data: ${error.message}`);
    }
  }

  /**
   * Collect data from backup directory
   */
  async collectBackupData(backupPath) {
    const data = {};
    
    try {
      const categories = await readdir(backupPath, { withFileTypes: true });
      
      for (const category of categories) {
        if (category.isDirectory() && category.name !== 'metadata.json') {
          const categoryPath = join(backupPath, category.name);
          const files = await readdir(categoryPath);
          
          data[category.name] = {};
          
          for (const file of files) {
            if (extname(file) === '.json') {
              const filePath = join(categoryPath, file);
              const content = await readFile(filePath, 'utf-8');
              const fileName = basename(file, '.json');
              data[category.name][fileName] = JSON.parse(content);
            }
          }
        }
      }
    } catch (error) {
      throw new Error(`Failed to collect backup data: ${error.message}`);
    }

    return data;
  }
}

export default ExportImportService;



