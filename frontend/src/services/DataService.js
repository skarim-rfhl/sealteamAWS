/**
 * @file DataService.js - Main data service orchestrator
 * @purpose Coordinate data operations between Dataverse, mock data, caching, and performance monitoring
 *
 * @description
 * This is the main data service that acts as an orchestrator, delegating to specialized modules:
 * - **DataverseAPI:** Low-level Dataverse Web API calls
 * - **MockDataProvider:** Demo/test data for local development
 * - **PerformanceMonitor:** Request tracking, rate limiting, and metrics
 * - **CentralizedDataManager:** High-level data management and caching
 *
 * **Architecture (Refactored v3.0):**
 * This file is now a thin orchestrator (< 400 lines, was 2,039).
 * It provides a unified API for data access while delegating to specialists.
 *
 * **Key Features:**
 * - Seamless switching between Demo and Dataverse data sources
 * - Intelligent caching with 5-minute timeout
 * - Rate limiting and spam protection (300 req/min)
 * - Performance metrics and health monitoring
 * - Debug mode for development
 *
 * @class DataService
 * @singleton
 *
 * @see src/services/DataverseAPI.js - Dataverse operations
 * @see src/services/MockDataProvider.js - Mock data
 * @see src/services/PerformanceMonitor.js - Performance tracking
 * @see src/services/CentralizedDataManager.js - High-level data management
 */

import config from '../../configs/index.js';
import { 
  DATAVERSE_ENTITY_CONFIG, 
  SAFE_SELECT_FIELDS 
} from '../../configs/schema/dataverseSchema.js';
import { centralizedDataManager } from './CentralizedDataManager.js';
import { dataverseAPI } from './DataverseAPI.js';
// MockDataProvider is dynamically imported only when needed to avoid bundling mock data in production
import { performanceMonitor } from './PerformanceMonitor.js';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Data source modes
 * @enum {string}
 */
export const DATA_SOURCES = {
  DEMO: 'demo',
  DATAVERSE: 'dataverse'
};

/**
 * Data source information for UI display
 * @type {Object}
 */
export const DATA_SOURCE_INFO = {
  [DATA_SOURCES.DEMO]: {
    name: 'Demo Data',
    description: 'Sample dataset for testing and development',
    icon: '[MASK]',
    features: ['Instant access', 'No authentication required', 'Consistent data', 'Safe for testing'],
    limitations: ['Static data', 'Limited to sample records', 'No real-time updates'],
    recordCount: 'Static',
    lastUpdated: '2025-08-27',
    status: 'Always Available',
    fieldsAvailable: 0
  },
  [DATA_SOURCES.DATAVERSE]: {
    name: 'Live Dataverse',
    description: 'Real-time data from Microsoft Dataverse (sk_staff_entry entity)',
    icon: '[WEB]',
    features: [
      'Real-time data', 
      'Full CRUD operations', 
      'Advanced querying', 
      'Enterprise security',
      `${SAFE_SELECT_FIELDS.length} mapped fields`,
      'Option set formatting',
      'Lookup expansion'
    ],
    limitations: ['Requires authentication', 'Network dependent', 'Rate limits apply'],
    recordCount: 'Dynamic',
    lastUpdated: 'Real-time',
    status: 'Requires Connection',
    entityDetails: {
      tableName: config.tables.staffEntry,
      totalFields: 29,
      mappedFields: SAFE_SELECT_FIELDS.length
    }
  }
};

// ============================================================================
// CLASS: DataService
// ============================================================================

class DataService {
  constructor() {
    this.currentDataSource = this.getDataSourceFromSettings();
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
    this.debugMode = this.getDebugModeFromSettings();
    this.connectionHealth = null;
    this.lastHealthCheck = null;
    
    // Delegate to PerformanceMonitor
    this.performanceMonitor = performanceMonitor;
    
    // Initialize
    this.initialize();
  }

  /**
   * Initialize the service
   */
  async initialize() {
    this.log('DataService v3.0 initializing (refactored architecture)...', 'info');
    this.log(`Current data source: ${this.currentDataSource}`, 'info');
    this.log(`Debug mode: ${this.debugMode ? 'ON' : 'OFF'}`, 'info');
    this.log(`Cache timeout: ${this.cacheTimeout / 1000}s`, 'info');
    
    // Check health in background
    if (typeof window !== 'undefined' && window.DataverseAppConfig) {
      const { isDataverseEnvironment } = window.DataverseAppConfig;
      if (isDataverseEnvironment && this.currentDataSource === DATA_SOURCES.DATAVERSE) {
        this.checkHealth().catch(err => this.log(`Health check failed: ${err.message}`, 'warn'));
      }
    }
  }

  // ==========================================================================
  // LOGGING
  // ==========================================================================

