/**
 * @file oneBankRailService.js - One Bank Rail REST API Service
 * @purpose Centralized REST API client for One Bank Rail backend endpoints
 * 
 * @description
 * Service for interacting with One Bank Rail backend API:
 * - Create transfers (POST /transfers)
 * - Get transfer by ID (GET /transfers/{id})
 * - Get metrics summary (GET /metrics/summary)
 * - Run reconciliation (POST /reconciliation/run)
 * 
 * Uses VITE_ONEBANK_API_BASE_URL environment variable for base URL.
 * Automatically includes Bearer token in Authorization header if available.
 * Handles all error codes with meaningful error messages.
 * 
 * @dependencies
 * - fetch API (native browser API)
 * - VITE_ONEBANK_API_BASE_URL environment variable
 * - authTokenAccessor for Bearer token
 * 
 * @see API_EXAMPLES.md for request/response formats
 * @see src/context/authTokenAccessor.js - Token accessor
 */

// ============================================================================
// IMPORTS
// ============================================================================

import { getAuthToken } from "../context/authTokenAccessor";

// ============================================================================
// CONSTANTS
// ============================================================================

const isDev = import.meta.env.DEV;

// Use VITE_API_BASE_URL if provided, otherwise fallback to proxy in dev or direct URL in prod
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ? import.meta.env.VITE_API_BASE_URL
  : (isDev
    ? '/one-bank/api' // DEV → Vite proxy
    : 'https://05c3z52cid.execute-api.us-east-1.amazonaws.com/prod'); // PROD → direct API

console.log('[oneBankRailService] API_BASE_URL:', API_BASE_URL, '(DEV:', isDev, ', VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL || 'not set', ')');

// ============================================================================
// ERROR CLASSES
// ============================================================================

/**
 * Base error class for One Bank Rail API errors
 */
class OneBankRailError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'OneBankRailError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Validation error (400)
 */
class ValidationError extends OneBankRailError {
  constructor(message, data = null) {
    super(message, 400, data);
    this.name = 'ValidationError';
  }
}

/**
 * Compliance block error (403)
 */
class ComplianceBlockError extends OneBankRailError {
  constructor(message, blockedRules = [], data = null) {
    super(message, 403, data);
    this.name = 'ComplianceBlockError';
    this.blockedRules = blockedRules;
  }
}

/**
 * Not found error (404)
 */
class NotFoundError extends OneBankRailError {
  constructor(message, data = null) {
    super(message, 404, data);
    this.name = 'NotFoundError';
  }
}

/**
 * Idempotency violation error (409)
 */
class IdempotencyError extends OneBankRailError {
  constructor(message, data = null) {
    super(message, 409, data);
    this.name = 'IdempotencyError';
  }
}

/**
 * Processing error (422)
 */
class ProcessingError extends OneBankRailError {
  constructor(message, data = null) {
    super(message, 422, data);
    this.name = 'ProcessingError';
  }
}

/**
 * Server error (500)
 */
class ServerError extends OneBankRailError {
  constructor(message, data = null) {
    super(message, 500, data);
    this.name = 'ServerError';
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Parse error response and throw appropriate error
 * @param {Response} response - Fetch response object
 * @param {Object} errorData - Already parsed error data
 * @returns {never} Always throws an error
 */
function handleErrorResponse(response, errorData = null) {
  if (!errorData) {
    errorData = { error: 'Unknown error', message: response.statusText };
  }

  const errorMessage = errorData.message || errorData.error || `HTTP ${response.status} ${response.statusText}`;
  
  switch (response.status) {
    case 400:
      throw new ValidationError(errorMessage, errorData);
    
    case 403:
      const blockedRules = errorData.blockedRules || [];
      throw new ComplianceBlockError(errorMessage, blockedRules, errorData);
    
    case 404:
      throw new NotFoundError(errorMessage, errorData);
    
    case 409:
      throw new IdempotencyError(errorMessage, errorData);
    
    case 422:
      throw new ProcessingError(errorMessage, errorData);
    
    case 500:
    default:
      throw new ServerError(errorMessage, errorData);
  }
}

/**
 * Make API request with error handling
 * Automatically includes Bearer token from authTokenAccessor if available
 * @param {string} path - API endpoint path (relative to base URL)
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Parsed JSON response
 */
async function apiRequest(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  
  // Get ID token from global accessor (automatically included if available)
  const token = getAuthToken();
  
  // Build headers: ID token with Bearer prefix (if available), API key (if configured), then custom headers
  // Note: API Gateway expects "Bearer <ID_TOKEN>" format (exactly like curl)
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    // Add ID token with Bearer prefix if available (API Gateway format)
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    // Add API key if configured (for API Gateway)
    ...(import.meta.env.VITE_ONEBANK_API_KEY
      ? { 'x-api-key': import.meta.env.VITE_ONEBANK_API_KEY }
      : {}),
    // Custom headers override defaults
    ...options.headers,
  };

  // Stringify body if it's an object
  const body = options.body && typeof options.body === 'object'
    ? JSON.stringify(options.body)
    : options.body;

  // Build fetch options: method, headers, body (and any other options like signal, etc.)
  const fetchOptions = {
    method: options.method || 'GET',
    headers,
    ...(body ? { body } : {}),
    // Preserve other options like signal for abort controllers
    ...(options.signal ? { signal: options.signal } : {}),
  };

  const res = await fetch(url, fetchOptions);

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    console.error('[oneBankRailService] Non-JSON response:', text);
    throw new Error('Invalid JSON response from API');
  }

