/**
 * Audit Trail Service - Comprehensive audit logging for all entry operations
 * 
 * Features:
 * - Logs all CRUD operations (Create, Update, Delete)
 * - Tracks field changes with before/after values
 * - Stores user information and timestamps
 * - JSON-based field change storage for flexibility
 * - Integration with existing Dataverse patterns
 * 
 * @version 1.0.0
 * @author RFHL Development Team
 * @created January 2025
 */

import config from '../../configs/index.js';
import { userService } from './UserService.js';

export class AuditTrailService {
  constructor() {
    this.webApi = null;
    this.cache = new Map();
    this.cacheExpiry = 2 * 60 * 1000; // 2 minutes cache
    this.logger = this.createLogger();
  }

  createLogger() {
    return {
      log: (message, level = 'info', data = null) => {
        const timestamp = new Date().toISOString();
        const prefix = `[AuditTrailService]`;
        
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

  /**
   * Initialize connection to Dataverse
   */
  async initialize() {
    if (this.webApi) return this.webApi;

    let xrmWebApi;
    
    if (typeof window.Xrm !== 'undefined' && window.Xrm.WebApi) {
      xrmWebApi = window.Xrm.WebApi;
    } else if (typeof parent !== 'undefined' && parent.Xrm && parent.Xrm.WebApi) {
      xrmWebApi = parent.Xrm.WebApi;
    } else {
      throw new Error('Xrm.WebApi not available. Must run in Dataverse context.');
    }
    
    this.webApi = xrmWebApi;
    return xrmWebApi;
  }

  /**
   * Get current user information with role from staff management table
   */
  async getCurrentUser() {
    try {
      // Use the same UserService as the main app
      const user = await userService.getCurrentUser();
      
      if (user && user.fullName) {
        this.logger.log(`[SUCCESS] Got user from UserService: ${user.fullName}`, 'info');
        
        // Get role from staff management table (same way as app start)
        const staffRoleValue = await this.getStaffRoleFromManagementTable(user.fullName);
        
        return {
          id: user.id,
          name: user.fullName,
          roles: staffRoleValue ? [{ value: staffRoleValue, name: staffRoleValue }] : [],
          roleValue: staffRoleValue // Store the numerical choice value for Dataverse
        };
      }
      
      // Fallback to system user
      this.logger.log(`[WARNING] UserService returned no user, using fallback`, 'warn');
      return {
        id: 'system',
        name: 'System User',
        roles: []
      };
    } catch (error) {
      this.logger.log(`[ERROR] Failed to get current user from UserService: ${error.message}`, 'error');
      return {
        id: 'unknown',
        name: 'Unknown User',
        roles: []
      };
    }
  }

  /**
   * Get staff role from staff management table (same way as app start)
   */
  async getStaffRoleFromManagementTable(staffName) {
    try {
      const webApi = await this.initialize();
      
      // Try different field names for staff name matching
      const queries = [
        `?$filter=sk_name eq '${staffName}'&$select=sk_name,sk_position`,
        `?$filter=fullname eq '${staffName}'&$select=sk_name,fullname,sk_position`,
        `?$filter=contains(sk_name,'${staffName}')&$select=sk_name,sk_position`,
        `?$filter=contains(fullname,'${staffName}')&$select=sk_name,fullname,sk_position`
      ];
      
      for (const query of queries) {
        try {
          this.logger.log(`[DEBUG] Trying query: ${query}`, 'debug');
          const result = await webApi.retrieveMultipleRecords(config.tables.staffManagement, query);
          
          if (result.entities && result.entities.length > 0) {
            const staffRecord = result.entities[0];
            const roleValue = staffRecord.sk_position; // This is the numerical choice value
            
            this.logger.log(`[SUCCESS] Found staff role for ${staffName}: ${roleValue}`, 'info');
            this.logger.log(`[DEBUG] Staff record:`, 'debug', staffRecord);
            
            // Return the numerical choice value, not the text label
            return roleValue;
          }
        } catch (queryError) {
          this.logger.log(`[WARNING] Query failed: ${queryError.message}`, 'debug');
          continue;
        }
      }
      
      this.logger.log(`[WARNING] No staff management record found for ${staffName} after trying all queries`, 'warn');
      return null;
    } catch (error) {
      this.logger.log(`[ERROR] Error getting staff role for ${staffName}: ${error.message}`, 'error');
      return null;
    }
  }

  /**
   * Log creation of a new entry
   */
  async logCreation(entryId, entryData, userInfo = null) {
    try {
      await this.initialize();
      
      const user = userInfo || await this.getCurrentUser();
      const timestamp = new Date().toISOString();
      
      // Format field changes for creation (all initial values)
      const rawFieldChanges = this.formatFieldChangesForCreation(entryData);
      
      // Transform numerical IDs to text labels for choice fields (same as updates)
      const fieldChanges = this.transformFieldChangesToLabels(rawFieldChanges);
      
      const auditData = {
        'sk_Entry_ID@odata.bind': `/sk_staff_entries(${entryId})`,
        sk_actiontype: 'Created',
        sk_user: user.name,
        sk_fieldchanges: JSON.stringify(fieldChanges)
      };

      // Add role if available (store TEXT label because sk_userrole is Text field)
      if (user.roleValue) {
        const roleLabel = this.convertRoleValueToLabel(user.roleValue);
        auditData.sk_userrole = roleLabel;
        this.logger.log(`[DEBUG] Adding user role to audit (label): ${roleLabel}`, 'debug');
      }

      this.logger.log(`[DEBUG] Creating audit record with data:`, 'debug', auditData);
      console.log('[DEBUG] AUDIT PAYLOAD DEBUG:', JSON.stringify(auditData, null, 2));
      this.logger.log(`[DEBUG] Attempting to create record in table: sk_ldcaudittrail`, 'debug');
      const result = await this.webApi.createRecord(config.tables.auditTrail, auditData);
      // Notify UI immediately
      try {
        window.dispatchEvent(new CustomEvent('auditTrailLogged', {
          detail: { entryId, action: 'Created' }
        }));
      } catch (_) {}
      
      this.logger.log(`[SUCCESS] Logged creation for entry ${entryId}`, 'success');
      return result;
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to log creation: ${error.message}`, 'error');
      // Don't throw - audit logging shouldn't break the main operation
    }
  }

  /**
   * Log update of an existing entry
   */
  async logUpdate(entryId, originalData, updatedData, userInfo = null) {
    try {
      this.logger.log(`[DEBUG] AUDIT TRAIL SERVICE: logUpdate called for entry ${entryId}`, 'info');
      await this.initialize();
      
      const user = userInfo || await this.getCurrentUser();
      const timestamp = new Date().toISOString();
      
      this.logger.log(`[DEBUG] AUDIT TRAIL SERVICE: Starting update audit for entry ${entryId}`, 'info');
      this.logger.log(`[DEBUG] AUDIT TRAIL SERVICE: User info:`, 'info', user);
      this.logger.log(`[DEBUG] AUDIT TRAIL SERVICE: Original data:`, 'info', originalData);
      this.logger.log(`[DEBUG] AUDIT TRAIL SERVICE: Updated data:`, 'info', updatedData);
      
      // Debug: Check what we're comparing
      console.log('[DEBUG] COMPARISON DEBUG - BEFORE NORMALIZATION:', {
        originalData: originalData,
        updatedData: updatedData
      });
      
      // Normalize both datasets to the same format before comparison
      const normalizedOriginal = this.normalizeDataForComparison(originalData);
      const normalizedUpdated = this.normalizeDataForComparison(updatedData);
      
      // Debug: Check what we're comparing after normalization
      console.log('[DEBUG] COMPARISON DEBUG - AFTER NORMALIZATION:', {
        normalizedOriginal: normalizedOriginal,
        normalizedUpdated: normalizedUpdated
      });
      
      // Find only the fields that actually changed
      const rawFieldChanges = this.findChangedFields(normalizedOriginal, normalizedUpdated);
      
      // Debug: Check what changes were detected
      console.log('[DEBUG] COMPARISON DEBUG - DETECTED CHANGES:', rawFieldChanges);
      
      // Transform numerical IDs to text labels for choice fields
      const fieldChanges = this.transformFieldChangesToLabels(rawFieldChanges);
      
      // Debug: Check what we're sending to Dataverse
      console.log('[DEBUG] FIELD CHANGES DEBUG - BEFORE DATAVERSE:', JSON.stringify(fieldChanges, null, 2));
      
      this.logger.log(`[DEBUG] Detected field changes:`, 'debug', fieldChanges);
      
      // Only log if there were actual changes
      if (Object.keys(fieldChanges).length === 0) {
        this.logger.log(`No changes detected for entry ${entryId}`, 'debug');
        return null;
      }
      
      const auditData = {
        'sk_Entry_ID@odata.bind': `/sk_staff_entries(${entryId})`,
        sk_actiontype: 'Updated',
        sk_user: user.name,
        sk_fieldchanges: JSON.stringify(fieldChanges)
      };

      // Add role if available (store TEXT label because sk_userrole is Text field)
      if (user.roleValue) {
        const roleLabel = this.convertRoleValueToLabel(user.roleValue);
        auditData.sk_userrole = roleLabel;
        this.logger.log(`[DEBUG] Adding user role to audit (label): ${roleLabel}`, 'debug');
      }

      this.logger.log(`[DEBUG] Creating audit record with data:`, 'debug', auditData);
      console.log('[DEBUG] AUDIT PAYLOAD DEBUG:', JSON.stringify(auditData, null, 2));
      this.logger.log(`[DEBUG] Attempting to create record in table: sk_ldcaudittrail`, 'debug');
      const result = await this.webApi.createRecord(config.tables.auditTrail, auditData);
      // Notify UI immediately
      try {
        console.log('[NOTIFY] DISPATCHING auditTrailLogged event for entry:', entryId);
        window.dispatchEvent(new CustomEvent('auditTrailLogged', {
          detail: { entryId, action: 'Updated' }
        }));
      } catch (err) {
        console.error('[ERROR] Failed to dispatch auditTrailLogged event:', err);
      }
      
      this.logger.log(`[SUCCESS] Logged update for entry ${entryId} with ${Object.keys(fieldChanges).length} changes`, 'success');
      return result;
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to log update: ${error.message}`, 'error');
      // Don't throw - audit logging shouldn't break the main operation
    }
  }

  /**
   * Log deletion of an entry
   */
  async logDeletion(entryId, deletedData, userInfo = null) {
    try {
      await this.initialize();
      
      const user = userInfo || await this.getCurrentUser();
      const timestamp = new Date().toISOString();
      
      // Format field changes for deletion (final state before deletion)
      const rawFieldChanges = this.formatFieldChangesForDeletion(deletedData);
      
      // Transform numerical IDs to text labels for choice fields (same as updates)
      const fieldChanges = this.transformFieldChangesToLabels(rawFieldChanges);
      
      const auditData = {
        'sk_Entry_ID@odata.bind': `/sk_staff_entries(${entryId})`,
        sk_actiontype: 'Deleted',
        sk_user: user.name,
        sk_fieldchanges: JSON.stringify(fieldChanges)
      };

      // Add role if available (store TEXT label because sk_userrole is Text field)
      if (user.roleValue) {
        const roleLabel = this.convertRoleValueToLabel(user.roleValue);
        auditData.sk_userrole = roleLabel;
        this.logger.log(`[DEBUG] Adding user role to audit (label): ${roleLabel}`, 'debug');
      }

      const result = await this.webApi.createRecord(config.tables.auditTrail, auditData);
      // Notify UI immediately
      try {
        window.dispatchEvent(new CustomEvent('auditTrailLogged', {
          detail: { entryId, action: 'Deleted' }
        }));
      } catch (_) {}
      
      this.logger.log(`[SUCCESS] Logged deletion for entry ${entryId}`, 'success');
      return result;
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to log deletion: ${error.message}`, 'error');
      // Don't throw - audit logging shouldn't break the main operation
    }
  }

  /**
   * Get audit trail for a specific entry
   */
  async getAuditTrailForEntry(entryId) {
    try {
      await this.initialize();
      
      const cacheKey = `audit_${entryId}`;
      if (this.cache.has(cacheKey)) {
        const cached = this.cache.get(cacheKey);
        if (Date.now() - cached.timestamp < this.cacheExpiry) {
          return cached.data;
        }
      }
      
      const query = `?$filter=sk_Entry_ID/sk_staff_entryid eq '${entryId}'&$orderby=createdon desc`;
      const result = await this.webApi.retrieveMultipleRecords(config.tables.auditTrail, query);
      
      const auditEntries = result.entities.map(record => this.transformAuditRecord(record));
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: auditEntries,
        timestamp: Date.now()
      });
      
      this.logger.log(`[SUCCESS] Retrieved ${auditEntries.length} audit entries for entry ${entryId}`, 'success');
      return auditEntries;
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to get audit trail for entry ${entryId}: ${error.message}`, 'error');
      return [];
    }
  }

  /**
   * Format field changes for creation (all initial values)
   */
  formatFieldChangesForCreation(entryData) {
    const changes = {};
    
    // Map all relevant fields to their initial values
    const fieldsToTrack = [
      'staffName', 'date', 'territory', 'branch', 'region', 'function',
      'customerName', 'customerRim', 'ticketNumberAccount', 'actionTakenComments',
      'amount', 'currencyType', 'inboxTime', 'officerStartTime', 'officerWorkingMinutes',
      'timeCompletedSubmitted', 'reportFacilityStatus', 'reportFacilityType',
      'firstTimeSubmissionLoan',
      // Supervisor 1 fields
      'supervisor1Comments', 'supervisor1InboxTime', 'supervisor1StartTime', 'supervisor1EndTime',
      // Supervisor 2 fields
      'supervisor2Comments', 'supervisor2InboxTime', 'supervisor2StartTime', 'supervisor2EndTime'
    ];
    
    fieldsToTrack.forEach(field => {
      if (entryData[field] !== undefined && entryData[field] !== null && entryData[field] !== '') {
        changes[field] = {
          action: 'created',
          newValue: entryData[field],
          oldValue: null
        };
      }
    });
    
    return changes;
  }

  /**
   * Find fields that changed between original and updated data
   */
  findChangedFields(originalData, updatedData) {
    const changes = {};
    
    // Fields to track for changes
    const fieldsToTrack = [
      'staffName', 'date', 'territory', 'branch', 'region', 'function',
      'customerName', 'customerRim', 'ticketNumberAccount', 'actionTakenComments',
      'amount', 'currencyType', 'inboxTime', 'officerStartTime', 'officerWorkingMinutes',
      'timeCompletedSubmitted', 'reportFacilityStatus', 'reportFacilityType',
      'firstTimeSubmissionLoan',
      // Supervisor 1 fields
      'supervisor1Comments', 'supervisor1InboxTime', 'supervisor1StartTime', 'supervisor1EndTime',
      // Supervisor 2 fields
      'supervisor2Comments', 'supervisor2InboxTime', 'supervisor2StartTime', 'supervisor2EndTime'
    ];
    
    fieldsToTrack.forEach(field => {
      const originalValue = originalData[field];
      const updatedValue = updatedData[field];
      
      // Check if the value actually changed (pass field name for special handling)
      if (this.hasValueChanged(originalValue, updatedValue, field)) {
        changes[field] = {
          action: 'updated',
          oldValue: originalValue,
          newValue: updatedValue
        };
      }
    });
    
    return changes;
  }

  /**
   * Format field changes for deletion (final state)
   */
  formatFieldChangesForDeletion(deletedData) {
    const changes = {};
    
    // Map all relevant fields to their final values before deletion
    const fieldsToTrack = [
      'staffName', 'date', 'territory', 'branch', 'region', 'function',
      'customerName', 'customerRim', 'ticketNumberAccount', 'actionTakenComments',
      'amount', 'currencyType', 'inboxTime', 'officerStartTime', 'officerWorkingMinutes',
      'timeCompletedSubmitted', 'reportFacilityStatus', 'reportFacilityType',
      'firstTimeSubmissionLoan',
      // Supervisor 1 fields
      'supervisor1Comments', 'supervisor1InboxTime', 'supervisor1StartTime', 'supervisor1EndTime',
      // Supervisor 2 fields
      'supervisor2Comments', 'supervisor2InboxTime', 'supervisor2StartTime', 'supervisor2EndTime'
    ];
    
    fieldsToTrack.forEach(field => {
      if (deletedData[field] !== undefined && deletedData[field] !== null && deletedData[field] !== '') {
        changes[field] = {
          action: 'deleted',
          oldValue: deletedData[field],
          newValue: null
        };
      }
    });
    
    return changes;
  }

  /**
   * Normalize data for comparison - convert choice fields to consistent format
   */
  normalizeDataForComparison(data) {
    const normalized = { ...data };
    
    // Get choice field data from global context
    const choiceFieldData = window.choiceFieldData || {};
    
    // Choice fields that need normalization
    const choiceFields = {
      'territory': choiceFieldData.sk_territoryChoices || [],
      'branch': choiceFieldData.sk_branchChoices || [],
      'region': choiceFieldData.sk_regionChoices || [],
      'function': choiceFieldData.sk_functionChoices || [],
      'reportFacilityStatus': choiceFieldData.sk_reportfacilitystatusChoices || [],
      'reportFacilityType': choiceFieldData.sk_reportfacilitytypeChoices || [],
      'firstTimeSubmissionLoan': choiceFieldData.sk_firsttimesubmissionloanfundingonlyChoices || [],
      'currencyType': choiceFieldData.sk_currencyChoices || []
    };
    
    // Debug logging for currency normalization
    if (normalized.currencyType) {
      console.log('[DEBUG] NORMALIZE DEBUG:', {
        originalCurrencyType: normalized.currencyType,
        currencyChoices: choiceFields.currencyType,
        choiceFieldData: choiceFieldData
      });
    }
    
    // Convert choice field values to numerical IDs for consistent comparison
    Object.entries(choiceFields).forEach(([fieldName, choices]) => {
      if (normalized[fieldName] && choices.length > 0) {
        // Check if it's already a numerical ID (string that's all digits)
        const isAlreadyNumeric = /^\d+$/.test(String(normalized[fieldName]));
        
        if (isAlreadyNumeric) {
          console.log(`[DEBUG] ${fieldName} is already numeric: ${normalized[fieldName]}`);
          // Convert string to number for consistent comparison
          normalized[fieldName] = parseInt(normalized[fieldName], 10);
        } else {
          // Try to find the choice by label
          const choice = choices.find(c => c.label === normalized[fieldName]);
          if (choice) {
            console.log(`[DEBUG] Converting ${fieldName}: "${normalized[fieldName]}" -> ${choice.value}`);
            normalized[fieldName] = choice.value; // Convert to numerical ID
          } else {
            console.log(`[DEBUG] No match found for ${fieldName}: "${normalized[fieldName]}" in choices:`, choices);
          }
        }
      }
    });
    
    return normalized;
  }

  /**
   * Check if a value has actually changed
   */
  hasValueChanged(oldValue, newValue, fieldName = '') {
    // Treat common empties as equivalent across all fields
    const isEmptyish = (v) => v === null || v === undefined || v === '' || v === 'N/A' || v === 'Not Set' || v === '--';
    if (isEmptyish(oldValue) && isEmptyish(newValue)) return false;
    
    // Special handling for currency type: keep previous logic but after empty-equivalence
    if (fieldName === 'currencyType') {
      const isOldEmpty = isEmptyish(oldValue) || oldValue === 'Not Set';
      const isNewEmpty = isEmptyish(newValue) || newValue === 'Not Set';
      if (isOldEmpty && isNewEmpty) return false;
      if (isOldEmpty !== isNewEmpty) return true;
    }
    
    // Handle null/undefined/empty equivalence already covered above
    
    // For time fields, normalize to ISO strings for comparison
    if (this.isTimeField(oldValue, newValue)) {
      const oldTime = this.normalizeTimeValue(oldValue);
      const newTime = this.normalizeTimeValue(newValue);
      
      // Debug logging for time comparison
      console.log('[DEBUG] TIME COMPARISON DEBUG:', {
        originalOld: oldValue,
        originalNew: newValue,
        normalizedOld: oldTime,
        normalizedNew: newTime,
        isChanged: oldTime !== newTime
      });
      
      return oldTime !== newTime;
    }
    
    // Convert to strings for comparison
    const oldStr = String(oldValue).trim();
    const newStr = String(newValue).trim();
    
    return oldStr !== newStr;
  }

  /**
   * Check if values are time-related fields
   */
  isTimeField(oldValue, newValue) {
    // Check if either value looks like a time/date
    const timePatterns = [
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, // ISO format
      /^\d{2}\/\d{2}\/\d{4}/, // MM/DD/YYYY format
      /^\d{4}-\d{2}-\d{2}/, // YYYY-MM-DD format
    ];
    
    const oldStr = String(oldValue);
    const newStr = String(newValue);
    
    return timePatterns.some(pattern => pattern.test(oldStr) || pattern.test(newStr));
  }

  /**
   * Normalize time values to ISO string for comparison
   */
  normalizeTimeValue(value) {
    if (!value) return '';
    
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        console.log('[DEBUG] TIME NORMALIZE DEBUG: Invalid date:', value);
        return String(value).trim();
      }
      
      // Return ISO string without timezone info for comparison
      const normalized = date.toISOString().slice(0, 16); // YYYY-MM-DDTHH:MM
      console.log('[DEBUG] TIME NORMALIZE DEBUG:', {
        original: value,
        normalized: normalized,
        dateObject: date
      });
      return normalized;
    } catch (error) {
      console.log('[DEBUG] TIME NORMALIZE DEBUG: Error:', error, 'for value:', value);
      return String(value).trim();
    }
  }

  /**
   * Transform audit record to readable format
   */
  transformAuditRecord(record) {
    let fieldChanges = {};
    try {
      fieldChanges = JSON.parse(record.sk_fieldchanges || '{}');
    } catch (error) {
      this.logger.log(`Failed to parse field changes: ${error.message}`, 'warn');
    }
    
    // Convert role value to text label for display
    let userRoleLabel = '';
    if (record.sk_userrole) {
      userRoleLabel = this.convertRoleValueToLabel(record.sk_userrole);
    }
    
    return {
      id: record.sk_ldcaudittrailid,
      entryId: record._sk_Entry_ID_value,
      action: record.sk_actiontype,
      user: record.sk_user,
      userRole: userRoleLabel,
      userRoleValue: record.sk_userrole || '',
      timestamp: record.createdon,
      fieldChanges: fieldChanges,
      formattedTimestamp: new Date(record.createdon).toLocaleString()
    };
  }

  /**
   * Convert role numerical value to text label for display
   */
  convertRoleValueToLabel(roleValue) {
    if (!roleValue) return '';
    
    try {
      // Prefer live choice data if available (authoritative)
      const choiceFieldData = window.choiceFieldData || {};
      const choices = choiceFieldData.sk_positionChoices || [];
      if (Array.isArray(choices) && choices.length > 0) {
        const match = choices.find(c => c.value === roleValue || String(c.value) === String(roleValue));
        if (match && match.label) {
          return match.label;
        }
      }
    } catch (e) {
      // ignore and fall back
    }

    // Fallback mapping (best-effort; may not match all envs)
    const fallback = {
      126480000: 'Clerical',
      126480001: 'Manager',
      126480002: 'Supervisor',
      126480003: 'Developer',
      126480004: 'SUPER_DUPER_BESTEST_USER_EVA'
    };
    return fallback[roleValue] || `Role ${roleValue}`;
  }

  /**
   * Transform field changes to use text labels instead of numerical IDs
   */
  transformFieldChangesToLabels(fieldChanges) {
    const transformed = {};
    
    // Get choice field data from global context
    const choiceFieldData = window.choiceFieldData || {};
    
    // Debug logging for currency choices
    this.logger.log(`[DEBUG] Currency choices available:`, 'debug', choiceFieldData.sk_currencyChoices);
    
    // Debug: Check what we're transforming
    console.log('[DEBUG] TRANSFORM DEBUG - INPUT:', JSON.stringify(fieldChanges, null, 2));
    
    // Mapping of field names to their choice field data
    const fieldMappings = {
      'territory': choiceFieldData.sk_territoryChoices || [],
      'branch': choiceFieldData.sk_branchChoices || [],
      'region': choiceFieldData.sk_regionChoices || [],
      'function': choiceFieldData.sk_functionChoices || [],
      'reportFacilityStatus': choiceFieldData.sk_reportfacilitystatusChoices || [],
      'reportFacilityType': choiceFieldData.sk_reportfacilitytypeChoices || [],
      'firstTimeSubmissionLoan': choiceFieldData.sk_firsttimesubmissionloanfundingonlyChoices || [],
      'currencyType': choiceFieldData.sk_currencyChoices || []
    };
    
    // Debug: Check field mappings
    console.log('[DEBUG] TRANSFORM DEBUG - FIELD MAPPINGS:', fieldMappings);
    
    Object.entries(fieldChanges).forEach(([fieldName, change]) => {
      const choices = fieldMappings[fieldName];
      
      if (choices && choices.length > 0) {
        // Transform both old and new values
        const transformedChange = { ...change };
        
        // Debug logging for currency field
        if (fieldName === 'currencyType') {
          this.logger.log(`[DEBUG] Currency field transformation:`, 'debug', {
            fieldName,
            oldValue: change.oldValue,
            newValue: change.newValue,
            choices: choices
          });
        }
        
        // Transform old value
        if (change.oldValue !== null && change.oldValue !== undefined) {
          const oldChoice = choices.find(choice => choice.value === change.oldValue);
          if (oldChoice) {
            transformedChange.oldValue = oldChoice.label;
            if (fieldName === 'currencyType') {
              this.logger.log(`[DEBUG] Currency old value transformed: ${change.oldValue} -> ${oldChoice.label}`, 'debug');
            }
          }
        }
        
        // Transform new value
        if (change.newValue !== null && change.newValue !== undefined) {
          const newChoice = choices.find(choice => choice.value === change.newValue);
          if (newChoice) {
            transformedChange.newValue = newChoice.label;
            if (fieldName === 'currencyType') {
              this.logger.log(`[DEBUG] Currency new value transformed: ${change.newValue} -> ${newChoice.label}`, 'debug');
            }
          }
        }
        
        transformed[fieldName] = transformedChange;
      } else {
        // Handle time fields formatting
        const transformedChange = { ...change };
        
        if (fieldName.includes('Time') || fieldName.includes('time')) {
          // Format time fields consistently
          if (change.oldValue) {
            this.logger.log(`[DEBUG] Time field ${fieldName} oldValue before format:`, 'debug', change.oldValue);
            transformedChange.oldValue = this.formatTimeValue(change.oldValue);
            this.logger.log(`[DEBUG] Time field ${fieldName} oldValue after format:`, 'debug', transformedChange.oldValue);
          }
          if (change.newValue) {
            this.logger.log(`[DEBUG] Time field ${fieldName} newValue before format:`, 'debug', change.newValue);
            transformedChange.newValue = this.formatTimeValue(change.newValue);
            this.logger.log(`[DEBUG] Time field ${fieldName} newValue after format:`, 'debug', transformedChange.newValue);
          }
        }
        
        transformed[fieldName] = transformedChange;
      }
    });
    
    // Debug: Check what we're returning
    console.log('[DEBUG] TRANSFORM DEBUG - OUTPUT:', JSON.stringify(transformed, null, 2));
    
    return transformed;
  }

  /**
   * Format time values consistently
   */
  formatTimeValue(timeValue) {
    if (!timeValue) return timeValue;
    
    try {
      // Handle different time formats
      let date;
      
      if (typeof timeValue === 'string') {
        // Handle ISO format with Z
        if (timeValue.includes('T') && timeValue.includes('Z')) {
          date = new Date(timeValue);
        } else {
          // Handle other formats
          date = new Date(timeValue);
        }
      } else if (timeValue instanceof Date) {
        date = timeValue;
      } else {
        return timeValue; // Return as-is if not a recognizable time format
      }
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        return timeValue; // Return original if invalid
      }
      
      // Format consistently as: MM/DD/YYYY HH:MM AM/PM - use browser's local timezone
      return date.toLocaleString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
        // No timeZone specified - use browser's local timezone
      });
    } catch (error) {
      this.logger.log(`[WARNING] Error formatting time value: ${error.message}`, 'warn');
      return timeValue; // Return original on error
    }
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
    this.logger.log('🧹 Audit trail cache cleared', 'info');
  }

  /**
   * Log choice field operations (add, update, delete)
   */
  async logChoiceFieldOperation(actionType, choiceFieldName, optionValue, optionLabel, changes = {}, userInfo = null) {
    try {
      await this.initialize();
      
      const user = userInfo || await this.getCurrentUser();
      const timestamp = new Date().toISOString();
      
      this.logger.log(`[DEBUG] Logging choice field ${actionType}: ${choiceFieldName} - ${optionLabel}`, 'info');
      
      // Create field changes object for choice field operations
      const fieldChanges = {
        choiceFieldName: { oldValue: null, newValue: choiceFieldName },
        optionValue: { oldValue: null, newValue: optionValue },
        optionLabel: { oldValue: null, newValue: optionLabel },
        ...changes
      };
      
      // Generate timestamp for unique naming
      const now = new Date();
      const choiceTimestamp = now.getFullYear().toString() + 
                             (now.getMonth() + 1).toString().padStart(2, '0') + 
                             now.getDate().toString().padStart(2, '0') + '-' +
                             now.getHours().toString().padStart(2, '0') + 
                             now.getMinutes().toString().padStart(2, '0') + 
                             now.getSeconds().toString().padStart(2, '0');
      
      const auditData = {
        // Use name field to identify choice field audits with timestamp
        [config.fields.auditTrail.name]: `choice-fields-audit-${choiceTimestamp}`,
        [config.fields.auditTrail.actionType]: actionType,
        [config.fields.auditTrail.user]: user.name,
        [config.fields.auditTrail.fieldChanges]: JSON.stringify(fieldChanges)
      };

      // Add role if available
      if (user.roleValue) {
        const roleLabel = this.convertRoleValueToLabel(user.roleValue);
        auditData[config.fields.auditTrail.userRole] = roleLabel;
      }

      this.logger.log(`[DEBUG] Creating choice field audit record:`, 'debug', auditData);
      const result = await this.webApi.createRecord(config.tables.auditTrail, auditData);
      
      // Notify UI immediately
      try {
        window.dispatchEvent(new CustomEvent('auditTrailLogged', {
          detail: { entryId: `choice-fields-audit-${choiceTimestamp}`, action: actionType }
        }));
      } catch (_) {}
      
      this.logger.log(`[SUCCESS] Logged choice field ${actionType} for ${choiceFieldName}`, 'success');
      return result;
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to log choice field ${actionType}: ${error.message}`, 'error');
      // Don't throw - audit logging shouldn't break the main operation
    }
  }

  /**
   * Get audit trail for choice fields operations
   */
  async getChoiceFieldsAuditTrail() {
    try {
      // Local development mode: return mock data BEFORE trying to initialize
      if (import.meta.env.MODE === 'development' && !window.Xrm) {
        this.logger.log('[MASK] [LOCAL DEV] Returning mock choice field audit trail', 'info');
        const { mockChoiceFieldAuditTrail } = await import('./mockData.js');
        
        return mockChoiceFieldAuditTrail.map(record => {
          const fieldChanges = typeof record.sk_fieldchanges === 'string' 
            ? JSON.parse(record.sk_fieldchanges) 
            : record.sk_fieldchanges;
          
          return {
            id: record.sk_audittrailid,
            action: record.sk_actiontype,
            user: record.sk_user,
            userRole: record.sk_userrole,
            timestamp: record.createdon,
            formattedTimestamp: new Date(record.createdon).toLocaleString(),
            fieldChanges: fieldChanges,
            choiceFieldName: fieldChanges.choiceFieldName?.newValue || 'Unknown',
            optionValue: fieldChanges.optionValue?.newValue || 'Unknown',
            optionLabel: fieldChanges.optionLabel?.newValue || 'Unknown'
          };
        });
      }
      
      await this.initialize();
      
      // Choice field audits are identified by name field pattern
      const query = `?$filter=startswith(${config.fields.auditTrail.name},'choice-fields-audit-')&$orderby=createdon desc`;
      const result = await this.webApi.retrieveMultipleRecords(config.tables.auditTrail, query);
      
      return result.entities.map(record => {
        const fieldChanges = record.sk_fieldchanges ? JSON.parse(record.sk_fieldchanges) : {};
        
        return {
          id: record.sk_audittrailid,
          action: record.sk_actiontype,
          user: record.sk_user,
          userRole: record.sk_userrole,
          timestamp: record.createdon,
          formattedTimestamp: new Date(record.createdon).toLocaleString(),
          fieldChanges: fieldChanges,
          choiceFieldName: fieldChanges.choiceFieldName?.newValue || 'Unknown',
          optionValue: fieldChanges.optionValue?.newValue || 'Unknown',
          optionLabel: fieldChanges.optionLabel?.newValue || 'Unknown'
        };
      });
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to get choice fields audit trail: ${error.message}`, 'error');
      return [];
    }
  }

  /**
   * Log field relationship operations (create, update, delete)
   */
  async logFieldRelationshipOperation(actionType, parentField, childField, mappingCount = 0, changes = {}, userInfo = null) {
    try {
      await this.initialize();
      
      const user = userInfo || await this.getCurrentUser();
      const timestamp = new Date().toISOString();
      
      this.logger.log(`[DEBUG] Logging field relationship ${actionType}: ${parentField} → ${childField}`, 'info');
      
      // Create field changes object for field relationship operations
      const fieldChanges = {
        parentField: { oldValue: null, newValue: parentField },
        childField: { oldValue: null, newValue: childField },
        mappingCount: { oldValue: null, newValue: mappingCount },
        ...changes
      };
      
      // Generate timestamp for unique naming
      const now = new Date();
      const relationshipTimestamp = now.getFullYear().toString() + 
                                  (now.getMonth() + 1).toString().padStart(2, '0') + 
                                  now.getDate().toString().padStart(2, '0') + '-' +
                                  now.getHours().toString().padStart(2, '0') + 
                                  now.getMinutes().toString().padStart(2, '0') + 
                                  now.getSeconds().toString().padStart(2, '0');
      
      const auditData = {
        // Use name field to identify field relationship audits with timestamp
        [config.fields.auditTrail.name]: `field-relationships-audit-${relationshipTimestamp}`,
        [config.fields.auditTrail.actionType]: actionType,
        [config.fields.auditTrail.user]: user.name,
        [config.fields.auditTrail.fieldChanges]: JSON.stringify(fieldChanges)
      };

      // Add role if available
      if (user.roleValue) {
        const roleLabel = this.convertRoleValueToLabel(user.roleValue);
        auditData[config.fields.auditTrail.userRole] = roleLabel;
      }

      this.logger.log(`[DEBUG] Creating field relationship audit record:`, 'debug', auditData);
      const result = await this.webApi.createRecord(config.tables.auditTrail, auditData);
      
      // Notify UI immediately
      try {
        window.dispatchEvent(new CustomEvent('auditTrailLogged', {
          detail: { entryId: `field-relationships-audit-${relationshipTimestamp}`, action: actionType }
        }));
      } catch (_) {}
      
      this.logger.log(`[SUCCESS] Logged field relationship ${actionType} for ${parentField} → ${childField}`, 'success');
      return result;
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to log field relationship ${actionType}: ${error.message}`, 'error');
      // Don't throw - audit logging shouldn't break the main operation
    }
  }

  /**
   * Get audit trail for field relationships operations
   */
  async getFieldRelationshipsAuditTrail() {
    try {
      // Local development mode: return mock data BEFORE trying to initialize
      if (import.meta.env.MODE === 'development' && !window.Xrm) {
        this.logger.log('[MASK] [LOCAL DEV] Returning mock field relationships audit trail', 'info');
        const { mockFieldRelationshipsAuditTrail } = await import('./mockData.js');
        
        return mockFieldRelationshipsAuditTrail.map(record => {
          const fieldChanges = typeof record[config.fields.auditTrail.fieldChanges] === 'string' 
            ? JSON.parse(record[config.fields.auditTrail.fieldChanges]) 
            : record[config.fields.auditTrail.fieldChanges];
          
          return {
            id: record[config.fields.auditTrail.id],
            action: record[config.fields.auditTrail.actionType],
            user: record[config.fields.auditTrail.user],
            userRole: record[config.fields.auditTrail.userRole],
            timestamp: record[config.fields.auditTrail.timestamp],
            formattedTimestamp: new Date(record[config.fields.auditTrail.timestamp]).toLocaleString(),
            fieldChanges: fieldChanges,
            parentField: fieldChanges.parentField?.newValue || 'Unknown',
            childField: fieldChanges.childField?.newValue || 'Unknown',
            mappingCount: fieldChanges.mappingCount?.newValue || 0
          };
        });
      }
      
      await this.initialize();
      
      // Field relationship audits are identified by name field pattern
      const query = `?$filter=startswith(${config.fields.auditTrail.name},'field-relationships-audit-')&$orderby=createdon desc`;
      const result = await this.webApi.retrieveMultipleRecords(config.tables.auditTrail, query);
      
      return result.entities.map(record => {
        const fieldChanges = record[config.fields.auditTrail.fieldChanges] ? JSON.parse(record[config.fields.auditTrail.fieldChanges]) : {};
        
        return {
          id: record[config.fields.auditTrail.id],
          action: record[config.fields.auditTrail.actionType],
          user: record[config.fields.auditTrail.user],
          userRole: record[config.fields.auditTrail.userRole],
          timestamp: record[config.fields.auditTrail.timestamp],
          formattedTimestamp: new Date(record[config.fields.auditTrail.timestamp]).toLocaleString(),
          fieldChanges: fieldChanges,
          parentField: fieldChanges.parentField?.newValue || 'Unknown',
          childField: fieldChanges.childField?.newValue || 'Unknown',
          mappingCount: fieldChanges.mappingCount?.newValue || 0
        };
      });
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to get field relationships audit trail: ${error.message}`, 'error');
      return [];
    }
  }

  /**
   * Get audit trail statistics
   */
  async getAuditStatistics() {
    try {
      await this.initialize();
      
      const query = '?$select=sk_ActionType,createdon&$orderby=createdon desc';
      const result = await this.webApi.retrieveMultipleRecords(config.tables.auditTrail, query);
      
      const stats = {
        total: result.entities.length,
        created: 0,
        updated: 0,
        deleted: 0,
        lastActivity: null
      };
      
      result.entities.forEach(record => {
        switch (record.sk_ActionType) {
          case 'Created':
            stats.created++;
            break;
          case 'Updated':
            stats.updated++;
            break;
          case 'Deleted':
            stats.deleted++;
            break;
        }
        
        if (!stats.lastActivity || new Date(record.createdon) > new Date(stats.lastActivity)) {
          stats.lastActivity = record.createdon;
        }
      });
      
      return stats;
      
    } catch (error) {
      this.logger.log(`[ERROR] Failed to get audit statistics: ${error.message}`, 'error');
      return {
        total: 0,
        created: 0,
        updated: 0,
        deleted: 0,
        lastActivity: null
      };
    }
  }
}

// Export singleton instance
export const auditTrailService = new AuditTrailService();
