# Power Apps Integration Guide

## Overview

This guide covers the comprehensive Power Apps / Dataverse integration system implemented in the RFHL Portals Baseline. The system provides seamless embedding of React applications within Power Apps environments by automatically detecting and removing Power Apps UI elements to create a clean, full-screen experience.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Configuration](#configuration)
3. [Service Layer](#service-layer)
4. [Utility Functions](#utility-functions)
5. [Integration Flow](#integration-flow)
6. [Usage Examples](#usage-examples)
7. [Troubleshooting](#troubleshooting)
8. [Performance Considerations](#performance-considerations)
9. [Security Considerations](#security-considerations)
10. [Testing](#testing)

## Architecture Overview

The Power Apps integration system follows a modular, config-driven architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                    Power Apps Integration                   │
├─────────────────────────────────────────────────────────────┤
│  Configuration Layer (configs/app.config.js)               │
│  ├── Environment detection settings                         │
│  ├── UI removal targets and strategies                     │
│  ├── Performance and security options                      │
│  └── Logging and debugging configuration                   │
├─────────────────────────────────────────────────────────────┤
│  Service Layer (src/services/PowerAppsIntegration.js)      │
│  ├── Main integration orchestrator                         │
│  ├── React hook interface (usePowerAppsIntegration)        │
│  ├── Lifecycle management                                  │
│  └── Event-driven monitoring                               │
├─────────────────────────────────────────────────────────────┤
│  Utility Layer (src/utils/powerAppsUI.js)                  │
│  ├── Environment detection                                 │
│  ├── UI element removal                                    │
│  ├── Performance optimization                              │
│  └── Security handling                                     │
├─────────────────────────────────────────────────────────────┤
│  Integration Layer (src/context/AppContext.jsx)            │
│  ├── App initialization coordination                        │
│  ├── State management                                      │
│  └── Cleanup on unmount                                    │
└─────────────────────────────────────────────────────────────┘
```

### Key Components

- **PowerAppsIntegration**: Main service class that orchestrates the integration process
- **powerAppsUI**: Utility functions for detection, removal, and monitoring
- **Configuration**: Centralized settings in `configs/app.config.js`
- **AppContext Integration**: Automatic initialization during app startup

## Configuration

### Basic Configuration

The Power Apps integration is configured in `configs/app.config.js` under the `powerApps` section:

```javascript
powerApps: {
  // Enable/disable Power Apps integration
  enabled: true,
  
  // Environment detection settings
  environment: {
    detectIndicators: [
      'window.parent !== window',           // Running in iframe
      'window.parent.Xrm',                  // Power Apps Xrm object
      'window.parent.document.getElementById("topBar")', // Power Apps top bar
      'window.location.href.includes("dynamics.com")'    // Dataverse URL
    ],
    userAgentPatterns: [
      /PowerApps/i,
      /Dynamics365/i,
      /Microsoft-Dynamics-CRM/i
    ]
  },
  
  // UI elements to remove
  removalTargets: {
    primary: [
      {
        name: 'PowerApps Top Bar',
        selectors: ['#topBar', '[id="topBar"]'],
        priority: 1
      },
      {
        name: 'PowerApps Sidebar',
        selectors: ['#id-14', 'div[id="id-14"]'],
        priority: 1
      }
    ]
  },
  
  // Execution strategy
  executionStrategy: {
    immediate: true,                    // Remove immediately on load
    delays: [500, 1000, 2000, 5000],   // Additional delayed attempts
    continuous: 10000,                  // Monitor every 10 seconds
    onInteraction: {
      enabled: true,
      events: ['click', 'keydown', 'scroll'],
      delay: 100
    }
  }
}
```

### Advanced Configuration Options

#### Environment Detection

```javascript
environment: {
  // Detection indicators (evaluated as JavaScript expressions)
  detectIndicators: [
    'window.parent !== window',
    'window.parent.Xrm',
    'window.parent.document.getElementById("topBar")',
    'window.location.href.includes("dynamics.com")'
  ],
  
  // User agent patterns for additional detection
  userAgentPatterns: [
    /PowerApps/i,
    /Dynamics365/i,
    /Microsoft-Dynamics-CRM/i
  ]
}
```

#### Removal Targets

```javascript
removalTargets: {
  // Primary Power Apps elements (highest priority)
  primary: [
    {
      name: 'PowerApps Top Bar',
      selectors: ['#topBar', '[id="topBar"]'],
      priority: 1,
      description: 'Main Power Apps top navigation bar'
    }
  ],
  
  // Secondary elements (medium priority)
  secondary: [
    {
      name: 'PowerApps Container Elements',
      selectors: ['.pa-bd.flexbox', 'div[role="presentation"].pa-bd'],
      priority: 2,
      description: 'Power Apps container and layout elements'
    }
  ],
  
  // Branding elements (lowest priority)
  branding: [
    {
      name: 'Power Apps Branding',
      selectors: ['.pa-branding', '.powerapps-logo'],
      priority: 3,
      description: 'Power Apps branding and logo elements'
    }
  ]
}
```

#### Execution Strategy

```javascript
executionStrategy: {
  // Immediate removal on page load
  immediate: true,
  
  // Delayed removal attempts (milliseconds)
  delays: [500, 1000, 2000, 5000],
  
  // Continuous monitoring interval (0 = disabled)
  continuous: 10000,
  
  // Event-driven removal
  onInteraction: {
    enabled: true,
    events: ['click', 'keydown', 'scroll'],
    delay: 100  // Delay after interaction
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
}
```

#### Performance Configuration

```javascript
performance: {
  // Debounce rapid removal attempts
  debounceMs: 100,
  
  // Maximum removal attempts per session
  maxAttempts: 50,
  
  // Cache detection results
  cacheDetection: true,
  
  // Lazy load removal logic
  lazyLoad: false
}
```

#### Security Configuration

```javascript
security: {
  // Respect cross-origin restrictions
  respectCrossOrigin: true,
  
  // Fallback gracefully on access denied
  gracefulFallback: true,
  
  // Validate parent window access
  validateParentAccess: true
}
```

## Service Layer

### PowerAppsIntegration Class

The main service class that orchestrates the Power Apps integration process:

```javascript
import { PowerAppsIntegration } from '../services/PowerAppsIntegration.js';

// Create integration instance
const integration = new PowerAppsIntegration({
  onIntegrationComplete: (result) => {
    console.log('Integration complete:', result);
  },
  onError: (error) => {
    console.error('Integration error:', error);
  },
  config: {
    // Override default configuration
    enabled: true,
    executionStrategy: {
      immediate: true,
      delays: [1000, 2000]
    }
  }
});

// Initialize integration
await integration.initialize();

// Get current status
const status = integration.getStatus();

// Force UI removal
await integration.forceRemoval();

// Cleanup
integration.cleanup();
```

### React Hook Interface

Use the React hook for component-based integration:

```javascript
import { usePowerAppsIntegration } from '../services/PowerAppsIntegration.js';

function MyComponent() {
  const {
    isPowerApps,
    integrationStatus,
    initialize,
    cleanup,
    forceRemoval
  } = usePowerAppsIntegration({
    onIntegrationComplete: (result) => {
      console.log('Integration complete:', result);
    }
  });

  useEffect(() => {
    initialize();
    return cleanup;
  }, []);

  return (
    <div>
      {isPowerApps ? 'Power Apps Mode' : 'Standalone Mode'}
      <button onClick={forceRemoval}>Force UI Removal</button>
    </div>
  );
}
```

## Utility Functions

### Environment Detection

```javascript
import { detectPowerAppsEnvironment, canAccessParentWindow } from '../utils/powerAppsUI.js';

// Detect Power Apps environment
const result = await detectPowerAppsEnvironment();
console.log('Detection result:', result);
// {
//   isPowerApps: true,
//   indicators: ['iframe_detected', 'xrm_object_present'],
//   confidence: 0.7,
//   environment: 'powerapps'
// }

// Check parent window access
const canAccess = canAccessParentWindow();
console.log('Can access parent:', canAccess);
```

### UI Element Removal

```javascript
import { removeUIElements, applyCSSHiding } from '../utils/powerAppsUI.js';

// Remove specific elements
const result = await removeUIElements(['#topBar', '#id-14']);
console.log('Removal result:', result);
// {
//   removedCount: 2,
//   removedElements: ['Parent Window: #topBar[0]', 'Parent Window: #id-14[0]'],
//   errors: [],
//   usedFallback: false
// }

// Apply CSS hiding as fallback
await applyCSSHiding(['#topBar', '#id-14']);
```

### Performance and Monitoring

```javascript
import { 
  clearDetectionCache, 
  resetRemovalAttempts, 
  getRemovalStats 
} from '../utils/powerAppsUI.js';

// Clear detection cache
clearDetectionCache();

// Reset removal attempt counter
resetRemovalAttempts();

// Get current statistics
const stats = getRemovalStats();
console.log('Removal stats:', stats);
// {
//   attempts: 5,
//   maxAttempts: 50,
//   cacheValid: true
// }
```

## Integration Flow

### Automatic Integration (Recommended)

The Power Apps integration is automatically initialized during app startup when enabled in configuration:

1. **App Initialization**: AppContext starts loading
2. **Power Apps Detection**: Integration service detects environment
3. **UI Removal**: Removes Power Apps UI elements
4. **Continuous Monitoring**: Sets up ongoing monitoring
5. **Event Handling**: Configures interaction-based removal
6. **Cleanup**: Automatically cleans up on app unmount

### Manual Integration

For custom integration scenarios:

```javascript
import { PowerAppsIntegration } from '../services/PowerAppsIntegration.js';

// Manual initialization
const integration = new PowerAppsIntegration();

// Check if Power Apps environment
const isPowerApps = await integration.detectEnvironment();
if (isPowerApps) {
  // Initialize integration
  await integration.initialize();
  
  // Monitor status
  const status = integration.getStatus();
  console.log('Integration status:', status);
}
```

## Usage Examples

### Basic Usage

```javascript
// In AppContext.jsx (automatic)
import { PowerAppsIntegration } from '../services/PowerAppsIntegration.js';

useEffect(() => {
  if (config.powerApps?.enabled) {
    const integration = new PowerAppsIntegration();
    integration.initialize();
  }
}, []);
```

### Custom Configuration

```javascript
// Override default configuration
const integration = new PowerAppsIntegration({
  config: {
    executionStrategy: {
      immediate: true,
      delays: [1000, 3000, 5000],
      continuous: 5000
    },
    removalTargets: {
      primary: [
        {
          name: 'Custom Top Bar',
          selectors: ['#customTopBar', '.power-apps-header'],
          priority: 1
        }
      ]
    }
  }
});
```

### Event-Driven Integration

```javascript
// Listen for integration events
const integration = new PowerAppsIntegration({
  onIntegrationComplete: (result) => {
    if (result.isPowerApps) {
      // Show Power Apps specific UI
      showPowerAppsMode();
    }
  },
  onError: (error) => {
    console.error('Integration failed:', error);
    // Fallback to standalone mode
    showStandaloneMode();
  }
});
```

### Conditional Integration

```javascript
// Only integrate in specific environments
const integration = new PowerAppsIntegration({
  config: {
    enabled: window.location.hostname.includes('dynamics.com')
  }
});
```

## Troubleshooting

### Common Issues

#### 1. Integration Not Working

**Symptoms**: Power Apps UI elements still visible

**Solutions**:
- Check if `powerApps.enabled` is `true` in configuration
- Verify environment detection is working
- Check browser console for errors
- Ensure parent window access is available

```javascript
// Debug environment detection
import { detectPowerAppsEnvironment } from '../utils/powerAppsUI.js';

const result = await detectPowerAppsEnvironment();
console.log('Detection result:', result);
```

#### 2. Cross-Origin Access Denied

**Symptoms**: Console errors about parent window access

**Solutions**:
- Ensure running in same domain
- Check if CSS fallback is enabled
- Verify security configuration

```javascript
// Check parent access
import { canAccessParentWindow } from '../utils/powerAppsUI.js';

const canAccess = canAccessParentWindow();
console.log('Parent access:', canAccess);
```

#### 3. Performance Issues

**Symptoms**: Slow app loading or high CPU usage

**Solutions**:
- Adjust debounce settings
- Reduce continuous monitoring frequency
- Limit maximum removal attempts
- Enable lazy loading

```javascript
// Optimize performance
powerApps: {
  performance: {
    debounceMs: 200,
    maxAttempts: 20,
    continuous: 30000,
    lazyLoad: true
  }
}
```

### Debug Mode

Enable detailed logging:

```javascript
powerApps: {
  logging: {
    enabled: true,
    level: 'debug',
    logRemovals: true,
    logErrors: true
  }
}
```

### Console Commands

Use browser console for debugging:

```javascript
// Get integration status
window.powerAppsIntegration?.getStatus();

// Force removal
window.powerAppsIntegration?.forceRemoval();

// Reset integration
window.powerAppsIntegration?.reset();
```

## Performance Considerations

### Optimization Strategies

1. **Debouncing**: Prevents rapid removal attempts
2. **Caching**: Caches detection results
3. **Lazy Loading**: Loads removal logic only when needed
4. **Limited Attempts**: Prevents infinite removal loops
5. **Event Throttling**: Limits interaction-based removal

### Performance Monitoring

```javascript
// Monitor performance
const stats = integration.getRemovalStats();
console.log('Performance stats:', stats);

// Check cache status
const cacheValid = stats.cacheValid;
console.log('Cache valid:', cacheValid);
```

### Resource Cleanup

Always cleanup resources to prevent memory leaks:

```javascript
// Automatic cleanup in AppContext
useEffect(() => {
  return () => {
    if (powerAppsIntegration) {
      powerAppsIntegration.cleanup();
    }
  };
}, [powerAppsIntegration]);
```

## Security Considerations

### Cross-Origin Restrictions

The integration respects browser security policies:

- **Same-Origin**: Full access to parent window
- **Cross-Origin**: Falls back to CSS hiding
- **Sandboxed**: Graceful degradation

### Access Validation

```javascript
// Validate parent access before manipulation
if (canAccessParentWindow()) {
  // Safe to manipulate parent DOM
  removeElementsFromParent();
} else {
  // Use CSS fallback
  applyCSSHiding();
}
```

### Error Handling

All operations include comprehensive error handling:

```javascript
try {
  await integration.initialize();
} catch (error) {
  console.warn('Integration failed, continuing without it:', error);
  // App continues to work in standalone mode
}
```

## Testing

### Unit Tests

Test individual components:

```javascript
import { detectPowerAppsEnvironment, removeUIElements } from '../utils/powerAppsUI.js';

describe('Power Apps Integration', () => {
  test('detects Power Apps environment', async () => {
    const result = await detectPowerAppsEnvironment();
    expect(result).toHaveProperty('isPowerApps');
    expect(result).toHaveProperty('confidence');
  });

  test('removes UI elements', async () => {
    const result = await removeUIElements(['#testElement']);
    expect(result).toHaveProperty('removedCount');
  });
});
```

### Integration Tests

Test complete integration flow:

```javascript
import { PowerAppsIntegration } from '../services/PowerAppsIntegration.js';

describe('PowerAppsIntegration', () => {
  let integration;

  beforeEach(() => {
    integration = new PowerAppsIntegration();
  });

  afterEach(() => {
    integration.cleanup();
  });

  test('initializes successfully', async () => {
    await expect(integration.initialize()).resolves.not.toThrow();
  });

  test('detects environment', async () => {
    const result = await integration.detectEnvironment();
    expect(result).toHaveProperty('isPowerApps');
  });
});
```

### Manual Testing

1. **Local Testing**: Run app locally to verify standalone mode
2. **Power Apps Testing**: Deploy to Power Apps to test integration
3. **Cross-Origin Testing**: Test with different domains
4. **Performance Testing**: Monitor resource usage

### Test Configuration

```javascript
// Test-specific configuration
const testConfig = {
  powerApps: {
    enabled: true,
    logging: {
      enabled: true,
      level: 'debug'
    },
    performance: {
      debounceMs: 0,  // Disable debouncing for tests
      maxAttempts: 10
    }
  }
};
```

## Best Practices

### Configuration

1. **Start Simple**: Begin with basic configuration
2. **Test Incrementally**: Add features one at a time
3. **Monitor Performance**: Watch for performance impacts
4. **Document Changes**: Keep configuration documented

### Development

1. **Use Debug Mode**: Enable detailed logging during development
2. **Test Both Modes**: Test in both Power Apps and standalone
3. **Handle Errors**: Always include error handling
4. **Cleanup Resources**: Ensure proper cleanup

### Deployment

1. **Verify Configuration**: Check all settings before deployment
2. **Monitor Logs**: Watch for integration errors
3. **Test Functionality**: Verify UI removal works
4. **Performance Check**: Monitor app performance

## Conclusion

The Power Apps integration system provides a robust, configurable solution for embedding React applications within Power Apps environments. By following this guide and using the provided examples, you can create seamless, full-screen experiences that automatically adapt to their deployment environment.

For additional support or questions, refer to the inline documentation in the source files or consult the development team.
