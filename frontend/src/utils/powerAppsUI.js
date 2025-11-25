/**
 * @file powerAppsUI.js - Power Apps UI Detection and Manipulation Utilities
 * @purpose Provide utility functions for Power Apps environment detection and UI removal
 * 
 * @description
 * This module contains utility functions for integrating with Power Apps / Dataverse environments.
 * It provides detection, removal, and management capabilities for Power Apps UI elements
 * to create a seamless embedded experience.
 * 
 * Key capabilities:
 * - Environment detection (iframe, Xrm object, URL patterns)
 * - UI element removal (DOM manipulation and CSS hiding)
 * - Performance optimization (debouncing, caching, lazy loading)
 * - Security handling (cross-origin restrictions, graceful fallbacks)
 * - Logging and debugging (configurable levels, detailed output)
 * 
 * @module powerAppsUI
 * @dependencies
 * - config (powerApps configuration settings)
 * 
 * @example
 * import { detectPowerAppsEnvironment, removeUIElements } from './powerAppsUI.js';
 * 
 * // Detect Power Apps environment
 * const isPowerApps = await detectPowerAppsEnvironment();
 * 
 * // Remove UI elements
 * if (isPowerApps) {
 *   await removeUIElements(['#topBar', '#id-14']);
 * }
 * 
 * @see docs/guides/technical/power-apps-integration.md
 * @see src/services/PowerAppsIntegration.js
 * @see configs/app.config.js (powerApps section)
 * 
 * @author AI Assistant
 * @version 1.0.0
 * @since 1.0.255
 */

import config from '../../configs/index.js';

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

/**
 * @typedef {Object} DetectionResult
 * @property {boolean} isPowerApps - Whether running in Power Apps environment
 * @property {Array<string>} indicators - Array of detected indicators
 * @property {number} confidence - Confidence score (0-1)
 * @property {string} environment - Detected environment type
 */

/**
 * @typedef {Object} RemovalResult
 * @property {number} removedCount - Number of elements removed
 * @property {Array<string>} removedElements - Array of removed element descriptions
 * @property {Array<string>} errors - Array of error messages
 * @property {boolean} usedFallback - Whether CSS fallback was used
 */

// ============================================================================
// CACHE AND STATE MANAGEMENT
// ============================================================================

// Cache for detection results (performance optimization)
let detectionCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 30000; // 30 seconds

// Removal attempt tracking (performance optimization)
let removalAttempts = 0;
const MAX_REMOVAL_ATTEMPTS = config.powerApps?.performance?.maxAttempts || 50;

// Debounce tracking
let debounceTimer = null;

// ============================================================================
// LOGGING UTILITIES
// ============================================================================

/**
 * Enhanced logging function with Power Apps prefix and configuration
 * @param {string} level - Log level (debug, info, warn, error)
 * @param {string} message - Log message
 * @param {any} data - Additional data to log
 * @param {boolean} forceLog - Force logging even if disabled in config
 */
function log(level, message, data = null, forceLog = false) {
  const loggingConfig = config.powerApps?.logging;
  
  if (!loggingConfig?.enabled && !forceLog) {
    return;
  }
  
  const levels = ['debug', 'info', 'warn', 'error'];
  const currentLevelIndex = levels.indexOf(loggingConfig?.level || 'info');
  const messageLevelIndex = levels.indexOf(level);
  
  if (messageLevelIndex > currentLevelIndex && !forceLog) {
    return;
  }
  
  const prefix = loggingConfig?.prefix || '[FIX] PowerApps Integration:';
  const timestamp = loggingConfig?.includeTimestamps ? 
    `[${new Date().toISOString()}] ` : '';
  
  const logMessage = `${prefix} ${timestamp}${message}`;
  
  switch (level) {
    case 'debug':
      console.debug(logMessage, data);
      break;
    case 'info':
      console.info(logMessage, data);
      break;
    case 'warn':
      console.warn(logMessage, data);
      break;
    case 'error':
      console.error(logMessage, data);
      break;
    default:
      console.log(logMessage, data);
  }
}

// ============================================================================
// ENVIRONMENT DETECTION
// ============================================================================

