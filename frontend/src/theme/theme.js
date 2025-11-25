/**
 * @file theme.js - Centralized theme configuration for RFHL Portal Apps
 * @purpose Define brand colors, typography, spacing, and theme utilities
 *
 * @description
 * This file contains the complete theme configuration for the application, including:
 * - Brand colors (primary, secondary, tertiary, accent)
 * - Color variants (hover, light, soft)
 * - Neutral palette (gray shades)
 * - Typography settings
 * - Spacing scale
 * - Shadow definitions
 * - Animation/transition timings
 * - Theme utility functions (getPrimaryColor, applyTheme)
 *
 * The theme system supports both light and dark modes and provides
 * helper functions for consistent styling across components.
 *
 * @exports
 * - RFHL_THEME: Complete theme object
 * - getPrimaryColor(): Returns current primary color
 * - applyTheme: Object with utility functions (primaryText, primaryBg, primarySolid, iconBackground, etc.)
 *
 * @see src/index.css - CSS variables that mirror this theme
 * @see src/theme.portal.js - ECharts-specific theme configuration
 * @see docs/guides/technical/modular-components.md - Styling guide
 */

import config from '../../configs/index.js';

// ============================================================================
// RFHL PORTAL APPS - THEME CONFIGURATION
// ============================================================================
// Centralized theme settings for consistent professional design
// Created: August 26, 2025
// Updated: October 10, 2025 - Migrated to config-driven color system
// 
// IMPORTANT: All colors now come from configs/app.config.js
// This ensures a single source of truth for the entire color system.
// ============================================================================

