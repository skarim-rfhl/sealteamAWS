/**
 * @file index.js - Barrel export for theme system
 * @purpose Centralized export for all theme utilities and configurations
 * 
 * @description
 * This barrel export consolidates all theme-related exports into a single import path.
 * Import any theme utility from '../theme' instead of knowing exact file paths.
 * 
 * @example
 * // BEFORE (inconsistent paths):
 * import { RFHL_THEME } from "../theme.js";
 * import { rfhlTheme } from "../theme/echarts";
 * 
 * // AFTER (single path):
 * import { RFHL_THEME, rfhlTheme } from "../theme";
 * 
 * @exports
 * Core Theme:
 * - RFHL_THEME: Complete theme object
 * - getPrimaryColor: Get current primary color
 * - applyTheme: Theme utility functions
 * - default: RFHL_THEME
 * 
 * Chart Theme:
 * - rfhlTheme: ECharts theme configuration
 * - baseOption: Base ECharts options
 * - createTheme: Custom theme creator
 * 
 * @package ldc-portal
 * @version 1.0.0
 */

// ============================================================================
// CORE THEME (Main theme configuration)
// ============================================================================
export { 
  RFHL_THEME, 
  getPrimaryColor, 
  applyTheme,
  default 
} from './theme.js';

// ============================================================================
// CHART THEME (ECharts configuration)
// ============================================================================
export { portalTheme, baseOption } from './charts.js';
