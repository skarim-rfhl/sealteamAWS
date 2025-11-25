/**
 * @file PowerAppsIntegration.js - Power Apps Environment Integration Service
 * @purpose Provide seamless integration with Power Apps / Dataverse environments
 * 
 * @description
 * This service handles the complete integration lifecycle for Power Apps environments,
 * including environment detection, UI removal, monitoring, and performance optimization.
 * It orchestrates the Power Apps integration process following the configured strategy
 * and ensures a clean, full-screen experience for embedded React applications.
 * 
 * Key capabilities:
 * - Environment detection and validation
 * - Configurable UI removal strategy (immediate, delayed, continuous)
 * - Performance optimization (debouncing, caching, lazy loading)
 * - Security handling (cross-origin restrictions, graceful fallbacks)
 * - Event-driven monitoring (DOM changes, user interactions)
 * - Comprehensive logging and debugging
 * - Integration with existing app initialization flow
 * 
 * @component PowerAppsIntegration
 * @dependencies
 * - React (useState, useEffect, useCallback, useRef)
 * - powerAppsUI utilities (detection, removal, monitoring)
 * - config (powerApps configuration settings)
 * - CentralizedDataManager (app initialization coordination)
 * 
 * @props
 * - onIntegrationComplete {Function}: Callback when integration completes
 * - onError {Function}: Callback for integration errors
 * - config {Object}: Override configuration (optional)
 * 
 * @state
 * - isPowerApps {boolean}: Whether running in Power Apps environment
 * - integrationStatus {string}: Current integration status
 * - removalStats {Object}: Statistics about UI removal operations
 * - errors {Array}: Array of integration errors
 * 
 * @features
 * - Automatic environment detection on service initialization
 * - Configurable execution strategy (immediate, delayed, continuous)
 * - Event-driven UI removal (DOM changes, user interactions)
 * - Performance monitoring and optimization
 * - Graceful error handling and recovery
 * - Integration with app lifecycle (initialization, cleanup)
 * 
 * @example
 * // Basic usage in AppContext
 * import { PowerAppsIntegration } from './services';
 * 
 * const integration = new PowerAppsIntegration({
 *   onIntegrationComplete: (result) => {
 *     console.log('Power Apps integration complete:', result);
 *   },
 *   onError: (error) => {
 *     console.error('Integration error:', error);
 *   }
 * });
 * 
 * // Initialize integration
 * await integration.initialize();
 * 
 * @see docs/guides/technical/power-apps-integration.md
 * @see src/utils/powerAppsUI.js
 * @see configs/app.config.js (powerApps section)
 * @see src/context/AppContext.jsx
 * 
 * @author AI Assistant
 * @version 1.0.0
 * @since 1.0.255
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  detectPowerAppsEnvironment, 
  canAccessParentWindow, 
  removeUIElements,
  applyCSSHiding,
  clearDetectionCache,
  resetRemovalAttempts,
  getRemovalStats
} from '../utils/powerAppsUI.js';
import config from '../../configs/index.js';

// ============================================================================
// CONSTANTS AND TYPES
// ============================================================================

const INTEGRATION_STATUS = {
  IDLE: 'idle',
  DETECTING: 'detecting',
  REMOVING: 'removing',
  MONITORING: 'monitoring',
  COMPLETE: 'complete',
  ERROR: 'error'
};

const DEFAULT_CONFIG = {
  enabled: true,
  executionStrategy: {
    immediate: true,
    delays: [500, 1000, 2000, 5000],
    continuous: 10000,
    onInteraction: {
      enabled: true,
      events: ['click', 'keydown', 'scroll'],
      delay: 100
    }
  },
  logging: {
    enabled: true,
    level: 'info'
  }
};

// ============================================================================
// POWER APPS INTEGRATION SERVICE CLASS
// ============================================================================

/**
 * PowerAppsIntegration - Main service class for Power Apps environment integration
 * 
 * @class PowerAppsIntegration
 * @description Orchestrates the complete Power Apps integration process
 */
