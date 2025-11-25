/**
 * @file EntryDataManager.js - Staff entry CRUD operations
 * @purpose Handle all Create, Read, Update, Delete operations for sk_staff_entry table
 *
 * @description
 * This module manages all CRUD operations for the staff entry (loan application) table in Dataverse.
 * It handles field mapping, choice field conversions, soft deletes, and audit trail logging.
 *
 * **Operations:**
 * - createStaffEntry(): Create new loan application entry
 * - updateStaffEntry(): Update existing entry
 * - deleteStaffEntry(): Soft delete entry (sets status to "Deleted")
 * - getStaffEntryById(): Retrieve single entry by ID
 *
 * **Key Features:**
 * - Soft delete (updates status instead of hard delete)
 * - Staff name lookup resolution for entry creation
 * - Choice field normalization (label → integer value)
 * - Datetime conversion for time fields
 * - Audit trail integration
 *
 * @dependencies
 * - Xrm.WebApi: Dataverse Web API
 * - window.choiceFieldData: Global choice field cache
 * - AuditTrailService: Audit logging
 *
 * @see src/services/CentralizedDataManager.js - Main orchestrator
 * @see src/services/DataTransformers.js - Data transformation logic
 */

import { F, getField } from '../utils/fieldHelpers.js';
import config from '../../configs/index.js';
import { auditTrailService } from './AuditTrailService.js';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Ensure Xrm.WebApi is available
 * @returns {Object} Xrm.WebApi instance
 * @throws {Error} If Xrm not available
 */
function ensureXrmAccess() {
  if (typeof window !== 'undefined' && window.Xrm?.WebApi) {
    return window.Xrm.WebApi;
  }
  
  if (typeof window !== 'undefined' && window.parent?.Xrm?.WebApi) {
    return window.parent.Xrm.WebApi;
  }
  
  throw new Error('Xrm.WebApi not available. Ensure the app is running within Dataverse context.');
}

/**
 * Normalize choice field value (label or integer → integer)
 * @param {any} value - Choice field value (label string or integer)
 * @param {string} fieldName - Field name for lookup in global cache
 * @returns {number|null} Normalized integer value or null
 */
function normalizeChoiceValue(value, fieldName) {
  // Check for empty/placeholder values
  if (value === null || value === undefined || value === '' || value === '--' || value === 'Not Set') return null;
  if (typeof value === 'number') return value;
  
  try {
    const choices = window?.choiceFieldData?.[`${fieldName}Choices`] || [];
    const match = choices.find(c => c.label === value || c.value === value);
    return match ? match.value : null;
  } catch (error) {
    console.warn(`[WARNING] Error normalizing choice value for ${fieldName}:`, error);
    return null;
  }
}

// ============================================================================
// STAFF ENTRY CRUD
// ============================================================================

/**
 * Create new staff entry record
 * @param {Object} entryData - Entry data to create
 * @param {Map} staffLookupCache - Staff lookup cache (name → record)
 * @param {Object} choiceService - Dynamic choice field service
 * @returns {Promise<string>} Created entry ID
 */
