/**
 * @file global.js - Global polyfill for Node.js libraries
 * @purpose Provide 'global' object for libraries like amazon-cognito-identity-js
 * 
 * @description
 * amazon-cognito-identity-js expects a 'global' object which exists in Node.js
 * but not in browsers. This polyfill provides it.
 * 
 * @usage
 * Import this file at the very top of main.jsx before any other imports
 */

// Polyfill: Provide 'global' for Node.js libraries
// Use var to ensure it's in global scope (not module scope)
if (typeof global === 'undefined') {
  if (typeof globalThis !== 'undefined') {
    globalThis.global = globalThis;
  } else if (typeof window !== 'undefined') {
    window.global = window;
  } else if (typeof self !== 'undefined') {
    self.global = self;
  }
}

