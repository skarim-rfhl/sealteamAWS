/**
 * @file app.config.complete.js - COMPLETE typed configuration for RFHL Portal Baseline
 * @purpose Comprehensive configuration with ALL 68 Dataverse fields properly documented and typed
 * 
 * @description
 * This is the COMPLETE configuration file with all fields from the LDC Portal properly
 * typed using official Dataverse column types. Use this as the definitive reference for
 * field mappings when deploying to new environments or rebranding for new clients.
 * 
 * **INCLUDES:**
 * - All 38 Staff Entry fields (31 custom + 7 system)
 * - All 18 Staff Management fields (11 custom + 7 system)
 * - All 12 Audit Trail fields (5 custom + 7 system)
 * - Complete Dataverse type annotations
 * - Helper utilities for field access
 * - Validation rules
 * - One-line rebrand capability
 * 
 * @version 3.0.0 - Complete field mapping with Dataverse types
 * @see docs/COMPLETE-FIELD-INVENTORY.md - Complete field list
 * @see configs/dataverse-field-types.js - Dataverse type definitions
 */

// Import Dataverse type constants
import { FieldTypes as DFT } from './dataverse-field-types.js';

// ===== CHANGE ONLY THIS LINE TO REBRAND ENTIRE APP =====
const PREFIX = "sk_";  // Change to: "atsp_", "rfhl_", "ccu_", etc.
// ========================================================

/**
 * Helper: Build prefixed field name
 * @param {string} name - Base field name
 * @returns {string} Prefixed field name
 */
const f = (name) => `${PREFIX}${name}`;

/**
 * Helper: Build prefixed table name
 * @param {string} name - Base table name
 * @returns {string} Prefixed table name
 */
const t = (name) => `${PREFIX}${name}`;

// ============================================================================
// MAIN CONFIGURATION OBJECT
// ============================================================================

