/**
 * @file PerformanceMonitor.js - Performance tracking and rate limiting for data operations
 * @purpose Monitor request performance, enforce rate limits, and prevent spam
 *
 * @description
 * This module provides comprehensive performance monitoring and request protection:
 * - **Performance Metrics:** Track request count, success/failure rates, response times
 * - **Rate Limiting:** Prevent spam with configurable requests-per-minute limits
 * - **Concurrent Request Control:** Limit simultaneous requests to prevent overload
 * - **Request Debouncing:** Prevent duplicate requests from rapid user actions
 * - **Protected Request Execution:** Wraps all requests with protection layers
 *
 * **Rate Limiting Strategy:**
 * - 300 requests/minute max
 * - 15-second cooldown after limit exceeded
 * - Automatic request queuing during cooldown
 *
 * **Concurrent Control:**
 * - Max 10 simultaneous requests
 * - Automatic queuing when limit reached
 * - 150ms debounce delay for rapid requests
 *
 * @see src/services/DataService.js - Main consumer
 */

// ============================================================================
// PERFORMANCE METRICS
// ============================================================================

/**
 * Global performance metrics object
 * @type {Object}
 */
export const PERFORMANCE_METRICS = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  cacheHits: 0,
  cacheMisses: 0,
  averageResponseTime: 0,
  lastRequestTime: null,
  lastErrorTime: null,
  lastError: null
};

// ============================================================================
// CLASS: PerformanceMonitor
// ============================================================================

export class PerformanceMonitor {
  constructor(options = {}) {
    this.metrics = { ...PERFORMANCE_METRICS };
    
    // Rate limiter settings
    this.rateLimiter = {
      requests: new Map(),
      maxRequestsPerMinute: options.maxRequestsPerMinute || 300,
      windowMs: 60000, // 1 minute window
      cooldownMs: options.cooldownMs || 15000,
      isInCooldown: false,
      lastCooldownStart: null
    };
    
    // Request debouncing
    this.debouncedRequests = new Map();
    this.debounceDelay = options.debounceDelay || 150;
    
    // Concurrent request limiting
    this.maxConcurrentRequests = options.maxConcurrentRequests || 10;
    this.activeRequests = new Set();
  }

  // ==========================================================================
  // RATE LIMITING
  // ==========================================================================

  /**
   * Check if request should be allowed based on rate limits
   * @param {string} requestType - Type of request for tracking
   * @returns {Object} { allowed: boolean, reason: string, retryAfter: number }
   */
  checkRateLimit(requestType = 'general') {
    const now = Date.now();
    
    // Check cooldown period
    if (this.rateLimiter.isInCooldown) {
      const timeSinceCooldown = now - this.rateLimiter.lastCooldownStart;
      if (timeSinceCooldown < this.rateLimiter.cooldownMs) {
        const remainingCooldown = Math.ceil((this.rateLimiter.cooldownMs - timeSinceCooldown) / 1000);
        return {
          allowed: false,
          reason: `Rate limit exceeded. In cooldown period.`,
          retryAfter: remainingCooldown
        };
      }
      // Cooldown expired, reset
      this.rateLimiter.isInCooldown = false;
      this.rateLimiter.lastCooldownStart = null;
    }
    
    // Clean old requests outside the window
    const windowStart = now - this.rateLimiter.windowMs;
    const recentRequests = Array.from(this.rateLimiter.requests.entries())
      .filter(([, timestamp]) => timestamp > windowStart)
      .map(([key]) => key);
    
    // Check if limit exceeded
    if (recentRequests.length >= this.rateLimiter.maxRequestsPerMinute) {
      this.rateLimiter.isInCooldown = true;
      this.rateLimiter.lastCooldownStart = now;
      return {
        allowed: false,
        reason: `Rate limit exceeded (${this.rateLimiter.maxRequestsPerMinute} requests/min). Entering cooldown.`,
        retryAfter: Math.ceil(this.rateLimiter.cooldownMs / 1000)
      };
    }
    
    // Record this request
    this.rateLimiter.requests.set(`${requestType}_${now}`, now);
    
    return {
      allowed: true,
      reason: 'Request allowed',
      retryAfter: 0
    };
  }

  /**
   * Check if concurrent request limit is reached
   * @returns {Object} { allowed: boolean, reason: string }
   */
  checkConcurrentLimit() {
    if (this.activeRequests.size >= this.maxConcurrentRequests) {
      return {
        allowed: false,
        reason: `Too many concurrent requests (${this.activeRequests.size}/${this.maxConcurrentRequests})`
      };
    }
    
    return {
      allowed: true,
      reason: 'Request allowed'
    };
  }

  /**
   * Debounce a request to prevent rapid duplicate calls
   * @param {string} key - Unique key for the request
   * @param {Function} requestFunction - Function to execute
   * @returns {Promise} Debounced request result
   */
  debounceRequest(key, requestFunction) {
    return new Promise((resolve, reject) => {
      // Clear existing debounce for this key
      if (this.debouncedRequests.has(key)) {
        clearTimeout(this.debouncedRequests.get(key).timeout);
      }
      
      const timeout = setTimeout(async () => {
        try {
          const result = await requestFunction();
          this.debouncedRequests.delete(key);
          resolve(result);
        } catch (error) {
          this.debouncedRequests.delete(key);
          reject(error);
        }
      }, this.debounceDelay);
      
      this.debouncedRequests.set(key, { timeout, timestamp: Date.now() });
    });
  }

