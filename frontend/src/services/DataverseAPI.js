/**
 * @file DataverseAPI.js - Low-level Dataverse Web API wrapper
 * @purpose Provide direct access to Dataverse entities with pagination and error handling
 *
 * @description
 * This module handles all direct interactions with the Dataverse Web API:
 * - **WebApi Access:** Detect and access Xrm.WebApi in Dataverse context
 * - **Query Execution:** Execute OData queries with field selection and expansion
 * - **Pagination:** Automatically follow nextLink to retrieve all records
 * - **Error Handling:** Comprehensive error logging and diagnostics
 * - **Transformation:** Convert raw Dataverse entities to application format
 *
 * **Key Methods:**
 * - getStaffMembers(): Retrieve unique staff from staff entry table
 * - getStaffEntries(): Retrieve staff entries with filtering
 * - transformEntry(): Convert Dataverse entity to display format
 * - ensureXrmAccess(): Verify Xrm.WebApi availability
 *
 * @dependencies
 * - Xrm.WebApi (must run in Dataverse context)
 * - DATAVERSE_ENTITY_CONFIG from dataverseSchema.js
 *
 * @see src/services/DataService.js - Main orchestrator
 * @see src/config/dataverseSchema.js - Entity/field configuration
 */

import { F } from '../utils/fieldHelpers.js';
import config from '../../configs/index.js';
import {
  DATAVERSE_ENTITY_CONFIG,
  SAFE_SELECT_FIELDS,
  CORE_SELECT_FIELDS,
  OPTION_SET_FIELDS,
  FORMATTED_VALUE_FIELDS
} from '../../configs/schema/dataverseSchema.js';

// ============================================================================
// CLASS: DataverseAPI
// ============================================================================

export class DataverseAPI {
  constructor(logger = console) {
    this.logger = logger;
    this.entityName = DATAVERSE_ENTITY_CONFIG.tableName;
  }

  // ==========================================================================
  // XRM ACCESS
  // ==========================================================================

  /**
   * Ensure Xrm.WebApi is available
   * @returns {Object} Xrm.WebApi instance
   * @throws {Error} If Xrm not available
   */
  ensureXrmAccess() {
    // Try direct window.Xrm first
    if (typeof window !== 'undefined' && window.Xrm?.WebApi) {
      return window.Xrm.WebApi;
    }
    
    // Try parent frame
    if (typeof window !== 'undefined' && window.parent?.Xrm?.WebApi) {
      return window.parent.Xrm.WebApi;
    }
    
    throw new Error('Xrm.WebApi not available. Ensure the app is running within Dataverse context.');
  }

  // ==========================================================================
  // STAFF MEMBERS
  // ==========================================================================

  /**
   * Get unique staff members from staff entry table
   * @returns {Promise<Array>} Unique staff members
   */
  async getStaffMembers() {
    console.log(`[INIT] [DataverseAPI] Getting staff members from ${config.tables.staffEntry}`);
    
    const webApi = this.ensureXrmAccess();
    
    // Query with lookup expansion
    const queryString = `?$select=_${F.staffManagement.name}_value,${F.staffEntry.function},${F.staffEntry.territory},${F.staffEntry.branch},${F.staffEntry.region},${F.staffEntry.name}&$expand=${F.staffManagement.name}($select=${F.staffManagement.name},fullname)&$orderby=${F.staffEntry.name} asc`;
    
    // Execute with pagination
    const allEntries = await this.executeQueryWithPagination(webApi, this.entityName, queryString);
    
    console.log(`[SUCCESS] Retrieved ${allEntries.length} entries from Dataverse`);
    
    // Transform to unique staff members
    const staffMembersMap = new Map();
    
    const lookupFieldName = F.staffManagement.name.replace('sk_', 'sk_Staff_'); // OData format
    const lookupValueField = `_${F.staffManagement.name}_value`;
    
    allEntries.forEach(entry => {
      const staffName = entry[lookupFieldName]?.[F.staffManagement.name] || entry[lookupFieldName]?.fullname || entry[lookupValueField] || 'Unknown Staff';
      
      if (staffName && staffName !== 'Unknown Staff' && !staffMembersMap.has(staffName)) {
        staffMembersMap.set(staffName, {
          id: `staff_${staffName.toLowerCase().replace(/\s+/g, '_')}`,
          name: staffName,
          position: entry[F.staffEntry.function] || 'Staff Member',
          department: entry[F.staffEntry.territory] || entry[F.staffEntry.branch] || 'Unknown',
          status: 'Active',
          joinDate: null,
          email: `${staffName.toLowerCase().replace(/\s+/g, '.')}@${config.company.emailDomain}`,
          territory: entry[F.staffEntry.territory],
          branch: entry[F.staffEntry.branch],
          region: entry[F.staffEntry.region],
          staffNameLookupId: entry[lookupValueField]
        });
      }
    });
    
    const uniqueStaff = Array.from(staffMembersMap.values());
    console.log(`[SUCCESS] Extracted ${uniqueStaff.length} unique staff members`);
    
    return uniqueStaff;
  }