  /**
   * Log message with level
   * @param {string} message - Log message
   * @param {string} level - Log level (info, warn, error, debug, success)
   * @param {any} data - Optional data to log
   */
  log(message, level = 'info', data = null) {
    const timestamp = new Date().toISOString();
    const prefix = `[DataService]`;
    
    // Skip debug logs unless debug mode is on
    const isCritical = level === 'error' || level === 'warn';
    if (!this.debugMode && level === 'debug' && !isCritical) return;
    
    // Store logs in window for debugging
    if (typeof window !== 'undefined') {
      if (!window._dataServiceLogs) window._dataServiceLogs = [];
      window._dataServiceLogs.push({ timestamp, level, message, data });
      
      // Keep only last 50 logs
      if (window._dataServiceLogs.length > 50) {
        window._dataServiceLogs = window._dataServiceLogs.slice(-50);
      }
    }
    
    // Console output
    switch (level) {
      case 'error':
        console.error(`${prefix} [ERROR] ${message}`, data);
        break;
      case 'warn':
        console.warn(`${prefix} [WARNING] ${message}`, data);
        break;
      case 'success':
        console.log(`${prefix} [SUCCESS] ${message}`, data);
        break;
      case 'debug':
        console.debug(`${prefix} [DEBUG] ${message}`, data);
        break;
      case 'info':
        console.log(`${prefix} [INFO] ${message}`, data);
        break;
      default:
        console.log(`${prefix} [INFO] ${message}`, data);
    }
  }

  // ==========================================================================
  // SETTINGS
  // ==========================================================================

  /**
   * Get debug mode from settings or URL
   * @returns {boolean} Debug mode status
   */
  getDebugModeFromSettings() {
    if (typeof window === 'undefined') return false;
    
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('debug') === 'true') return true;
    