/**
 * Detect if the application is running in a Power Apps environment
 * @async
 * @returns {Promise<DetectionResult>} Detection result with confidence score
 * 
 * @description
 * Uses multiple detection strategies to determine if running in Power Apps:
 * 1. Iframe detection (window.parent !== window)
 * 2. Xrm object presence (Power Apps API)
 * 3. URL pattern matching (dynamics.com domains)
 * 4. User agent pattern matching
 * 5. DOM element detection (Power Apps UI elements)
 * 
 * @example
 * const result = await detectPowerAppsEnvironment();
 * if (result.isPowerApps) {
 *   console.log('Running in Power Apps with confidence:', result.confidence);
 * }
 */
export async function detectPowerAppsEnvironment() {
  // Check cache first (performance optimization)
  if (config.powerApps?.performance?.cacheDetection && 
      detectionCache && 
      cacheTimestamp && 
      (Date.now() - cacheTimestamp) < CACHE_DURATION) {
    log('debug', 'Using cached detection result', detectionCache);
    return detectionCache;
  }
  
  const indicators = [];
  let confidence = 0;
  const environment = 'unknown';
  
  try {
    log('debug', 'Starting Power Apps environment detection');
    
    // 1. Iframe Detection
    if (window.parent !== window) {
      indicators.push('iframe_detected');
      confidence += 0.3;
      log('debug', 'Iframe detected - running in embedded environment');
    }
    
    // 2. Xrm Object Detection
    if (window.parent?.Xrm) {
      indicators.push('xrm_object_present');
      confidence += 0.4;
      log('debug', 'Xrm object detected - Power Apps API available');
    }
    
    // 3. URL Pattern Detection
    const urlPatterns = config.powerApps?.environment?.detectIndicators || [];
    const currentUrl = window.location.href;
    
    if (currentUrl.includes('dynamics.com')) {
      indicators.push('dynamics_url');
      confidence += 0.2;
      log('debug', 'Dynamics.com URL detected');
    }
    
    // 4. User Agent Detection
    const userAgentPatterns = config.powerApps?.environment?.userAgentPatterns || [];
    const userAgent = navigator.userAgent;
    
    for (const pattern of userAgentPatterns) {
      if (pattern.test(userAgent)) {
        indicators.push('user_agent_match');
        confidence += 0.1;
        log('debug', 'User agent pattern matched', pattern);
        break;
      }
    }
    
    // 5. DOM Element Detection
    try {
      if (window.parent?.document?.getElementById('topBar')) {
        indicators.push('powerapps_topbar_present');
        confidence += 0.2;
        log('debug', 'Power Apps top bar detected in parent window');
      }
    } catch (e) {
      log('debug', 'Cannot access parent document for DOM detection', e.message);
    }
    
    // Determine environment type
    let detectedEnvironment = 'standalone';
    if (confidence >= 0.7) {
      detectedEnvironment = 'powerapps';
    } else if (confidence >= 0.4) {
      detectedEnvironment = 'embedded';
    }
    
    const result = {
      isPowerApps: confidence >= 0.5,
      indicators,
      confidence: Math.min(confidence, 1.0),
      environment: detectedEnvironment
    };
    
    // Cache the result
    if (config.powerApps?.performance?.cacheDetection) {
      detectionCache = result;
      cacheTimestamp = Date.now();
    }
    
    log('info', 'Environment detection complete', result);
    return result;
    
  } catch (error) {
    log('error', 'Error during environment detection', error);
    return {
      isPowerApps: false,
      indicators: ['detection_error'],
      confidence: 0,
      environment: 'error'
    };
  }
}

/**
 * Check if parent window access is available and safe
 * @returns {boolean} Whether parent window can be safely accessed
 * 
 * @description
 * Validates if the parent window can be accessed without security restrictions.
 * This is crucial for Power Apps UI removal as it requires parent document access.
 * 
 * @example
 * if (canAccessParentWindow()) {
 *   // Safe to manipulate parent window
 *   removeElementFromParent('#topBar');
 * }
 */
export function canAccessParentWindow() {
  try {
    if (window.parent === window) {
      return false; // Not in iframe
    }
    
    // Try to access parent document
    const parentDoc = window.parent.document;
    if (!parentDoc) {
      return false;
    }
    
    // Try to access a common parent element
    const testElement = parentDoc.documentElement;
    if (!testElement) {
      return false;
    }
    
    log('debug', 'Parent window access validated');
    return true;
    
  } catch (error) {
    log('debug', 'Parent window access denied', error.message);
    return false;
  }
}

