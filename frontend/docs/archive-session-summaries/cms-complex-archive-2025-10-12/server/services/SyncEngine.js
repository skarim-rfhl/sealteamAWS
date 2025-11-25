/**
 * @file SyncEngine.js - Configuration Synchronization Engine
 * @purpose Detect config changes and keep mock data in sync
 * 
 * This service watches for changes to config files and automatically
 * triggers mock data regeneration to keep everything synchronized.
 */

import chokidar from 'chokidar';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import MockDataGenerator from './MockDataGenerator.js';
import GitService from './GitService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..', '..', '..');

class SyncEngine {
  constructor() {
    this.projectRoot = PROJECT_ROOT;
    this.mockDataGenerator = new MockDataGenerator();
    this.gitService = new GitService();
    this.watcher = null;
    this.isWatching = false;
    this.changeQueue = [];
    this.syncInProgress = false;
    this.listeners = [];
  }

  /**
   * Start watching for config changes
   */
  startWatching(options = {}) {
    if (this.isWatching) {
      console.log('SyncEngine: Already watching');
      return;
    }

    const watchPaths = [
      join(this.projectRoot, 'configs', '**', '*.js'),
    ];

    console.log('🔍 SyncEngine: Starting file watcher...');
    
    this.watcher = chokidar.watch(watchPaths, {
      ignored: /(^|[\/\\])\../, // Ignore dotfiles
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 500,
        pollInterval: 100
      }
    });

    this.watcher
      .on('change', (path) => this.handleConfigChange(path, 'modified'))
      .on('add', (path) => this.handleConfigChange(path, 'added'))
      .on('unlink', (path) => this.handleConfigChange(path, 'deleted'))
      .on('error', (error) => console.error('SyncEngine watcher error:', error));

    this.isWatching = true;
    console.log('✅ SyncEngine: Now watching for config changes');
  }

  /**
   * Stop watching
   */
  async stopWatching() {
    if (this.watcher) {
      await this.watcher.close();
      this.watcher = null;
      this.isWatching = false;
      console.log('🛑 SyncEngine: Stopped watching');
    }
  }

  /**
   * Handle config file change
   */
  async handleConfigChange(filePath, changeType) {
    console.log(`📝 SyncEngine: Config ${changeType} - ${filePath}`);
    
    this.changeQueue.push({
      file: filePath,
      type: changeType,
      timestamp: new Date().toISOString()
    });

    // Notify listeners
    this.notifyListeners({
      type: 'config-change',
      file: filePath,
      changeType
    });

    // Debounce sync (wait for multiple changes to settle)
    if (!this.syncInProgress) {
      setTimeout(() => this.processChanges(), 1000);
    }
  }

  /**
   * Process queued changes
   */
  async processChanges() {
    if (this.changeQueue.length === 0 || this.syncInProgress) return;

    this.syncInProgress = true;
    console.log(`🔄 SyncEngine: Processing ${this.changeQueue.length} changes...`);

    try {
      const changes = [...this.changeQueue];
      this.changeQueue = [];

      // Analyze changes
      const analysis = this.analyzeChanges(changes);
      
      // Determine what needs to be regenerated
      if (analysis.schemaChanged) {
        console.log('📊 SyncEngine: Schema changed - regenerating mock data...');
        await this.regenerateMockData();
        
        this.notifyListeners({
          type: 'sync-complete',
          analysis,
          action: 'regenerated-mock-data'
        });
      }

      if (analysis.visualChanged) {
        console.log('🎨 SyncEngine: Visual config changed - no action needed');
        
        this.notifyListeners({
          type: 'sync-complete',
          analysis,
          action: 'visual-update'
        });
      }

      console.log('✅ SyncEngine: Sync complete');
    } catch (error) {
      console.error('SyncEngine: Sync failed:', error);
      
      this.notifyListeners({
        type: 'sync-error',
        error: error.message
      });
    } finally {
      this.syncInProgress = false;
    }
  }

  /**
   * Analyze what changed
   */
  analyzeChanges(changes) {
    const analysis = {
      schemaChanged: false,
      visualChanged: false,
      businessChanged: false,
      formsChanged: false,
      integrationChanged: false,
      files: changes.map(c => c.file)
    };

    for (const change of changes) {
      if (change.file.includes('/schema/')) {
        analysis.schemaChanged = true;
      } else if (change.file.includes('/visual/')) {
        analysis.visualChanged = true;
      } else if (change.file.includes('/business/')) {
        analysis.businessChanged = true;
      } else if (change.file.includes('/forms/')) {
        analysis.formsChanged = true;
      } else if (change.file.includes('/integration/')) {
        analysis.integrationChanged = true;
      }
    }

    return analysis;
  }

  /**
   * Regenerate mock data
   */
  async regenerateMockData() {
    try {
      const result = await this.mockDataGenerator.generateAll({
        recordCount: 50,
        preserveExisting: false
      });

      if (result.success) {
        console.log('✅ Mock data regenerated successfully');
        return result;
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Failed to regenerate mock data:', error);
      throw error;
    }
  }

  /**
   * Add event listener
   */
  on(callback) {
    this.listeners.push(callback);
  }

  /**
   * Notify all listeners
   */
  notifyListeners(event) {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch (error) {
        console.error('Listener error:', error);
      }
    }
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      isWatching: this.isWatching,
      syncInProgress: this.syncInProgress,
      queuedChanges: this.changeQueue.length,
      listeners: this.listeners.length
    };
  }

  /**
   * Force sync now
   */
  async forceSync() {
    console.log('🔄 SyncEngine: Forcing immediate sync...');
    await this.regenerateMockData();
  }

  /**
   * Get change history
   */
  getChangeHistory() {
    return this.changeQueue;
  }
}

export default SyncEngine;



