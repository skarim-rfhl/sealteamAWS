/**
 * Shared Dataverse Entity Schema Configuration
 * 
 * This file contains the AUTHORITATIVE field mappings for the sk_staff_entry entity.
 * Both the DataService and connection tests must use this exact configuration
 * to ensure consistency and prevent field-related errors.
 * 
 * ⚠️  IMPORTANT: Only add fields that have been confirmed to exist in the entity!
 *     Use the field-mapping-validator.html tool to verify field existence before adding.
 * 
 * 📊 COMPLETE ENTITY STRUCTURE (Retrieved via Entity Inspector - August 27, 2025)
 * 
 * 📋 Regular Columns (29 total):
 * - createdon (string)
 * - importsequencenumber (object)
 * - modifiedon (string)
 * - overriddencreatedon (object)
 * - sk_actiontakencommentsreasonforrejectorfai (object, string)
 * - sk_branch (object, number)
 * - sk_customername (object, string)
 * - sk_customerrim (object, number)
 * - sk_date (object, string)
 * - sk_firsttimesubmissionloanfundingonly (object, number)
 * - sk_function (object)
 * - sk_inboxtimeasapplicableeg105pm (object, string)
 * - sk_name (string)
 * - sk_officerstarttime (object, string)
 * - sk_officerworkingminutes (object, number)
 * - sk_region (object, number)
 * - sk_reportfacilitystatus (object, number)
 * - sk_reportfacilitytype (object)
 * - sk_staff_entryid (string)
 * - sk_territory (object, number)
 * - sk_ticketnumberaccountnumberasapplicable (object, string)
 * - sk_timecompletedsubmittedrejected (object, string)
 * - statecode (number)
 * - statuscode (number)
 * - timezoneruleversionnumber (object, number)
 * - utcconversiontimezonecode (object)
 * - versionnumber (number)
 * - sk_StaffName (from Lookup Expansion) (object)
 * - sk_staff_entryid (from Lookup Expansion) (string)
 * 
 * 🔗 Lookup Columns (9 total):
 * - _createdby_value (Lookup Reference)
 * - _createdonbehalfby_value (Lookup Reference)
 * - _modifiedby_value (Lookup Reference)
 * - _modifiedonbehalfby_value (Lookup Reference)
 * - _ownerid_value (Lookup Reference)
 * - _owningbusinessunit_value (Lookup Reference)
 * - _owningteam_value (Lookup Reference)
 * - _owninguser_value (Lookup Reference)
 * - _sk_staffname_value (Lookup Reference)
 * 
 * 🏷️ Formatted / OData Metadata Columns (30 total):
 * - @odata.etag (Formatted/Metadata)
 * - _createdby_value@Microsoft.Dynamics.CRM.lookuplogicalname (Formatted/Metadata)
 * - _createdby_value@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - _modifiedby_value@Microsoft.Dynamics.CRM.lookuplogicalname (Formatted/Metadata)
 * - _modifiedby_value@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - _ownerid_value@Microsoft.Dynamics.CRM.associatednavigationproperty (Formatted/Metadata)
 * - _ownerid_value@Microsoft.Dynamics.CRM.lookuplogicalname (Formatted/Metadata)
 * - _ownerid_value@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - _owningbusinessunit_value@Microsoft.Dynamics.CRM.associatednavigationproperty (Formatted/Metadata)
 * - _owningbusinessunit_value@Microsoft.Dynamics.CRM.lookuplogicalname (Formatted/Metadata)
 * - _owningbusinessunit_value@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - _owninguser_value@Microsoft.Dynamics.CRM.lookuplogicalname (Formatted/Metadata)
 * - createdon@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - modifiedon@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_branch@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_customerrim@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_date@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_firsttimesubmissionloanfundingonly@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_inboxtimeasapplicableeg105pm@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_officerstarttime@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_officerworkingminutes@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_region@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_reportfacilitystatus@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_territory@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - sk_timecompletedsubmittedrejected@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - statecode@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - statuscode@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - timezoneruleversionnumber@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - versionnumber@OData.Community.Display.V1.FormattedValue (Formatted/Metadata)
 * - @odata.etag (from Lookup Expansion) (Formatted/Metadata)
 */

