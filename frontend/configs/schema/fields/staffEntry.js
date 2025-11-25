/**
 * @file staffEntry.js - Staff Entry table field definitions
 * @purpose Complete field metadata for staff entry table
 * 
 * Each field includes:
 * - Dataverse mapping (logicalName, type)
 * - UI metadata (labels, hints, sections)
 * - Wizard metadata (for setup wizard)
 * - Export metadata (for Dataverse schema generation)
 */

import { field } from '../../core/identity.js';
import { choiceFieldOptions } from '../choiceFieldOptions.js';

export default {
  // ===== CORE IDENTIFICATION =====
  name: {
    logicalName: field("name"),
    displayName: "Entry Name",
    type: "Text",
    maxLength: 200,
    required: true,
    
    // Wizard metadata
    wizardLabel: "Entry Name",
    wizardHint: "Auto-generated identifier for the entry",
    wizardSection: "Core Fields",
    wizardOrder: 1,
    
    // Dataverse export
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  date: {
    logicalName: field("date"),
    displayName: "Entry Date",
    type: "Date",
    required: true,
    format: "DateOnly",
    behavior: "UserLocal",
    
    wizardLabel: "Entry Date",
    wizardHint: "Date when the work was performed",
    wizardSection: "Core Fields",
    wizardOrder: 2,
    
    dataverseType: "DateTimeAttributeMetadata",
    dataverseFormat: "DateOnly",
    dataverseBehavior: "UserLocal",
    isCustomField: true,
  },
  
  staffName: {
    logicalName: field("Staff_Name"),
    displayName: "Staff Name",
    type: "Lookup",
    required: true,
    targetEntity: "staff_management",
    
    wizardLabel: "Staff Name",
    wizardHint: "The staff member who created this entry",
    wizardSection: "Core Fields",
    wizardOrder: 3,
    
    dataverseType: "LookupAttributeMetadata",
    isCustomField: true,
  },
  
  // ===== LOCATION/ORGANIZATIONAL =====
  territory: {
    logicalName: field("territory"),
    displayName: "Territory",
    type: "Choice",
    required: false,
    options: choiceFieldOptions.territory,
    
    wizardLabel: "Territory",
    wizardHint: "Geographic territory",
    wizardSection: "Location",
    wizardOrder: 10,
    
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  region: {
    logicalName: field("region"),
    displayName: "Region",
    type: "Choice",
    required: false,
    options: choiceFieldOptions.region,
    
    wizardLabel: "Region",
    wizardHint: "Geographic region",
    wizardSection: "Location",
    wizardOrder: 11,
    
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  branch: {
    logicalName: field("branch"),
    displayName: "Branch",
    type: "Choice",
    required: false,
    options: choiceFieldOptions.branch,
    
    wizardLabel: "Branch",
    wizardHint: "Branch location",
    wizardSection: "Location",
    wizardOrder: 12,
    
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  function: {
    logicalName: field("function"),
    displayName: "Function",
    type: "Choice",
    required: true,
    options: choiceFieldOptions.function,
    
    wizardLabel: "Function",
    wizardHint: "Business function or department",
    wizardSection: "Location",
    wizardOrder: 13,
    
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  // ===== CUSTOMER/TRANSACTION =====
  customerName: {
    logicalName: field("customername"),
    displayName: "Customer Name",
    type: "Text",
    maxLength: 200,
    required: false,
    
    wizardLabel: "Customer Name",
    wizardHint: "Name of the customer",
    wizardSection: "Customer Info",
    wizardOrder: 20,
    
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  customerRim: {
    logicalName: field("customerrim"),
    displayName: "Customer RIM",
    type: "Integer",
    min: 0,
    max: 999999999,
    required: false,
    
    wizardLabel: "Customer RIM",
    wizardHint: "Customer RIM number",
    wizardSection: "Customer Info",
    wizardOrder: 21,
    
    dataverseType: "IntegerAttributeMetadata",
    isCustomField: true,
  },
  
  ticketNumberAccount: {
    logicalName: field("ticketnumberaccountnumberasapplicable"),
    displayName: "Ticket/Account Number",
    type: "Text",
    maxLength: 100,
    required: false,
    
    wizardLabel: "Ticket/Account #",
    wizardHint: "Ticket or account number",
    wizardSection: "Customer Info",
    wizardOrder: 22,
    
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  actionTakenComments: {
    logicalName: field("actiontakencommentsreasonforrejectorfai"),
    displayName: "Action Taken/Comments/Reason for Reject or Fail",
    type: "TextMulti",
    maxLength: 10000,
    required: false,
    
    wizardLabel: "Action Taken / Comments",
    wizardHint: "Actions taken, comments, or reason for rejection/failure",
    wizardSection: "Customer Info",
    wizardOrder: 22.5,
    
    dataverseType: "MemoAttributeMetadata",
    isCustomField: true,
  },
  
  amount: {
    logicalName: field("amount"),
    displayName: "Amount",
    type: "Currency",
    precision: 2,
    min: 0,
    required: false,
    
    wizardLabel: "Amount",
    wizardHint: "Transaction amount",
    wizardSection: "Customer Info",
    wizardOrder: 23,
    
    dataverseType: "MoneyAttributeMetadata",
    isCustomField: true,
  },
  
  currencyType: {
    logicalName: field("currency"),
    displayName: "Currency Type",
    type: "Choice",
    required: false,
    
    wizardLabel: "Currency",
    wizardHint: "Currency type for the amount",
    wizardSection: "Customer Info",
    wizardOrder: 24,
    
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  // ===== TIME TRACKING =====
  inboxTime: {
    logicalName: field("inboxtimeasapplicableeg105pm"),
    displayName: "Inbox Time",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Inbox Time",
    wizardHint: "Time entry was received in inbox",
    wizardSection: "Time Tracking",
    wizardOrder: 30,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  officerStartTime: {
    logicalName: field("officerstarttime"),
    displayName: "Officer Start Time",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Start Time",
    wizardHint: "Time officer started working on entry",
    wizardSection: "Time Tracking",
    wizardOrder: 31,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  officerWorkingMinutes: {
    logicalName: field("officerworkingminutesmain"),
    displayName: "Officer Working Minutes",
    type: "Decimal",
    precision: 2,
    required: false,
    
    wizardLabel: "Officer Working Minutes",
    wizardHint: "Total working minutes for this entry",
    wizardSection: "Time Tracking",
    wizardOrder: 33,
    
    dataverseType: "DecimalAttributeMetadata",
    isCustomField: true,
  },
  
  timeCompletedSubmitted: {
    logicalName: field("timecompletedsubmittedrejected"),
    displayName: "Time Completed/Submitted/Rejected",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Completion Time",
    wizardHint: "Time entry was completed, submitted, or rejected",
    wizardSection: "Time Tracking",
    wizardOrder: 33,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  // ===== STATUS/CLASSIFICATION =====
  reportFacilityStatus: {
    logicalName: field("reportfacilitystatus"),
    displayName: "Report Facility Status",
    type: "Choice",
    required: true,
    options: choiceFieldOptions.reportFacilityStatus,
    
    wizardLabel: "Status",
    wizardHint: "Current status of the entry",
    wizardSection: "Status",
    wizardOrder: 30,
    
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  isFavorite: {
    logicalName: field("favorite"), // Text field in Dataverse
    displayName: "Favorite",
    type: "Text", // Changed from Boolean to Text
    required: false,
    maxLength: 10,
    defaultValue: "NO", // Default to "NO"
    
    wizardLabel: "Favorite",
    wizardHint: "Mark entry as favorite for quick access (YES/NO)",
    wizardSection: "Metadata",
    wizardOrder: 40,
    
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  interruptions: {
    logicalName: field("interruptions"),
    displayName: "Interruptions",
    type: "TextMulti",
    required: false,
    maxLength: 4000,
    
    wizardLabel: "Interruptions",
    wizardHint: "Log any interruptions during work (format: HH:MM-HH:MM reason, one per line)",
    wizardSection: "Time Tracking",
    wizardOrder: 41,
    
    dataverseType: "MemoAttributeMetadata",
    isCustomField: true,
  },
  
  reportFacilityType: {
    logicalName: field("reportfacilitytype"),
    displayName: "Report Facility Type",
    type: "Choice",
    required: true,
    options: choiceFieldOptions.reportFacilityType,
    
    wizardLabel: "Report Type",
    wizardHint: "Type of report facility",
    wizardSection: "Status",
    wizardOrder: 31,
    
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  firstTimeSubmissionLoan: {
    logicalName: field("firsttimesubmissionloanfundingonly"),
    displayName: "First Time Submission",
    type: "Choice",
    required: false,
    options: choiceFieldOptions.firstTimeSubmissionLoanFundingOnly,
    
    wizardLabel: "First Time Submission",
    wizardHint: "Is this a first-time submission?",
    wizardSection: "Status",
    wizardOrder: 32,
    
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  // ===== SUPERVISOR FIELDS =====
  supervisor1Comments: {
    logicalName: field("sup1comment"),
    displayName: "Supervisor 1 Comments",
    type: "TextMulti",
    required: false,
    
    wizardLabel: "Supervisor 1 Comments",
    wizardHint: "Comments from first supervisor",
    wizardSection: "Supervisor Review",
    wizardOrder: 40,
    
    dataverseType: "MemoAttributeMetadata",
    isCustomField: true,
  },
  
  supervisor1InboxTime: {
    logicalName: field("inboxsup1"), // Use lowercase logical name for API calls
    displayName: "Supervisor 1 Inbox Time",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Sup1 Inbox Time",
    wizardHint: "Time received by supervisor 1",
    wizardSection: "Supervisor Review",
    wizardOrder: 41,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  supervisor1StartTime: {
    logicalName: field("startsup1"), // Use lowercase logical name for API calls
    displayName: "Supervisor 1 Start Time",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Sup1 Start Time",
    wizardHint: "Time supervisor 1 started review",
    wizardSection: "Supervisor Review",
    wizardOrder: 42,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  supervisor1EndTime: {
    logicalName: field("endsup1"), // Use lowercase logical name for API calls
    displayName: "Supervisor 1 End Time",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Sup1 End Time",
    wizardHint: "Time supervisor 1 completed review",
    wizardSection: "Supervisor Review",
    wizardOrder: 47,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  supervisor2Comments: {
    logicalName: field("sup2comment"),
    displayName: "Supervisor 2 Comments",
    type: "TextMulti",
    required: false,
    
    wizardLabel: "Supervisor 2 Comments",
    wizardHint: "Comments from second supervisor",
    wizardSection: "Supervisor Review",
    wizardOrder: 44,
    
    dataverseType: "MemoAttributeMetadata",
    isCustomField: true,
  },
  
  supervisor2InboxTime: {
    logicalName: field("inboxsup2"), // Use lowercase logical name for API calls
    displayName: "Supervisor 2 Inbox Time",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Sup2 Inbox Time",
    wizardHint: "Time received by supervisor 2",
    wizardSection: "Supervisor Review",
    wizardOrder: 45,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  supervisor2StartTime: {
    logicalName: field("startsup2"), // Use lowercase logical name for API calls
    displayName: "Supervisor 2 Start Time",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Sup2 Start Time",
    wizardHint: "Time supervisor 2 started review",
    wizardSection: "Supervisor Review",
    wizardOrder: 46,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  supervisor2EndTime: {
    logicalName: field("endsup2"), // Use lowercase logical name for API calls
    displayName: "Supervisor 2 End Time",
    type: "DateTime",
    required: false,
    
    wizardLabel: "Sup2 End Time",
    wizardHint: "Time supervisor 2 completed review",
    wizardSection: "Supervisor Review",
    wizardOrder: 47,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: true,
  },
  
  // ===== SYSTEM FIELDS (READ-ONLY) =====
  id: {
    logicalName: field("staff_entryid"),
    displayName: "Staff Entry ID",
    type: "UniqueIdentifier",
    required: true,
    isSystemField: true,
    isReadOnly: true,
    
    dataverseType: "UniqueIdentifierAttributeMetadata",
    isCustomField: false,
  },
  
  createdOn: {
    logicalName: "createdon",
    displayName: "Created On",
    type: "DateTime",
    isSystemField: true,
    isReadOnly: true,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: false,
  },
  
  modifiedOn: {
    logicalName: "modifiedon",
    displayName: "Modified On",
    type: "DateTime",
    isSystemField: true,
    isReadOnly: true,
    
    dataverseType: "DateTimeAttributeMetadata",
    isCustomField: false,
  },
};