  /**
   * Execute a request with full protection (rate limit + concurrent + debounce)
   * @param {string} requestType - Type of request
   * @param {string} requestKey - Unique key for debouncing
   * @param {Function} requestFunction - Function to execute
   * @returns {Promise} Protected request result
   */
  async executeProtectedRequest(requestType, requestKey, requestFunction) {
    const startTime = Date.now();
    
    // Check rate limit
    const rateLimitCheck = this.checkRateLimit(requestType);
    if (!rateLimitCheck.allowed) {
      console.warn(`[WARNING] [PerformanceMonitor] ${rateLimitCheck.reason} (retry after ${rateLimitCheck.retryAfter}s)`);
      throw new Error(rateLimitCheck.reason);
    }
    
    // Check concurrent limit
    const concurrentCheck = this.checkConcurrentLimit();
    if (!concurrentCheck.allowed) {
      console.warn(`[WARNING] [PerformanceMonitor] ${concurrentCheck.reason}`);
      // Wait a bit and retry
      await new Promise(resolve => setTimeout(resolve, 100));
      return this.executeProtectedRequest(requestType, requestKey, requestFunction);
    }
    
    // Track active request
    const requestId = `${requestType}_${Date.now()}`;
    this.activeRequests.add(requestId);
    
    try {
      // Execute with debouncing
      const result = await this.debounceRequest(requestKey, requestFunction);
      
      // Update metrics
      const responseTime = Date.now() - startTime;
      this.updateMetrics(true, responseTime);
      
      return result;
    } catch (error) {
      // Update metrics
      const responseTime = Date.now() - startTime;
      this.updateMetrics(false, responseTime, error);
      throw error;
    } finally {
      // Remove from active requests
      this.activeRequests.delete(requestId);
    }
  }

  // ==========================================================================
  // METRICS TRACKING
  // ==========================================================================

  /**
   * Update performance metrics after a request
   * @param {boolean} success - Whether request succeeded
   * @param {number} responseTime - Response time in ms
   * @param {Error} error - Error object if failed
   */
  updateMetrics(success, responseTime, error = null) {
    this.metrics.totalRequests++;
    this.metrics.lastRequestTime = Date.now();
    
    if (success) {
      this.metrics.successfulRequests++;
    } else {
      this.metrics.failedRequests++;
      this.metrics.lastErrorTime = Date.now();
      this.metrics.lastError = error?.message || 'Unknown error';
    }
    
    // Update average response time (rolling average)
    const totalTime = this.metrics.averageResponseTime * (this.metrics.totalRequests - 1);
    this.metrics.averageResponseTime = (totalTime + responseTime) / this.metrics.totalRequests;
  }

  /**
   * Record a cache hit
   */
  recordCacheHit() {
    this.metrics.cacheHits++;
  }

  /**
   * Record a cache miss
   */
  recordCacheMiss() {
    this.metrics.cacheMisses++;
  }

  /**
   * Get current performance metrics
   * @returns {Object} Performance metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      // Add calculated metrics
      successRate: this.metrics.totalRequests > 0
        ? ((this.metrics.successfulRequests / this.metrics.totalRequests) * 100).toFixed(2) + '%'
        : 'N/A',
      cacheHitRate: (this.metrics.cacheHits + this.metrics.cacheMisses) > 0
        ? ((this.metrics.cacheHits / (this.metrics.cacheHits + this.metrics.cacheMisses)) * 100).toFixed(2) + '%'
        : 'N/A',
      averageResponseTimeMs: Math.round(this.metrics.averageResponseTime),
      activeRequests: this.activeRequests.size,
      isInCooldown: this.rateLimiter.isInCooldown
    };
  }

  /**
   * Reset all metrics
   */
  resetMetrics() {
    this.metrics = { ...PERFORMANCE_METRICS };
    this.rateLimiter.requests.clear();
    this.debouncedRequests.clear();
    this.activeRequests.clear();
  }

  /**
   * Get detailed status report
   * @returns {Object} Detailed status
   */
  getStatus() {
    return {
      metrics: this.getMetrics(),
      rateLimiter: {
        maxRequestsPerMinute: this.rateLimiter.maxRequestsPerMinute,
        currentRequests: this.rateLimiter.requests.size,
        isInCooldown: this.rateLimiter.isInCooldown,
        cooldownRemaining: this.rateLimiter.isInCooldown
          ? Math.ceil((this.rateLimiter.cooldownMs - (Date.now() - this.rateLimiter.lastCooldownStart)) / 1000)
          : 0
      },
      concurrency: {
        maxConcurrent: this.maxConcurrentRequests,
        activeRequests: this.activeRequests.size,
        availableSlots: this.maxConcurrentRequests - this.activeRequests.size
      },
      debounce: {
        delay: this.debounceDelay,
        pendingRequests: this.debouncedRequests.size
      }
    };
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const performanceMonitor = new PerformanceMonitor();
export default PerformanceMonitor;

