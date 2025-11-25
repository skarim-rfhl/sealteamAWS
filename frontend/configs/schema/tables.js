/**
 * @file tables.js - Dataverse table definitions
 * @purpose Define all Dataverse tables with prefixed names
 * 
 * Tables are automatically prefixed using the app identity
 */

import { table } from '../core/identity.js';

/**
 * Dataverse table definitions
 * All tables are automatically prefixed with publisher prefix
 * 
 * @example
 * // With prefix "sk_":
 * tables.staffEntry → "sk_staff_entry"
 * tables.auditTrail → "sk_ldcaudittrail"
 */
export default {
  /**
   * Main staff entry table
   * @type {string}
   */
  staffEntry: table("staff_entry"),
  
  /**
   * Audit trail table
   * @type {string}
   */
  auditTrail: table("ldcaudittrail"),
  
  /**
   * Staff management table (RBAC)
   * @type {string}
   */
  staffManagement: table("staff_management"),
};

