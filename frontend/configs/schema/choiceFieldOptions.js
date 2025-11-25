/**
 * @file choiceFieldOptions.js - Central Choice Field Options
 * @purpose Single source of truth for all choice field (option set) values
 * 
 * This file contains ALL choice field options used across the application.
 * These match the Dataverse option set values exactly.
 * 
 * Format: { value: number, label: string }
 * - value: The numeric value stored in Dataverse
 * - label: The display text shown to users
 */

export const choiceFieldOptions = {
  /**
   * Branch Locations
   * Comprehensive list of all RFHL branch locations across territories
   */
  branch: [
    { value: 126480000, label: "Arima" },
    { value: 126480001, label: "Atlantic Plaza" },
    { value: 126480002, label: "Auchenskeoch, Tobago" },
    { value: 126480003, label: "Centre City" },
    { value: 126480004, label: "Couva" },
    { value: 126480005, label: "Crown Point Agency" },
    { value: 126480006, label: "Main Street, Tobago" },
    { value: 126480007, label: "San Juan" },
    { value: 126480008, label: "Sangre Grande" },
    { value: 126480009, label: "Shops of Arima" },
    { value: 126480010, label: "Trincity" },
    { value: 126480011, label: "Tunapuna" },
    { value: 126480012, label: "UWI" },
    { value: 126480013, label: "Valpark/Grand Bazaar" },
    { value: 126480014, label: "Basseterre" },
    { value: 126480015, label: "Bird Rock" },
    { value: 126480016, label: "Castries" },
    { value: 126480017, label: "Charlestown" },
    { value: 126480018, label: "Grand Anse" },
    { value: 126480019, label: "Halifax/Republic Business Centre" },
    { value: 126480020, label: "Kingstown" },
    { value: 126480021, label: "NA" },
    { value: 126480022, label: "Philipsburg" },
    { value: 126480023, label: "Road Town" },
    { value: 126480024, label: "Rodney Bay" },
    { value: 126480025, label: "Roseau" },
    { value: 126480026, label: "Simpsons Bay" },
    { value: 126480027, label: "The Valley" },
    { value: 126480028, label: "Vieux Fort" },
    { value: 126480029, label: "Melville" },
    { value: 126480030, label: "Grenville" },
    { value: 126480031, label: "Gouyave" },
    { value: 126480032, label: "Carriacou" },
    { value: 126480033, label: "Republic House" },
    { value: 126480034, label: "Diego Martin" },
    { value: 126480035, label: "Ellerslie Court" },
    { value: 126480036, label: "Glencoe" },
    { value: 126480037, label: "Independence Square" },
    { value: 126480038, label: "Long Circular Mall" },
    { value: 126480039, label: "Park Street" },
    { value: 126480040, label: "Promenade Centre" },
    { value: 126480041, label: "Tragarete Road" },
    { value: 126480042, label: "Westmall / Crews Inn" },
    { value: 126480043, label: "Woodbrook" },
    { value: 126480044, label: "Cipero Street" },
    { value: 126480045, label: "Fyzabad" },
    { value: 126480046, label: "Gulf View" },
    { value: 126480047, label: "Harris Promenade" },
    { value: 126480048, label: "High Street" },
    { value: 126480049, label: "Marabella" },
    { value: 126480050, label: "Mayaro" },
    { value: 126480051, label: "Penal" },
    { value: 126480052, label: "Point Fortin" },
    { value: 126480053, label: "Princes Town" },
    { value: 126480054, label: "Rio Claro" },
    { value: 126480055, label: "Siparia" },
    { value: 126480056, label: "South Park" },
    { value: 126480057, label: "Hilton Agency" }
  ],

  /**
   * Geographic Regions
   * High-level regional groupings for branch organization
   */
  region: [
    { value: 126480000, label: "Central & Tobago" },
    { value: 126480001, label: "N/A" },
    { value: 126480002, label: "North" },
    { value: 126480003, label: "South" }
  ],

  /**
   * Territories
   * Countries/islands where RFHL operates
   */
  territory: [
    { value: 126480000, label: "Anguilla" },
    { value: 126480001, label: "BVI" },
    { value: 126480002, label: "Dominica" },
    { value: 126480003, label: "Grenada" },
    { value: 126480004, label: "St Kitts and Nevis" },
    { value: 126480005, label: "St Lucia" },
    { value: 126480006, label: "St Maarten" },
    { value: 126480007, label: "St Vincent and the Grenadines" },
    { value: 126480008, label: "Trinidad and Tobago" },
    { value: 126480009, label: "NA" }
  ],

  /**
   * Business Functions
   * Types of work activities and tasks
   */
  function: [
    { value: 126480000, label: "Audit Confirmations RRP" },
    { value: 126480001, label: "Credit Checks" },
    { value: 126480002, label: "CSU Reports" },
    { value: 126480003, label: "DSX Reports" },
    { value: 126480004, label: "Filing/E-Filing" },
    { value: 126480005, label: "Letter Requests RRP" },
    { value: 126480006, label: "Loan Funding" },
    { value: 126480007, label: "Queries" },
    { value: 126480008, label: "Staff Meeting" },
    { value: 126480009, label: "System Downtime" },
    { value: 126480010, label: "Team Building Exercise" },
    { value: 126480011, label: "Uploading RRP Letters to Repository" },
    { value: 126480012, label: "Printing Letters/Envelopes" },
    { value: 126480013, label: "Follow up" },
    { value: 126480014, label: "Cross Training" },
    { value: 126480015, label: "ROLA" },
    { value: 126480016, label: "Batches" }
  ],

  /**
   * Staff Positions
   * Employee role levels
   */
  position: [
    { value: 126480000, label: "Clerical" },
    { value: 126480002, label: "Manager" },
    { value: 126480003, label: "Supervisor" },
    { value: 126480004, label: "Developer" },
    { value: 126480005, label: "SUPER_DUPER_BESTEST_USER_EVA" }
  ],

  /**
   * Currency Types
   * Supported currencies for transactions
   */
  currency: [
    { value: 126480000, label: "USD" },
    { value: 126480001, label: "TTD" },
    { value: 126480002, label: "XCD" },
    { value: 126480003, label: "XCG" }
  ],

  /**
   * Departments
   * Organizational departments within RFHL
   */
  department: [
    { value: 126480000, label: "LDC" },
    { value: 126480001, label: "ATS" },
    { value: 126480002, label: "CCU" },
    { value: 126480003, label: "BSS" },
    { value: 126480004, label: "CCSC" },
    { value: 126480005, label: "DPS" },
    { value: 126480006, label: "CSU" },
    { value: 126480007, label: "ECSS" },
    { value: 126480008, label: "Other" }
  ],

  /**
   * Report/Facility Types
   * Types of reports and facility operations
   */
  reportFacilityType: [
    { value: 126480000, label: "Emails" },
    { value: 126480001, label: "RBEC Appraisal Payments" },
    { value: 126480002, label: "Queries" },
    { value: 126480003, label: "Amendments" },
    { value: 126480004, label: "Batches" },
    { value: 126480005, label: "Project team requests" },
    { value: 126480006, label: "Audit Confirmation" },
    { value: 126480007, label: "Balance Report" },
    { value: 126480008, label: "Incoming" },
    { value: 126480009, label: "Outgoing" },
    { value: 126480010, label: "LIENS" },
    { value: 126480011, label: "FIRE - Lapsed" },
    { value: 126480012, label: "FIRE - Expired" },
    { value: 126480013, label: "MBS - Duplicate Vehicle#" },
    { value: 126480014, label: "LIFE - Lapsed" },
    { value: 126480015, label: "LIFE - Expired" },
    { value: 126480016, label: "MBS - Re-Registration" },
    { value: 126480017, label: "Emails" },
    { value: 126480018, label: "Amendments" },
    { value: 126480019, label: "Project Team Request" },
    { value: 126480020, label: "Log on to system applications" },
    { value: 126480021, label: "Emails" },
    { value: 126480022, label: "PHX" },
    { value: 126480023, label: "Stats" },
    { value: 126480024, label: "PMR" },
    { value: 126480025, label: "tests" },
    { value: 126480026, label: "ROLA" },
    { value: 126480027, label: "Batches" },
    { value: 126480028, label: "Emails" },
    { value: 126480029, label: "Amendments" },
    { value: 126480030, label: "Project Team Request" }
  ],

  /**
   * Report/Facility Status
   * Status of reports and facility operations
   */
  reportFacilityStatus: [
    { value: 126480000, label: "Completed" },
    { value: 126480002, label: "Rejected" },
    { value: 126480003, label: "N/A" },
    { value: 126480004, label: "Pending" },
    { value: 126480005, label: "Deleted" },
    { value: 126480006, label: "Draft" }
  ],

  /**
   * First Time Submission (Loan Funding Only)
   * Tracks submission attempts for loan funding
   */
  firstTimeSubmissionLoanFundingOnly: [
    { value: 126480000, label: "1st" },
    { value: 126480001, label: "2nd" },
    { value: 126480002, label: "More than 2 times" },
    { value: 126480003, label: "N/A" }
  ]
};

/**
 * Helper function to get options for a specific choice field
 * @param {string} fieldName - The name of the choice field
 * @returns {Array} Array of {value, label} objects
 */
export function getChoiceOptions(fieldName) {
  return choiceFieldOptions[fieldName] || [];
}

/**
 * Helper function to get label for a specific value
 * @param {string} fieldName - The name of the choice field
 * @param {number} value - The numeric value
 * @returns {string} The display label
 */
export function getChoiceLabel(fieldName, value) {
  const options = getChoiceOptions(fieldName);
  const option = options.find(opt => opt.value === value);
  return option ? option.label : value;
}

/**
 * Helper function to get value for a specific label
 * @param {string} fieldName - The name of the choice field
 * @param {string} label - The display label
 * @returns {number|null} The numeric value or null if not found
 */
export function getChoiceValue(fieldName, label) {
  const options = getChoiceOptions(fieldName);
  const option = options.find(opt => opt.label === label);
  return option ? option.value : null;
}

export default choiceFieldOptions;