export class PowerAppsIntegration {
  constructor(options = {}) {
    // Configuration
    this.config = { ...DEFAULT_CONFIG, ...config.powerApps, ...options.config };
    this.onIntegrationComplete = options.onIntegrationComplete || (() => {});
    this.onError = options.onError || (() => {});
    
    // State
    this.isPowerApps = false;
    this.integrationStatus = INTEGRATION_STATUS.IDLE;
    this.removalStats = {};
    this.errors = [];
    this.initialized = false;
    
    // Monitoring and cleanup
    this.intervals = new Set();
    this.timeouts = new Set();
    this.eventListeners = new Map();
    this.mutationObserver = null;
    
    // Performance tracking
    this.startTime = null;
    this.removalAttempts = 0;
    
    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.cleanup = this.cleanup.bind(this);
    this.executeRemoval = this.executeRemoval.bind(this);
    this.startMonitoring = this.startMonitoring.bind(this);
    this.stopMonitoring = this.stopMonitoring.bind(this);
  }
  
  /**
   * Initialize the Power Apps integration process
   * @async
   * @returns {Promise<Object>} Integration result
   * 
   * @description
   * Performs the complete Power Apps integration process:
   * 1. Environment detection
   * 2. UI removal (immediate + delayed)
   * 3. Continuous monitoring setup
   * 4. Event-driven removal setup
   * 
   * @example
   * const integration = new PowerAppsIntegration();
   * const result = await integration.initialize();
   * console.log('Integration result:', result);
   */
  async initialize() {
    if (this.initialized) {
      console.warn('[FIX] PowerApps Integration: Already initialized');
      return this.getStatus();
    }
    
    this.startTime = Date.now();
    this.integrationStatus = INTEGRATION_STATUS.DETECTING;
    
    try {
      
      // Step 1: Environment Detection
      const detectionResult = await this.detectEnvironment();
      
      if (!detectionResult.isPowerApps) {
        this.integrationStatus = INTEGRATION_STATUS.COMPLETE;
        this.initialized = true;
        return this.getStatus();
      }
      
      this.isPowerApps = true;
      
      // Step 2: Immediate UI Removal
      if (this.config.executionStrategy.immediate) {
        await this.executeRemoval('immediate');
      }
      
      // Step 3: Setup Delayed Removal
      if (this.config.executionStrategy.delays?.length > 0) {
        this.scheduleDelayedRemoval();
      }
      
      // Step 4: Setup Continuous Monitoring
      if (this.config.executionStrategy.continuous > 0) {
        this.startContinuousMonitoring();
      }
      
      // Step 5: Setup Event-Driven Removal
      if (this.config.executionStrategy.onInteraction?.enabled) {
        this.setupEventDrivenRemoval();
      }
      
      // Step 6: Setup DOM Monitoring
      if (this.config.executionStrategy.domMonitoring?.enabled) {
        this.setupDOMMonitoring();
      }
      
      this.integrationStatus = INTEGRATION_STATUS.COMPLETE;
      this.initialized = true;
      
      const duration = Date.now() - this.startTime;
      
      // Trigger completion callback
      this.onIntegrationComplete(this.getStatus());
      
      return this.getStatus();
      
    } catch (error) {
      this.integrationStatus = INTEGRATION_STATUS.ERROR;
      this.errors.push(error);
      console.error('[FIX] PowerApps Integration: Initialization failed', error);
      
      this.onError(error);
      throw error;
    }
  }
  
  /**
   * Detect Power Apps environment
   * @private
   * @async
   * @returns {Promise<Object>} Detection result
   */
  async detectEnvironment() {
    try {
      const result = await detectPowerAppsEnvironment();
      return result;
    } catch (error) {
      console.error('[FIX] PowerApps Integration: Environment detection failed', error);
      throw error;
    }
  }
  
  /**
   * Execute UI removal operation
   * @async
   * @param {string} trigger - What triggered the removal (immediate, delayed, continuous, interaction)
   * @returns {Promise<Object>} Removal result
   */
  async executeRemoval(trigger = 'manual') {
    if (!this.isPowerApps) {
      return { removedCount: 0, trigger, skipped: true };
    }
    
    try {
      
      // Get all removal targets from config
      const allSelectors = this.getAllRemovalSelectors();
      
      if (allSelectors.length === 0) {
        return { removedCount: 0, trigger, skipped: true };
      }
      
      // Execute removal
      const result = await removeUIElements(allSelectors);
      
      // Update stats
      this.removalAttempts++;
      this.removalStats = {
        ...this.removalStats,
        totalAttempts: this.removalAttempts,
        lastRemoval: {
          trigger,
          timestamp: Date.now(),
          removedCount: result.removedCount,
          usedFallback: result.usedFallback
        }
      };
      
      return { ...result, trigger };
      
    } catch (error) {
      console.error(`[FIX] PowerApps Integration: Removal failed (${trigger})`, error);
      this.errors.push({ trigger, error, timestamp: Date.now() });
      throw error;
    }
  }
  
