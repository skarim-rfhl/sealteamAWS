/**
 * @file dateFiltering.js - Centralized date filtering utilities
 * @purpose Provide reusable date filtering logic to eliminate code duplication
 *
 * @description
 * This module centralizes all date filtering logic used across the application,
 * ensuring consistency and maintainability. Instead of duplicating date filtering
 * logic in multiple components, all pages use these standardized utilities.
 *
 * **Key Functions:**
 * - getDateRangeForPreset(): Calculate start/end dates for preset periods
 * - filterEntriesByDateRange(): Filter entries based on date range
 * - filterEntriesByDatePreset(): Filter entries using preset periods
 *
 * **Configuration-Driven:**
 * Uses config.dateFiltering for default settings, available fields, and preset configurations.
 * Can be customized per deployment without code changes.
 *
 * @usage
 * import { filterEntriesByDatePreset } from '../utils/dateFiltering.js';
 * const filtered = filterEntriesByDatePreset(entries, 'today'); // Uses config default
 *
 * @see src/pages/Dashboard.jsx - Main consumer
 * @see src/pages/Entries.jsx - Main consumer
 * @see src/pages/InteractiveCharts.jsx - Main consumer
 * @see configs/app.config.js - Configuration source
 */

import config from '../../configs/index.js';

// ============================================================================
// DATE RANGE CALCULATION
// ============================================================================

/**
 * Calculate start and end dates for a given preset period
 * @param {string} preset - Date preset ('today', 'thisMonth', 'thisQuarter', 'thisFiscalYear', 'customMonths')
 * @param {Date} baseDate - Base date to calculate from (defaults to now)
 * @param {Array} selectedMonths - Array of month values (e.g. ['2025-01', '2025-02']) for customMonths preset
 * @returns {Object} Object with startDate and endDate
 */
export function getDateRangeForPreset(preset, baseDate = new Date(), selectedMonths = []) {
  const now = baseDate;
  let startDate, endDate;

  switch (preset) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
      
    case 'yesterday': {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      startDate = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
      endDate = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
      break;
    }
      
    case 'thisMonth':
      // First day of current month to last day of current month
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0); // Last day of current month
      break;
    
    case 'customMonths': {
      // Calculate date range for multiple selected months
      if (!selectedMonths || selectedMonths.length === 0) {
        return { startDate: null, endDate: null };
      }
      
      // Parse month values (format: 'YYYY-MM')
      const monthDates = selectedMonths.map(monthValue => {
        const [year, month] = monthValue.split('-').map(Number);
        return {
          start: new Date(year, month - 1, 1),
          end: new Date(year, month, 0) // Last day of month
        };
      });
      
      // Find earliest start date and latest end date
      startDate = new Date(Math.min(...monthDates.map(d => d.start.getTime())));
      endDate = new Date(Math.max(...monthDates.map(d => d.end.getTime())));
      break;
    }
      
    case 'thisQuarter': {
      // Q1: Jan-Mar (0-2), Q2: Apr-Jun (3-5), Q3: Jul-Sep (6-8), Q4: Oct-Dec (9-11)
      const quarterStart = Math.floor(now.getMonth() / 3) * 3;
      const quarterEnd = quarterStart + 2; // End month of quarter
      startDate = new Date(now.getFullYear(), quarterStart, 1); // First day of quarter
      endDate = new Date(now.getFullYear(), quarterEnd + 1, 0); // Last day of quarter
      break;
    }
    
    case 'thisFiscalYear': {
      // Fiscal year: April 1 to March 31 (based on config)
      const fiscalConfig = config.dateFiltering.fiscalYear;
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth();
      
      // If we're in April (3) or later, fiscal year started this year
      // If we're in Jan-Mar (0-2), fiscal year started last year
      const fiscalYearStart = currentMonth >= fiscalConfig.startMonth ? currentYear : currentYear - 1;
      
      startDate = new Date(fiscalYearStart, fiscalConfig.startMonth, fiscalConfig.startDay); // April 1
      endDate = new Date(fiscalYearStart + 1, fiscalConfig.startMonth - 1, 31); // March 31
      break;
    }
    
    case 'custom':
      // For custom ranges, startDate and endDate should be provided separately
      return { startDate: null, endDate: null };
      
    default:
      return { startDate: null, endDate: null };
  }

  return { startDate, endDate };
}

// ============================================================================
// ENTRY FILTERING
// ============================================================================

/**
 * Filter entries by custom date range
 * @param {Array} entries - Array of entry objects
 * @param {Date} startDate - Start date (inclusive)
 * @param {Date} endDate - End date (inclusive)
 * @param {string} dateField - Field to use for date comparison ('date' or 'createdOn')
 * @param {Object} options - Additional options
 * @param {boolean} options.debug - Enable debug logging
 * @returns {Array} Filtered entries
 */
