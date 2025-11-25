/**
 * @file index.js - Barrel export for all utility modules
 * @purpose Centralize utility exports for clean imports throughout the application
 *
 * @description
 * This barrel export provides a single entry point for all utility modules,
 * making imports cleaner and more maintainable across the application.
 *
 * **Available Utilities:**
 * - fieldHelpers: Type-safe field access and validation (ACTIVE - 8 files)
 * - roleBasedAccess: RBAC permission checking (ACTIVE - 7 files)
 * - formatters: Date, time, number, currency formatting (ACTIVE - 6 files)
 * - dateFiltering: Date range filtering utilities (ACTIVE - 4 files)
 * - autoPopulateHelpers: Auto-populate form fields (ACTIVE - 4 files)
 * - powerAppsUI: Power Apps environment detection (ACTIVE - 2 files)
 * - arrayUtils: Array manipulation utilities (READY)
 * - dateUtils: Date manipulation utilities (READY)
 * - numberUtils: Number formatting utilities (READY)
 * - stringUtils: String manipulation utilities (READY)
 * - validationUtils: Form validation utilities (READY)
 * - schemaHelpers: Schema-driven form/table generation (READY)
 *
 * @usage
 * // Import specific utilities
 * import { F, getField, formatSmartAmount } from './utils';
 *
 * // Or import all
 * import * as Utils from './utils';
 *
 * @see src/utils/fieldHelpers.js - Most actively used utility
 */

// ============================================================================
// FIELD & DATA HELPERS (Highly Active)
// ============================================================================
export * from './fieldHelpers.js';
export { default as fieldHelpers } from './fieldHelpers.js';

// ============================================================================
// ROLE-BASED ACCESS CONTROL (Active)
// ============================================================================
export {
  checkUserAccess,
  canAccessStaffManagement,
  canAccessAdminPages,
  isUserClerical,
  getUserRoleInfo
} from './roleBasedAccess.js';

// ============================================================================
// FORMATTING (Active)
// ============================================================================
export {
  formatDateTimeForDisplay,
  convertDateFormat,
  convertDateTimeFormat,
  formatSmartAmount,
  cleanNumericValue
} from './formatters.js';

// ============================================================================
// DATE OPERATIONS (Active)
// ============================================================================
export {
  getDateRangeForPreset,
  filterEntriesByDateRange,
  filterEntriesByDatePreset,
  getDatePresetDescription,
  getDateFieldOptions
} from './dateFiltering.js';

// ============================================================================
// AUTO-POPULATION (Active)
// ============================================================================
export {
  autoPopulateFields,
  shouldFieldAutoPopulate,
  getAutoPopulateFieldList,
  getActiveRuleName
} from './autoPopulateHelpers.js';

// ============================================================================
// WORKING MINUTES (Interrupt Adjustments)
// ============================================================================
export {
  getEffectiveWorkingMinutes,
  hasInterruptAdjustment,
  getWorkingMinutesBreakdown
} from './workingMinutesHelpers.js';

// ============================================================================
// POWER APPS INTEGRATION (Active)
// ============================================================================
export {
  detectPowerAppsEnvironment,
  canAccessParentWindow,
  removeUIElements,
  applyCSSHiding,
  clearDetectionCache,
  resetRemovalAttempts,
  getRemovalStats
} from './powerAppsUI.js';

// ============================================================================
// GENERAL PURPOSE UTILITIES (Ready for Use)
// ============================================================================

// Array utilities
export {
  unique,
  groupBy,
  sortBy,
  chunk,
  flatten,
  randomItem,
  randomItems,
  shuffle,
  difference,
  intersection,
  union,
  partition,
  pluck,
  compact,
  countBy,
  findFirst,
  findLast,
  isEmpty,
  moveItem,
  range
} from './arrayUtils.js';

// Date utilities
export {
  formatDate,
  getRelativeTime,
  addDays,
  subtractDays,
  addMonths,
  startOfDay,
  endOfDay,
  isToday,
  isYesterday,
  isThisWeek,
  getDateDifference,
  parseDate,
  getMonthName,
  getDayName,
  getAge
} from './dateUtils.js';

// Number utilities
export {
  formatCurrency,
  formatNumber,
  formatPercent,
  parseCurrency,
  roundNumber,
  calculatePercent,
  calculatePercentChange,
  formatCompact,
  clamp,
  randomInRange,
  average,
  sum,
  min,
  max,
  formatFileSize,
  isEven,
  isOdd
} from './numberUtils.js';

// String utilities
export {
  capitalize,
  titleCase,
  camelCase,
  snakeCase,
  kebabCase,
  slugify,
  truncate,
  truncateWords,
  stripHTML,
  escapeHTML,
  containsIgnoreCase,
  countOccurrences,
  reverse,
  isPalindrome,
  removeExtraWhitespace,
  pad,
  getInitials,
  maskString,
  randomString,
  isBlank,
  toBoolean
} from './stringUtils.js';

// Validation utilities
export {
  validateRequired,
  isValidEmail,
  isValidPhone,
  isValidURL,
  validateMinLength,
  validateMaxLength,
  isNumeric,
  isInRange,
  isValidDate,
  isDateInPast,
  isDateInFuture,
  validatePassword,
  isValidCreditCard,
  createValidator
} from './validationUtils.js';

// Schema helpers
export {
  getTable,
  getField as getSchemaField,
  getFields,
  getLogicalFieldNames,
  generateFormFields,
  createEmptyFormData,
  generateTableColumns,
  generateSelectQuery,
  generateFilterQuery,
  validateField as validateSchemaField,
  validateFormData as validateSchemaFormData,
  toDataverseFormat,
  fromDataverseFormat
} from './schemaHelpers.js';

// ============================================================================
// DEFAULT EXPORT (Most commonly used utilities)
// ============================================================================
export { F, T, getField, setField } from './fieldHelpers.js';