  // ==========================================================================
  // STAFF ENTRIES
  // ==========================================================================

  /**
   * Get staff entries with optional filtering
   * @param {Object} filters - Query filters
   * @param {string} filters.staffName - Filter by staff name
   * @param {string} filters.dateFrom - Filter by start date
   * @param {string} filters.dateTo - Filter by end date
   * @param {string} filters.branch - Filter by branch
   * @param {string} filters.territory - Filter by territory
   * @param {string} filters.region - Filter by region
   * @param {number} filters.daysBack - Filter by days back from today
   * @returns {Promise<Array>} Staff entries
   */
  async getStaffEntries(filters = {}) {
    console.log('[INIT] [DataverseAPI] Getting staff entries with filters:', filters);
    
    const webApi = this.ensureXrmAccess();
    
    // Build query string with filters
    let queryString = `?$select=${SAFE_SELECT_FIELDS.join(',')}&$expand=sk_Staff_Name($select=sk_name),createdby($select=fullname),modifiedby($select=fullname)&$orderby=sk_date desc`;
    
    // Build filter clauses
    const filterClauses = [];
    
    // Default: last 90 days if no date filters
    if (!filters.dateFrom && !filters.dateTo && !filters.daysBack) {
      const daysBack = 90;
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysBack);
      const cutoffStr = cutoffDate.toISOString().split('T')[0];
      filterClauses.push(`sk_date ge ${cutoffStr}`);
    }
    
    if (filters.staffName) {
      filterClauses.push(`contains(sk_Staff_Name/sk_name, '${filters.staffName}')`);
    }
    if (filters.dateFrom) {
      filterClauses.push(`sk_date ge ${filters.dateFrom}`);
    }
    if (filters.dateTo) {
      filterClauses.push(`sk_date le ${filters.dateTo}`);
    }
    if (filters.branch) {
      filterClauses.push(`sk_branch eq '${filters.branch}'`);
    }
    if (filters.territory) {
      filterClauses.push(`sk_territory eq '${filters.territory}'`);
    }
    if (filters.region) {
      filterClauses.push(`sk_region eq '${filters.region}'`);
    }
    
    if (filterClauses.length > 0) {
      queryString += `&$filter=${filterClauses.join(' and ')}`;
    }
    
    // Execute with pagination
    const entries = await this.executeQueryWithPagination(webApi, this.entityName, queryString);
    
    console.log(`[SUCCESS] Retrieved ${entries.length} staff entries from Dataverse`);
    
