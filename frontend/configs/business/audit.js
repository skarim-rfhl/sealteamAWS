/**
 * @file audit.js - Audit logging configuration
 * @purpose Define audit trail settings and tracked fields
 * 
 * Note: Field references are built dynamically in configs/index.js
 */

export default {
  /**
   * Choice field mappings for audit trail
   * Maps choice field names to their option sets
   * @type {Object}
   */
  choiceFieldMappings: {},
  
  /**
   * Cache expiry time (milliseconds)
   * @type {number}
   */
  cacheExpiry: 2 * 60 * 1000, // 2 minutes
  
  /**
   * Fields to track in audit trail
   * Note: Actual field names are injected by index.js
   * @type {string[]}
   */
  trackedFieldKeys: [
    'name',
    'date',
    'amount',
    'territory',
    'function',
    'status',
    'staffName',
    'notes'
  ],
};

