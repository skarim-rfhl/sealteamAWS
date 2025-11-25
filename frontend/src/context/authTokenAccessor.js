/**
 * @file authTokenAccessor.js - Global token accessor for non-React code
 * @purpose Provide a way for services to access auth token without React dependencies
 * 
 * @description
 * This module provides a simple in-memory token store that can be accessed
 * from non-React code (like service classes). The AuthContext keeps this
 * in sync with React state.
 * 
 * IMPORTANT: API Gateway expects the ID token with "Bearer " prefix.
 * 
 * @usage
 * // In services (non-React code):
 * import { getAuthToken } from '../context/authTokenAccessor';
 * 
 * const token = getAuthToken();
 * if (token) {
 *   headers['Authorization'] = `Bearer ${token}`;  // API Gateway format
 * }
 * 
 * @see src/context/auth/AuthContext.jsx - React context that syncs with this
 * @see src/services/oneBankRailService.js - Service that uses this
 */

// In-memory token storage (not in localStorage/sessionStorage)
let currentToken = null;

/**
 * Set the current authentication token (ID token for API Gateway)
 * @param {string|null} token - JWT ID token or null to clear
 */
export function setAuthToken(token) {
  currentToken = token;
}

/**
 * Clear the current authentication token
 */
export function clearAuthToken() {
  currentToken = null;
}

/**
 * Get the current authentication token (ID token)
 * @returns {string|null} Current ID token or null if not authenticated
 */
export function getAuthToken() {
  return currentToken;
}

/**
 * Get API token from OIDC user object (extracts ID token)
 * @param {any} user - OIDC user object from react-oidc-context
 * @returns {string|null} ID token or null
 */
export function getApiToken(user) {
  return user?.id_token ?? null;
}