// ============================================================================
// UI ELEMENT REMOVAL
// ============================================================================

/**
 * Remove UI elements from Power Apps environment
 * @async
 * @param {Array<string>} selectors - CSS selectors of elements to remove
 * @param {Object} options - Removal options
 * @returns {Promise<RemovalResult>} Removal operation result
 * 
 * @description
 * Removes specified UI elements using DOM manipulation and CSS fallback.
 * Uses a two-pronged approach:
 * 1. DOM removal (preferred) - physically removes elements
 * 2. CSS hiding (fallback) - hides elements when DOM access is blocked
 * 
 * @example
 * const result = await removeUIElements(['#topBar', '#id-14']);
 * console.log(`Removed ${result.removedCount} elements`);
 */
export async function removeUIElements(selectors = [], options = {}) {
  const result = {
    removedCount: 0,
    removedElements: [],
    errors: [],
    usedFallback: false
  };
  
  // Performance check - prevent excessive removal attempts
  if (removalAttempts >= MAX_REMOVAL_ATTEMPTS) {
    log('warn', `Maximum removal attempts reached (${MAX_REMOVAL_ATTEMPTS})`);
    return result;
  }
  
  // Debounce rapid calls
  if (config.powerApps?.performance?.debounceMs) {
    return new Promise((resolve) => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
      
      debounceTimer = setTimeout(async () => {
        const debouncedResult = await performRemoval(selectors, options, result);
        resolve(debouncedResult);
      }, config.powerApps.performance.debounceMs);
    });
  }
  
  return await performRemoval(selectors, options, result);
}

/**
 * Perform the actual UI removal operation
 * @private
 * @param {Array<string>} selectors - CSS selectors to remove
 * @param {Object} options - Removal options
 * @param {RemovalResult} result - Result object to populate
 * @returns {Promise<RemovalResult>} Removal result
 */
async function performRemoval(selectors, options, result) {
  removalAttempts++;
  
  // Only log every 10th attempt to reduce console spam
  if (removalAttempts % 10 === 0) {
    log('info', `Starting UI removal (attempt ${removalAttempts})`, { selectors, options });
  }
  
  // Get all target windows (current + parent)
  const targetWindows = getTargetWindows();
  
  for (const target of targetWindows) {
    try {
      const targetResult = await removeFromWindow(target, selectors, options);
      result.removedCount += targetResult.removedCount;
      result.removedElements.push(...targetResult.removedElements);
      result.errors.push(...targetResult.errors);
      
      if (targetResult.usedFallback) {
        result.usedFallback = true;
      }
      
    } catch (error) {
      log('error', `Error removing from ${target.name}`, error);
      result.errors.push(`${target.name}: ${error.message}`);
    }
  }
  
  // Apply CSS fallback if enabled and no elements were removed
  if (config.powerApps?.fallbackCSS?.enabled && result.removedCount === 0) {
    log('info', 'Applying CSS fallback hiding');
    await applyCSSHiding(selectors);
    result.usedFallback = true;
  }
  
  // Only log completion if elements were removed or every 10th attempt
  if (result.removedCount > 0 || removalAttempts % 10 === 0) {
    log('info', 'UI removal complete', result);
  }
  return result;
}

/**
 * Get target windows for UI removal
 * @private
 * @returns {Array<Object>} Array of window objects with metadata
 */
function getTargetWindows() {
  const windows = [
    { name: 'Current Window', doc: document }
  ];
  
  // Add parent window if accessible
  if (canAccessParentWindow()) {
    windows.push({
      name: 'Parent Window',
      doc: window.parent.document
    });
  }
  
  return windows;
}

/**
 * Remove elements from a specific window
 * @private
 * @param {Object} target - Target window object
 * @param {Array<string>} selectors - CSS selectors
 * @param {Object} options - Removal options
 * @returns {Promise<Object>} Removal result for this window
 */
