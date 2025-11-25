/**
 * @file features.js - Feature flags
 * @purpose Enable/disable major features across the application
 */

export default {
  /**
   * Enable audit logging?
   * @type {boolean}
   */
  audit: true,
  
  /**
   * Enable role-based access control (RBAC)?
   * @type {boolean}
   */
  rbac: true,
  
  /**
   * Enable data export functionality?
   * @type {boolean}
   */
  export: true,
  
  /**
   * Enable analytics charts?
   * @type {boolean}
   */
  charts: true,
  
  /**
   * Enable background data refresh?
   * @type {boolean}
   */
  backgroundRefresh: true,
  
  /**
   * Enable dark mode?
   * @type {boolean}
   */
  darkMode: true,
};

