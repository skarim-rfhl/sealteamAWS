/**
 * @file DataTransformers.js - Data transformation utilities for Dataverse entities
 * @purpose Transform raw Dataverse entities into display-ready format for the UI
 *
 * @description
 * This module handles all data transformation logic, converting raw Dataverse records
 * into clean, display-ready objects with proper field mapping, choice field resolution,
 * staff name lookup, and data formatting.
 *
 * **Core Functions:**
 * - transformStaffEntry(): Convert raw sk_staff_entry to display format
 * - extractUniqueStaffMembers(): Derive unique staff list from entries
 * - enrichStaffWithManagementData(): Merge staff entries with management data
 * - convertChoiceValueToLabel(): Map choice field integers to labels
 * - getDepartmentLabel(): Map department choice values
 * - getPositionLabel(): Map position choice values
 *
 * **Transformation Flow:**
 * 1. Raw Dataverse entity (with OData annotations)
 * 2. Field extraction (raw value vs formatted value)
 * 3. Choice field resolution (integer → label)
 * 4. Staff name resolution (GUID → actual name)
 * 5. Display-ready object (for React components)
 *
 * @dependencies
 * - window.choiceFieldData: Global choice field cache
 * - Dataverse OData.Community.Display.V1.FormattedValue annotations
 *
 * @see src/services/CentralizedDataManager.js - Main consumer
 * @see src/config/dataverseSchema.js - Field mappings
 */

import { F, T, getField } from '../utils/fieldHelpers.js';
import config from '../../configs/index.js';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get field value with fallback to formatted value
 * @param {Object} entry - Raw Dataverse entity
 * @param {string} fieldName - Field name to extract
 * @param {any} defaultValue - Default if no value found
 * @returns {any} Field value (formatted or raw)
 */
function getFieldValue(entry, fieldName, defaultValue = null) {
  const rawValue = entry[fieldName];
  const formattedValue = entry[`${fieldName}@OData.Community.Display.V1.FormattedValue`];
  return formattedValue || rawValue || defaultValue;
}

/**
 * Get choice field (option set) label
 * @param {Object} entry - Raw Dataverse entity
 * @param {string} fieldName - Choice field name
 * @param {string} defaultValue - Default if no value
 * @returns {string} Choice label or default
 */
function getOptionSetValue(entry, fieldName, defaultValue = 'Not Set') {
  // PRIORITY 1: Try OData formatted value (most reliable for choice fields)
  const formattedKey = `${fieldName}@OData.Community.Display.V1.FormattedValue`;
  const formattedValue = entry[formattedKey];
  
  if (formattedValue) {
    return formattedValue;
  }
  
  // PRIORITY 2: Get raw value
  const rawValue = entry[fieldName];
  
  // If no raw value, return default
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return defaultValue;
  }
  
  // PRIORITY 3: Try to get the label from global choice field data
  const choiceFieldData = window.choiceFieldData;
  if (choiceFieldData) {
    const fieldChoices = choiceFieldData[`${fieldName}Choices`];
    if (fieldChoices) {
      const choice = fieldChoices.find(c => c.value === rawValue);
      if (choice) {
        return choice.label;
      }
    }
  }
  
  // PRIORITY 4: Fall back to raw value as string
  return rawValue.toString();
}

// ============================================================================
// MAIN TRANSFORMATION FUNCTIONS
// ============================================================================

/**
 * Transform raw staff entry from Dataverse to display format
 * @param {Object} entry - Raw sk_staff_entry entity
 * @param {Object} options - Transformation options
 * @param {boolean} options.debug - Enable debug logging
 * @param {number} options.debugCount - Current debug count
 * @returns {Object} Transformed entry for UI display
 */