  /**
   * Get all removal selectors from configuration
   * @private
   * @returns {Array<string>} Array of CSS selectors
   */
  getAllRemovalSelectors() {
    const targets = this.config.removalTargets || {};
    const selectors = [];
    
    // Collect selectors from all target categories
    Object.values(targets).forEach(category => {
      if (Array.isArray(category)) {
        category.forEach(target => {
          if (target.selectors) {
            selectors.push(...target.selectors);
          }
        });
      }
    });
    
    return [...new Set(selectors)]; // Remove duplicates
  }
  
  /**
   * Schedule delayed removal attempts
   * @private
   */
  scheduleDelayedRemoval() {
    const delays = this.config.executionStrategy.delays || [];
    
    delays.forEach(delay => {
      const timeoutId = setTimeout(async () => {
        await this.executeRemoval('delayed');
      }, delay);
      
      this.timeouts.add(timeoutId);
    });
    
  }
  
  /**
   * Start continuous monitoring for UI elements
   * @private
   */
  startContinuousMonitoring() {
    const interval = this.config.executionStrategy.continuous;
    
    if (interval <= 0) {
      return;
    }
    
    const intervalId = setInterval(async () => {
      await this.executeRemoval('continuous');
    }, interval);
    
    this.intervals.add(intervalId);
  }
  
  /**
   * Setup event-driven removal on user interactions
   * @private
   */
  setupEventDrivenRemoval() {
    const events = this.config.executionStrategy.onInteraction?.events || ['click'];
    const delay = this.config.executionStrategy.onInteraction?.delay || 100;
    
    events.forEach(eventType => {
      const handler = (event) => {
        setTimeout(async () => {
          await this.executeRemoval('interaction');
        }, delay);
      };
      
      document.addEventListener(eventType, handler, { passive: true });
      this.eventListeners.set(eventType, handler);
    });
    
  }
  
  /**
   * Setup DOM mutation monitoring
   * @private
   */
  setupDOMMonitoring() {
    if (!window.MutationObserver) {
      console.warn('[FIX] PowerApps Integration: MutationObserver not supported');
      return;
    }
    
    const options = this.config.executionStrategy.domMonitoring?.observerOptions || {
      childList: true,
      subtree: true,
      attributes: false
    };
    
    this.mutationObserver = new MutationObserver(async (mutations) => {
      // Check if any mutations are related to Power Apps UI
      const hasPowerAppsMutations = mutations.some(mutation => {
        const target = mutation.target;
        const selectors = this.getAllRemovalSelectors();
        
        return selectors.some(selector => {
          try {
            return target.matches && target.matches(selector);
          } catch (e) {
            return false;
          }
        });
      });
      
      if (hasPowerAppsMutations) {
        await this.executeRemoval('dom_change');
      }
    });
    
    // Observe both current and parent documents
    this.mutationObserver.observe(document, options);
    
    if (canAccessParentWindow()) {
      try {
        this.mutationObserver.observe(window.parent.document, options);
      } catch (e) {
        console.debug('[FIX] PowerApps Integration: Cannot observe parent document');
      }
    }
    
  }
  
  /**
   * Start monitoring (alias for compatibility)
   * @deprecated Use initialize() instead
   */
  startMonitoring() {
    console.warn('[FIX] PowerApps Integration: startMonitoring() is deprecated, use initialize() instead');
    return this.initialize();
  }
  
  /**
   * Stop all monitoring and cleanup resources
   */
  stopMonitoring() {
    
    // Clear intervals
    this.intervals.forEach(id => clearInterval(id));
    this.intervals.clear();
    
    // Clear timeouts
    this.timeouts.forEach(id => clearTimeout(id));
    this.timeouts.clear();
    
    // Remove event listeners
    this.eventListeners.forEach((handler, eventType) => {
      document.removeEventListener(eventType, handler);
    });
    this.eventListeners.clear();
    
    // Disconnect mutation observer
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
    
  }
  
  /**
   * Cleanup all resources (alias for stopMonitoring)
   */
  cleanup() {
    this.stopMonitoring();
  }
  
  /**
   * Get current integration status
   * @returns {Object} Current status and statistics
   */
  getStatus() {
    return {
      isPowerApps: this.isPowerApps,
      status: this.integrationStatus,
      initialized: this.initialized,
      removalStats: this.removalStats,
      errors: this.errors,
      config: this.config,
      runtime: this.startTime ? Date.now() - this.startTime : 0
    };
  }
  