    const storedDebugMode = localStorage.getItem('dataServiceDebugMode');
    return storedDebugMode === 'true';
  }

  /**
   * Set debug mode
   * @param {boolean} enabled - Enable debug mode
   */
  setDebugMode(enabled) {
    this.debugMode = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('dataServiceDebugMode', enabled.toString());
    }
    this.log(`Debug mode ${enabled ? 'enabled' : 'disabled'}`, 'info');
  }

  /**
   * Get data source from settings
   * @returns {string} Data source (demo or dataverse)
   */
  getDataSourceFromSettings() {
    if (typeof window === 'undefined') return DATA_SOURCES.DATAVERSE;
    
    // CRITICAL: If Xrm is available, ALWAYS use Dataverse (production mode)
    // This prevents localStorage from overriding production behavior
    if (window.Xrm && window.Xrm.WebApi) {
      return DATA_SOURCES.DATAVERSE;
    }
    
    // Only check URL/localStorage in local development (when Xrm is not available)
    const urlParams = new URLSearchParams(window.location.search);
    const urlSource = urlParams.get('dataSource');
    if (urlSource && Object.values(DATA_SOURCES).includes(urlSource)) {
      return urlSource;
    }
    
    const storedSource = localStorage.getItem('dataServiceSource');
    return storedSource && Object.values(DATA_SOURCES).includes(storedSource)
      ? storedSource
      : DATA_SOURCES.DATAVERSE;
  }

  /**
   * Set data source
   * @param {string} source - Data source to use
   */
  setDataSource(source) {
    if (!Object.values(DATA_SOURCES).includes(source)) {
      throw new Error(`Invalid data source: ${source}`);
    }
    
    this.currentDataSource = source;
    if (typeof window !== 'undefined') {
      localStorage.setItem('dataServiceSource', source);
    }
    
    // Clear cache when switching sources
    this.clearCache();
    
    this.log(`Data source changed to: ${source}`, 'info');
  }

  /**
   * Get current data source info
   * @returns {Object} Data source information
   */
  getDataSourceInfo() {
    return {
      current: this.currentDataSource,
      available: Object.keys(DATA_SOURCE_INFO),
      info: DATA_SOURCE_INFO[this.currentDataSource],
      canSwitch: true,
      connectionHealth: this.connectionHealth
    };
  }

  // ==========================================================================
  // HEALTH CHECK
  // ==========================================================================

  /**
   * Check connection health
   * @returns {Promise<Object>} Health status
   */
  async checkHealth() {
    this.log('Checking connection health...', 'debug');
    
      if (this.currentDataSource === DATA_SOURCES.DEMO) {
      this.connectionHealth = {
          status: 'healthy',
        source: DATA_SOURCES.DEMO,
        message: 'Demo data always available',
        timestamp: Date.now()
      };
      } else {
      try {
        const testResult = await dataverseAPI.testConnection();
        
        this.connectionHealth = {
          status: testResult.success ? 'healthy' : 'unhealthy',
          source: DATA_SOURCES.DATAVERSE,
          message: testResult.message,
          timestamp: Date.now(),
          details: testResult
        };
    } catch (error) {
        this.connectionHealth = {
          status: 'unhealthy',
          source: DATA_SOURCES.DATAVERSE,
        message: error.message,
          timestamp: Date.now(),
          error: error
        };
      }
    }
    
    this.lastHealthCheck = Date.now();
    return this.connectionHealth;
  }

  // ==========================================================================
  // DATA RETRIEVAL (DELEGATES TO SPECIALISTS)
  // ==========================================================================

  /**
   * Get staff members (delegates to appropriate provider)
   * @returns {Promise<Array>} Staff members
   */
  async getStaffMembers() {
    const cacheKey = 'staffMembers';
    
    // Check cache first
    if (this.isCacheValid(cacheKey)) {
      this.performanceMonitor.recordCacheHit();
      this.log('Returning cached staff members', 'debug');
      return this.cache.get(cacheKey).data;
    }
    
    this.performanceMonitor.recordCacheMiss();
    
    // Delegate to appropriate provider
          let data;
          if (this.currentDataSource === DATA_SOURCES.DEMO) {
      this.log('Using MockDataProvider for staff members', 'debug');
      const { mockDataProvider } = await import('./MockDataProvider.js');
      data = await mockDataProvider.getStaffMembers();
          } else {
      this.log('Using CentralizedDataManager for staff members', 'debug');
            data = await centralizedDataManager.getStaffMembers();
    }
    
    // Cache the result
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });
    
          return data;
  }

  /**
   * Get staff entries (delegates to appropriate provider)
   * @param {Object} filters - Query filters
   * @returns {Promise<Array>} Staff entries
   */
  async getStaffEntries(filters = {}) {
    const cacheKey = `staffEntries_${JSON.stringify(filters)}`;
    
    // Check cache first
    if (this.isCacheValid(cacheKey)) {
      this.performanceMonitor.recordCacheHit();
      this.log('Returning cached staff entries', 'debug');
      return this.cache.get(cacheKey).data;
    }
    
    this.performanceMonitor.recordCacheMiss();
    
    // Delegate to appropriate provider
          let data;
          if (this.currentDataSource === DATA_SOURCES.DEMO) {
      this.log('Using MockDataProvider for staff entries', 'debug');
      const { mockDataProvider } = await import('./MockDataProvider.js');
      data = await mockDataProvider.getStaffEntries(filters);
          } else {
      this.log('Using CentralizedDataManager for staff entries', 'debug');
            data = await centralizedDataManager.getStaffEntries(filters);
    }
    
    // Cache the result
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });
    
          return data;
  }

  /**
   * Get staff management data (delegates to CentralizedDataManager)
   * @returns {Promise<Array>} Staff management records
   */
  async getStaffManagementData() {
    const cacheKey = 'staffManagement';
    
    if (this.isCacheValid(cacheKey)) {
      this.performanceMonitor.recordCacheHit();
      return this.cache.get(cacheKey).data;
    }
    
    this.performanceMonitor.recordCacheMiss();
    
    if (this.currentDataSource === DATA_SOURCES.DEMO) {
      return [];
    }
    
    const data = await centralizedDataManager.getStaffManagementData();
    
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });
    
    return data;
  }

  // ==========================================================================
  // CACHE MANAGEMENT
  // ==========================================================================

  /**
   * Check if cache entry is valid
   * @param {string} key - Cache key
   * @returns {boolean} True if valid
   */
  isCacheValid(key) {
    const cached = this.cache.get(key);
    if (!cached) {
      return false;
    }
    
    const age = Date.now() - cached.timestamp;
    const isValid = age < this.cacheTimeout;
    
    if (!isValid) {
      this.cache.delete(key);
    }
    
    return isValid;
  }

  /**
   * Clear all caches
   */
  clearCache() {
    this.cache.clear();
    this.log('Cache cleared', 'info');
  }

  /**
   * Force refresh all data (clears cache and reloads)
   * @returns {Promise<void>}
   */
  async forceRefreshAllData() {
    this.clearCache();
    if (this.currentDataSource === DATA_SOURCES.DATAVERSE) {
      await centralizedDataManager.forceRefresh();
    }
    this.log('Data force refreshed', 'success');
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache stats
   */
  getCacheStats() {
    let totalSize = 0;
    const entries = [];
    
    for (const [key, value] of this.cache.entries()) {
      const age = Date.now() - value.timestamp;
      const ageMinutes = Math.floor(age / 60000);
      const isValid = age < this.cacheTimeout;
      
      entries.push({
        key,
        ageMinutes,
        isValid,
        recordCount: Array.isArray(value.data) ? value.data.length : 'N/A'
      });
      
      totalSize += JSON.stringify(value.data).length;
    }
    
    return {
      totalEntries: entries.length,
      totalSizeKB: (totalSize / 1024).toFixed(2),
      entries,
      timeout: this.cacheTimeout / 1000
    };
  }

  // ==========================================================================
  // SERVICE STATUS
  // ==========================================================================

  /**
   * Get service status
   * @returns {Object} Service status
   */
  getServiceStatus() {
    return {
      currentDataSource: this.currentDataSource,
      debugMode: this.debugMode,
      connectionHealth: this.connectionHealth,
      lastHealthCheck: this.lastHealthCheck,
      cache: this.getCacheStats(),
      performance: this.performanceMonitor.getMetrics()
    };
  }

  /**
   * Get current data source
   * @returns {string} Current data source
   */
  getCurrentDataSource() {
    return this.currentDataSource;
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const dataService = new DataService();
export default DataService;