export const RFHL_THEME = {
  // === RFHL BRAND COLORS (Imported from Config) ===
  colors: {
    // All colors come from config - single source of truth!
    ...config.colors,
    
    // Keep these for backward compatibility (they reference config)
    primary: config.colors.primary,
    secondary: config.colors.secondary,
    tertiary: config.colors.purple,
    accent: config.colors.orange,
    primaryHover: config.colors.primaryHover,
    primaryLight: config.colors.primaryLight,
    primarySoft: config.colors.primaryLight,
    
    // Status colors (from config)
    success: config.colors.success,
    warning: config.colors.warning,
    error: config.colors.error,
    
    // Neutral colors (from config)
    gray: config.colors.gray,
    grayLight: config.colors.grayLight,
    grayDark: config.colors.grayDark
  },

  // === TYPOGRAPHY SYSTEM ===
  typography: {
    // Executive dashboard headers - BLUE BRAND COLOR
    headerLarge: 'text-2xl font-bold',
    headerMedium: 'text-xl font-bold', 
    headerSmall: 'text-lg font-semibold',
    
    // Section headers - BLUE BRAND COLOR
    sectionHeader: 'text-lg font-semibold',
    
    // Body text
    bodyLarge: 'text-base text-gray-700',
    bodyMedium: 'text-sm text-gray-600',
    bodySmall: 'text-xs text-gray-500',
    
    // Specialized
    subtitle: 'text-sm font-medium text-gray-600',
    caption: 'text-xs text-gray-500',
    badge: 'text-xs font-semibold text-white',
    metric: 'text-3xl font-bold',
    metricLabel: 'text-xs text-gray-500'
  },

  // === SPACING SYSTEM ===
  spacing: {
    // Section spacing (established best practice)
    sectionGap: 'mb-20',           // Between major sections
    headerGap: 'mb-6',             // Header to content
    contentGap: 'mb-4',            // Between content blocks
    
    // Component spacing
    cardPadding: 'p-6',
    modalPadding: 'p-6',
    buttonPadding: 'px-4 py-3',
    
    // Layout
    containerPadding: 'px-6 py-12',
    gridGap: 'gap-6'
  },

  // === COMPONENT STYLES ===
  components: {
    // Modal styling
    modal: {
      overlay: 'fixed inset-0 bg-white/20 backdrop-blur-md flex items-center justify-center z-50',
      container: 'bg-white rounded-xl shadow-2xl border border-gray-100 w-full max-w-md mx-4',
      header: 'px-6 py-4 border-b border-gray-100',
      content: 'p-6',
      closeButton: 'text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg p-2 transition-all duration-200'
    },

    // Button system
    buttons: {
      primary: 'px-4 py-3 text-white text-sm font-medium rounded-lg hover:opacity-90 transition-all duration-200 shadow-sm',
      secondary: 'px-4 py-3 bg-gray-50 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-100 transition-all duration-200 border border-gray-200',
      tier: 'px-3 py-1.5 text-xs font-semibold text-white rounded-full shadow-sm w-fit'
    },

    // Card system
    cards: {
      base: 'bg-white rounded-lg border-2 border-gray-200 p-6 cursor-pointer transition-all duration-200',
      hover: 'hover:border-gray-300 hover:shadow-sm',
      active: 'shadow-lg'
    },

    // Form elements
    forms: {
      checkbox: 'rounded border-gray-300 transition-colors',
      label: 'flex items-center',
      labelText: 'ml-2 text-sm text-gray-700'
    }
  },

  // === TIER COLOR MAPPING ===
  tiers: {
    1: {
      color: 'var(--color-primary)',    // Blue - Executive/Primary
      name: 'TIER 1',
      purpose: 'Executive Metrics'
    },
    2: {
      color: '#C93593',    // Magenta - Operational  
      name: 'TIER 2',
      purpose: 'Operational Metrics'
    },
    3: {
      color: '#95348D',    // Purple - Performance
      name: 'TIER 3', 
      purpose: 'Staff Performance'
    },
    4: {
      color: '#F78c2b',    // Orange - Risk/Alert
      name: 'TIER 4',
      purpose: 'Risk Analysis'
    }
  },

  // === ANIMATION SYSTEM ===
  animations: {
    fast: 'transition-all duration-200',
    medium: 'transition-all duration-300', 
    slow: 'transition-all duration-500',
    
    // Hover effects
    hover: 'hover:opacity-90',
    hoverShadow: 'hover:shadow-lg',
    hoverBorder: 'hover:border-gray-300'
  },

  // === DESIGN PRINCIPLES ===
  principles: {
    // Established best practices
    headerSpacing: 'mb-6',           // Proven optimal spacing
    sectionSpacing: 'mb-20',         // Enhanced breathing room
    borderRadius: 'rounded-lg',      // Consistent corner radius
    shadow: 'shadow-sm',             // Subtle depth
    
    // Professional guidelines
    maxWidth: 'max-w-7xl',           // Container constraint
    fontWeight: 'font-bold',         // Executive headers
    colorConsistency: 'Use RFHL palette exclusively',
    minimalism: 'Clean, professional, purposeful'
  },

  // === ICON SYSTEM ===
  icons: {
    // Simple, clean approach established in dashboard
    statusDot: 'w-2 h-2 rounded-full',
    
    // When icons are needed, use minimal approach
    style: 'Simple geometric shapes or single-color SVGs',
    principle: 'Minimal use, maximum impact',
    
    // Approved icon types
    approved: [
      'Simple dots for status',
      'Basic geometric shapes', 
      'Single-line SVG icons',
      'Typography-based indicators'
    ],
    
    // Avoid
    avoid: [
      'Emoji overuse',
      'Complex multi-color icons',
      'Decorative illustrations',
      'Heavy icon libraries'
    ]
  }
};

// === UTILITY FUNCTIONS ===
export const getThemeColor = (tier) => {
  return RFHL_THEME.tiers[tier]?.color || RFHL_THEME.colors.primary;
};

export const getTierName = (tier) => {
  return RFHL_THEME.tiers[tier]?.name || `TIER ${tier}`;
};

// === COLOR UTILITIES ===
export const getPrimaryColor = () => RFHL_THEME.colors.primary;
export const getPrimaryHover = () => RFHL_THEME.colors.primaryHover;
export const getPrimaryLight = () => RFHL_THEME.colors.primaryLight;
export const getPrimarySoft = () => RFHL_THEME.colors.primarySoft;

