/**
 * @file theme.config.js - Modular Theme Configuration
 * @purpose Centralize ALL visual styling - colors, typography, spacing, shadows
 * 
 * @config
 * @description
 * This is a COMPLETE, MODULAR theme configuration.
 * Change colors, fonts, spacing here to rebrand entire app!
 * Works exactly like the publisherPrefix system - one place to change everything.
 * 
 * @example
 * import themeConfig from './configs/theme.config.js';
 * 
 * // Use in components
 * <button style={{ backgroundColor: themeConfig.colors.primary }}>
 * 
 * // Use in CSS
 * background-color: var(--color-primary);
 * 
 * @see docs/guides/setup/THEME-CUSTOMIZATION.md
 * @see configs/ldc.config.js (for data/table configuration)
 * 
 * @version 1.0.0 - Modular theme system
 */

// ===== CHANGE THESE TO REBRAND ENTIRE APP =====
import config from "./app.config.js";

const BRAND_NAME = config.appName;
const PRIMARY_COLOR = "var(--color-primary)";      // Main brand color
const PRIMARY_HOVER = "var(--color-primary-hover)";      // Hover state
const FONT_FAMILY = "Inter";          // Main font
// ==============================================

/**
 * Helper to create color variants
 */
const createColorScale = (base, name) => ({
  50: `var(--color-${name}-50)`,
  100: `var(--color-${name}-100)`,
  200: `var(--color-${name}-200)`,
  300: `var(--color-${name}-300)`,
  400: `var(--color-${name}-400)`,
  500: base,
  600: `var(--color-${name}-600)`,
  700: `var(--color-${name}-700)`,
  800: `var(--color-${name}-800)`,
  900: `var(--color-${name}-900)`,
});

/**
 * Theme Configuration Object
 * @type {Object}
 */
