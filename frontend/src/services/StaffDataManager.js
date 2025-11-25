/**
 * @file StaffDataManager.js - Staff management CRUD operations
 * @purpose Handle all Create, Read, Update, Delete operations for sk_staff_management table
 *
 * @description
 * This module manages all CRUD operations for the staff management table in Dataverse.
 * It handles choice field conversions, validation, and cache invalidation.
 *
 * **Operations:**
 * - createStaffMember(): Create new staff management record
 * - updateStaffMember(): Update existing staff member
 * - deleteStaffMember(): Delete staff management record
 * - getStaffManagement(): Retrieve staff with analytics
 * - enhanceStaffWithAnalytics(): Add computed performance metrics
 *
 * @dependencies
 * - Xrm.WebApi: Dataverse Web API
 * - DynamicChoiceFieldService: Choice field resolution
 * - calculateStaffAnalytics from DataTransformers
 *
 * @see src/services/CentralizedDataManager.js - Main orchestrator
 * @see src/services/DataTransformers.js - Data transformation logic
 */

import { F } from '../utils/fieldHelpers.js';
import config from '../../configs/index.js';
import { calculateStaffAnalytics, getDepartmentLabel, getPositionLabel } from './DataTransformers.js';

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

// ============================================================================
// STAFF MANAGEMENT CRUD
// ============================================================================

/**
 * Create new staff management record
 * @param {Object} data - Staff data to create
 * @param {Object} choiceService - Dynamic choice field service
 * @returns {Promise<Object>} Created record result
 */
export async function createStaffMember(data, choiceService) {
  console.log('[USER] [StaffDataManager] Creating new staff management record...');
  
  const webApi = ensureXrmAccess();
  
  const staffData = {
    [F.staffManagement.name]: data.sk_name || data.name,
    [F.staffManagement.active]: data.isActive !== false, // Default to active
  };
  
  // Convert department string to option set value
  if (data.sk_department || data.department) {
    const departmentValue = data.sk_department || data.department;
    try {
      const departmentOptions = await choiceService.getChoiceOptions(F.staffManagement.department, config.tables.staffManagement);
      const departmentChoice = departmentOptions.find(c => 
        c.value === departmentValue || c.label === departmentValue
      );
      if (departmentChoice) {
        staffData[F.staffManagement.department] = departmentChoice.value;
        console.log(`[SUCCESS] Mapped department "${departmentValue}" to value ${departmentChoice.value}`);
      } else {
        console.warn(`[WARNING] Unknown department "${departmentValue}", skipping field`);
      }
    } catch (error) {
      console.warn(`[WARNING] Error getting department choices: ${error.message}`);
    }
  }
  
  // Convert position string to option set value  
  if (data.sk_position || data.position) {
    const positionValue = data.sk_position || data.position;
    try {
      const positionChoices = await choiceService.getChoiceOptions(F.staffManagement.position, config.tables.staffManagement);
      const positionChoice = positionChoices.find(c => 
        c.value === positionValue || c.label === positionValue
      );
      if (positionChoice) {
        staffData[F.staffManagement.position] = positionChoice.value;
        console.log(`[SUCCESS] Mapped position "${positionValue}" to value ${positionChoice.value}`);
      } else {
        console.warn(`[WARNING] Unknown position "${positionValue}", skipping field`);
      }
    } catch (error) {
      console.warn(`[WARNING] Error getting position choices: ${error.message}`);
    }
  }

  const result = await webApi.createRecord(config.tables.staffManagement, staffData);
  console.log(`[SUCCESS] Staff member created successfully: ${result.id}`);
  
  return result;
}

/**
 * Update staff management record
 * @param {string} staffId - Staff record GUID
 * @param {Object} data - Update data
 * @param {Object} choiceService - Dynamic choice field service
 * @returns {Promise<void>}
 */