// === TYPOGRAPHY UTILITIES ===
export const getHeaderStyle = (size = 'large') => {
  const baseClass = RFHL_THEME.typography[`header${size.charAt(0).toUpperCase() + size.slice(1)}`];
  return {
    className: baseClass,
    style: { color: RFHL_THEME.colors.primary }
  };
};

export const getSectionHeaderStyle = () => ({
  className: RFHL_THEME.typography.sectionHeader,
  style: { color: RFHL_THEME.colors.primary }
});

export const applyTheme = {
  // Helper functions for consistent theming
  tierBadge: (tier) => ({
    className: RFHL_THEME.components.buttons.tier,
    style: { backgroundColor: getThemeColor(tier) }
  }),
  
  primaryButton: (color = RFHL_THEME.colors.primary) => ({
    className: RFHL_THEME.components.buttons.primary,
    style: { backgroundColor: color }
  }),
  
  // NEW: Consistent header styling
  pageTitle: () => ({
    className: RFHL_THEME.typography.headerLarge,
    style: { color: RFHL_THEME.colors.primary }
  }),
  
  sectionTitle: () => ({
    className: RFHL_THEME.typography.sectionHeader,
    style: { color: RFHL_THEME.colors.primary }
  }),
  
  // NEW: Common UI elements
  iconBackground: () => ({
    style: { backgroundColor: RFHL_THEME.colors.primary }
  }),
  
  liveBadge: () => ({
    className: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white',
    style: { backgroundColor: RFHL_THEME.colors.primary }
  }),
  
  primaryButtonClass: () => ({
    className: 'px-4 py-2 text-white rounded-lg text-sm font-medium transition-all duration-300 cursor-pointer hover:opacity-90',
    style: { backgroundColor: RFHL_THEME.colors.primary }
  }),
  
  accentBar: () => ({
    className: 'w-1 h-6 rounded-full',
    style: { backgroundColor: RFHL_THEME.colors.primary }
  }),
  
  accentDot: () => ({
    className: 'w-2 h-2 rounded-full',
    style: { backgroundColor: RFHL_THEME.colors.primary }
  }),
  
  // Solid color backgrounds (no gradients)
  primarySolid: () => ({
    style: { backgroundColor: RFHL_THEME.colors.primary }
  }),
  
  primaryText: () => ({
    style: { color: RFHL_THEME.colors.primary }
  }),
  
  // Info/Status backgrounds and text
  infoBackground: () => ({
    className: 'border rounded-lg p-4',
    style: { 
      backgroundColor: RFHL_THEME.colors.primaryLight,
      borderColor: RFHL_THEME.colors.primarySoft
    }
  }),
  
  infoText: () => ({
    style: { color: RFHL_THEME.colors.primary }
  }),
  
  activeButton: () => ({
    className: 'px-4 py-2 text-sm rounded-md transition-colors text-white',
    style: { backgroundColor: RFHL_THEME.colors.primary }
  }),
  
  // KPI Card utilities (solid colors, no gradients)
  kpiCardBlue: () => ({
    className: 'p-6 rounded-xl border',
    style: { 
      backgroundColor: RFHL_THEME.colors.primaryLight,
      borderColor: RFHL_THEME.colors.primarySoft
    }
  }),
  
  kpiIconBlue: () => ({
    className: 'w-12 h-12 rounded-full flex items-center justify-center',
    style: { backgroundColor: RFHL_THEME.colors.primary }
  }),
  
  kpiTextBlue: () => ({
    style: { color: RFHL_THEME.colors.primary }
  }),
  
  modal: {
    overlay: RFHL_THEME.components.modal.overlay,
    container: RFHL_THEME.components.modal.container,
    header: RFHL_THEME.components.modal.header,
    content: RFHL_THEME.components.modal.content
  }
};

export default RFHL_THEME;
