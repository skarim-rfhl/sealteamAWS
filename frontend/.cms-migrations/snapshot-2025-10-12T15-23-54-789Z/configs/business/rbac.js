/**
 * @file rbac.js - Role-Based Access Control configuration
 * @purpose Define roles, permissions, and access rules
 * 
 * Note: This config is built dynamically in configs/index.js
 * using table and field references
 */

export default {
  /**
   * Admin roles (full access)
   * @type {string[]}
   */
  adminRoles: ["Supervisor", "Developer"],
  
  /**
   * Restricted roles (limited access)
   * @type {string[]}
   */
  restrictedRoles: ["Clerical"],
  
  /**
   * Role matching mode
   * @type {"exact" | "contains"}
   */
  roleMatchMode: "contains",
  
  /**
   * Page access restrictions
   * @type {Object.<string, string[]>}
   */
  restrictedPages: {
    staffManagement: ["Supervisor", "Developer"],
    choiceFieldsManager: ["Developer"],
    configuration: ["Developer"]
  }
};