export async function updateStaffMember(staffId, data, choiceService) {
  console.log(`[USER] [StaffDataManager] Updating staff member ${staffId}...`);
  
  const webApi = ensureXrmAccess();
  
  const updateData = {};
  if (data.sk_name || data.name) updateData[F.staffManagement.name] = data.sk_name || data.name;
  if (data.isActive !== undefined) updateData[F.staffManagement.active] = data.isActive;
  
  // Convert department string to option set value
  if (data.sk_department || data.department) {
    const departmentValue = data.sk_department || data.department;
    try {
      const departmentOptions = await choiceService.getChoiceOptions(F.staffManagement.department, config.tables.staffManagement);
      const departmentChoice = departmentOptions.find(c => 
        c.value === departmentValue || c.label === departmentValue
      );
      if (departmentChoice) {
        updateData[F.staffManagement.department] = departmentChoice.value;
        console.log(`[SUCCESS] Mapped department "${departmentValue}" to value ${departmentChoice.value}`);
      } else {
        console.warn(`[WARNING] Unknown department "${departmentValue}", skipping field`);
      }
    } catch (error) {
      console.warn(`[WARNING] Error getting department choices: ${error.message}`);
    }
  }
  
  // Convert position string to option set value  
  if (data.sk_position || data.position) {
    const positionValue = data.sk_position || data.position;
    try {
      const positionChoices = await choiceService.getChoiceOptions(F.staffManagement.position, config.tables.staffManagement);
      const positionChoice = positionChoices.find(c => 
        c.value === positionValue || c.label === positionValue
      );
      if (positionChoice) {
        updateData[F.staffManagement.position] = positionChoice.value;
        console.log(`[SUCCESS] Mapped position "${positionValue}" to value ${positionChoice.value}`);
      } else {
        console.warn(`[WARNING] Unknown position "${positionValue}", skipping field`);
      }
    } catch (error) {
      console.warn(`[WARNING] Error getting position choices: ${error.message}`);
    }
  }
  
  await webApi.updateRecord(config.tables.staffManagement, staffId, updateData);
  console.log('[SUCCESS] Staff member updated successfully');
}

/**
 * Delete staff management record
 * @param {string} staffId - Staff record GUID
 * @returns {Promise<void>}
 */
export async function deleteStaffMember(staffId) {
  console.log(`[USER] [StaffDataManager] Deleting staff member ${staffId}...`);
  
  const webApi = ensureXrmAccess();
  
  await webApi.deleteRecord(config.tables.staffManagement, staffId);
  console.log('[SUCCESS] Staff member deleted successfully');
}

/**
 * Get all staff management records with computed analytics
 * @param {Object} options - Query options
 * @param {boolean} options.activeOnly - Filter to active staff only
 * @param {string} options.department - Filter by department
 * @param {string} options.position - Filter by position
 * @returns {Promise<Array>} Staff records with analytics
 */
export async function getStaffManagement(options = {}) {
  console.log('[DATA] [StaffDataManager] Getting staff management records with analytics...');
  
  const webApi = ensureXrmAccess();
  
  // Build query for staff management table
  const query = buildStaffManagementQuery(options);
  
  const result = await webApi.retrieveMultipleRecords('sk_staff_management', query);
  
  // Transform and enhance with computed analytics
  const enhancedStaff = await Promise.all(
    result.entities.map(async (staff) => await enhanceStaffWithAnalytics(staff))
  );
  
  console.log(`[SUCCESS] Retrieved ${enhancedStaff.length} staff management records`);
  return enhancedStaff;
}

/**
 * Build query string for staff management retrieval
 * @param {Object} options - Query options
 * @returns {string} OData query string
 */
export function buildStaffManagementQuery(options = {}) {
  const select = [
    'sk_staff_managementid',
    'sk_name',
    'sk_department',
    'sk_position',
    'sk_active',
    'sk_email',
    'createdon',
    'modifiedon'
  ].join(',');
  
  let query = `?$select=${select}`;
  
  // Build filters
  const filters = [];
  
  if (options.activeOnly !== false) {
    filters.push('sk_active eq true');
  }
  
  if (options.department) {
    filters.push(`sk_department eq ${options.department}`);
  }
  
  if (options.position) {
    filters.push(`sk_position eq ${options.position}`);
  }
  
  if (filters.length > 0) {
    query += `&$filter=${filters.join(' and ')}`;
  }
  
  query += '&$orderby=sk_name asc';
  
  return query;
}

/**
 * Enhance staff record with calculated analytics
 * @param {Object} staff - Raw staff management record
 * @returns {Promise<Object>} Enhanced staff with analytics
 */
export async function enhanceStaffWithAnalytics(staff) {
  // Get staff entries for this staff member (if available)
  // Note: This requires access to entry data - would need to be passed in or fetched
  const entries = []; // TODO: Fetch or pass in entries for this staff member
  
  // Calculate analytics
  const analytics = calculateStaffAnalytics(entries);
  
  return {
    id: staff.sk_staff_managementid,
    name: staff.sk_name || 'Unknown',
    department: getDepartmentLabel(staff.sk_department, staff['sk_department@OData.Community.Display.V1.FormattedValue']),
    position: getPositionLabel(staff.sk_position, staff['sk_position@OData.Community.Display.V1.FormattedValue']),
    isActive: staff.sk_active === true,
    email: staff.sk_email || `${(staff.sk_name || 'staff').toLowerCase().replace(/\s+/g, '.')}@${config.company.emailDomain}`,
    phone: null, // Field doesn't exist in Dataverse
    createdOn: staff.createdon,
    modifiedOn: staff.modifiedon,
    
    // Add computed analytics
    ...analytics
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  createStaffMember,
  updateStaffMember,
  deleteStaffMember,
  getStaffManagement,
  buildStaffManagementQuery,
  enhanceStaffWithAnalytics
};

