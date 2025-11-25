/**
 * @file powerApps.js - Power Apps integration configuration
 * @purpose Configure Power Apps / Dataverse environment integration
 * 
 * Handles UI removal, environment detection, and seamless embedding
 */

export default {
  // Enable Power Apps UI removal functionality
  enabled: true,
  
  // Environment detection settings
  environment: {
    // Check for Power Apps indicators
    detectIndicators: [
      'window.parent !== window',           // Running in iframe
      'window.parent.Xrm',                  // Power Apps Xrm object
      'window.parent.document.getElementById("topBar")', // Power Apps top bar
      'window.location.href.includes("dynamics.com")'    // Dataverse URL
    ],
    // User agent patterns that indicate Power Apps
    userAgentPatterns: [
      /PowerApps/i,
      /Dynamics365/i,
      /Microsoft-Dynamics-CRM/i
    ]
  },
  
  // UI elements to remove from Power Apps environment
  removalTargets: {
    // Primary Power Apps navigation elements
    primary: [
      {
        name: 'PowerApps Top Bar',
        selectors: ['#topBar', '[id="topBar"]'],
        priority: 1,
        description: 'Main Power Apps top navigation bar'
      },
      {
        name: 'PowerApps Sidebar',
        selectors: [
          '#id-14',
          'div[id="id-14"]',
          'div[id="id-14"][role="presentation"]',
          'div[id="id-14"][role="presentation"].pa-bd.flexbox'
        ],
        priority: 1,
        description: 'Power Apps left sidebar navigation'
      }
    ],
    
    // Secondary Power Apps elements
    secondary: [
      {
        name: 'PowerApps Container Elements',
        selectors: [
          '.pa-bd.flexbox',
          'div[role="presentation"].pa-bd',
          '[data-control-name*="navigation"]',
          '[data-control-name*="sidebar"]'
        ],
        priority: 2,
        description: 'Power Apps container and layout elements'
      }
    ],
    
    // Power Apps branding elements (optional)
    branding: [
      {
        name: 'Power Apps Branding',
        selectors: [
          '.pa-branding',
          '.powerapps-logo',
          '[data-testid*="powerapps"]'
        ],
        priority: 3,
        description: 'Power Apps branding and logo elements'
      }
    ]
  },
  
  // Execution strategy for UI removal
  executionStrategy: {
    // Immediate removal on page load
    immediate: true,
    
    // Delayed removal attempts (in milliseconds)
    delays: [500, 1000, 2000, 5000],
    
    // Continuous monitoring interval (in milliseconds)
    // Set to 0 to disable continuous monitoring
    continuous: 10000,
    
    // Remove UI on user interactions
    onInteraction: {
      enabled: true,
      events: ['click', 'keydown', 'scroll'],
      delay: 100  // Delay after interaction (in milliseconds)
    },
    
    // DOM change monitoring
    domMonitoring: {
      enabled: true,
      observerOptions: {
        childList: true,
        subtree: true,
        attributes: false
      }
    }
  },
  
  // Fallback CSS hiding strategy
  fallbackCSS: {
    enabled: true,
    // CSS properties to apply for hiding
    properties: {
      display: 'none',
      visibility: 'hidden',
      opacity: '0',
      height: '0',
      width: '0',
      position: 'absolute',
      left: '-9999px',
      top: '-9999px',
      zIndex: '-1'
    },
    // Use !important to override Power Apps styles
    useImportant: true
  },
  
  // Logging and debugging
  logging: {
    enabled: true,
    level: 'info',  // 'debug', 'info', 'warn', 'error'
    prefix: '🔧 PowerApps Integration:',
    includeTimestamps: true,
    logRemovals: true,
    logErrors: true
  },
  
  // Performance optimization
  performance: {
    // Debounce rapid removal attempts
    debounceMs: 100,
    // Maximum removal attempts per session
    maxAttempts: 50,
    // Cache detection results
    cacheDetection: true,
    // Lazy load removal logic
    lazyLoad: false
  },
  
  // Security and compatibility
  security: {
    // Respect cross-origin restrictions
    respectCrossOrigin: true,
    // Fallback gracefully on access denied
    gracefulFallback: true,
    // Validate parent window access
    validateParentAccess: true
  }
};

