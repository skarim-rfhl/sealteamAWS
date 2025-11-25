/**
 * @file environment.js - Environment detection and configuration
 * @purpose Detect if running in Dataverse or local development
 * 
 * @description
 * Provides utilities to detect the runtime environment and switch
 * between mock data (local dev) and real Dataverse data (production).
 * 
 * @example
 * import { isDataverseEnvironment, USE_MOCK_DATA } from './config/environment';
 * 
 * if (USE_MOCK_DATA) {
 *   // Use mock data
 * } else {
 *   // Use Dataverse
 * }
 * 
 * @package ldc-portal
 * @version 1.0.0
 */

/**
 * Check if Xrm.WebApi is available (indicates Dataverse environment)
 * @returns {boolean} True if in Dataverse, false otherwise
 */
export function isDataverseEnvironment() {
  // Check for Xrm in window or parent window
  const hasXrm = typeof window !== 'undefined' && 
                 (window.Xrm?.WebApi || window.parent?.Xrm?.WebApi);
  
  return !!hasXrm;
}

/**
 * Get XrmWebApi instance (from window or parent)
 * @returns {object|null} Xrm.WebApi instance or null
 */
export function getXrmWebApi() {
  if (typeof window === 'undefined') return null;
  
  // Try window.Xrm first
  if (window.Xrm?.WebApi) {
    return window.Xrm.WebApi;
  }
  
  // Try parent.Xrm (for iframe scenarios)
  if (window.parent?.Xrm?.WebApi) {
    // Copy to window for convenience
    if (!window.Xrm) {
      window.Xrm = window.parent.Xrm;
    }
    return window.parent.Xrm.WebApi;
  }
  
  return null;
}

/**
 * Main flag: Should we use mock data?
 * @type {boolean}
 * 
 * IMPORTANT: This is evaluated at module load time.
 * For runtime checks, use isDataverseEnvironment() directly in your code.
 * 
 * DEPRECATED: Use isDataverseEnvironment() directly instead
 */
export const USE_MOCK_DATA = !isDataverseEnvironment();

/**
 * Environment information
 */
export const ENV_INFO = {
  isDev: typeof import.meta !== 'undefined' ? import.meta.env?.DEV : process.env.NODE_ENV === 'development',
  isProd: typeof import.meta !== 'undefined' ? import.meta.env?.PROD : process.env.NODE_ENV === 'production',
  isDataverse: isDataverseEnvironment(),
  useMockData: USE_MOCK_DATA,
  mode: typeof import.meta !== 'undefined' ? import.meta.env?.MODE : process.env.NODE_ENV || 'development',
};

/**
 * Log environment information to console
 */
export function logEnvironmentInfo() {
  console.log('🌍 Environment Info:', {
    ...ENV_INFO,
    hasXrm: !!getXrmWebApi(),
    xrmSource: window.Xrm?.WebApi ? 'window.Xrm' : 
               window.parent?.Xrm?.WebApi ? 'parent.Xrm' : 
               'none',
  });
  
  if (USE_MOCK_DATA) {
    console.log('🎭 Using MOCK DATA for development');
  } else {
    console.log('🔗 Using REAL DATAVERSE data');
  }
}

// Auto-log on import (only in dev)
if (typeof import.meta !== 'undefined' ? import.meta.env?.DEV : process.env.NODE_ENV === 'development') {
  logEnvironmentInfo();
}

export default {
  isDataverseEnvironment,
  getXrmWebApi,
  USE_MOCK_DATA,
  ENV_INFO,
  logEnvironmentInfo,
};