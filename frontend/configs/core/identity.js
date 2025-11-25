/**
 * @file identity.js - Core application identity
 * @purpose Define app prefix, name, version - the foundation of everything
 * 
 * ⚠️ CRITICAL: Changing prefix here updates ENTIRE app!
 * 
 * @example
 * // To rebrand from "OneBankRail" to "ATS Portal":
 * prefix: "atsp_"    // Was: "sk_"
 * appName: "ATS Portal"
 * appDescription: "Application Tracking System"
 */

// ===== CHANGE ONLY THIS LINE TO REBRAND ENTIRE APP =====
const PREFIX = "sk_";  // Current: OneBankRail with existing Dataverse setup
// ========================================================

/**
 * Core application identity
 * Used by: Every config file, every component
 */
export default {
  /**
   * Publisher prefix for Dataverse tables and fields
   * Format: 2-5 lowercase letters + underscore
   * @type {string}
   * @example "sk_", "atsp_", "ldcp_"
   */
  prefix: PREFIX,
  
  /**
   * Application name (displayed in UI)
   * @type {string}
   */
  appName: "OneBankRail",
  
  /**
   * Application description
   * @type {string}
   */
  appDescription: "One Bank Rail - Unified International Transfers",
  
  /**
   * Application version (semver)
   * @type {string}
   */
  appVersion: "1.0.17",
  
  /**
   * Dataverse solution name
   * @type {string}
   */
  solutionName: "LDCPortalSolution",
};

/**
 * Helper: Build prefixed field name
 * @param {string} name - Base field name
 * @returns {string} Prefixed field name
 * @example field("name") → "sk_name"
 */
export const field = (name) => `${PREFIX}${name}`;

/**
 * Helper: Build prefixed table name
 * @param {string} name - Base table name
 * @returns {string} Prefixed table name
 * @example table("staff_entry") → "sk_staff_entry"
 */
export const table = (name) => `${PREFIX}${name}`;

