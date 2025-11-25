/**
 * MigrationManager - Safe schema migrations with backup and rollback
 * Ensures schema changes are reversible and don't break the application
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class MigrationManager {
  constructor() {
    this.projectRoot = path.resolve(__dirname, '../../..');
    this.migrationsDir = path.join(this.projectRoot, '.cms-migrations');
    this.backupsDir = path.join(this.projectRoot, '.cms-backups');
  }

  /**
   * Initialize migration system
   */
  async initialize() {
    try {
      await fs.mkdir(this.migrationsDir, { recursive: true });
      await fs.mkdir(this.backupsDir, { recursive: true });
      console.log('✅ Migration system initialized');
      return { success: true };
    } catch (error) {
      console.error('❌ Failed to initialize migration system:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Create a snapshot of the current configuration state
   */
  async createSnapshot(description = 'Manual snapshot') {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const snapshotId = `snapshot-${timestamp}`;
      const snapshotDir = path.join(this.migrationsDir, snapshotId);
      
      await fs.mkdir(snapshotDir, { recursive: true });
      
      // Copy all config files
      const configsDir = path.join(this.projectRoot, 'configs');
      await this.copyDirectory(configsDir, path.join(snapshotDir, 'configs'));
      
      // Create metadata
      const metadata = {
        id: snapshotId,
        timestamp: new Date().toISOString(),
        description,
        files: await this.getConfigFilesList(configsDir)
      };
      
      await fs.writeFile(
        path.join(snapshotDir, 'metadata.json'),
        JSON.stringify(metadata, null, 2)
      );
      
      console.log(`✅ Created snapshot: ${snapshotId}`);
      return { success: true, snapshotId, metadata };
    } catch (error) {
      console.error('❌ Failed to create snapshot:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * List all available snapshots
   */
  async listSnapshots() {
    try {
      const entries = await fs.readdir(this.migrationsDir, { withFileTypes: true });
      const snapshots = [];
      
      for (const entry of entries) {
        if (entry.isDirectory() && entry.name.startsWith('snapshot-')) {
          const metadataPath = path.join(this.migrationsDir, entry.name, 'metadata.json');
          try {
            const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf-8'));
            snapshots.push(metadata);
          } catch (err) {
            console.warn(`Could not read metadata for ${entry.name}`);
          }
        }
      }
      
      // Sort by timestamp (newest first)
      snapshots.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      return { success: true, snapshots };
    } catch (error) {
      console.error('❌ Failed to list snapshots:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Rollback to a previous snapshot
   */
  async rollbackToSnapshot(snapshotId) {
    try {
      const snapshotDir = path.join(this.migrationsDir, snapshotId);
      
      // Check if snapshot exists
      try {
        await fs.access(snapshotDir);
      } catch {
        return { success: false, error: 'Snapshot not found' };
      }
      
      // Create a backup of current state before rollback
      const backupResult = await this.createSnapshot('Before rollback');
      if (!backupResult.success) {
        return { success: false, error: 'Failed to backup current state before rollback' };
      }
      
      // Restore configs from snapshot
      const snapshotConfigsDir = path.join(snapshotDir, 'configs');
      const targetConfigsDir = path.join(this.projectRoot, 'configs');
      
      // Remove current configs
      await fs.rm(targetConfigsDir, { recursive: true, force: true });
      
      // Copy snapshot configs
      await this.copyDirectory(snapshotConfigsDir, targetConfigsDir);
      
      console.log(`✅ Rolled back to snapshot: ${snapshotId}`);
      return { 
        success: true, 
        snapshotId,
        backupId: backupResult.snapshotId,
        message: 'Rollback successful. Current state backed up before rollback.'
      };
    } catch (error) {
      console.error('❌ Failed to rollback:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Compare two snapshots
   */
  async compareSnapshots(snapshotId1, snapshotId2) {
    try {
      const snapshot1Dir = path.join(this.migrationsDir, snapshotId1, 'configs');
      const snapshot2Dir = path.join(this.migrationsDir, snapshotId2, 'configs');
      
      const differences = await this.compareDirectories(snapshot1Dir, snapshot2Dir);
      
      return { success: true, differences };
    } catch (error) {
      console.error('❌ Failed to compare snapshots:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Validate a schema change before applying
   */
  async validateSchemaChange(changeType, data) {
    try {
      const validationResults = {
        safe: true,
        warnings: [],
        errors: [],
        recommendations: []
      };
      
      // Validate based on change type
      switch (changeType) {
        case 'add_field':
          await this.validateAddField(data, validationResults);
          break;
        case 'remove_field':
          await this.validateRemoveField(data, validationResults);
          break;
        case 'modify_field':
          await this.validateModifyField(data, validationResults);
          break;
        case 'add_entity':
          await this.validateAddEntity(data, validationResults);
          break;
        case 'remove_entity':
          await this.validateRemoveEntity(data, validationResults);
          break;
        default:
          validationResults.warnings.push('Unknown change type - validation skipped');
      }
      
      validationResults.safe = validationResults.errors.length === 0;
      
      return { success: true, validation: validationResults };
    } catch (error) {
      console.error('❌ Failed to validate schema change:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Validate adding a new field
   */
  async validateAddField(data, results) {
    const { entityName, fieldName, fieldConfig } = data;
    
    // Check if field already exists
    // This would query the actual config files
    
    // Check for naming conflicts
    if (!fieldName || fieldName.length < 2) {
      results.errors.push('Field name must be at least 2 characters');
    }
    
    if (!fieldName.match(/^[a-zA-Z_][a-zA-Z0-9_]*$/)) {
      results.errors.push('Field name must start with letter or underscore and contain only alphanumeric characters and underscores');
    }
    
    // Check if field type is valid
    const validTypes = ['SingleLine.Text', 'MultipleLines.Text', 'Whole.None', 'Decimal', 'Currency', 
                        'DateAndTime.DateAndTime', 'DateAndTime.DateOnly', 'TwoOptions', 'Choice', 
                        'MultiSelectPicklist', 'Lookup.Simple'];
    if (!validTypes.includes(fieldConfig.type)) {
      results.errors.push(`Invalid field type: ${fieldConfig.type}`);
    }
    
    // Recommendations
    if (!fieldConfig.displayName) {
      results.recommendations.push('Consider adding a display name for better UI experience');
    }
    
    if (fieldConfig.type === 'Choice' && (!fieldConfig.options || fieldConfig.options.length === 0)) {
      results.errors.push('Choice fields must have at least one option');
    }
  }

  /**
   * Validate removing a field
   */
  async validateRemoveField(data, results) {
    const { entityName, fieldName } = data;
    
    results.warnings.push('Removing a field may cause data loss');
    results.warnings.push('Ensure no forms or views depend on this field');
    results.recommendations.push('Create a snapshot before removing fields');
    
    // Check if field is used in relationships
    // Check if field is required in forms
    // Check if field has data
  }

  /**
   * Validate modifying a field
   */
  async validateModifyField(data, results) {
    const { entityName, fieldName, oldConfig, newConfig } = data;
    
    // Check for breaking changes
    if (oldConfig.type !== newConfig.type) {
      results.warnings.push('Changing field type may cause data conversion issues');
    }
    
    if (oldConfig.required === false && newConfig.required === true) {
      results.warnings.push('Making a field required may fail if existing records have null values');
    }
    
    if (oldConfig.maxLength > newConfig.maxLength) {
      results.warnings.push('Reducing max length may truncate existing data');
    }
  }

  /**
   * Validate adding a new entity
   */
  async validateAddEntity(data, results) {
    const { entityName, entityConfig } = data;
    
    if (!entityName || entityName.length < 2) {
      results.errors.push('Entity name must be at least 2 characters');
    }
    
    if (!entityName.match(/^[a-zA-Z_][a-zA-Z0-9_]*$/)) {
      results.errors.push('Entity name must start with letter or underscore and contain only alphanumeric characters and underscores');
    }
    
    if (!entityConfig.displayName) {
      results.errors.push('Entity must have a display name');
    }
  }

  /**
   * Validate removing an entity
   */
  async validateRemoveEntity(data, results) {
    const { entityName } = data;
    
    results.warnings.push('Removing an entity will delete all its data');
    results.warnings.push('Ensure no relationships or forms depend on this entity');
    results.recommendations.push('Export data before removing entity');
    results.recommendations.push('Create a snapshot before removing entities');
  }

  /**
   * Copy directory recursively
   */
  async copyDirectory(source, target) {
    await fs.mkdir(target, { recursive: true });
    const entries = await fs.readdir(source, { withFileTypes: true });
    
    for (const entry of entries) {
      const sourcePath = path.join(source, entry.name);
      const targetPath = path.join(target, entry.name);
      
      if (entry.isDirectory()) {
        await this.copyDirectory(sourcePath, targetPath);
      } else {
        await fs.copyFile(sourcePath, targetPath);
      }
    }
  }

  /**
   * Get list of config files
   */
  async getConfigFilesList(dir, baseDir = dir) {
    const files = [];
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        files.push(...await this.getConfigFilesList(fullPath, baseDir));
      } else {
        files.push(path.relative(baseDir, fullPath));
      }
    }
    
    return files;
  }

  /**
   * Compare two directories
   */
  async compareDirectories(dir1, dir2) {
    const differences = {
      added: [],
      removed: [],
      modified: []
    };
    
    try {
      const files1 = await this.getConfigFilesList(dir1);
      const files2 = await this.getConfigFilesList(dir2);
      
      // Find added files
      differences.added = files2.filter(f => !files1.includes(f));
      
      // Find removed files
      differences.removed = files1.filter(f => !files2.includes(f));
      
      // Find modified files
      for (const file of files1) {
        if (files2.includes(file)) {
          const content1 = await fs.readFile(path.join(dir1, file), 'utf-8');
          const content2 = await fs.readFile(path.join(dir2, file), 'utf-8');
          if (content1 !== content2) {
            differences.modified.push(file);
          }
        }
      }
    } catch (error) {
      console.error('Error comparing directories:', error);
    }
    
    return differences;
  }

  /**
   * Clean up old snapshots (keep last N)
   */
  async cleanupOldSnapshots(keepCount = 10) {
    try {
      const snapshotsResult = await this.listSnapshots();
      if (!snapshotsResult.success) {
        return snapshotsResult;
      }
      
      const snapshots = snapshotsResult.snapshots;
      if (snapshots.length <= keepCount) {
        return { success: true, message: 'No cleanup needed', deleted: 0 };
      }
      
      const toDelete = snapshots.slice(keepCount);
      let deleted = 0;
      
      for (const snapshot of toDelete) {
        const snapshotDir = path.join(this.migrationsDir, snapshot.id);
        try {
          await fs.rm(snapshotDir, { recursive: true });
          deleted++;
        } catch (err) {
          console.warn(`Could not delete snapshot ${snapshot.id}:`, err);
        }
      }
      
      return { success: true, message: `Cleaned up ${deleted} old snapshots`, deleted };
    } catch (error) {
      console.error('❌ Failed to cleanup snapshots:', error);
      return { success: false, error: error.message };
    }
  }
}

export default MigrationManager;



