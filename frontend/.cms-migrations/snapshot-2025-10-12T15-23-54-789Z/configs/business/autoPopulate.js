/**
 * @file autoPopulate.js - Auto-populate rules configuration
 * @purpose Define rules for automatically filling form fields
 * 
 * Used by: src/utils/autoPopulateHelpers.js
 */

export default {
  /**
   * Enable auto-populate functionality?
   * @type {boolean}
   */
  enabled: true,
  
  /**
   * Auto-populate rules
   * @type {Array}
   */
  rules: [
    {
      name: 'Inbox Time/Date for Loan Funding',
      enabled: true,
      description: 'Auto-populate inbox time and date when function is "Loan Funding" or "Equipment Financing"',
      triggerField: 'function',  // Field that triggers the auto-populate
      triggerValues: ['Loan Funding', 'Equipment Financing'],  // Values that trigger (case-insensitive)
      fieldsToPopulate: [
        {
          field: 'inboxTime',
          value: 'currentTime',  // Special value: current time in HH:MM format
          description: 'Set inbox time to current time'
        },
        {
          field: 'inboxDate',
          value: 'currentDate',  // Special value: current date in YYYY-MM-DD format
          description: 'Set inbox date to current date'
        }
      ]
    }
    // Add more rules here for other apps:
    // {
    //   name: 'Application Received for ATS',
    //   enabled: true,
    //   triggerField: 'applicationType',
    //   triggerValues: ['New Application'],
    //   fieldsToPopulate: [
    //     { field: 'receivedTime', value: 'currentTime' },
    //     { field: 'receivedDate', value: 'currentDate' }
    //   ]
    // }
  ]
};

