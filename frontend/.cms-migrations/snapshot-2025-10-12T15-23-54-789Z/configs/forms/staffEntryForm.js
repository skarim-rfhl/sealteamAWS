/**
 * @file staffEntryForm.js - Staff Entry form configuration
 * @purpose Centralize form structure for AddEntry and EditEntry pages
 * 
 * Used by: src/pages/AddEntry.jsx, src/pages/EditEntry.jsx
 * 
 * Benefits:
 * - Single source of truth for form fields
 * - Eliminates 60+ lines of duplication
 * - Easy to add/remove/reorder fields
 * - Consistent form behavior
 */

/**
 * Default form data structure
 * Used to initialize form state in both Add and Edit modes
 */
export const defaultFormData = {
  // Core fields
  staffName: "",
  date: "",
  function: "",
  reportFacilityType: "",
  
  // Location fields
  territory: "",
  branch: "",
  region: "",
  
  // Customer fields
  customerRim: "",
  customerName: "",
  firstTimeSubmissionLoan: "",
  ticketNumberAccount: "",
  reportFacilityStatus: "",
  
  // Time tracking fields
  inboxDate: "",
  inboxTime: "",
  officerStartDate: "",
  officerStartTime: "",
  timeCompletedDate: "",
  timeCompletedSubmitted: "",
  officerWorkingMinutes: "",
  
  // Comments and financial
  actionTakenComments: "",
  amount: "",
  currencyType: "",
  
  // Supervisor 1 fields
  supervisor1Comments: "",
  supervisor1InboxDate: "",
  supervisor1StartDate: "",
  supervisor1EndDate: "",
  supervisor1InboxTime: "",
  supervisor1StartTime: "",
  supervisor1EndTime: "",
  
  // Supervisor 2 fields
  supervisor2Comments: "",
  supervisor2InboxDate: "",
  supervisor2StartDate: "",
  supervisor2EndDate: "",
  supervisor2InboxTime: "",
  supervisor2StartTime: "",
  supervisor2EndTime: "",
};

/**
 * Form sections for organized display
 * Each section groups related fields together
 */
export const formSections = [
  {
    id: 'basic-info',
    title: 'Basic Information',
    description: 'Core entry identification',
    fields: ['staffName', 'date'],
    order: 1,
  },
  {
    id: 'work-classification',
    title: 'Work Classification',
    description: 'Function and facility type',
    fields: ['function', 'reportFacilityType'],
    order: 2,
  },
  {
    id: 'location-info',
    title: 'Location Information',
    description: 'Geographic details',
    fields: ['territory', 'branch', 'region'],
    order: 3,
  },
  {
    id: 'customer-info',
    title: 'Customer Information',
    description: 'Customer and transaction details',
    fields: ['customerRim', 'customerName', 'firstTimeSubmissionLoan', 'ticketNumberAccount', 'reportFacilityStatus'],
    order: 4,
  },
  {
    id: 'time-tracking',
    title: 'Time Tracking',
    description: 'Processing timeline',
    fields: [
      'inboxDate', 'inboxTime',
      'officerStartDate', 'officerStartTime',
      'timeCompletedDate', 'timeCompletedSubmitted',
      'officerWorkingMinutes'
    ],
    order: 5,
  },
  {
    id: 'financial',
    title: 'Financial Information',
    description: 'Transaction amount and currency',
    fields: ['amount', 'currencyType'],
    order: 6,
  },
  {
    id: 'comments',
    title: 'Comments',
    description: 'Action taken and comments',
    fields: ['actionTakenComments'],
    order: 7,
  },
  {
    id: 'supervisor1',
    title: 'Supervisor 1 Review',
    description: 'First-level supervisor review',
    fields: [
      'supervisor1Comments',
      'supervisor1InboxDate', 'supervisor1StartDate', 'supervisor1EndDate',
      'supervisor1InboxTime', 'supervisor1StartTime', 'supervisor1EndTime'
    ],
    order: 8,
    conditional: {
      showForRoles: ['supervisor', 'admin', 'manager'],
      hideForRoles: ['clerical'],
    },
  },
  {
    id: 'supervisor2',
    title: 'Supervisor 2 Review',
    description: 'Second-level supervisor review',
    fields: [
      'supervisor2Comments',
      'supervisor2InboxDate', 'supervisor2StartDate', 'supervisor2EndDate',
      'supervisor2InboxTime', 'supervisor2StartTime', 'supervisor2EndTime'
    ],
    order: 9,
    conditional: {
      showForRoles: ['supervisor', 'admin', 'manager'],
      hideForRoles: ['clerical'],
    },
  },
];

/**
 * Field validation rules
 * Used for form validation across Add and Edit modes
 */
export const validationRules = {
  staffName: { required: true },
  date: { required: true },
  function: { required: true },
  reportFacilityType: { required: true },
  territory: { required: true },
  branch: { required: true },
  region: { required: true },
  reportFacilityStatus: { required: true },
  
  // Optional fields (no validation rules)
  customerRim: {},
  customerName: {},
  firstTimeSubmissionLoan: {},
  ticketNumberAccount: {},
  inboxDate: {},
  inboxTime: {},
  officerStartDate: {},
  officerStartTime: {},
  timeCompletedDate: {},
  timeCompletedSubmitted: {},
  officerWorkingMinutes: {},
  actionTakenComments: {},
  amount: {},
  currencyType: {},
  
  // Supervisor fields (optional)
  supervisor1Comments: {},
  supervisor1InboxDate: {},
  supervisor1StartDate: {},
  supervisor1EndDate: {},
  supervisor1InboxTime: {},
  supervisor1StartTime: {},
  supervisor1EndTime: {},
  supervisor2Comments: {},
  supervisor2InboxDate: {},
  supervisor2StartDate: {},
  supervisor2EndDate: {},
  supervisor2InboxTime: {},
  supervisor2StartTime: {},
  supervisor2EndTime: {},
};

export default {
  defaultFormData,
  formSections,
  validationRules,
};