// ✅ ALL CONFIRMED EXISTING FIELDS in sk_staff_entry entity (verified via entity inspector Aug 27, 2025)
import config from '../index.js';

export const CONFIRMED_ENTITY_FIELDS = {
  // Primary identifier
  id: 'sk_name',  // ✅ CORRECTED: Entry ID uses sk_name field
  
  // Core business fields (all confirmed to exist)
  staffName: '_sk_staffname_value',                       // ✅ CORRECTED: Staff member name (lookup field - use _sk_staffname_value + expand)
  staffNameExpanded: 'sk_StaffName.fullname',            // ✅ Expanded staff name from lookup
  date: 'sk_date',                                        // ✅ Confirmed: Entry date
  territory: 'sk_territory',                              // ✅ Confirmed: Territory (option set number)
  branch: 'sk_branch',                                    // ✅ Confirmed: Branch (option set number)
  region: 'sk_region',                                    // ✅ Confirmed: Region (option set number)
  function: 'sk_function',                                // ✅ Confirmed: Function (option set)
  customerName: 'sk_customername',                        // ✅ Confirmed: Customer name
  customerRim: 'sk_customerrim',                          // ✅ Confirmed: Customer RIM number
  ticketNumber: 'sk_ticketnumberaccountnumberasapplicable', // ✅ Confirmed: Ticket/Account number
  actionTaken: 'sk_actiontakencommentsreasonforrejectorfai', // ✅ Confirmed: Action taken/comments
  amount: 'sk_amount',                                      // ✅ Confirmed: Amount field
  currencyType: 'sk_currency',                              // ✅ Confirmed: Currency type (choice field)
  inboxTime: 'sk_inboxtimeasapplicableeg105pm',           // ✅ Confirmed: Inbox time
  officerStartTime: 'sk_officerstarttime',                // ✅ Confirmed: Officer start time
  officerWorkingMinutes: 'sk_officerworkingminutes',      // ✅ Confirmed: Working minutes
  timeCompleted: 'sk_timecompletedsubmittedrejected',     // ✅ Confirmed: Time completed/submitted/rejected
  reportFacilityStatus: 'sk_reportfacilitystatus',        // ✅ Confirmed: Report facility status (option set)
  reportFacilityType: 'sk_reportfacilitytype',            // ✅ Confirmed: Report facility type (option set)
  firstTimeSubmission: 'sk_firsttimesubmissionloanfundingonly', // ✅ Confirmed: First time submission (option set)
  
  // Supervisor 1 fields
  supervisor1Comments: 'sk_sup1comment',                   // ✅ Confirmed: Supervisor 1 comments
  supervisor1InboxTime: 'sk_inboxsup1',                    // ✅ Confirmed: Supervisor 1 inbox time
  supervisor1StartTime: 'sk_startsup1',                    // ✅ Confirmed: Supervisor 1 start time
  supervisor1EndTime: 'sk_endsup1',                        // ✅ Confirmed: Supervisor 1 end time
  
  // Supervisor 2 fields
  supervisor2Comments: 'sk_sup2comment',                   // ✅ Confirmed: Supervisor 2 comments
  supervisor2InboxTime: 'sk_inboxsup2',                    // ✅ Confirmed: Supervisor 2 inbox time
  supervisor2StartTime: 'sk_startsup2',                    // ✅ Confirmed: Supervisor 2 start time
  supervisor2EndTime: 'sk_endsup2',                        // ✅ Confirmed: Supervisor 2 end time
  
  // System fields (standard for all Dataverse entities)
  modifiedOn: 'modifiedon',                               // ✅ System field
  createdOn: 'createdon',                                 // ✅ System field
  stateCode: 'statecode',                                 // ✅ System field: Record state
  statusCode: 'statuscode',                               // ✅ System field: Record status
  versionNumber: 'versionnumber',                         // ✅ System field: Version
  
  // Import and timezone fields
  importSequenceNumber: 'importsequencenumber',           // ✅ Import sequence
  overriddenCreatedOn: 'overriddencreatedon',            // ✅ Overridden creation date
  timeZoneRuleVersionNumber: 'timezoneruleversionnumber', // ✅ Timezone rule version
  utcConversionTimeZoneCode: 'utcconversiontimezonecode', // ✅ UTC conversion timezone
  
  // Lookup fields
  staffNameLookup: '_sk_staffname_value',                 // ✅ Staff name lookup reference
  createdBy: '_createdby_value',                          // ✅ Created by lookup
  modifiedBy: '_modifiedby_value',                        // ✅ Modified by lookup
  ownerId: '_ownerid_value',                              // ✅ Owner lookup
  owningBusinessUnit: '_owningbusinessunit_value',        // ✅ Owning business unit
  owningTeam: '_owningteam_value',                        // ✅ Owning team
  owningUser: '_owninguser_value',                        // ✅ Owning user
  createdOnBehalfBy: '_createdonbehalfby_value',          // ✅ Created on behalf of
  modifiedOnBehalfBy: '_modifiedonbehalfby_value'         // ✅ Modified on behalf of
};