    // Transform entries
    return entries.map(entry => this.transformEntry(entry));
  }

  // ==========================================================================
  // PAGINATION
  // ==========================================================================

  /**
   * Execute query with automatic pagination
   * @param {Object} webApi - Xrm.WebApi instance
   * @param {string} entityName - Entity logical name
   * @param {string} queryString - OData query string
   * @returns {Promise<Array>} All records across all pages
   */
  async executeQueryWithPagination(webApi, entityName, queryString) {
    let allRecords = [];
    let currentResult = await webApi.retrieveMultipleRecords(entityName, queryString);
    
    allRecords = [...(currentResult.entities || [])];
    let pageCount = 1;
    
    console.log(`[DATA] Page ${pageCount}: Retrieved ${currentResult.entities?.length || 0} records`);
    
    // Follow nextLink for pagination
    while (currentResult.nextLink) {
      const nextLinkUrl = new URL(currentResult.nextLink);
      const nextQuery = nextLinkUrl.search;
      
      currentResult = await webApi.retrieveMultipleRecords(entityName, nextQuery);
      const newRecords = currentResult.entities || [];
      allRecords = [...allRecords, ...newRecords];
      pageCount++;
      
      console.log(`[DATA] Page ${pageCount}: Retrieved ${newRecords.length} records (Total: ${allRecords.length})`);
      
      // Safety limit
      if (pageCount > 50) {
        console.warn(`[WARNING] Safety limit reached at page ${pageCount}`);
        break;
      }
    }
    
    return allRecords;
  }

  // ==========================================================================
  // TRANSFORMATION
  // ==========================================================================

  /**
   * Transform raw Dataverse entry to display format
   * @param {Object} entry - Raw Dataverse entity
   * @returns {Object} Transformed entry
   */
  transformEntry(entry) {
    const getFieldValue = (fieldName) => {
      const formattedValue = entry[`${fieldName}@OData.Community.Display.V1.FormattedValue`];
      if (formattedValue) return formattedValue;
      const rawValue = entry[fieldName];
      if (rawValue !== null && rawValue !== undefined) return rawValue.toString();
      return '';
    };

    return {
      id: entry.sk_staff_entryid,
      sk_name: entry.sk_name,
      staffName: entry.sk_Staff_Name?.sk_name || entry._sk_staff_name_value || 'Unknown',
      date: entry.sk_date ? new Date(entry.sk_date).toISOString().split('T')[0] : '',
      territory: getFieldValue('sk_territory'),
      branch: getFieldValue('sk_branch'),
      region: getFieldValue('sk_region'),
      function: getFieldValue('sk_function'),
      customerName: entry.sk_customername || '',
      customerRim: entry.sk_customerrim || '',
      ticketNumberAccount: entry.sk_ticketnumberaccountnumberasapplicable || '',
      actionTakenComments: entry.sk_actiontakencommentsreasonforrejectorfai || '',
      amount: entry.sk_amount || 0,
      currencyType: getFieldValue('sk_currency'),
      inboxTime: entry.sk_inboxtimeasapplicableeg105pm || '',
      officerStartTime: entry.sk_officerstarttime || '',
      officerWorkingMinutes: entry.sk_officerworkingminutesmain || 0,
      timeCompletedSubmitted: entry.sk_timecompletedsubmittedrejected || '',
      reportFacilityStatus: getFieldValue('sk_reportfacilitystatus'),
      reportFacilityType: getFieldValue('sk_reportfacilitytype'),
      firstTimeSubmissionLoan: getFieldValue('sk_firsttimesubmissionloanfundingonly'),
      supervisor1Comments: entry.sk_sup1comment || '',
      supervisor1InboxTime: entry.sk_inboxsup1 || '',
      supervisor1StartTime: entry.sk_startsup1 || '',
      supervisor1EndTime: entry.sk_endsup1 || '',
      supervisor2Comments: entry.sk_sup2comment || '',
      supervisor2InboxTime: entry.sk_inboxsup2 || '',
      supervisor2StartTime: entry.sk_startsup2 || '',
      supervisor2EndTime: entry.sk_endsup2 || '',
      systemStatus: getFieldValue('statuscode'),
      stateCode: getFieldValue('statecode'),
      modifiedOn: entry.modifiedon,
      modifiedBy: entry.modifiedby?.fullname || entry._modifiedby_value || 'Unknown',
      createdOn: entry.createdon,
      createdBy: entry.createdby?.fullname || entry._createdby_value || 'Unknown'
    };
  }

  // ==========================================================================
  // HEALTH CHECK
  // ==========================================================================

  /**
   * Test Dataverse connection
   * @returns {Promise<Object>} Connection health status
   */
  async testConnection() {
    try {
      const webApi = this.ensureXrmAccess();
      
      // Try a simple query
      const result = await webApi.retrieveMultipleRecords(this.entityName, '?$top=1&$select=sk_staff_entryid');
      
      return {
        success: true,
        message: 'Connected to Dataverse',
        recordCount: result.entities?.length || 0,
        entity: this.entityName
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const dataverseAPI = new DataverseAPI();
export default DataverseAPI;

