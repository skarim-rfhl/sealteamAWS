/**
 * @file CentralizedDataManager.js - Centralized data management orchestrator
 * @purpose Single source of truth for all application data with caching, transformation, and CRUD operations
 *
 * @description
 * This is the master data management class that coordinates ALL data operations in the application.
 * It acts as an orchestrator between raw Dataverse data and the application's view layer.
 *
 * **Core Responsibilities:**
 * - Data Loading: Fetch and cache data from sk_staff_entry and sk_staff_management tables
 * - Data Transformation: Convert raw Dataverse entities into display-ready objects
 * - Data Caching: In-memory caching to minimize Dataverse API calls
 * - CRUD Operations: Create, Read, Update, Delete for staff entries and staff members
 * - Staff Name Resolution: Resolve staff names from lookup GUIDs
 * - Choice Field Mapping: Map Dataverse choice field integers to labels
 * - Data Deduplication: Generate unique staff lists from entry data
 * - Performance Tracking: Monitor data load times and cache hit rates
 *
 * **Architecture (Refactored v2.0):**
 * This file is now a thin orchestrator that delegates to specialized modules:
 * - DataCache: In-memory caching system
 * - DataTransformers: Entity transformation logic
 * - StaffDataManager: Staff management CRUD
 * - EntryDataManager: Staff entry CRUD
 *
 * @class CentralizedDataManager
 * @singleton
 *
 * @see src/services/DataCache.js - Caching system
 * @see src/services/DataTransformers.js - Transformation logic
 * @see src/services/StaffDataManager.js - Staff CRUD
 * @see src/services/EntryDataManager.js - Entry CRUD
 * @see src/context/AppContext.jsx - Where this service is used
 */

import config from '../../configs/index.js';
import { DATAVERSE_ENTITY_CONFIG, SAFE_SELECT_FIELDS } from '../../configs/schema/dataverseSchema.js';
import STAFF_MANAGEMENT_CONFIG from '../../configs/schema/relationships.js';
      import { auditTrailService } from './AuditTrailService.js';
import { DataCache } from './DataCache.js';

// Extract config values at module level to avoid bundler scoping issues
const STAFF_MANAGEMENT_TABLE = config.tables.staffManagement;
import {
  transformStaffEntry,
  extractUniqueStaffMembers,
  enrichStaffWithManagementData,
  convertChoiceValueToLabel,
  getDepartmentLabel,
  getPositionLabel
} from './DataTransformers.js';
import {
  createStaffMember as createStaffMemberImpl,
  updateStaffMember as updateStaffMemberImpl,
  deleteStaffMember as deleteStaffMemberImpl,
  getStaffManagement as getStaffManagementImpl,
  enhanceStaffWithAnalytics
} from './StaffDataManager.js';
import {
  createStaffEntry as createStaffEntryImpl,
  updateStaffEntry as updateStaffEntryImpl,
  deleteStaffEntry as deleteStaffEntryImpl,
  getStaffEntryById as getStaffEntryByIdImpl
} from './EntryDataManager.js';