export function filterEntriesByDateRange(entries, startDate, endDate, dateField = 'createdOn', options = {}) {
  const { debug = false } = options;
  
  if (!startDate || !endDate) {
    if (debug) console.log('[DEBUG] Date filtering skipped: missing startDate or endDate');
    return entries;
  }

  if (debug) {
    console.log('[DEBUG] Date filtering:', {
      dateField,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      beforeFilter: entries.length
    });
  }

  // Convert Date objects to YYYY-MM-DD strings for direct comparison (same as Entries page)
  const startDateStr = startDate.toISOString().split('T')[0];
  const endDateStr = endDate.toISOString().split('T')[0];

  const filtered = entries.filter((entry) => {
    const entryDateValue = entry[dateField];
    if (!entryDateValue) {
      if (debug) console.log('[ERROR] Entry missing date field:', entry.id, dateField);
      return false;
    }

    // Use direct string comparison (same as Entries page) instead of Date object comparison
    const entryDateStr = String(entryDateValue).split('T')[0]; // Handle both "2024-10-13" and "2024-10-13T00:00:00.000Z"
    const isInRange = entryDateStr >= startDateStr && entryDateStr <= endDateStr;
    
    if (debug && !isInRange && entries.indexOf(entry) < 3) {
      console.log('[DEBUG] Entry outside date range:', {
        id: entry.id,
        dateField,
        entryDateValue,
        entryDateStr,
        startDateStr,
        endDateStr,
        isInRange
      });
    }
    
    return isInRange;
  });

  if (debug) {
    console.log('[DEBUG] After date filtering:', {
      dateField,
      afterFilter: filtered.length,
      sampleDates: filtered.slice(0, 3).map(e => ({
        id: e.id,
        [dateField]: e[dateField],
        parsedDate: new Date(e[dateField]).toISOString()
      }))
    });
  }

  return filtered;
}

/**
 * Filter entries by date preset period
 * @param {Array} entries - Array of entry objects
 * @param {string} preset - Date preset ('all', 'today', 'thisMonth', 'thisQuarter', 'thisFiscalYear', 'custom', 'customMonths')
 * @param {string} dateField - Field to use for date comparison ('date' or 'createdOn')
 * @param {Object} customRange - Custom date range (for preset='custom')
 * @param {Date} customRange.startDate - Custom start date
 * @param {Date} customRange.endDate - Custom end date
 * @param {Array} customRange.selectedMonths - Selected months (for preset='customMonths')
 * @param {Object} options - Additional options
 * @param {boolean} options.debug - Enable debug logging
 * @returns {Array} Filtered entries
 */
export function filterEntriesByDatePreset(entries, preset, dateField = null, customRange = {}, options = {}) {
  // Use config default if no dateField specified
  const effectiveDateField = dateField || config.dateFiltering.defaultDateField;
  const { debug = config.dateFiltering.debug || false } = options;

  // Return all entries if no filter applied
  if (preset === 'all' || !preset) {
    if (debug) console.log('[DEBUG] Date filtering skipped: preset is "all"');
    return entries;
  }

  let startDate, endDate;

  if (preset === 'custom') {
    // Use provided custom range
    startDate = customRange.startDate;
    endDate = customRange.endDate;
  } else if (preset === 'customMonths') {
    // Calculate dates for custom months
    const range = getDateRangeForPreset(preset, new Date(), customRange.selectedMonths);
    startDate = range.startDate;
    endDate = range.endDate;
  } else if (preset === 'customQuarters') {
    // Calculate dates for custom quarters
    const monthsInQuarters = customRange.selectedQuarters?.flatMap(qValue => {
      const [year, quarter] = qValue.split('-Q');
      const q = parseInt(quarter);
      const startMonth = (q - 1) * 3 + 1; // Q1=1, Q2=4, Q3=7, Q4=10
      return [
        `${year}-${String(startMonth).padStart(2, '0')}`,
        `${year}-${String(startMonth + 1).padStart(2, '0')}`,
        `${year}-${String(startMonth + 2).padStart(2, '0')}`
      ];
    }) || [];
    const range = getDateRangeForPreset('customMonths', new Date(), monthsInQuarters);
    startDate = range.startDate;
    endDate = range.endDate;
  } else if (preset === 'customFiscalYears') {
    // Calculate dates for custom fiscal years
    const fiscalYearRanges = customRange.selectedFiscalYears?.map(fyValue => {
      const startYear = parseInt(fyValue.replace('FY', ''));
      // Fiscal year: April 1 to March 31
      return {
        start: new Date(startYear, 3, 1), // April 1
        end: new Date(startYear + 1, 2, 31) // March 31 next year
      };
    }) || [];
    
    if (fiscalYearRanges.length > 0) {
      startDate = new Date(Math.min(...fiscalYearRanges.map(r => r.start.getTime())));
      endDate = new Date(Math.max(...fiscalYearRanges.map(r => r.end.getTime())));
    }
  } else {
    // Calculate dates for preset period
    const range = getDateRangeForPreset(preset);
    startDate = range.startDate;
    endDate = range.endDate;
  }

  return filterEntriesByDateRange(entries, startDate, endDate, effectiveDateField, options);
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get human-readable description of date preset
 * @param {string} preset - Date preset
 * @returns {string} Human-readable description
 */
export function getDatePresetDescription(preset) {
  if (preset === 'all') return 'All Time';
  
  const presetConfig = config.dateFiltering.presets[preset];
  return presetConfig ? presetConfig.label : 'All Time';
}

/**
 * Get available date field options with descriptions from config
 * @returns {Array} Array of date field options
 */
export function getDateFieldOptions() {
  return Object.entries(config.dateFiltering.availableDateFields).map(([key, fieldConfig]) => ({
    value: fieldConfig.fieldName,
    label: fieldConfig.label,
    description: fieldConfig.description,
    dataverseField: fieldConfig.dataverseField
  }));
}

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

/**
 * Default export with all utilities
 */
export default {
  getDateRangeForPreset,
  filterEntriesByDateRange,
  filterEntriesByDatePreset,
  getDatePresetDescription,
  getDateFieldOptions
};
