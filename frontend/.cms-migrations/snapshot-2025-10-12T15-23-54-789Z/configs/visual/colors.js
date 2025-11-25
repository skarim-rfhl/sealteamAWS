/**
 * @file colors.js - All application colors
 * @purpose Single source of truth for colors (JavaScript/ECharts use)
 * 
 * These are hex values for use in JavaScript where CSS variables don't work
 * CSS variables are defined in src/index.css
 */

export default {
  // ===== BRAND COLORS =====
  primary: "#1e99c6",
  primaryHover: "#1a87b3",
  primaryLight: "rgba(30, 153, 198, 0.1)",
  secondary: "#C93593",
  secondaryHover: "#b02d7f",
  accent: "#C93593",
  
  // ===== RBL BASE COLORS =====
  // Priority order: blue > purple > magenta > orange
  blue: "#1e99c6",         // Primary blue (most important)
  purple: "#95348D",       // Darker purple
  magenta: "#C93593",      // Secondary magenta  
  orange: "#F78c2b",       // Orange (least important)
  
  // ===== STATUS COLORS =====
  success: "#10B981",      // Green for success states
  successHover: "#059669", 
  warning: "#F59E0B",      // Orange for warnings
  warningHover: "#e67e00", 
  error: "#EF4444",        // Red for errors
  errorHover: "#DC2626",
  info: "#3b82f6",         // Blue for info states
  
  // ===== NEUTRAL COLORS =====
  gray: "#6B7280",
  grayLight: "#9CA3AF",
  grayDark: "#374151",
  
  // ===== EXTENDED COLORS =====
  cyan: "#06b6d4",
  
  // Extended color palette (20 distinct colors for charts)
  extendedPalette: [
    '#2563EB', '#22c55e', '#EF4444', '#F59E0B', '#8B5CF6',
    '#06b6d4', '#ec4899', '#10b981', '#f97316', '#6366f1',
    '#14b8a6', '#f43f5e', '#84cc16', '#a855f7', '#0ea5e9',
    '#64748b', '#fb923c', '#4ade80', '#facc15', '#c026d3',
  ],
};