// ============================================================================
// CLASS: CentralizedDataManager
// ============================================================================

      export class CentralizedDataManager {
        constructor() {
    // Use extracted DataCache
    this.cache = new DataCache();
    
    // Legacy properties for compatibility (delegate to cache)
    Object.defineProperty(this, 'rawEntries', {
      get: () => this.cache.rawEntries,
      set: (value) => { this.cache.rawEntries = value; }
    });
    Object.defineProperty(this, 'rawStaffManagement', {
      get: () => this.cache.rawStaffManagement,
      set: (value) => { this.cache.rawStaffManagement = value; }
    });
    Object.defineProperty(this, 'uniqueStaffMembers', {
      get: () => this.cache.uniqueStaffMembers,
      set: (value) => { this.cache.uniqueStaffMembers = value; }
    });
    Object.defineProperty(this, 'enrichedStaffMembers', {
      get: () => this.cache.enrichedStaffMembers,
      set: (value) => { this.cache.enrichedStaffMembers = value; }
    });
    
    // Choice service (lazy loaded)
    this.choiceService = null;
    
    // Logger
          this.logger = this.createLogger();
    
    // Debug counters
    this._staffDebugCount = 0;
    this._transformDebugLogged = false;
        }
      
        createLogger() {
          return {
            log: (message, level = 'info', data = null) => {
              const prefix = `[CentralizedDataManager]`;
              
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
                default:
                  console.log(`${prefix} [CLIPBOARD] ${message}`, data);
              }
            }
          };
        }

  // ============================================================================
  // DATA LOADING
  // ============================================================================

  /**
   * Load all data from Dataverse
   * @param {boolean} forceRefresh - Force cache invalidation
   * @returns {Promise<Object>} Load result with data arrays
         */
        async loadAllData(forceRefresh = false) {
          // Prevent multiple simultaneous loads
    if (this.cache.getLoadPromise() && !forceRefresh) {
            this.logger.log('Load already in progress, waiting for existing promise...', 'debug');
      return this.cache.getLoadPromise();
          }
      
          // If we have cached data and no force refresh, return it
    if (!forceRefresh && this.cache.rawEntries.length > 0 && this.cache.isDataFresh()) {
      this.logger.log(`Using cached data: ${this.cache.rawEntries.length} entries`, 'debug');
            return {
        rawEntries: this.cache.rawEntries,
        uniqueStaffMembers: this.cache.uniqueStaffMembers,
        rawStaffManagement: this.cache.rawStaffManagement,
        enrichedStaffMembers: this.cache.enrichedStaffMembers,
              fromCache: true
            };
          }
      
    this.logger.log(`[INIT] Loading ALL data${forceRefresh ? ' (force refresh)' : ''}`, 'info');
      
          // Create the load promise
    const loadPromise = this._performDataLoad();
    this.cache.setLoadPromise(loadPromise);
      
          try {
      const result = await loadPromise;
      this.cache.setLoadPromise(null);
            return result;
          } catch (error) {
      this.cache.setLoadPromise(null);
            throw error;
          }
        }
      
        async _performDataLoad() {
          try {
      this.cache.setLoadingState(true);
      
            const webApi = this._ensureXrmAccess();
            
      // Build query with all required fields
            const coreFields = [
              'sk_staff_entryid', 'sk_name', '_sk_staff_name_value', 'sk_date', 'sk_territory', 'sk_branch', 
              'sk_region', 'sk_function', 'sk_customername', 'sk_customerrim',
              'sk_ticketnumberaccountnumberasapplicable', 'sk_actiontakencommentsreasonforrejectorfai',
              'sk_amount', 'sk_currency', 'sk_inboxtimeasapplicableeg105pm', 'sk_officerstarttime', 'sk_officerworkingminutesmain',
              'sk_timecompletedsubmittedrejected', 'sk_reportfacilitystatus', 'sk_reportfacilitytype',
              'sk_firsttimesubmissionloanfundingonly', 'createdon', '_createdby_value', 'modifiedon', '_modifiedby_value', 'statecode', 'statuscode',
              'sk_sup1comment', 'sk_inboxsup1', 'sk_startsup1', 'sk_endsup1',
              'sk_sup2comment', 'sk_inboxsup2', 'sk_startsup2', 'sk_endsup2',
              'sk_favorite'
            ];
            
      const queryString = `?$select=${coreFields.join(',')}&$expand=sk_Staff_Name($select=sk_name),createdby($select=fullname),modifiedby($select=fullname)&$orderby=sk_date desc`;
      
      // Load all entries with pagination
            let allEntries = [];
      let currentResult = await webApi.retrieveMultipleRecords(DATAVERSE_ENTITY_CONFIG.tableName, queryString);
            allEntries = [...(currentResult.entities || [])];
            
            // DEBUG: Log first record to see what fields are actually returned
            if (allEntries.length > 0) {
              console.log('[DEBUG] [CentralizedDataManager] Sample entry fields:', Object.keys(allEntries[0]));
              console.log('[DEBUG] [CentralizedDataManager] sk_favorite value in first entry:', allEntries[0].sk_favorite);
            }
      
            while (currentResult.nextLink) {
              const nextLinkUrl = new URL(currentResult.nextLink);
              const nextQuery = nextLinkUrl.search;
              currentResult = await webApi.retrieveMultipleRecords(DATAVERSE_ENTITY_CONFIG.tableName, nextQuery);
        allEntries = [...allEntries, ...(currentResult.entities || [])];
      }
      
      this.logger.log(`[SUCCESS] Retrieved ${allEntries.length} raw entries`, 'success');
      
      // Filter out soft-deleted entries
      const deletedStatusValue = 126480005;
      const filteredEntries = allEntries.filter(entry => entry.sk_reportfacilitystatus !== deletedStatusValue);
      this.logger.log(`[SUCCESS] Filtered to ${filteredEntries.length} active entries (removed ${allEntries.length - filteredEntries.length} deleted)`, 'success');
      
      // Transform entries using DataTransformers
      const transformedEntries = filteredEntries.map((entry, index) => 
        transformStaffEntry(entry, { debug: true, debugCount: this._staffDebugCount++ })
      );
      
      // Extract unique staff members
      const uniqueStaff = extractUniqueStaffMembers(transformedEntries);
      
      // Load staff management data
      const staffManagementData = await this.loadStaffManagementData();
      
      // Enrich staff with management data
      const enrichedStaff = enrichStaffWithManagementData(uniqueStaff, staffManagementData);
      
      // Update cache
      this.cache.rawEntries = transformedEntries;
      this.cache.uniqueStaffMembers = uniqueStaff;
      this.cache.rawStaffManagement = staffManagementData;
      this.cache.enrichedStaffMembers = enrichedStaff;
      this.cache.updateLastLoadTime();
      this.cache.setLoadingState(false);
      
      this.logger.log(`[SUCCESS] Data load complete: ${transformedEntries.length} entries, ${uniqueStaff.length} unique staff`, 'success');
      
            return {
        rawEntries: transformedEntries,
        uniqueStaffMembers: uniqueStaff,
        rawStaffManagement: staffManagementData,
        enrichedStaffMembers: enrichedStaff,
        fromCache: false
      };
      
          } catch (error) {
      this.cache.setLoadingState(false);
      this.logger.log(`[ERROR] Error loading data: ${error.message}`, 'error');
      throw error;
    }
  }

  async loadStaffManagementData() {
    try {
            const webApi = this._ensureXrmAccess();
      
          const tableVariations = [
        STAFF_MANAGEMENT_TABLE,
        'sk_staffmanagement',
        STAFF_MANAGEMENT_CONFIG?.tableName
      ].filter(Boolean);
          
          let successfulData = null;
          
          for (const tableName of tableVariations) {
            try {
          const testResult = await webApi.retrieveMultipleRecords(tableName, '?$top=1');
              
              if (testResult.entities) {
            this.logger.log(`[SUCCESS] Found staff management table: ${tableName}`, 'success');
            
            const query = '?$select=sk_staff_managementid,sk_name,sk_department,sk_position,sk_active,createdon,modifiedon&$orderby=sk_name asc';
            
            let allData = [];
            let currentResult = await webApi.retrieveMultipleRecords(tableName, query);
            allData = [...(currentResult.entities || [])];
            
            let pageCount = 1;
                while (currentResult.nextLink && pageCount < 20) {
                  const nextLinkUrl = new URL(currentResult.nextLink);
                  const nextQuery = nextLinkUrl.search;
                  currentResult = await webApi.retrieveMultipleRecords(tableName, nextQuery);
              allData = [...allData, ...(currentResult.entities || [])];
                  pageCount++;
                }
                
            successfulData = allData;
            this.logger.log(`[SUCCESS] Loaded ${allData.length} staff management records`, 'success');
                break;
              }
        } catch (error) {
              continue;
            }
          }
          
          if (!successfulData) {
        this.logger.log('[WARNING] Could not find staff management table, returning empty array', 'warn');
        return [];
          }
          
          // Transform staff data to convert choice field values to labels
          const transformedData = successfulData.map(staff => ({
            ...staff,
            // Convert choice field numeric values to text labels
            position: getPositionLabel(staff.sk_position, staff['sk_position@OData.Community.Display.V1.FormattedValue']),
            department: getDepartmentLabel(staff.sk_department, staff['sk_department@OData.Community.Display.V1.FormattedValue']),
            // Keep original values for editing
            sk_position_value: staff.sk_position,
            sk_department_value: staff.sk_department
          }));
          
          this.logger.log(`[SUCCESS] Transformed ${transformedData.length} staff records with choice field labels`, 'success');
          return transformedData;
      
    } catch (error) {
      this.logger.log(`[ERROR] Error loading staff management data: ${error.message}`, 'error');
      return [];
    }
  }

  // ============================================================================
  // DATA RETRIEVAL
  // ============================================================================

  async getStaffEntries(filters = {}) {
    if (this.cache.rawEntries.length === 0) {
      await this.loadAllData();
    }
    
    let filteredEntries = [...this.cache.rawEntries];
    
    if (filters.staffName) {
      filteredEntries = filteredEntries.filter(e => 
        e.staffName && e.staffName.toLowerCase().includes(filters.staffName.toLowerCase())
      );
    }
    
    if (filters.dateFrom) {
      filteredEntries = filteredEntries.filter(e => e.date >= filters.dateFrom);
    }
    
    if (filters.dateTo) {
      filteredEntries = filteredEntries.filter(e => e.date <= filters.dateTo);
    }
    
    return filteredEntries;
  }

  async getStaffMembers() {
    if (this.cache.uniqueStaffMembers.length === 0) {
      await this.loadAllData();
    }
    return this.cache.uniqueStaffMembers;
  }

  async getStaffManagementData() {
    if (this.cache.rawStaffManagement.length === 0) {
            await this.loadAllData();
    }
    return this.cache.rawStaffManagement;
  }

  getStatistics() {
    return this.cache.getStatistics();
  }

  // ============================================================================
  // CRUD OPERATIONS (Delegate to specialized managers)
  // ============================================================================

        async createStaffMember(data) {
            const choiceService = await this.getChoiceService();
    const result = await createStaffMemberImpl(data, choiceService);
    await this.cache.invalidateStaffManagement();
            return result;
        }
      
        async updateStaffMember(staffId, data) {
            const choiceService = await this.getChoiceService();
    await updateStaffMemberImpl(staffId, data, choiceService);
    await this.cache.invalidateStaffManagement();
  }

        async deleteStaffMember(staffId) {
    await deleteStaffMemberImpl(staffId);
    await this.cache.invalidateStaffManagement();
  }

  async createStaffEntry(entryData) {
    const choiceService = await this.getChoiceService();
    const staffLookupCache = await this.getCachedStaffLookup();
    const entryId = await createStaffEntryImpl(entryData, staffLookupCache, choiceService);
    await this.cache.invalidateStaffEntries();
    return entryId;
  }

  async updateStaffEntry(entryId, updateData) {
            const choiceService = await this.getChoiceService();
    const getEntryByIdFn = (id) => this.getStaffEntryById(id);
    await updateStaffEntryImpl(entryId, updateData, getEntryByIdFn, choiceService);
    await this.cache.invalidateStaffEntries();
  }

  async deleteStaffEntry(entryId) {
    const getEntryByIdFn = (id) => this.getStaffEntryById(id);
    await deleteStaffEntryImpl(entryId, getEntryByIdFn);
    await this.cache.invalidateStaffEntries();
  }

        async getStaffEntryById(entryId) {
    return await getStaffEntryByIdImpl(entryId);
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  async forceRefresh() {
    this.logger.log('[REFRESH] Force refreshing all data...', 'info');
    return await this.loadAllData(true);
  }

  async getChoiceService() {
    if (!this.choiceService) {
            const { DynamicChoiceFieldService } = await import('./dynamicChoiceService.js');
      this.choiceService = new DynamicChoiceFieldService();
      this.logger.log('[SUCCESS] Choice service singleton created', 'info');
    }
    return this.choiceService;
  }

  async getCachedStaffLookup() {
    if (this.cache.getCachedStaffLookup().size === 0) {
      this.logger.log('[REFRESH] Loading staff lookup cache...', 'info');
      const staffRecords = await getStaffManagementImpl({ activeOnly: false });
      staffRecords.forEach(staff => {
        const lookup = this.cache.getCachedStaffLookup();
        lookup.set(staff.name, staff);
        if (staff.sk_name) lookup.set(staff.sk_name, staff);
        if (staff.fullname) lookup.set(staff.fullname, staff);
      });
      this.logger.log(`[SUCCESS] Staff lookup cache loaded: ${this.cache.getCachedStaffLookup().size} entries`, 'success');
    }
    return this.cache.getCachedStaffLookup();
  }

  _ensureXrmAccess() {
    if (typeof window !== 'undefined' && window.Xrm?.WebApi) {
      return window.Xrm.WebApi;
    }
    
    if (typeof window !== 'undefined' && window.parent?.Xrm?.WebApi) {
      return window.parent.Xrm.WebApi;
    }
    
    throw new Error('Xrm.WebApi not available. Ensure the app is running within Dataverse context.');
  }

  // Legacy compatibility methods (simple delegation)
  convertChoiceValueToLabel(value, fieldName, choiceOptions = []) {
    return convertChoiceValueToLabel(value, fieldName, choiceOptions);
  }

  mapChoiceValue(fieldName, rawValue) {
    return rawValue; // Simple passthrough for now
  }

  transformStaffEntry(entry) {
    return transformStaffEntry(entry, { debug: false, debugCount: 0 });
  }

  extractUniqueStaffMembers(entries) {
    return extractUniqueStaffMembers(entries);
  }

  enrichStaffWithManagementData(uniqueStaff, managementData) {
    return enrichStaffWithManagementData(uniqueStaff, managementData);
  }

  getDepartmentLabel(departmentValue, formattedValue = null) {
    return getDepartmentLabel(departmentValue, formattedValue);
  }

  getPositionLabel(positionValue, formattedValue = null) {
    return getPositionLabel(positionValue, formattedValue);
  }

  isDataFresh() {
    return this.cache.isDataFresh();
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

      export const centralizedDataManager = new CentralizedDataManager();
export default CentralizedDataManager;
      