/**
 * @file DataCache.js - In-memory caching system for application data
 * @purpose Provide fast, memory-efficient caching for Dataverse data with automatic invalidation
 *
 * @description
 * This module implements a lightweight in-memory caching system for the application.
 * It reduces Dataverse API calls by storing frequently accessed data in memory with
 * time-based expiration.
 *
 * **Features:**
 * - Map-based cache for O(1) lookups
 * - Time-based cache expiration (default: 5 minutes)
 * - Separate cache namespaces for different data types
 * - Cache statistics and monitoring
 * - Force invalidation for immediate data refresh
 * - Staff lookup cache for name resolution
 * - Choice field cache for dropdown options
 *
 * **Cache Types:**
 * - Staff Entries Cache: All loan application entries
 * - Staff Management Cache: Staff member records
 * - Staff Lookup Cache: GUID → Name mappings
 * - Choice Field Cache: Field → Options mappings
 *
 * **Cache Lifetime:**
 * Default: 5 minutes (300,000ms)
 * Configurable per cache type if needed
 *
 * @class DataCache
 *
 * @methods
 * - constructor(): Initialize cache with empty state
 * - isDataFresh(): Check if cache is still valid
 * - invalidateAll(): Clear all caches
 * - invalidateStaffEntries(): Clear staff entries cache
 * - invalidateStaffManagement(): Clear staff management cache
 * - getCachedStaffLookup(): Get staff name lookup cache
 * - setCachedStaffLookup(data): Update staff name lookup cache
 * - getStatistics(): Get cache hit/miss statistics
 * - updateLastLoadTime(): Mark cache as refreshed
 *
 * @usage
 * import { DataCache } from './services/DataCache.js';
 *
 * const cache = new DataCache();
 *
 * // Check if data is still fresh
 * if (cache.isDataFresh()) {
 *   return cachedData;
 * }
 *
 * // Invalidate after data changes
 * await cache.invalidateAll();
 *
 * @notes
 * - Cache is in-memory only (lost on page refresh)
 * - All CRUD operations should invalidate cache
 * - Cache lifetime is configurable but defaults to 5 minutes
 *
 * @see src/services/CentralizedDataManager.js - Main consumer
 * @see src/services/DataTransformers.js - Works with cached data
 */

// ============================================================================
// CONSTANTS
// ============================================================================

const DEFAULT_CACHE_LIFETIME_MS = 5 * 60 * 1000; // 5 minutes

// ============================================================================
// CLASS: DataCache
// ============================================================================

export class DataCache {
  /**
   * Initialize empty cache
   */
  constructor() {
    // Core cache storage
    this.cache = new Map();
    
    // Data storage arrays
    this.rawEntries = [];              // sk_staff_entry records
    this.rawStaffManagement = [];      // sk_staff_management records  
    this.uniqueStaffMembers = [];      // Derived unique staff (from entries)
    this.enrichedStaffMembers = [];    // Staff members enriched with management data
    
    // Cache metadata
    this.lastLoadTime = null;
    this.isLoading = false;
    this.loadPromise = null; // Prevent multiple simultaneous loads
    
    // Specialized caches
    this.staffLookupCache = new Map(); // GUID → Staff Name
    this.choiceFieldMappings = new Map(); // Field → Choice Options
    
    // Statistics
    this.stats = {
      cacheHits: 0,
      cacheMisses: 0,
      totalLoads: 0,
      lastInvalidation: null
    };
  }

  /**
   * Check if cached data is still fresh (within lifetime)
   * @returns {boolean} True if cache is valid, false if expired
   */
  isDataFresh() {
    if (!this.lastLoadTime) return false;
    
    const cacheAge = Date.now() - this.lastLoadTime;
    const isFresh = cacheAge < DEFAULT_CACHE_LIFETIME_MS;
    
    if (isFresh) {
      this.stats.cacheHits++;
    } else {
      this.stats.cacheMisses++;
    }
    
    return isFresh;
  }

  /**
   * Update the last load timestamp (marks cache as fresh)
   */
  updateLastLoadTime() {
    this.lastLoadTime = Date.now();
    this.stats.totalLoads++;
  }