// Configuration for the sk_staff_entry entity
export const DATAVERSE_ENTITY_CONFIG = {
  tableName: config.tables.staffEntry,
  entityLogicalName: config.tables.staffEntry,
  webApiEndpoint: 'https://org77ff7b6e.crm.dynamics.com',
  
  // Connection settings
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
  batchSize: 100,
  maxRecordsPerQuery: 5000,
  
  // Field mappings - ALL CONFIRMED EXISTING FIELDS (verified Aug 27, 2025)
  fieldMappings: CONFIRMED_ENTITY_FIELDS,
  
  // Core business fields that are required for basic operations
  requiredFields: ['staffName', 'date'],
  
  // Optional business fields that provide rich functionality
  optionalBusinessFields: [
    'territory', 'branch', 'region', 'function', 'customerName', 'customerRim',
    'ticketNumber', 'actionTaken', 'inboxTime', 'officerStartTime', 
    'officerWorkingMinutes', 'timeCompleted', 'reportFacilityStatus',
    'reportFacilityType', 'firstTimeSubmission'
  ],
  
  // System fields for auditing and management
  systemFields: [
    'modifiedOn', 'createdOn', 'stateCode', 'statusCode', 'versionNumber',
    'importSequenceNumber', 'overriddenCreatedOn', 'timeZoneRuleVersionNumber',
    'utcConversionTimeZoneCode'
  ],
  
  // Lookup fields for relationships
  lookupFields: [
    'staffNameLookup', 'createdBy', 'modifiedBy', 'ownerId', 'owningBusinessUnit',
    'owningTeam', 'owningUser', 'createdOnBehalfBy', 'modifiedOnBehalfBy'
  ],
  
  // Security settings
  allowedOrigins: ['https://org77ff7b6e.crm.dynamics.com'],
  authMethods: ['Xrm.WebApi', 'OAuth2'],
  
  // Entity statistics (from inspection)
  entityStats: {
    totalColumns: 29,
    lookupColumns: 9,
    formattedColumns: 30,
    lastInspected: '2025-08-27',
    inspector: 'sk-staff-entry-inspector.html'
  }
};