export async function createStaffEntry(entryData, staffLookupCache, choiceService) {
  console.log(`[NOTE] [EntryDataManager] Creating new staff entry...`);
  console.log(`[DEBUG] [EntryDataManager] Entry data received:`, entryData);
  
  const webApi = ensureXrmAccess();
  
  // Map app field names to Dataverse field names
  const dataverseData = {};
  
  // Core fields
  if (entryData.date) dataverseData[F.staffEntry.date] = entryData.date;
  if (entryData.sk_name) dataverseData[F.staffEntry.name] = entryData.sk_name;
  
  // Staff name lookup - use cached staff lookup
  if (entryData.staffName) {
    const matchingStaff = staffLookupCache.get(entryData.staffName);
    
    if (matchingStaff) {
      // Use @odata.bind for navigation property binding (correct field name from working project)
      dataverseData['sk_Staff_Name@odata.bind'] = `/sk_staff_managements(${matchingStaff.id})`;
      console.log(`[SUCCESS] Found staff management record for "${entryData.staffName}": ${matchingStaff.id}`);
    } else {
      console.warn(`[WARNING] No staff management record found for "${entryData.staffName}"`);
      throw new Error(`Staff member "${entryData.staffName}" not found in staff management table. Please add them first.`);
    }
  }
  
  // Choice fields with normalization
  if (entryData.function) {
    dataverseData[F.staffEntry.function] = entryData.function;
  }
  
  if (entryData.reportFacilityType !== undefined) {
    dataverseData[F.staffEntry.reportFacilityType] = normalizeChoiceValue(entryData.reportFacilityType, F.staffEntry.reportFacilityType);
  }
  
  if (entryData.territory) dataverseData[F.staffEntry.territory] = entryData.territory;
  if (entryData.branch) dataverseData[F.staffEntry.branch] = entryData.branch;
  if (entryData.region) dataverseData[F.staffEntry.region] = entryData.region;
  if (entryData.reportFacilityStatus) dataverseData[F.staffEntry.reportFacilityStatus] = entryData.reportFacilityStatus;
  if (entryData.firstTimeSubmissionLoan) dataverseData[F.staffEntry.firstTimeSubmissionLoan] = entryData.firstTimeSubmissionLoan;
  
  if (entryData.currencyType !== undefined) {
    dataverseData[F.staffEntry.currencyType] = normalizeChoiceValue(entryData.currencyType, F.staffEntry.currencyType);
  }
  
  // Text fields
  if (entryData.customerName) dataverseData[F.staffEntry.customerName] = entryData.customerName;
  if (entryData.customerRim) dataverseData[F.staffEntry.customerRim] = parseInt(entryData.customerRim);
  if (entryData.ticketNumberAccount) dataverseData[F.staffEntry.ticketNumberAccount] = entryData.ticketNumberAccount;
  if (entryData.actionTakenComments) dataverseData[F.staffEntry.actionTakenComments] = entryData.actionTakenComments;
  
  // Favorite field
  if (entryData.isFavorite !== undefined) dataverseData[F.staffEntry.isFavorite] = entryData.isFavorite;
  if (entryData.sk_favorite !== undefined) dataverseData[F.staffEntry.isFavorite] = entryData.sk_favorite;
  
  // Numeric fields
  if (entryData.amount) dataverseData[F.staffEntry.amount] = parseFloat(entryData.amount);
  if (entryData.officerWorkingMinutes) dataverseData[F.staffEntry.officerWorkingMinutes] = parseFloat(entryData.officerWorkingMinutes);
  
  // Time fields - convert datetime-local to ISO string
  if (entryData.timeCompletedSubmitted) {
    const localDate = new Date(entryData.timeCompletedSubmitted);
    if (!isNaN(localDate.getTime())) {
      dataverseData[F.staffEntry.timeCompletedSubmitted] = localDate.toISOString();
    }
  }
  
  if (entryData.inboxTime) {
    const localDate = new Date(entryData.inboxTime);
    if (!isNaN(localDate.getTime())) {
      dataverseData[F.staffEntry.inboxTime] = localDate.toISOString();
    }
  }
  
  if (entryData.officerStartTime) {
    const localDate = new Date(entryData.officerStartTime);
    if (!isNaN(localDate.getTime())) {
      dataverseData[F.staffEntry.officerStartTime] = localDate.toISOString();
    }
  }
  
  // Supervisor fields - ALWAYS add them (even if empty)
  if (entryData.supervisor1Comments !== undefined) dataverseData[F.staffEntry.supervisor1Comments] = entryData.supervisor1Comments || '';
  if (entryData.supervisor1InboxTime !== undefined && entryData.supervisor1InboxTime) {
    const dt = new Date(entryData.supervisor1InboxTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor1InboxTime] = dt.toISOString();
  }
  if (entryData.supervisor1StartTime !== undefined && entryData.supervisor1StartTime) {
    const dt = new Date(entryData.supervisor1StartTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor1StartTime] = dt.toISOString();
  }
  if (entryData.supervisor1EndTime !== undefined && entryData.supervisor1EndTime) {
    const dt = new Date(entryData.supervisor1EndTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor1EndTime] = dt.toISOString();
  }
  
  if (entryData.supervisor2Comments !== undefined) dataverseData[F.staffEntry.supervisor2Comments] = entryData.supervisor2Comments || '';
  if (entryData.supervisor2InboxTime !== undefined && entryData.supervisor2InboxTime) {
    const dt = new Date(entryData.supervisor2InboxTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor2InboxTime] = dt.toISOString();
  }
  if (entryData.supervisor2StartTime !== undefined && entryData.supervisor2StartTime) {
    const dt = new Date(entryData.supervisor2StartTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor2StartTime] = dt.toISOString();
  }
  if (entryData.supervisor2EndTime !== undefined && entryData.supervisor2EndTime) {
    const dt = new Date(entryData.supervisor2EndTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor2EndTime] = dt.toISOString();
  }
  
  console.log(`[DEBUG] [EntryDataManager] Final dataverse payload:`, dataverseData);
  
  // DEBUG: Check for undefined keys
  const undefinedKeys = Object.keys(dataverseData).filter(key => key === 'undefined' || key.includes('undefined'));
  if (undefinedKeys.length > 0) {
    console.error('[ERROR] [EntryDataManager] FOUND UNDEFINED KEYS IN PAYLOAD:', undefinedKeys);
    console.error('[ERROR] [EntryDataManager] Full payload with undefined keys:', JSON.stringify(dataverseData, null, 2));
  }
  
  const result = await webApi.createRecord(config.tables.staffEntry, dataverseData);
  console.log(`[SUCCESS] Staff entry created successfully: ${result.id}`);
  
  // Log to audit trail
  try {
    await auditTrailService.logCreation(result.id, entryData);
    console.log(`[SUCCESS] Audit trail logged for entry creation: ${result.id}`);
  } catch (auditError) {
    console.warn(`[WARNING] Failed to log audit trail for entry creation: ${auditError.message}`);
  }
  
  return result.id;
}