export function transformStaffEntry(entry, options = {}) {
  const { debug = false, debugCount = 0 } = options;
  
  // Debug logging for first few entries
  if (debug && debugCount < 3) {
    console.log(`[DEBUG] STAFF NAME DEBUG (Entry ${debugCount + 1}):
      Navigation Property (sk_Staff_Name):`, entry.sk_Staff_Name,
      `\n        Staff Name Field (sk_name):`, entry.sk_Staff_Name?.sk_name,
      `\n        Lookup GUID (_sk_staff_name_value):`, entry._sk_staff_name_value,
      `\n        Expected: Should show actual name like "Anika Singh"`);
    
    if (entry.sk_Staff_Name) {
      console.log('        [SUCCESS] Navigation found - Fields available:', Object.keys(entry.sk_Staff_Name));
    } else {
      console.log('        [ERROR] Navigation property sk_Staff_Name is missing from entry!');
      console.log('        Available entry keys:', Object.keys(entry).filter(k => k.includes('staff') || k.includes('Staff')));
    }
  }

  const transformedEntry = {
    // Primary fields using CORRECTED mappings
    id: getField(entry, F.staffEntry.id) || `entry_${Date.now()}_${Math.random()}`,
    
    // Reference ID: Use sk_name for display
    sk_name: getField(entry, F.staffEntry.name),
    
    // Staff name from navigation property expansion
    staffName: entry.sk_Staff_Name?.sk_name || `Staff Member Unknown (GUID: ${entry._sk_staff_name_value})`,
    
    date: getField(entry, F.staffEntry.date),
    
    // Location and organizational fields (use getOptionSetValue for choice fields)
    territory: getOptionSetValue(entry, F.staffEntry.territory),
    branch: getOptionSetValue(entry, F.staffEntry.branch),
    region: getOptionSetValue(entry, F.staffEntry.region),
    function: getOptionSetValue(entry, F.staffEntry.function),
    
    // Customer information
    customerName: getField(entry, F.staffEntry.customerName, 'N/A'),
    customerRim: getField(entry, F.staffEntry.customerRim, 'N/A'),
    
    // Process tracking
    ticketNumberAccount: getFieldValue(entry, F.staffEntry.ticketNumberAccount, 'N/A'),
    actionTakenComments: getFieldValue(entry, F.staffEntry.actionTakenComments, 'N/A'),
    amount: (() => {
      const rawValue = getField(entry, F.staffEntry.amount, 0);
      if (typeof rawValue === 'string') {
        // Remove commas and parse as float for formatted values like "20,000.00"
        return parseFloat(rawValue.replace(/,/g, ''));
      }
      return rawValue;
    })(),
    currencyType: getOptionSetValue(entry, F.staffEntry.currencyType, '--'),
    
    // Time tracking - use raw values to avoid Dataverse formatting
    inboxTime: entry[F.staffEntry.inboxTime] || '',
    officerStartTime: entry[F.staffEntry.officerStartTime] || '',
    officerWorkingMinutes: getField(entry, F.staffEntry.officerWorkingMinutes, 0),
    timeCompletedSubmitted: entry[F.staffEntry.timeCompletedSubmitted] || '',
    
    // Status and facility information
    reportFacilityStatus: getOptionSetValue(entry, F.staffEntry.reportFacilityStatus),
    reportFacilityType: getOptionSetValue(entry, F.staffEntry.reportFacilityType),
    firstTimeSubmissionLoan: getOptionSetValue(entry, F.staffEntry.firstTimeSubmissionLoan),
    
    // Supervisor 1 fields
    supervisor1Comments: getFieldValue(entry, F.staffEntry.supervisor1Comments, ''),
    supervisor1InboxTime: entry[F.staffEntry.supervisor1InboxTime] || '',
    supervisor1StartTime: entry[F.staffEntry.supervisor1StartTime] || '',
    supervisor1EndTime: entry[F.staffEntry.supervisor1EndTime] || '',
    
    // Supervisor 2 fields
    supervisor2Comments: getFieldValue(entry, F.staffEntry.supervisor2Comments, ''),
    supervisor2InboxTime: entry[F.staffEntry.supervisor2InboxTime] || '',
    supervisor2StartTime: entry[F.staffEntry.supervisor2StartTime] || '',
    supervisor2EndTime: entry[F.staffEntry.supervisor2EndTime] || '',
    
    // Favorite status (read from raw Dataverse field)
    sk_favorite: entry.sk_favorite || entry[F.staffEntry.isFavorite] || 'NO',
    isFavorite: entry.sk_favorite || entry[F.staffEntry.isFavorite] || 'NO',
    
    // System fields
    systemStatus: getOptionSetValue(entry, 'statuscode', 'Active'),
    stateCode: getOptionSetValue(entry, 'statecode', 0),
    modifiedOn: getFieldValue(entry, 'modifiedon'),
    modifiedBy: entry.modifiedby?.fullname || entry._modifiedby_value || 'Unknown',
    createdOn: getFieldValue(entry, 'createdon'),
    createdBy: entry.createdby?.fullname || entry._createdby_value || 'Unknown'
  };

  return transformedEntry;
}

/**
 * Extract unique staff members from entry list
 * @param {Array} entries - Array of transformed staff entries
 * @returns {Array} Array of unique staff member objects
 */