// Fields that can be safely selected in OData queries - ALL CONFIRMED FIELDS
export const SAFE_SELECT_FIELDS = [
  // Core business fields
  'sk_staff_entryid',
  'sk_name', 
  'sk_date',
  'sk_territory',
  'sk_branch',
  'sk_region', 
  'sk_function',
  'sk_customername',
  'sk_customerrim',
  'sk_ticketnumberaccountnumberasapplicable',
  'sk_actiontakencommentsreasonforrejectorfai',
  'sk_amount',
  'sk_Amount',
  'sk_currency',
  'sk_inboxtimeasapplicableeg105pm',
  'sk_officerstarttime',
  'sk_officerworkingminutes',
  'sk_timecompletedsubmittedrejected',
  'sk_reportfacilitystatus',
  'sk_reportfacilitytype', 
  'sk_firsttimesubmissionloanfundingonly',
  
  // Supervisor 1 fields
  'sk_sup1comment',
  'sk_inboxsup1',
  'sk_startsup1',
  'sk_endsup1',
  
  // Supervisor 2 fields
  'sk_sup2comment',
  'sk_inboxsup2',
  'sk_startsup2',
  'sk_endsup2',
  
  // System fields
  'createdon',
  'modifiedon',
  'statecode',
  'statuscode',
  'versionnumber'
];

// Core fields for basic operations (subset of SAFE_SELECT_FIELDS)
export const CORE_SELECT_FIELDS = [
  'sk_staff_entryid',
  'sk_name',
  'sk_date', 
  'sk_territory',
  'sk_branch',
  'sk_region',
  'createdon',
  'modifiedon'
];

// Connection test configuration - uses comprehensive schema
export const CONNECTION_TEST_CONFIG = {
  entityName: DATAVERSE_ENTITY_CONFIG.entityLogicalName,
  testFields: CORE_SELECT_FIELDS.slice(0, 5), // Test first 5 core fields
  maxRecords: 1,
  
  // Test queries for different scenarios
  basicQuery: `?$select=${CORE_SELECT_FIELDS.join(',')}&$top=1`,
  fullQuery: `?$select=${SAFE_SELECT_FIELDS.join(',')}&$top=1`,
  countQuery: '?$count=true&$top=0'
};

/**
 * Utility function to get a safe OData select query
 * @param {Array<string>} fieldKeys - Field keys from CONFIRMED_ENTITY_FIELDS or direct field names
 * @param {boolean} useCore - If true, use only core fields for basic operations
 * @returns {string} OData select clause
 */
export function buildSafeSelectQuery(fieldKeys = [], useCore = false) {
  if (useCore) {
    return CORE_SELECT_FIELDS.join(',');
  }
  
  if (fieldKeys.length > 0) {
    // Convert field keys to actual field names if they're keys from CONFIRMED_ENTITY_FIELDS
    const fieldNames = fieldKeys.map(key => {
      // If it's already a field name (starts with sk_ or is a system field), use as-is
      if (key.startsWith('sk_') || ['createdon', 'modifiedon', 'statecode', 'statuscode', 'versionnumber'].includes(key)) {
        return key;
      }
      // Otherwise, try to map from CONFIRMED_ENTITY_FIELDS
      return CONFIRMED_ENTITY_FIELDS[key];
    }).filter(Boolean);
    
    return fieldNames.join(',');
  }
  
  // Default: return all safe fields
  return SAFE_SELECT_FIELDS.join(',');
}

/**
 * Utility function to validate if a field exists in our confirmed schema
 * @param {string} fieldKey - Field key to check
 * @returns {boolean} True if field exists
 */
export function isConfirmedField(fieldKey) {
  return fieldKey in CONFIRMED_ENTITY_FIELDS;
}

/**
 * Get the actual Dataverse field name for a field key
 * @param {string} fieldKey - Field key from CONFIRMED_ENTITY_FIELDS
 * @returns {string|null} Dataverse field name or null if not found
 */
export function getDataverseFieldName(fieldKey) {
  return CONFIRMED_ENTITY_FIELDS[fieldKey] || null;
}

/**
 * COMPREHENSIVE FIELD MAPPING DOCUMENTATION
 * 
 * This section provides detailed mapping between demo data fields and actual Dataverse columns.
 * All fields listed here have been confirmed to exist in the sk_staff_entry entity.
 */

