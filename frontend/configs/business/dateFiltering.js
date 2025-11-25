/**
 * @file dateFiltering.js - Date filtering configuration
 * @purpose Define date filtering presets and fiscal year settings
 * 
 * Note: Available date fields are built dynamically in configs/index.js
 * using field references
 */

export default {
  /**
   * Default date field to use for filtering
   * @type {'date' | 'createdOn'}
   */
  defaultDateField: 'date', // 'date' (user-input) or 'createdOn' (system-created)
  
  /**
   * Date preset configurations
   * @type {Object}
   */
  presets: {
    today: {
      label: 'Today',
      description: 'Entries from today'
    },
    thisMonth: {
      label: 'This Month', 
      description: 'Entries from current month'
    },
    thisQuarter: {
      label: 'This Quarter',
      description: 'Entries from current quarter'
    },
    thisFiscalYear: {
      label: 'This Fiscal Year',
      description: 'Entries from current fiscal year (April - March)'
    },
    custom: {
      label: 'Custom Range',
      description: 'User-defined date range'
    }
  },
  
  /**
   * Fiscal year configuration
   * @type {Object}
   */
  fiscalYear: {
    startMonth: 3, // April (0-indexed, so 3 = April)
    startDay: 1
  },
  
  /**
   * Debug and logging flags
   * @type {boolean}
   */
  debug: false,
  logFiltering: false
};