export function extractUniqueStaffMembers(entries) {
  const staffMap = new Map();
  
  entries.forEach(entry => {
    const staffName = entry.staffName;
    
    if (staffName && staffName !== 'Unknown' && !staffMap.has(staffName)) {
      staffMap.set(staffName, {
        id: `staff_${staffName.toLowerCase().replace(/\s+/g, '_')}`,
        name: staffName,
        position: entry.function || 'Staff Member',
        department: entry.territory || entry.branch || 'Unknown',
        status: 'Active',
        territory: entry.territory,
        branch: entry.branch,
        region: entry.region,
        // Count how many entries this staff member has
        entryCount: entries.filter(e => e.staffName === staffName).length
      });
    }
  });
  
  const uniqueStaff = Array.from(staffMap.values());
  console.log(`[DATA] Extracted ${uniqueStaff.length} unique staff members from ${entries.length} entries`);
  
  return uniqueStaff;
}

/**
 * Enrich unique staff with management data
 * @param {Array} uniqueStaff - Unique staff from entries
 * @param {Array} managementData - Staff management records
 * @returns {Array} Enriched staff with management data merged
 */
export function enrichStaffWithManagementData(uniqueStaff, managementData) {
  if (managementData.length === 0) {
    return [...uniqueStaff]; // Return copy if no management data
  }
  
  // Create a map of management data by staff name for quick lookup
  const managementMap = new Map();
  
  managementData.forEach(mgmtRecord => {
    // Try different field names for staff name
    const possibleNameFields = ['sk_staff_name', F.staffEntry.name, 'fullname', 'name'];
    let staffName = null;
    
    for (const fieldName of possibleNameFields) {
      if (mgmtRecord[fieldName]) {
        staffName = mgmtRecord[fieldName];
        break;
      }
    }
    
    if (staffName && !managementMap.has(staffName)) {
      managementMap.set(staffName, mgmtRecord);
    }
  });
  
  // Enrich unique staff with management data
  const enriched = uniqueStaff.map(staff => {
    const managementInfo = managementMap.get(staff.name);
    
    if (managementInfo) {
      return {
        ...staff,
        // Add management fields (with fallbacks)
        position: getPositionLabel(getField(managementInfo, F.staffManagement.position), managementInfo['sk_position@OData.Community.Display.V1.FormattedValue']) || staff.position,
        department: getDepartmentLabel(getField(managementInfo, F.staffManagement.department), managementInfo['sk_department@OData.Community.Display.V1.FormattedValue']) || staff.department,
        status: getField(managementInfo, F.staffManagement.active) === true ? 'Active' : (getField(managementInfo, F.staffManagement.active) === false ? 'Inactive' : staff.status),
        email: getField(managementInfo, F.staffManagement.email) || managementInfo.emailaddress1 || `${staff.name.toLowerCase().replace(/\s+/g, '.')}@${config.company.emailDomain}`,
        phone: getField(managementInfo, F.staffManagement.phone) || managementInfo.telephone1 || null,
        managerId: managementInfo.sk_manager || managementInfo._sk_manager_value || null,
        startDate: managementInfo.sk_startdate || managementInfo.sk_hiredate || null,
        
        // Add raw management data for advanced use
        managementData: managementInfo,
        hasManagementData: true
      };
    } else {
      return {
        ...staff,
        hasManagementData: false
      };
    }
  });
  
  console.log(`[DATA] Enrichment results: ${enriched.filter(s => s.hasManagementData).length}/${enriched.length} staff have management data`);
  
  return enriched;
}

/**
 * Convert choice field value to label
 * @param {number|string} value - Choice field value
 * @param {string} fieldName - Field name (unused but kept for API compatibility)
 * @param {Array} choiceOptions - Array of choice options
 * @returns {string} Choice label or original value
 */
export function convertChoiceValueToLabel(value, fieldName, choiceOptions = []) {
  if (!value) return 'Not specified';
  
  // Try to find the label in the choice options
  const choice = choiceOptions.find(option => option.value === value);
  if (choice && choice.label) {
    return choice.label;
  }
  
  // If no mapping found, return the original value
  return value;
}

/**
 * Get human-readable department label
 * @param {number|string} departmentValue - Raw department choice value
 * @param {string} formattedValue - Pre-formatted value from Dataverse
 * @returns {string} Department label
 */
export function getDepartmentLabel(departmentValue, formattedValue = null) {
  // If we have the formatted value from Dataverse, use that first
  if (formattedValue) {
    return formattedValue;
  }
  
  // Otherwise, map the choice values manually
  const departments = {
    126480000: 'LDC',
    126480001: 'ATS', 
    126480002: 'CCU',
    126480003: 'Credit',
    126480004: 'Risk',
    126480005: 'Operations'
  };
  
  // Convert to number if it's a string
  const numValue = typeof departmentValue === 'string' ? parseInt(departmentValue) : departmentValue;
  
  const mappedValue = departments[numValue];
  if (mappedValue) {
    return mappedValue;
  }
  
  return departmentValue ? `Unmapped: ${departmentValue}` : 'No Department';
}