  /**
   * Force a UI removal operation
   * @async
   * @returns {Promise<Object>} Removal result
   */
  async forceRemoval() {
    return await this.executeRemoval('force');
  }
  
  /**
   * Reset integration state (useful for testing)
   */
  reset() {
    this.stopMonitoring();
    this.isPowerApps = false;
    this.integrationStatus = INTEGRATION_STATUS.IDLE;
    this.removalStats = {};
    this.errors = [];
    this.initialized = false;
    this.removalAttempts = 0;
    clearDetectionCache();
    resetRemovalAttempts();
  }
}

// ============================================================================
// REACT HOOK FOR POWER APPS INTEGRATION
// ============================================================================

/**
 * React hook for Power Apps integration
 * @param {Object} options - Integration options
 * @returns {Object} Integration state and methods
 * 
 * @description
 * Provides a React hook interface for Power Apps integration,
 * managing state and lifecycle within React components.
 * 
 * @example
 * function App() {
 *   const { isPowerApps, initialize, cleanup } = usePowerAppsIntegration();
 *   
 *   useEffect(() => {
 *     initialize();
 *     return cleanup;
 *   }, []);
 *   
 *   return <div>{isPowerApps ? 'Power Apps Mode' : 'Standalone Mode'}</div>;
 * }
 */
export function usePowerAppsIntegration(options = {}) {
  const [isPowerApps, setIsPowerApps] = useState(false);
  const [integrationStatus, setIntegrationStatus] = useState(INTEGRATION_STATUS.IDLE);
  const [removalStats, setRemovalStats] = useState({});
  const [errors, setErrors] = useState([]);
  const [initialized, setInitialized] = useState(false);
  
  const integrationRef = useRef(null);
  
  // Initialize integration
  const initialize = useCallback(async () => {
    if (integrationRef.current) {
      await integrationRef.current.initialize();
      return;
    }
    
    const integration = new PowerAppsIntegration({
      ...options,
      onIntegrationComplete: (status) => {
        setIsPowerApps(status.isPowerApps);
        setIntegrationStatus(status.status);
        setRemovalStats(status.removalStats);
        setErrors(status.errors);
        setInitialized(status.initialized);
        
        if (options.onIntegrationComplete) {
          options.onIntegrationComplete(status);
        }
      },
      onError: (error) => {
        setErrors(prev => [...prev, error]);
        setIntegrationStatus(INTEGRATION_STATUS.ERROR);
        
        if (options.onError) {
          options.onError(error);
        }
      }
    });
    
    integrationRef.current = integration;
    
    try {
      const result = await integration.initialize();
      setIsPowerApps(result.isPowerApps);
      setIntegrationStatus(result.status);
      setRemovalStats(result.removalStats);
      setErrors(result.errors);
      setInitialized(result.initialized);
      
      return result;
    } catch (error) {
      setErrors(prev => [...prev, error]);
      setIntegrationStatus(INTEGRATION_STATUS.ERROR);
      throw error;
    }
  }, [options]);
  
  // Force removal
  const forceRemoval = useCallback(async () => {
    if (integrationRef.current) {
      return await integrationRef.current.forceRemoval();
    }
    return { removedCount: 0, skipped: true };
  }, []);
  
  // Cleanup
  const cleanup = useCallback(() => {
    if (integrationRef.current) {
      integrationRef.current.cleanup();
    }
  }, []);
  
  // Reset
  const reset = useCallback(() => {
    if (integrationRef.current) {
      integrationRef.current.reset();
    }
    setIsPowerApps(false);
    setIntegrationStatus(INTEGRATION_STATUS.IDLE);
    setRemovalStats({});
    setErrors([]);
    setInitialized(false);
  }, []);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);
  
  return {
    // State
    isPowerApps,
    integrationStatus,
    removalStats,
    errors,
    initialized,
    
    // Methods
    initialize,
    forceRemoval,
    cleanup,
    reset,
    
    // Status helpers
    isComplete: integrationStatus === INTEGRATION_STATUS.COMPLETE,
    hasError: integrationStatus === INTEGRATION_STATUS.ERROR,
    isDetecting: integrationStatus === INTEGRATION_STATUS.DETECTING,
    isRemoving: integrationStatus === INTEGRATION_STATUS.REMOVING
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

export default PowerAppsIntegration;