  if (!res.ok) {
    console.error('[oneBankRailService] API error:', res.status, data);
    // Use existing error handling for specific status codes
    handleErrorResponse(res, data);
  }

  return data;
}

// ============================================================================
// SERVICE CLASS
// ============================================================================

/**
 * One Bank Rail API Service
 */
class OneBankRailService {
  /**
   * Create a new transfer
   * Bearer token is automatically included from authTokenAccessor
   * Automatically retries once on 500/502/503 errors with the same payload + idempotencyKey
   * @param {Object} data - Transfer data
   * @param {string} data.clientReference - Client reference ID
   * @param {string} data.idempotencyKey - Idempotency key
   * @param {string} data.fromTerritory - Source territory (e.g., "US")
   * @param {string} data.toTerritory - Target territory (e.g., "GB")
   * @param {string} data.sourceCurrency - Source currency (e.g., "USD")
   * @param {string} data.targetCurrency - Target currency (e.g., "GBP")
   * @param {string} data.sourceAmount - Source amount as string (e.g., "1000.00")
   * @param {Object} options - Options
   * @param {boolean} options.retryOn500 - Whether to retry on 500 errors (default: true)
   * @returns {Promise<Object>} Transfer object
   * @throws {ValidationError} 400 - Validation failed
   * @throws {ComplianceBlockError} 403 - Transfer blocked by compliance
   * @throws {IdempotencyError} 409 - Idempotency violation
   * @throws {ProcessingError} 422 - Processing failed
   * @throws {ServerError} 500 - Server error (after retry)
   */
  async createTransfer(data, options = { retryOn500: true }) {
    // Ensure sourceAmount is a number, not a string
    const payload = {
      ...data,
      sourceAmount: typeof data.sourceAmount === 'string' 
        ? parseFloat(data.sourceAmount) 
        : data.sourceAmount
    };

    const start = performance.now();
    let attempt = 1;

    while (true) {
      try {
        const response = await apiRequest('/transfers', {
          method: 'POST',
          body: payload,
        });

        const latency = performance.now() - start;
        console.log(
          '[createTransfer] OK',
          { latency: `${latency.toFixed(1)}ms`, attempt }
        );

        // Response shape: { transferId, status, idempotencyKey, traceId, createdAt }
        return response;
      } catch (err) {
        const status = err?.status ?? 500;

        console.warn('[createTransfer] error', {
          attempt,
          status,
          message: err?.message,
          traceId: err?.data?.traceId,
        });

        const canRetry =
          options.retryOn500 &&
          attempt === 1 &&
          (status === 500 || status === 502 || status === 503);

        if (!canRetry) {
          // Surface the error to the UI
          throw err;
        }

        // One-time retry with the same payload + idempotencyKey
        attempt++;
        console.warn(
          '[createTransfer] Retrying once after 5xx with same idempotencyKey…'
        );
        // Loop will run once more
      }
    }
  }

  /**
   * Get transfer by ID
   * Bearer token is automatically included from authTokenAccessor
   * @param {string} id - Transfer ID (UUID)
   * @returns {Promise<Object>} Object with transfer and ledgerEntries
   * @returns {Object} transfer - Transfer object
   * @returns {Array} ledgerEntries - Array of ledger entry objects
   * @throws {NotFoundError} 404 - Transfer not found
   * @throws {ServerError} 500 - Server error
   */
  async getTransferById(id) {
    if (!id) {
      throw new ValidationError('Transfer ID is required');
    }

    const response = await apiRequest(`/transfers/${id}`, {
      method: 'GET',
    });

    // Response shape: { transfer: {...}, ledgerEntries: [...] }
    return response;
  }

  /**
   * Get metrics summary
   * Bearer token is automatically included from authTokenAccessor
   * @returns {Promise<Object>} Metrics summary object
   * @returns {number} totalTransfers - Total number of transfers
   * @returns {number} failedTransfers - Number of failed transfers
   * @returns {number} averageLatencyMs - Average latency in milliseconds
   * @returns {Object} territoryBreakdown - Territory breakdown (e.g., { "US->GB": 3 })
   * @returns {Object} currencyBreakdown - Currency breakdown (e.g., { "USD": 4 })
   * @throws {ServerError} 500 - Server error
   */
  async getMetricsSummary() {
    const response = await apiRequest('/metrics/summary', {
      method: 'GET',
    });

    // Response shape: { totalTransfers, failedTransfers, averageLatencyMs, territoryBreakdown, currencyBreakdown }
    return response;
  }

  /**
   * Run reconciliation
   * Bearer token is automatically included from authTokenAccessor
   * @returns {Promise<Object>} Reconciliation result object
   * @returns {Object} summary - Reconciliation summary
   * @returns {number} summary.totalRecords - Total records processed
   * @returns {number} summary.matched - Number of matched records
   * @returns {number} summary.mismatched - Number of mismatched records
   * @returns {string} summary.reconciledAt - Reconciliation timestamp (ISO 8601)
   * @returns {string} summary.traceId - Trace ID
   * @returns {Array} results - Array of reconciliation result objects
   * @throws {ServerError} 500 - Server error
   */
  async runReconciliation() {
    const response = await apiRequest('/reconciliation/run', {
      method: 'POST',
    });

    // Response shape: { summary: {...}, results: [...] }
    return response;
  }
}

// ============================================================================
// EXPORT
// ============================================================================

// Export singleton instance
const oneBankRailService = new OneBankRailService();

export default oneBankRailService;

// Export error classes for use in components
export {
  OneBankRailError,
  ValidationError,
  ComplianceBlockError,
  NotFoundError,
  IdempotencyError,
  ProcessingError,
  ServerError,
};