/**
 * Get human-readable position label  
 * @param {number|string} positionValue - Raw position choice value
 * @param {string} formattedValue - Pre-formatted value from Dataverse
 * @returns {string} Position label
 */
export function getPositionLabel(positionValue, formattedValue = null) {
  // If we have the formatted value from Dataverse, use that first
  if (formattedValue) {
    return formattedValue;
  }
  
  // Otherwise, map the choice values manually (if we have known values)
  const positions = {
    '126480000': 'Clerical Assistant 1',
    '126480001': 'Clerical Assistant 11'
    // TODO: Add actual sk_position choice values from your Dataverse environment
  };
  
  const mappedValue = positions[positionValue];
  if (mappedValue) {
    return mappedValue;
  }
  
  return positionValue ? `Position: ${positionValue}` : 'No Position';
}

// ============================================================================
// ANALYTICS TRANSFORMATIONS
// ============================================================================

/**
 * Calculate staff analytics from entries
 * @param {Array} entries - Array of staff entries
 * @returns {Object} Analytics data (total, completed, rejected, etc.)
 */
export function calculateStaffAnalytics(entries) {
  if (!entries || entries.length === 0) {
    return {
      totalApplications: 0,
      completedApplications: 0,
      rejectedApplications: 0,
      averageAmount: 0,
      successRate: 0,
      lastActivityDate: 'Never',
      performanceScore: 0,
      completionRate: 0,
      recencyScore: 0,
      efficiencyRating: 'N/A'
    };
  }

  const total = entries.length;
  const completed = entries.filter(e => e.reportFacilityStatus === 'Completed').length;
  const rejected = entries.filter(e => e.reportFacilityStatus === 'Rejected').length;
  
  const totalAmount = entries.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
  const avgAmount = total > 0 ? totalAmount / total : 0;
  
  const successRate = total > 0 ? (completed / total) * 100 : 0;
  const completionRate = total > 0 ? ((completed + rejected) / total) * 100 : 0;
  
  // Find most recent entry date
  const dates = entries.map(e => new Date(e.date)).filter(d => !isNaN(d));
  const lastActivityDate = dates.length > 0 
    ? new Date(Math.max(...dates)).toISOString().split('T')[0]
    : 'Never';
  
  // Calculate performance score (0-100)
  const performanceScore = Math.min(100, (successRate * 0.7) + (completionRate * 0.3));
  
  // Calculate recency score
  const recencyScore = calculateRecencyScore(lastActivityDate);
  
  // Calculate efficiency rating
  const efficiencyRating = calculateEfficiencyRating(performanceScore, completionRate);

  return {
    totalApplications: total,
    completedApplications: completed,
    rejectedApplications: rejected,
    averageAmount: avgAmount,
    successRate: successRate.toFixed(1),
    lastActivityDate,
    performanceScore: performanceScore.toFixed(1),
    completionRate: completionRate.toFixed(1),
    recencyScore,
    efficiencyRating
  };
}

/**
 * Calculate recency score based on last activity date
 * @param {string} lastActivityDate - ISO date string or 'Never'
 * @returns {number} Recency score (0-5)
 */
export function calculateRecencyScore(lastActivityDate) {
  if (lastActivityDate === 'Never') return 0;
  
  const lastDate = new Date(lastActivityDate);
  const today = new Date();
  const daysDiff = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
  
  if (daysDiff <= 7) return 5;    // Within a week: 5 points
  if (daysDiff <= 30) return 3;   // Within a month: 3 points  
  if (daysDiff <= 90) return 1;   // Within 3 months: 1 point
  
  return 0; // Older than 3 months: 0 points
}

/**
 * Calculate efficiency rating based on performance and completion
 * @param {number} performanceScore - Performance score (0-100)
 * @param {number} completionRate - Completion rate (0-100)
 * @returns {string} Efficiency rating (Excellent, Good, Average, Needs Improvement)
 */
export function calculateEfficiencyRating(performanceScore, completionRate) {
  // High performers: 95%+ completion rate
  if (completionRate >= 95) {
    if (performanceScore >= 80) return 'Excellent';
    if (performanceScore >= 60) return 'Good';
    return 'Average';
  }
  
  // Medium performers: 75-94% completion
  if (completionRate >= 75) {
    if (performanceScore >= 70) return 'Good';
    return 'Average';
  }
  
  // Needs improvement: <75% completion
  return 'Needs Improvement';
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  transformStaffEntry,
  extractUniqueStaffMembers,
  enrichStaffWithManagementData,
  convertChoiceValueToLabel,
  getDepartmentLabel,
  getPositionLabel,
  calculateStaffAnalytics,
  calculateRecencyScore,
  calculateEfficiencyRating
};
