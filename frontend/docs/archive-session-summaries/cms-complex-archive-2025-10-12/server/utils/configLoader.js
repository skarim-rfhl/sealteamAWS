/**
 * @file configLoader.js - Safe Config Loader for Node.js
 * @purpose Load browser-targeted configs in Node.js environment
 * 
 * This utility provides browser-like globals needed by the configs
 * so they can be safely imported in the CMS backend.
 */

/**
 * Create a mock browser environment for config loading
 */
function createMockBrowserEnvironment() {
  // Mock import.meta.env for Vite configs
  global.importMetaEnv = {
    DEV: true,
    PROD: false,
    MODE: 'development',
    VITE_USE_MOCK: 'true'
  };
  
  // Mock window object if it doesn't exist
  if (typeof global.window === 'undefined') {
    global.window = {
      Xrm: undefined,
      parent: {
        Xrm: undefined
      }
    };
  }
}

/**
 * Load a config module safely
 */
export async function loadConfig(configPath) {
  try {
    // Set up mock environment
    createMockBrowserEnvironment();
    
    // Import the config
    const module = await import(configPath);
    
    return module;
  } catch (error) {
    console.error(`Failed to load config ${configPath}:`, error);
    throw error;
  }
}

/**
 * Load field metadata from configs
 */
export async function loadFieldMetadata() {
  const configPath = 'file:///C:/GitHub/RFHL_Portals_Baseline/configs/index.js';
  
  try {
    const module = await loadConfig(configPath);
    return module.fieldMetadata || {};
  } catch (error) {
    console.error('Failed to load field metadata:', error);
    return {};
  }
}

/**
 * Load choice field options
 */
export async function loadChoiceFieldOptions() {
  const optionsPath = 'file:///C:/GitHub/RFHL_Portals_Baseline/configs/schema/choiceFieldOptions.js';
  
  try {
    const module = await loadConfig(optionsPath);
    return module.default || {};
  } catch (error) {
    console.error('Failed to load choice field options:', error);
    return {};
  }
}

/**
 * Load relationship mappings
 */
export async function loadRelationshipMappings() {
  const mappingsPath = 'file:///C:/GitHub/RFHL_Portals_Baseline/configs/schema/relationshipMappings.js';
  
  try {
    const module = await loadConfig(mappingsPath);
    return module.default || {};
  } catch (error) {
    console.error('Failed to load relationship mappings:', error);
    return {};
  }
}

export default {
  loadConfig,
  loadFieldMetadata,
  loadChoiceFieldOptions,
  loadRelationshipMappings
};