/**
 * Update staff entry record
 * @param {string} entryId - Entry record GUID
 * @param {Object} updateData - Update data
 * @param {Function} getEntryByIdFn - Function to fetch entry by ID (for audit)
 * @param {Object} choiceService - Dynamic choice field service
 * @returns {Promise<void>}
 */
export async function updateStaffEntry(entryId, updateData, getEntryByIdFn, choiceService) {
  console.log(`[NOTE] [EntryDataManager] Updating staff entry ${entryId}...`);
  
  const webApi = ensureXrmAccess();
  
  // Get original data for audit trail
  let originalData = null;
  try {
    originalData = await getEntryByIdFn(entryId);
  } catch (error) {
    console.warn(`[WARNING] Could not get original data for audit: ${error.message}`);
  }
  
  // Map app field names to Dataverse field names
  const dataverseData = {};
  
  // Choice fields with normalization
  if (updateData.function !== undefined) {
    dataverseData[F.staffEntry.function] = updateData.function;
  }
  
  if (updateData.reportFacilityType !== undefined) {
    dataverseData[F.staffEntry.reportFacilityType] = normalizeChoiceValue(updateData.reportFacilityType, F.staffEntry.reportFacilityType);
  }
  
  if (updateData.territory !== undefined) dataverseData[F.staffEntry.territory] = updateData.territory;
  if (updateData.branch !== undefined) dataverseData[F.staffEntry.branch] = updateData.branch;
  if (updateData.region !== undefined) dataverseData[F.staffEntry.region] = updateData.region;
  if (updateData.reportFacilityStatus !== undefined) dataverseData[F.staffEntry.reportFacilityStatus] = updateData.reportFacilityStatus;
  if (updateData.firstTimeSubmissionLoan !== undefined) dataverseData[F.staffEntry.firstTimeSubmissionLoan] = updateData.firstTimeSubmissionLoan;
  
  if (updateData.currencyType !== undefined) {
    dataverseData[F.staffEntry.currencyType] = normalizeChoiceValue(updateData.currencyType, F.staffEntry.currencyType);
  }
  
  // Text and numeric fields
  if (updateData.officerWorkingMinutes !== undefined) dataverseData[F.staffEntry.officerWorkingMinutes] = updateData.officerWorkingMinutes;
  if (updateData.actionTakenComments !== undefined) dataverseData[F.staffEntry.actionTakenComments] = updateData.actionTakenComments;
  if (updateData.amount !== undefined) dataverseData[F.staffEntry.amount] = parseFloat(updateData.amount);
  if (updateData.customerName !== undefined) dataverseData[F.staffEntry.customerName] = updateData.customerName;
  if (updateData.customerRim !== undefined) dataverseData[F.staffEntry.customerRim] = parseInt(updateData.customerRim);
  if (updateData.ticketNumberAccount !== undefined) dataverseData[F.staffEntry.ticketNumberAccount] = updateData.ticketNumberAccount;
  
  // Favorite field (handle both isFavorite and sk_favorite)
  if (updateData.isFavorite !== undefined) dataverseData[F.staffEntry.isFavorite] = updateData.isFavorite;
  if (updateData.sk_favorite !== undefined) dataverseData[F.staffEntry.isFavorite] = updateData.sk_favorite;
  
  // Time fields with datetime conversion
  if (updateData.timeCompletedSubmitted && updateData.timeCompletedSubmitted) {
    const localDate = new Date(updateData.timeCompletedSubmitted);
    if (!isNaN(localDate.getTime())) {
      dataverseData[F.staffEntry.timeCompletedSubmitted] = localDate.toISOString();
    }
  }
  
  if (updateData.inboxTime && updateData.inboxTime) {
    const localDate = new Date(updateData.inboxTime);
    if (!isNaN(localDate.getTime())) {
      dataverseData[F.staffEntry.inboxTime] = localDate.toISOString();
    }
  }
  
  if (updateData.officerStartTime && updateData.officerStartTime) {
    const localDate = new Date(updateData.officerStartTime);
    if (!isNaN(localDate.getTime())) {
      dataverseData[F.staffEntry.officerStartTime] = localDate.toISOString();
    }
  }
  
  // Supervisor fields
  if (updateData.supervisor1Comments !== undefined) dataverseData[F.staffEntry.supervisor1Comments] = updateData.supervisor1Comments || '';
  if (updateData.supervisor1InboxTime !== undefined && updateData.supervisor1InboxTime) {
    const dt = new Date(updateData.supervisor1InboxTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor1InboxTime] = dt.toISOString();
  }
  if (updateData.supervisor1StartTime !== undefined && updateData.supervisor1StartTime) {
    const dt = new Date(updateData.supervisor1StartTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor1StartTime] = dt.toISOString();
  }
  if (updateData.supervisor1EndTime !== undefined && updateData.supervisor1EndTime) {
    const dt = new Date(updateData.supervisor1EndTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor1EndTime] = dt.toISOString();
  }
  
  if (updateData.supervisor2Comments !== undefined) dataverseData[F.staffEntry.supervisor2Comments] = updateData.supervisor2Comments || '';
  if (updateData.supervisor2InboxTime !== undefined && updateData.supervisor2InboxTime) {
    const dt = new Date(updateData.supervisor2InboxTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor2InboxTime] = dt.toISOString();
  }
  if (updateData.supervisor2StartTime !== undefined && updateData.supervisor2StartTime) {
    const dt = new Date(updateData.supervisor2StartTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor2StartTime] = dt.toISOString();
  }
  if (updateData.supervisor2EndTime !== undefined && updateData.supervisor2EndTime) {
    const dt = new Date(updateData.supervisor2EndTime);
    if (!isNaN(dt.getTime())) dataverseData[F.staffEntry.supervisor2EndTime] = dt.toISOString();
  }
  
  await webApi.updateRecord(config.tables.staffEntry, entryId, dataverseData);
  console.log('[SUCCESS] Staff entry updated successfully');
  
  // Log to audit trail (skip for favorite-only updates)
  const isFavoriteOnlyUpdate = Object.keys(updateData).length <= 2 && 
                                (updateData.isFavorite !== undefined || updateData.sk_favorite !== undefined);
  
  if (!isFavoriteOnlyUpdate) {
    try {
      await auditTrailService.logUpdate(entryId, originalData, updateData);
      console.log(`[SUCCESS] Audit trail logged for entry update: ${entryId}`);
    } catch (auditError) {
      console.warn(`[WARNING] Failed to log audit trail for entry update: ${auditError.message}`);
    }
  } else {
    console.log('[SKIP] Audit trail skipped for favorite toggle (UI preference, not business data)');
  }
}