  /**
   * Invalidate ALL caches (force refresh on next access)
   */
  async invalidateAll() {
    console.log('[DELETE] [DataCache] Invalidating ALL caches');
    
    this.rawEntries = [];
    this.rawStaffManagement = [];
    this.uniqueStaffMembers = [];
    this.enrichedStaffMembers = [];
    this.lastLoadTime = null;
    
    this.cache.clear();
    this.staffLookupCache.clear();
    this.choiceFieldMappings.clear();
    
    this.stats.lastInvalidation = Date.now();
  }

  /**
   * Invalidate only staff entries cache
   */
  async invalidateStaffEntries() {
    console.log('[DELETE] [DataCache] Invalidating staff entries cache');
    
    this.rawEntries = [];
    this.uniqueStaffMembers = [];
    this.enrichedStaffMembers = [];
    
    // Keep staff management cache intact
    // this.rawStaffManagement stays
    
    this.stats.lastInvalidation = Date.now();
  }

  /**
   * Invalidate only staff management cache
   */
  async invalidateStaffManagement() {
    console.log('[DELETE] [DataCache] Invalidating staff management cache');
    
    this.rawStaffManagement = [];
    this.enrichedStaffMembers = []; // Needs recalculation
    
    // Keep entries cache intact
    // this.rawEntries stays
    // this.uniqueStaffMembers stays (derived from entries)
    
    this.stats.lastInvalidation = Date.now();
  }

  /**
   * Get the staff lookup cache (GUID → Name mappings)
   * @returns {Map} Staff lookup cache
   */
  getCachedStaffLookup() {
    return this.staffLookupCache;
  }

  /**
   * Update the staff lookup cache
   * @param {Map|Object} data - Staff lookup data to cache
   */
  setCachedStaffLookup(data) {
    if (data instanceof Map) {
      this.staffLookupCache = data;
    } else if (typeof data === 'object') {
      this.staffLookupCache = new Map(Object.entries(data));
    }
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache performance metrics
   */
  getStatistics() {
    const cacheAge = this.lastLoadTime ? Date.now() - this.lastLoadTime : null;
    const cacheAgeMinutes = cacheAge ? Math.round(cacheAge / 60000) : null;
    
    return {
      // Data counts
      staffEntries: this.rawEntries.length,
      uniqueStaffMembers: this.uniqueStaffMembers.length,
      staffManagementRecords: this.rawStaffManagement.length,
      enrichedStaffMembers: this.enrichedStaffMembers.length,
      
      // Cache metadata
      lastLoadTime: this.lastLoadTime,
      cacheAge: cacheAge,
      cacheAgeMinutes: cacheAgeMinutes,
      isFresh: this.isDataFresh(),
      isLoading: this.isLoading,
      
      // Performance stats
      cacheHits: this.stats.cacheHits,
      cacheMisses: this.stats.cacheMisses,
      totalLoads: this.stats.totalLoads,
      hitRate: this.stats.cacheHits + this.stats.cacheMisses > 0 
        ? (this.stats.cacheHits / (this.stats.cacheHits + this.stats.cacheMisses) * 100).toFixed(1) + '%'
        : 'N/A',
      lastInvalidation: this.stats.lastInvalidation
    };
  }

  /**
   * Check if load is already in progress
   * @returns {boolean} True if loading, false otherwise
   */
  isLoadInProgress() {
    return this.isLoading || this.loadPromise !== null;
  }

  /**
   * Set loading state
   * @param {boolean} loading - Loading state
   */
  setLoadingState(loading) {
    this.isLoading = loading;
  }

  /**
   * Get the current load promise (for preventing duplicate loads)
   * @returns {Promise|null} Current load promise or null
   */
  getLoadPromise() {
    return this.loadPromise;
  }

  /**
   * Set the load promise (for preventing duplicate loads)
   * @param {Promise|null} promise - Load promise to track
   */
  setLoadPromise(promise) {
    this.loadPromise = promise;
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

// Export singleton instance for global use
export const dataCache = new DataCache();

// Also export class for testing/custom instances
export default DataCache;