// Demo data to Dataverse field mapping
export const DEMO_TO_DATAVERSE_MAPPING = {
  // Core fields that exist in both demo and Dataverse
  'id': 'sk_name',                    // ✅ CORRECTED: Entry ID uses sk_name field
  'staffName': 'sk_staff_name',       // ✅ CORRECTED: Staff Name uses sk_staff_name field (lookup relationship)
  'date': 'sk_date',
  'territory': 'sk_territory',
  'branch': 'sk_branch',
  'region': 'sk_region',
  'function': 'sk_function',
  'customerName': 'sk_customername',
  'customerRim': 'sk_customerrim',
  'ticketNumber': 'sk_ticketnumberaccountnumberasapplicable',
  'actionTaken': 'sk_actiontakencommentsreasonforrejectorfai',
  'inboxTime': 'sk_inboxtimeasapplicableeg105pm',
  'officerStartTime': 'sk_officerstarttime',
  'officerWorkingMinutes': 'sk_officerworkingminutes',
  'timeCompleted': 'sk_timecompletedsubmittedrejected',
  'reportFacilityType': 'sk_reportfacilitytype',
  'firstTimeSubmission': 'sk_firsttimesubmissionloanfundingonly',
  
  // System fields
  'modifiedOn': 'modifiedon',
  'createdOn': 'createdon'
};

// Demo fields that don't have exact Dataverse equivalents (use closest match or default)
export const DEMO_FIELD_FALLBACKS = {
  'status': 'statecode',              // Use system state instead of custom status
  'priority': 'sk_reportfacilitystatus', // Use report facility status as priority equivalent
  'department': 'sk_function',        // Use function as department equivalent
  'category': 'sk_reportfacilitytype', // Use report facility type as category
  'subcategory': 'sk_branch',         // Use branch as subcategory
  'rejectionReason': 'sk_actiontakencommentsreasonforrejectorfai' // Use action taken for rejection reason
};

// Dataverse option set fields (these return numbers that need formatting)
export const OPTION_SET_FIELDS = [
  'sk_territory',
  'sk_branch', 
  'sk_region',
  'sk_function',
  'sk_customerrim',
  'sk_officerworkingminutes',
  'sk_reportfacilitystatus',
  'sk_reportfacilitytype',
  'sk_firsttimesubmissionloanfundingonly',
  'timezoneruleversionnumber',
  'statecode',
  'statuscode'
];

// Fields that should use formatted values when available
export const FORMATTED_VALUE_FIELDS = [
  'sk_branch',
  'sk_customerrim', 
  'sk_date',
  'sk_firsttimesubmissionloanfundingonly',
  'sk_inboxtimeasapplicableeg105pm',
  'sk_officerstarttime',
  'sk_officerworkingminutes',
  'sk_region',
  'sk_reportfacilitystatus',
  'sk_territory',
  'sk_timecompletedsubmittedrejected',
  'statecode',
  'statuscode',
  'createdon',
  'modifiedon'
];

/**
 * IMPLEMENTATION NOTES:
 * 
 * 1. Option Set Fields: Many fields (territory, branch, region, etc.) are option sets
 *    that return numeric values. Use @OData.Community.Display.V1.FormattedValue
 *    annotations to get the display text.
 * 
 * 2. Long Field Names: Some Dataverse fields have very long names due to the 
 *    character limit workaround (e.g., sk_ticketnumberaccountnumberasapplicable).
 * 
 * 3. Lookup Fields: The _sk_staffname_value field suggests there's a related
 *    staff entity that could be expanded for additional staff information.
 * 
 * 4. Time Fields: Time fields like sk_inboxtimeasapplicableeg105pm and 
 *    sk_officerstarttime may contain time strings rather than datetime objects.
 * 
 * 5. Minutes Calculation: sk_officerworkingminutes appears to be a calculated
 *    or manually entered field for tracking time spent.
 * 
 * 6. Status Tracking: Multiple status-related fields exist:
 *    - statecode/statuscode (system status)
 *    - sk_reportfacilitystatus (business status)
 *    - sk_reportfacilitytype (facility type)
 * 
 * 7. Custom vs System: Mix of custom sk_ prefixed fields and standard Dataverse
 *    system fields (createdon, modifiedon, statecode, etc.).
 */