async function removeFromWindow(target, selectors, options) {
  const result = {
    removedCount: 0,
    removedElements: [],
    errors: [],
    usedFallback: false
  };
  
  if (!target.doc) {
    result.errors.push(`No document available for ${target.name}`);
    return result;
  }
  
  log('debug', `Removing elements from ${target.name}`, selectors);
  
  for (const selector of selectors) {
    try {
      const elements = target.doc.querySelectorAll(selector);
      
      if (elements.length > 0) {
        log('info', `Found ${elements.length} element(s) matching "${selector}" in ${target.name}`);
        
        elements.forEach((element, index) => {
          try {
            element.remove();
            result.removedCount++;
            result.removedElements.push(`${target.name}: ${selector}[${index}]`);
            
            if (config.powerApps?.logging?.logRemovals) {
              log('info', `Removed element`, {
                window: target.name,
                selector,
                index,
                tagName: element.tagName
              });
            }
            
          } catch (removeError) {
            log('error', `Failed to remove element`, removeError);
            result.errors.push(`${target.name}: ${selector}[${index}] - ${removeError.message}`);
          }
        });
      }
      
    } catch (queryError) {
      log('error', `Query error for selector "${selector}" in ${target.name}`, queryError);
      result.errors.push(`${target.name}: ${selector} - ${queryError.message}`);
    }
  }
  
  return result;
}

/**
 * Apply CSS hiding as fallback when DOM removal fails
 * @async
 * @param {Array<string>} selectors - CSS selectors to hide
 * @returns {Promise<void>}
 * 
 * @description
 * Creates and injects CSS rules to hide Power Apps UI elements.
 * This is used as a fallback when DOM manipulation is blocked by security restrictions.
 * 
 * @example
 * await applyCSSHiding(['#topBar', '#id-14']);
 */
export async function applyCSSHiding(selectors) {
  const fallbackConfig = config.powerApps?.fallbackCSS;
  
  if (!fallbackConfig?.enabled) {
    log('debug', 'CSS fallback disabled in configuration');
    return;
  }
  
  const targetWindows = getTargetWindows();
  
  for (const target of targetWindows) {
    try {
      await injectCSSHiding(target, selectors, fallbackConfig);
    } catch (error) {
      log('error', `Failed to inject CSS into ${target.name}`, error);
    }
  }
}

/**
 * Inject CSS hiding rules into a specific window
 * @private
 * @param {Object} target - Target window object
 * @param {Array<string>} selectors - CSS selectors
 * @param {Object} fallbackConfig - CSS fallback configuration
 */
async function injectCSSHiding(target, selectors, fallbackConfig) {
  if (!target.doc) {
    return;
  }
  
  // Check if CSS already injected
  const existingStyle = target.doc.getElementById('powerapps-ui-hider');
  if (existingStyle) {
    log('debug', `CSS already injected into ${target.name}`);
    return;
  }
  
  const properties = fallbackConfig.properties || {};
  const useImportant = fallbackConfig.useImportant;
  
  // Build CSS rules
  let cssRules = '';
  for (const selector of selectors) {
    cssRules += `${selector} {\n`;
    
    for (const [property, value] of Object.entries(properties)) {
      const important = useImportant ? ' !important' : '';
      cssRules += `  ${property}: ${value}${important};\n`;
    }
    
    cssRules += '}\n';
  }
  
  // Create and inject style element
  const style = target.doc.createElement('style');
  style.id = 'powerapps-ui-hider';
  style.type = 'text/css';
  style.innerHTML = cssRules;
  
  target.doc.head.appendChild(style);
  
  log('info', `CSS hiding injected into ${target.name}`, {
    selectors,
    rules: cssRules
  });
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Clear detection cache (useful for testing or when environment changes)
 */
export function clearDetectionCache() {
  detectionCache = null;
  cacheTimestamp = null;
  log('debug', 'Detection cache cleared');
}

/**
 * Reset removal attempt counter (useful for testing)
 */
export function resetRemovalAttempts() {
  removalAttempts = 0;
  log('debug', 'Removal attempts counter reset');
}

/**
 * Get current removal statistics
 * @returns {Object} Current statistics
 */
export function getRemovalStats() {
  return {
    attempts: removalAttempts,
    maxAttempts: MAX_REMOVAL_ATTEMPTS,
    cacheValid: detectionCache && cacheTimestamp && 
                (Date.now() - cacheTimestamp) < CACHE_DURATION
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  detectPowerAppsEnvironment,
  canAccessParentWindow,
  removeUIElements,
  applyCSSHiding,
  clearDetectionCache,
  resetRemovalAttempts,
  getRemovalStats
};