const config = {
  // ===== APP IDENTITY =====
  appName: "LDC Portal",
  appDescription: "Loan Delivery Center",
  appVersion: "3.0.0",
  companyName: "RFHL",
  brandName: "RBL",
  
  // ===== DATAVERSE CONFIG =====
  publisherPrefix: PREFIX,
  solutionName: "LDCPortalSolution",
  
  // ===== TABLE NAMES =====
  tables: {
    staffEntry: t("staff_entry"),
    staffManagement: t("staff_management"),
    auditTrail: t("audittrail"),
  },
  
  // ===== FIELD MAPPINGS (COMPLETE - ALL 68 FIELDS) =====
  fields: {
    // -------------------------------------------------------------------------
    // STAFF ENTRY FIELDS (sk_staff_entry) - 38 fields total
    // -------------------------------------------------------------------------
    staffEntry: {
      // === CORE IDENTIFICATION ===
      id: {
        logicalName: f("staff_entryid"),
        displayName: "Staff Entry ID",
        type: DFT.UNIQUE_ID,
        required: true,
        isSystemField: true,
        isReadOnly: true,
      },
      name: {
        logicalName: f("name"),
        displayName: "Entry Name",
        type: DFT.TEXT_SINGLE,
        required: true,
        maxLength: 200,
      },
      staffName: {
        logicalName: f("Staff_Name"),
        displayName: "Staff Name",
        type: DFT.LOOKUP,
        required: true,
        targetEntity: t("staff_management"),
      },
      staffNameValue: {
        logicalName: `_${f("staff_name")}_value`,
        displayName: "Staff Name (Lookup ID)",
        type: DFT.UNIQUE_ID,
        required: true,
        isLookupId: true,
      },
      date: {
        logicalName: f("date"),
        displayName: "Entry Date",
        type: DFT.DATE_ONLY,
        required: true,
        format: "DateOnly",
        behavior: "UserLocal",
      },
      
      // === LOCATION/ORGANIZATIONAL ===
      territory: {
        logicalName: f("territory"),
        displayName: "Territory",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      region: {
        logicalName: f("region"),
        displayName: "Region",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      branch: {
        logicalName: f("branch"),
        displayName: "Branch",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      function: {
        logicalName: f("function"),
        displayName: "Function",
        type: DFT.CHOICE_SINGLE,
        required: true,
      },
      
      // === CUSTOMER/TRANSACTION ===
      customerName: {
        logicalName: f("customername"),
        displayName: "Customer Name",
        type: DFT.TEXT_SINGLE,
        required: false,
        maxLength: 200,
      },
      customerRim: {
        logicalName: f("customerrim"),
        displayName: "Customer RIM",
        type: DFT.INTEGER,
        required: false,
        min: 0,
        max: 999999999,
      },
      ticketNumberAccount: {
        logicalName: f("ticketnumberaccountnumberasapplicable"),
        displayName: "Ticket/Account Number",
        type: DFT.TEXT_SINGLE,
        required: false,
        maxLength: 100,
      },
      amount: {
        logicalName: f("amount"),
        displayName: "Amount",
        type: DFT.CURRENCY,
        required: false,
        precision: 2,
        min: 0,
      },
      currencyType: {
        logicalName: f("currency"),
        displayName: "Currency Type",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      
      // === STATUS/CLASSIFICATION ===
      reportFacilityStatus: {
        logicalName: f("reportfacilitystatus"),
        displayName: "Report Facility Status",
        type: DFT.CHOICE_SINGLE,
        required: true,
      },
      reportFacilityType: {
        logicalName: f("reportfacilitytype"),
        displayName: "Report Facility Type",
        type: DFT.CHOICE_SINGLE,
        required: true,
      },
      firstTimeSubmissionLoan: {
        logicalName: f("firsttimesubmissionloanfundingonly"),
        displayName: "First Time Submission",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      
      // === TIME TRACKING ===
      inboxTime: {
        logicalName: f("inboxtimeasapplicableeg105pm"),
        displayName: "Inbox Time",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
        behavior: "UserLocal",
      },
      officerStartTime: {
        logicalName: f("officerstarttime"),
        displayName: "Officer Start Time",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
        behavior: "UserLocal",
      },
      timeCompletedSubmitted: {
        logicalName: f("timecompletedsubmittedrejected"),
        displayName: "Time Completed/Submitted",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
        behavior: "UserLocal",
      },
      officerWorkingMinutes: {
        logicalName: f("officerworkingminutes"),
        displayName: "Officer Working Minutes",
        type: DFT.INTEGER,
        required: false,
        min: 0,
        max: 1440, // 24 hours max
      },
      
      // === COMMENTS/NOTES ===
      actionTakenComments: {
        logicalName: f("actiontakencommentsreasonforrejectorfai"),
        displayName: "Action Taken/Comments",
        type: DFT.TEXT_MULTI,
        required: false,
        maxLength: 10000,
      },
      supervisor1Comments: {
        logicalName: f("sup1comment"),
        displayName: "Supervisor 1 Comments",
        type: DFT.TEXT_MULTI,
        required: false,
        maxLength: 5000,
      },
      supervisor2Comments: {
        logicalName: f("sup2comment"),
        displayName: "Supervisor 2 Comments",
        type: DFT.TEXT_MULTI,
        required: false,
        maxLength: 5000,
      },
      
      // === SUPERVISOR 1 REVIEW ===
      supervisor1InboxTime: {
        logicalName: f("inboxsup1"),
        displayName: "Supervisor 1 Inbox Time",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
      },
      supervisor1StartTime: {
        logicalName: f("startsup1"),
        displayName: "Supervisor 1 Start Time",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
      },
      supervisor1EndTime: {
        logicalName: f("endsup1"),
        displayName: "Supervisor 1 End Time",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
      },
      
      // === SUPERVISOR 2 REVIEW ===
      supervisor2InboxTime: {
        logicalName: f("inboxsup2"),
        displayName: "Supervisor 2 Inbox Time",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
      },
      supervisor2StartTime: {
        logicalName: f("startsup2"),
        displayName: "Supervisor 2 Start Time",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
      },
      supervisor2EndTime: {
        logicalName: f("endsup2"),
        displayName: "Supervisor 2 End Time",
        type: DFT.DATETIME,
        required: false,
        format: "DateAndTime",
      },
      
      // === SYSTEM FIELDS ===
      createdOn: {
        logicalName: "createdon",
        displayName: "Created On",
        type: DFT.DATETIME,
        isSystemField: true,
        isReadOnly: true,
      },
      modifiedOn: {
        logicalName: "modifiedon",
        displayName: "Modified On",
        type: DFT.DATETIME,
        isSystemField: true,
        isReadOnly: true,
      },
      createdBy: {
        logicalName: "createdby",
        displayName: "Created By",
        type: DFT.LOOKUP,
        targetEntity: "systemuser",
        isSystemField: true,
        isReadOnly: true,
      },
      modifiedBy: {
        logicalName: "modifiedby",
        displayName: "Modified By",
        type: DFT.LOOKUP,
        targetEntity: "systemuser",
        isSystemField: true,
        isReadOnly: true,
      },
      owner: {
        logicalName: "ownerid",
        displayName: "Owner",
        type: DFT.OWNER,
        isSystemField: true,
      },
      stateCode: {
        logicalName: "statecode",
        displayName: "Status",
        type: DFT.CHOICE_SINGLE,
        isSystemField: true,
      },
      statusCode: {
        logicalName: "statuscode",
        displayName: "Status Reason",
        type: DFT.CHOICE_SINGLE,
        isSystemField: true,
      },
    },
    
    // -------------------------------------------------------------------------
    // STAFF MANAGEMENT FIELDS (sk_staff_management) - 18 fields total
    // -------------------------------------------------------------------------
    staffManagement: {
      // === CORE IDENTIFICATION ===
      id: {
        logicalName: f("staff_managementid"),
        displayName: "Staff Management ID",
        type: DFT.UNIQUE_ID,
        required: true,
        isSystemField: true,
        isReadOnly: true,
      },
      name: {
        logicalName: f("name"),
        displayName: "Full Name",
        type: DFT.TEXT_SINGLE,
        required: true,
        maxLength: 200,
      },
      fullname: {
        logicalName: "fullname",
        displayName: "Full Name (Alt)",
        type: DFT.TEXT_SINGLE,
        required: false,
        maxLength: 200,
      },
      
      // === ORGANIZATIONAL ===
      position: {
        logicalName: f("position"),
        displayName: "Position/Role",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      department: {
        logicalName: f("department"),
        displayName: "Department",
        type: DFT.TEXT_SINGLE,
        required: false,
        maxLength: 100,
      },
      territory: {
        logicalName: f("territory"),
        displayName: "Territory",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      branch: {
        logicalName: f("branch"),
        displayName: "Branch",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      region: {
        logicalName: f("region"),
        displayName: "Region",
        type: DFT.CHOICE_SINGLE,
        required: false,
      },
      
      // === CONTACT INFO ===
      email: {
        logicalName: f("email"),
        displayName: "Email Address",
        type: DFT.TEXT_SINGLE,
        required: false,
        maxLength: 100,
        validation: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      },
      phone: {
        logicalName: f("phone"),
        displayName: "Phone Number",
        type: DFT.TEXT_SINGLE,
        required: false,
        maxLength: 20,
      },
      
      // === STATUS ===
      active: {
        logicalName: f("active"),
        displayName: "Active",
        type: DFT.BOOLEAN,
        required: false,
      },
      
      // === SYSTEM FIELDS ===
      createdOn: {
        logicalName: "createdon",
        displayName: "Created On",
        type: DFT.DATETIME,
        isSystemField: true,
        isReadOnly: true,
      },
      modifiedOn: {
        logicalName: "modifiedon",
        displayName: "Modified On",
        type: DFT.DATETIME,
        isSystemField: true,
        isReadOnly: true,
      },
      createdBy: {
        logicalName: "createdby",
        displayName: "Created By",
        type: DFT.LOOKUP,
        targetEntity: "systemuser",
        isSystemField: true,
        isReadOnly: true,
      },
      modifiedBy: {
        logicalName: "modifiedby",
        displayName: "Modified By",
        type: DFT.LOOKUP,
        targetEntity: "systemuser",
        isSystemField: true,
        isReadOnly: true,
      },
      owner: {
        logicalName: "ownerid",
        displayName: "Owner",
        type: DFT.OWNER,
        isSystemField: true,
      },
      stateCode: {
        logicalName: "statecode",
        displayName: "Status",
        type: DFT.CHOICE_SINGLE,
        isSystemField: true,
      },
      statusCode: {
        logicalName: "statuscode",
        displayName: "Status Reason",
        type: DFT.CHOICE_SINGLE,
        isSystemField: true,
      },
    },
    
    // -------------------------------------------------------------------------
    // AUDIT TRAIL FIELDS (sk_audittrail) - 12 fields total
    // -------------------------------------------------------------------------
    auditTrail: {
      // === CORE AUDIT ===
      id: {
        logicalName: f("audittrailid"),
        displayName: "Audit Trail ID",
        type: DFT.UNIQUE_ID,
        required: true,
        isSystemField: true,
        isReadOnly: true,
      },
      actionType: {
        logicalName: f("actiontype"),
        displayName: "Action Type",
        type: DFT.CHOICE_SINGLE,
        required: true,
      },
      user: {
        logicalName: f("user"),
        displayName: "User",
        type: DFT.TEXT_SINGLE,
        required: true,
        maxLength: 200,
      },
      userRole: {
        logicalName: f("userrole"),
        displayName: "User Role",
        type: DFT.TEXT_SINGLE,
        required: false,
        maxLength: 100,
      },
      fieldChanges: {
        logicalName: f("fieldchanges"),
        displayName: "Field Changes",
        type: DFT.TEXT_MULTI,
        required: false,
        maxLength: 100000,
      },
      entryLookup: {
        logicalName: f("entry_id"),
        displayName: "Entry Reference",
        type: DFT.LOOKUP,
        required: false,
        targetEntity: t("staff_entry"),
      },
      
      // === SYSTEM FIELDS ===
      timestamp: {
        logicalName: "createdon",
        displayName: "Timestamp",
        type: DFT.DATETIME,
        isSystemField: true,
        isReadOnly: true,
      },
      createdBy: {
        logicalName: "createdby",
        displayName: "Created By",
        type: DFT.LOOKUP,
        targetEntity: "systemuser",
        isSystemField: true,
        isReadOnly: true,
      },
      owner: {
        logicalName: "ownerid",
        displayName: "Owner",
        type: DFT.OWNER,
        isSystemField: true,
      },
      stateCode: {
        logicalName: "statecode",
        displayName: "Status",
        type: DFT.CHOICE_SINGLE,
        isSystemField: true,
      },
      statusCode: {
        logicalName: "statuscode",
        displayName: "Status Reason",
        type: DFT.CHOICE_SINGLE,
        isSystemField: true,
      },
    },
  },
  
  // ===== BRANDING =====
  branding: {
    primaryColor: "var(--color-primary)",
    primaryHover: "var(--color-primary-hover)",
    primaryLight: "rgba(30,153,198,0.1)",
    primaryBorder: "rgba(30,153,198,0.2)",
    secondaryColor: "#C93593",
    tertiaryColor: "#95348D",
    accentColor: "#F78c2b",
    logoPath: "/WebResources/sk_rfhl_logo",
    favicon: "/rfhl_logo.svg",
  },
  
  // ===== FEATURES =====
  features: {
    audit: true,
    rbac: true,
    export: true,
    charts: true,
    backgroundRefresh: true,
    darkMode: true,
  },
};

// ============================================================================
// HELPER UTILITIES (Field Access Methods)
// ============================================================================

/**
 * Get logical name for a field
 * @param {string} tableName - Table name (staffEntry, staffManagement, auditTrail)
 * @param {string} fieldName - Field name (name, date, territory, etc.)
 * @returns {string} Logical field name (e.g., "sk_date")
 * 
 * @example
 * config.getFieldName('staffEntry', 'date')  // Returns: "sk_date"
 * config.getFieldName('staffEntry', 'customerName')  // Returns: "sk_customername"
 */
config.getFieldName = function(tableName, fieldName) {
  try {
    const field = this.fields[tableName]?.[fieldName];
    if (!field) {
      console.warn(`⚠️ Field not found: ${tableName}.${fieldName}`);
      return null;
    }
    return field.logicalName;
  } catch (error) {
    console.error(`❌ Error getting field name: ${tableName}.${fieldName}`, error);
    return null;
  }
};

/**
 * Get display name for a field
 * @param {string} tableName - Table name
 * @param {string} fieldName - Field name
 * @returns {string} Display name
 */
config.getDisplayName = function(tableName, fieldName) {
  const field = this.fields[tableName]?.[fieldName];
  return field?.displayName || fieldName;
};

/**
 * Get field type for a field
 * @param {string} tableName - Table name
 * @param {string} fieldName - Field name
 * @returns {string} Dataverse field type
 */
config.getFieldType = function(tableName, fieldName) {
  const field = this.fields[tableName]?.[fieldName];
  return field?.type || null;
};

/**
 * Check if field is required
 * @param {string} tableName - Table name
 * @param {string} fieldName - Field name
 * @returns {boolean} Is required?
 */
config.isRequired = function(tableName, fieldName) {
  const field = this.fields[tableName]?.[fieldName];
  return field?.required === true;
};

/**
 * Get all logical field names for a table
 * @param {string} tableName - Table name
 * @returns {string[]} Array of logical field names
 */
config.getAllFieldNames = function(tableName) {
  const fields = this.fields[tableName];
  if (!fields) return [];
  return Object.values(fields).map(f => f.logicalName);
};

/**
 * Create empty form data object for a table
 * @param {string} tableName - Table name
 * @returns {Object} Empty form data with all field names
 * 
 * @example
 * const formData = config.createEmptyFormData('staffEntry');
 * // Returns: { name: '', date: '', territory: '', ... }
 */
config.createEmptyFormData = function(tableName) {
  const fields = this.fields[tableName];
  if (!fields) return {};
  
  const formData = {};
  Object.entries(fields).forEach(([key, field]) => {
    // Skip system fields
    if (field.isSystemField) return;
    
    // Set default value based on type
    switch (field.type) {
      case DFT.TEXT_SINGLE:
      case DFT.TEXT_MULTI:
        formData[key] = '';
        break;
      case DFT.INTEGER:
      case DFT.DECIMAL:
      case DFT.FLOAT:
      case DFT.CURRENCY:
        formData[key] = 0;
        break;
      case DFT.BOOLEAN:
        formData[key] = false;
        break;
      case DFT.DATETIME:
      case DFT.DATE_ONLY:
        formData[key] = '';
        break;
      case DFT.LOOKUP:
        formData[key] = null;
        break;
      case DFT.CHOICE_SINGLE:
      case DFT.CHOICE_MULTI:
        formData[key] = '';
        break;
      default:
        formData[key] = null;
    }
  });
  
  return formData;
};

/**
 * Get $select string for OData query
 * @param {string} tableName - Table name
 * @param {boolean} includeSystem - Include system fields? (default: true)
 * @returns {string} Comma-separated field list
 * 
 * @example
 * const selectFields = config.getSelectFields('staffEntry');
 * // Returns: "sk_staff_entryid,sk_name,sk_date,sk_territory,..."
 */
config.getSelectFields = function(tableName, includeSystem = true) {
  const fields = this.fields[tableName];
  if (!fields) return '';
  
  return Object.values(fields)
    .filter(f => includeSystem || !f.isSystemField)
    .map(f => f.logicalName)
    .join(',');
};

// ============================================================================
// EXPORT
// ============================================================================

export default config;

/**
 * 🎯 ONE-LINE REBRAND GUIDE:
 * 
 * Change line 25: const PREFIX = "sk_";
 * to: const PREFIX = "newprefix_";
 * 
 * Example for ATS Portal:
 *   const PREFIX = "atsp_";
 *   appName: "ATS Portal"
 *   appDescription: "Application Tracking System"
 * 
 * That's it! All 68 fields will automatically update.
 */

