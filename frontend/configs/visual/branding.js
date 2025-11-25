/**
 * @file branding.js - Visual branding configuration
 * @purpose Logo paths, favicon, colors for branding
 */

import identity from '../core/identity.js';

export default {
  // ===== BRAND COLORS (CSS VARIABLES) =====
  primaryColor: "var(--color-primary)",
  primaryHover: "var(--color-primary-hover)",
  primaryLight: "rgba(30,153,198,0.1)",
  primaryBorder: "rgba(30,153,198,0.2)",
  accentColor: "#C93593",
  
  // ===== LOGO CONFIGURATION =====
  logo: {
    /**
     * Logo path (primary)
     */
    dataverse: "/rfhl_logo.svg",
    
    /**
     * Fallback path (used if logo fails to load)
     */
    fallback: "/rfhl_logo.svg",
    
    /**
     * Alt text for accessibility
     */
    alt: "RFHL Logo"
  },
  
  // ===== FAVICON =====
  favicon: "/assets/ldc-favicon.ico",
  
  // ===== APP TITLE =====
  appTitle: identity.appName,  // Same as appName from identity
};

