/**
 * @file kpi.js - KPI color presets for StatCard components
 * @purpose Predefined color schemes for Dashboard and Entries pages
 * 
 * Each preset defines:
 * - iconBg: Background color for icon
 * - icon: Icon color
 * - value: Value text color
 */

export default {
  // ===== SUCCESS/COMPLETED STATES =====
  completed: {
    iconBg: "#dcfce7",    // Light green background
    icon: "#059669",      // Dark green icon
    value: "#059669"      // Dark green value
  },
  
  // ===== ERROR/REJECTED STATES =====
  rejected: {
    iconBg: "#fee2e2",    // Light red background
    icon: "#dc2626",      // Dark red icon
    value: "#dc2626"      // Dark red value
  },
  
  // ===== WARNING/PENDING STATES =====
  pending: {
    iconBg: "#fef3c7",    // Light yellow background
    icon: "#ca8a04",      // Dark yellow icon
    value: "#ca8a04"      // Dark yellow value
  },
  
  // ===== PRIMARY/TOTAL STATES =====
  total: {
    iconBg: "#f3e8ff",    // Light purple background
    icon: "#95348D",      // Dark purple icon
    value: "#95348D"      // Dark purple value
  },
  
  // ===== METRIC STATES =====
  
  // Success High (>=85% metrics)
  successHigh: {
    iconBg: "#d1fae5",    // Light green background
    icon: "#059669",      // Dark green icon
    value: "#059669"      // Dark green value
  },
  
  // Success Low (<85% metrics)
  successLow: {
    iconBg: "#fee2e2",    // Light red background
    icon: "#dc2626",      // Dark red icon
    value: "#dc2626"      // Dark red value
  },
  
  // FPY High (>=85% FPY)
  fpyHigh: {
    iconBg: "#ccfbf1",    // Light teal background
    icon: "#0d9488",      // Dark teal icon
    value: "#0d9488"      // Dark teal value
  },
  
  // FPY Low (<85% FPY)
  fpyLow: {
    iconBg: "#fee2e2",    // Light red background
    icon: "#dc2626",      // Dark red icon
    value: "#dc2626"      // Dark red value
  },
};