/**
 * Soft delete staff entry (sets status to "Deleted")
 * @param {string} entryId - Entry record GUID
 * @param {Function} getEntryByIdFn - Function to fetch entry by ID (for audit)
 * @returns {Promise<void>}
 */
export async function deleteStaffEntry(entryId, getEntryByIdFn) {
  console.log(`[NOTE] [EntryDataManager] Soft deleting staff entry ${entryId}...`);
  
  const webApi = ensureXrmAccess();
  
  // Get original data for audit trail
  let originalData = null;
  try {
    originalData = await getEntryByIdFn(entryId);
  } catch (error) {
    console.warn(`[WARNING] Could not get original data for audit: ${error.message}`);
  }
  
  // Soft delete: Update status to "Deleted" instead of hard delete
  let deletedStatusValue = 126480005; // fallback
  const choiceFieldName = `${F.staffEntry.reportFacilityStatus}Choices`;
  if (window.choiceFieldData && window.choiceFieldData[choiceFieldName]) {
    const deletedChoice = window.choiceFieldData[choiceFieldName].find(
      choice => choice.label === 'Deleted'
    );
    if (deletedChoice) {
      deletedStatusValue = deletedChoice.value;
    }
  }
  
  const softDeleteData = {
    [F.staffEntry.reportFacilityStatus]: deletedStatusValue
  };
  
  await webApi.updateRecord(config.tables.staffEntry, entryId, softDeleteData);
  console.log('[SUCCESS] Staff entry soft deleted (status set to Deleted)');
  
  // Log to audit trail
  try {
    await auditTrailService.logDeletion(entryId, originalData);
    console.log(`[SUCCESS] Audit trail logged for entry deletion: ${entryId}`);
  } catch (auditError) {
    console.warn(`[WARNING] Failed to log audit trail for entry deletion: ${auditError.message}`);
  }
}