const themeConfig = {
  // ===== BRAND IDENTITY =====
  brandName: BRAND_NAME,
  
  // ===== COLORS =====
  colors: {
    // Primary brand color
    primary: PRIMARY_COLOR,
    primaryHover: PRIMARY_HOVER,
    primaryLight: `var(--color-primary-light)`,
    primaryBorder: `var(--color-primary-border)`,
    
    // Secondary actions (edit, modify)
    secondary: "var(--color-primary)",
    secondaryHover: "var(--color-primary-hover)",
    
    // Status colors
    success: "var(--color-success)",
    successHover: "#059669",
    warning: "#F59E0B",
    warningHover: "#D97706",
    error: "#EF4444",
    errorHover: "#DC2626",
    info: "#3B82F6",
    infoHover: "#2563EB",
    
    // Tier colors (for KPI dashboards, analytics)
    tier1: "var(--color-primary)",  // Blue
    tier2: "#C93593",  // Magenta
    tier3: "#95348D",  // Purple
    tier4: "#F78c2b",  // Orange
    
    // Action colors (from old LDC)
    editBlue: "var(--color-primary)",
    editBlueHover: "var(--color-primary-hover)",
    deletePurple: "#95348D",
    deletePurpleHover: "#7d2b76",
    
    // Neutral grays (light mode)
    gray: {
      50: "#F9FAFB",
      100: "#F3F4F6",
      200: "#E5E7EB",
      300: "#D1D5DB",
      400: "#9CA3AF",
      500: "#6B7280",
      600: "#4B5563",
      700: "#374151",
      800: "#1F2937",
      900: "#111827",
    },
    
    // Dark mode colors
    dark: {
      bg: "#0f172a",        // Main background
      surface: "#1e293b",   // Cards, modals
      border: "#334155",    // Borders
      hover: "#475569",     // Hover states
      text: "#e2e8f0",      // Main text
      textMuted: "#94a3b8", // Secondary text
    },
  },
  
  // ===== TYPOGRAPHY =====
  typography: {
    fontFamily: {
      sans: `'${FONT_FAMILY}', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`,
      mono: "'Fira Code', 'Courier New', monospace",
    },
    fontSize: {
      xs: "0.75rem",      // 12px
      sm: "0.875rem",     // 14px
      base: "1rem",       // 16px
      lg: "1.125rem",     // 18px
      xl: "1.25rem",      // 20px
      "2xl": "1.5rem",    // 24px
      "3xl": "1.875rem",  // 30px
      "4xl": "2.25rem",   // 36px
      "5xl": "3rem",      // 48px
    },
    fontWeight: {
      normal: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
    lineHeight: {
      tight: "1.25",
      normal: "1.5",
      relaxed: "1.75",
    },
  },
  
  // ===== SPACING =====
  spacing: {
    0: "0",
    1: "0.25rem",   // 4px
    2: "0.5rem",    // 8px
    3: "0.75rem",   // 12px
    4: "1rem",      // 16px
    5: "1.25rem",   // 20px
    6: "1.5rem",    // 24px
    8: "2rem",      // 32px
    10: "2.5rem",   // 40px
    12: "3rem",     // 48px
    16: "4rem",     // 64px
    20: "5rem",     // 80px
    24: "6rem",     // 96px
  },
  
  // ===== SHADOWS =====
  shadows: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    base: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
    "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
    inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
  },
  
  // ===== BORDERS =====
  borders: {
    radius: {
      none: "0",
      sm: "0.125rem",   // 2px
      base: "0.25rem",  // 4px
      md: "0.375rem",   // 6px
      lg: "0.5rem",     // 8px
      xl: "0.75rem",    // 12px
      "2xl": "1rem",    // 16px
      full: "9999px",
    },
    width: {
      0: "0",
      1: "1px",
      2: "2px",
      4: "4px",
      8: "8px",
    },
  },
  
  // ===== TRANSITIONS =====
  transitions: {
    fast: "150ms",
    base: "300ms",
    slow: "500ms",
    easing: {
      default: "cubic-bezier(0.4, 0, 0.2, 1)",
      in: "cubic-bezier(0.4, 0, 1, 1)",
      out: "cubic-bezier(0, 0, 0.2, 1)",
      inOut: "cubic-bezier(0.4, 0, 0.2, 1)",
    },
  },
  
  // ===== COMPONENT TOKENS =====
  components: {
    button: {
      padding: {
        sm: "0.5rem 1rem",
        md: "0.75rem 1.5rem",
        lg: "1rem 2rem",
      },
      fontSize: {
        sm: "0.875rem",
        md: "1rem",
        lg: "1.125rem",
      },
      borderRadius: "0.375rem",
    },
    input: {
      padding: "0.75rem 1rem",
      fontSize: "1rem",
      borderRadius: "0.375rem",
      borderWidth: "1px",
    },
    card: {
      padding: "1.5rem",
      borderRadius: "0.5rem",
      shadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
    },
    modal: {
      maxWidth: "32rem",
      padding: "1.5rem",
      borderRadius: "0.75rem",
      backdropBlur: "8px",
    },
    table: {
      headerBg: "#F9FAFB",
      headerBgDark: "#1e293b",
      rowHover: "#F3F4F6",
      rowHoverDark: "#334155",
      padding: "0.75rem 1.5rem",
    },
  },
  
  // ===== ECHARTS THEME =====
  echarts: {
    colors: ["#2563EB", "var(--color-success)", "#EF4444", "#6B7280", "#F59E0B", "#8B5CF6"],
    backgroundColor: "transparent",
    textStyle: {
      fontFamily: `'${FONT_FAMILY}', system-ui, sans-serif`,
      fontSize: 12,
      color: "#374151",
    },
    title: {
      textStyle: {
        fontWeight: 600,
        color: "#111827",
        fontSize: 16,
      },
      subtextStyle: {
        color: "#6B7280",
        fontSize: 12,
      },
    },
    grid: {
      left: 24,
      right: 16,
      top: 32,
      bottom: 24,
      containLabel: true,
    },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "cross" },
      backgroundColor: "#111827",
      borderWidth: 0,
      textStyle: { color: "#F9FAFB" },
      borderRadius: 6,
      padding: [8, 12],
    },
    legend: {
      top: 8,
      textStyle: { color: "#374151" },
      itemWidth: 12,
      itemHeight: 8,
      itemGap: 16,
    },
    xAxis: {
      axisLine: { lineStyle: { color: "#D1D5DB" } },
      axisLabel: { color: "#374151", fontSize: 11 },
      splitLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      axisLine: { show: false },
      axisLabel: { color: "#374151", fontSize: 11 },
      splitLine: {
        show: true,
        lineStyle: { color: "#E5E7EB" },
      },
      axisTick: { show: false },
    },
  },
  
  // ===== CSS VARIABLES (for use in CSS files) =====
  cssVariables: {
    // Colors
    "--color-primary": PRIMARY_COLOR,
    "--color-primary-hover": PRIMARY_HOVER,
    "--color-primary-light": "var(--color-primary-light)",
    "--color-primary-border": "var(--color-primary-border)",
    
    "--color-success": "var(--color-success)",
    "--color-warning": "#F59E0B",
    "--color-error": "#EF4444",
    "--color-info": "#3B82F6",
    
    "--color-tier-1": "var(--color-primary)",
    "--color-tier-2": "#C93593",
    "--color-tier-3": "#95348D",
    "--color-tier-4": "#F78c2b",
    
    // Dark mode
    "--color-dark-bg": "#0f172a",
    "--color-dark-surface": "#1e293b",
    "--color-dark-border": "#334155",
    "--color-dark-hover": "#475569",
    "--color-dark-text": "#e2e8f0",
    "--color-dark-text-muted": "#94a3b8",
    
    // Typography
    "--font-sans": `'${FONT_FAMILY}', system-ui, sans-serif`,
    "--font-mono": "'Fira Code', monospace",
    
    // Spacing
    "--spacing-xs": "0.5rem",
    "--spacing-sm": "1rem",
    "--spacing-md": "1.5rem",
    "--spacing-lg": "2rem",
    "--spacing-xl": "3rem",
    
    // Shadows
    "--shadow-sm": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    "--shadow-md": "0 4px 6px -1px rgb(0 0 0 / 0.1)",
    "--shadow-lg": "0 10px 15px -3px rgb(0 0 0 / 0.1)",
    
    // Transitions
    "--transition-fast": "150ms",
    "--transition-base": "300ms",
    "--transition-slow": "500ms",
  },
};

export default themeConfig;