/**
 * Get single staff entry by ID
 * @param {string} entryId - Entry record GUID
 * @returns {Promise<Object>} Transformed entry object
 */
export async function getStaffEntryById(entryId) {
  console.log(`[NOTE] [EntryDataManager] Fetching staff entry ${entryId}...`);
  
  const webApi = ensureXrmAccess();
  
  const record = await webApi.retrieveRecord(
    config.tables.staffEntry,
    entryId,
    '?$select=' + [
      F.staffEntry.id,
      F.staffEntry.name,
      '_sk_staff_name_value',
      F.staffEntry.date,
      F.staffEntry.territory,
      F.staffEntry.branch,
      F.staffEntry.region,
      F.staffEntry.function,
      F.staffEntry.customerName,
      F.staffEntry.customerRim,
      F.staffEntry.ticketNumberAccount,
      F.staffEntry.reportFacilityStatus,
      F.staffEntry.reportFacilityType,
      F.staffEntry.firstTimeSubmissionLoan,
      F.staffEntry.inboxTime,
      F.staffEntry.officerStartTime,
      F.staffEntry.timeCompletedSubmitted,
      F.staffEntry.officerWorkingMinutes,
      F.staffEntry.actionTakenComments,
      F.staffEntry.amount,
      F.staffEntry.currencyType,
      F.staffEntry.isFavorite,  // Add favorite field
      F.staffEntry.supervisor1Comments,
      F.staffEntry.supervisor1InboxTime,
      F.staffEntry.supervisor1StartTime,
      F.staffEntry.supervisor1EndTime,
      F.staffEntry.supervisor2Comments,
      F.staffEntry.supervisor2InboxTime,
      F.staffEntry.supervisor2StartTime,
      F.staffEntry.supervisor2EndTime,
      'createdon',
      'modifiedon',
      '_createdby_value',
      '_modifiedby_value'
    ].join(',') +
    '&$expand=createdby($select=fullname),modifiedby($select=fullname)'
  );
  
  // Transform using helper
  const getOptionSetValue = (fieldName, defaultValue = 'Not Set') => {
    const rawValue = record[fieldName];
    const formattedValue = record[`${fieldName}@OData.Community.Display.V1.FormattedValue`];
    
    if (formattedValue && formattedValue !== null && formattedValue !== '' && formattedValue !== 'null') {
      return formattedValue;
    }
    
    if (rawValue !== null && rawValue !== undefined && rawValue !== '') {
      if (typeof rawValue === 'number' && rawValue > 0) {
        return `Option ${rawValue}`;
      }
      return rawValue.toString();
    }
    
    return defaultValue;
  };
  
  // DEBUG: Check sk_favorite value
  console.log('[DEBUG] [EntryDataManager] sk_favorite from Dataverse:', record.sk_favorite, 'Type:', typeof record.sk_favorite);
  
  const transformedRecord = {
    // Core identifiers
    id: record.sk_staff_entryid,
    entryId: record.sk_staff_entryid,
    sk_name: record.sk_name || 'N/A',  // Reference ID
    
    // Entry details
    date: record.sk_date ? new Date(record.sk_date).toISOString().split('T')[0] : '',
    staffName: record['_sk_staff_name_value@OData.Community.Display.V1.FormattedValue'] || 'N/A',
    function: getOptionSetValue('sk_function'),
    reportFacilityType: record['sk_reportfacilitytype@OData.Community.Display.V1.FormattedValue'] || 'N/A',
    territory: getOptionSetValue('sk_territory'),
    branch: getOptionSetValue('sk_branch'),
    region: getOptionSetValue('sk_region'),
    
    // Customer details
    customerRim: record.sk_customerrim || '',
    customerName: record.sk_customername || '',
    
    // Process details
    firstTimeSubmissionLoan: getOptionSetValue('sk_firsttimesubmissionloanfundingonly'),
    ticketNumberAccount: record.sk_ticketnumberaccountnumberasapplicable || '',
    reportFacilityStatus: getOptionSetValue('sk_reportfacilitystatus'),
    
    // Timing
    inboxTime: record.sk_inboxtimeasapplicableeg105pm || '',
    officerStartTime: record.sk_officerstarttime || '',
    timeCompletedSubmitted: record.sk_timecompletedsubmittedrejected || '',
    officerWorkingMinutes: record.sk_officerworkingminutesmain || '',
    
    // Comments
    actionTakenComments: record.sk_actiontakencommentsreasonforrejectorfai || '',
    
    // Financial details
    amount: record.sk_amount || '',
    currencyType: getOptionSetValue('sk_currency'),
    
    // Favorite status
    sk_favorite: record.sk_favorite || 'NO',
    isFavorite: record.sk_favorite || 'NO',
    
    // Supervisor fields
    supervisor1Comments: record.sk_sup1comment || '',
    supervisor1InboxTime: record.sk_inboxsup1 || '',
    supervisor1StartTime: record.sk_startsup1 || '',
    supervisor1EndTime: record.sk_endsup1 || '',
    supervisor2Comments: record.sk_sup2comment || '',
    supervisor2InboxTime: record.sk_inboxsup2 || '',
    supervisor2StartTime: record.sk_startsup2 || '',
    supervisor2EndTime: record.sk_endsup2 || '',
    
    // Metadata
    dateCreated: record.createdon,
    lastModified: record.modifiedon,
    modifiedOn: record.modifiedon,  // ← For compatibility with EntryDetails.jsx
    createdOn: record.createdon,
    modifiedBy: record.modifiedby?.fullname || record._modifiedby_value || 'Unknown',
    createdBy: record.createdby?.fullname || record._createdby_value || 'Unknown',
  };
  
  console.log('[SUCCESS] Staff entry retrieved successfully');
  return transformedRecord;
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  createStaffEntry,
  updateStaffEntry,
  deleteStaffEntry,
  getStaffEntryById
};

