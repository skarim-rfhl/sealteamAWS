/**
 * @file workingMinutesHelpers.js
 * @purpose Utility functions for handling working minutes
 * 
 * @description
 * The officerWorkingMinutes field now stores the final calculated value:
 * - For entries with interruptions: main time minus interruption time
 * - For regular entries: total working time
 * 
 * This utility provides a consistent way to get working minutes values
 * across the entire application.
 * 
 * @usage
 * ```javascript
 * import { getEffectiveWorkingMinutes } from './utils/workingMinutesHelpers';
 * 
 * const minutes = getEffectiveWorkingMinutes(entry);
 * // Returns officerWorkingMinutes (always the correct value)
 * ```
 */

/**
 * Get the effective working minutes for an entry
 * 
 * @param {Object} entry - The entry object from Dataverse
 * @returns {number} The effective working minutes
 * 
 * @logic
 * Simply returns officerWorkingMinutes, which now contains the correct value:
 * - For entries with interruptions: already adjusted (main time minus interruption time)
 * - For regular entries: total working time
 * 
 * @example
 * // Regular entry
 * entry = { officerWorkingMinutes: 60 }
 * getEffectiveWorkingMinutes(entry) // Returns: 60
 * 
 * // Entry with interruptions (already adjusted)
 * entry = { officerWorkingMinutes: 45 }
 * getEffectiveWorkingMinutes(entry) // Returns: 45 (main time minus interruptions)
 */
export const getEffectiveWorkingMinutes = (entry) => {
  if (!entry) return 0;
  
  // officerWorkingMinutes now always contains the correct value
  return parseFloat(entry.officerWorkingMinutes) || 0;
};

/**
 * Check if an entry has interrupt-adjusted working minutes
 * 
 * @param {Object} entry - The entry object
 * @returns {boolean} True if entry has interrupt adjustments
 * 
 * @note This function is now deprecated since officerWorkingMinutes
 * always contains the correct adjusted value. Kept for backward compatibility.
 */
export const hasInterruptAdjustment = (entry) => {
  // Since officerWorkingMinutes now always contains the correct value,
  // we can't determine if there were interruptions from the data alone
  // This function is kept for backward compatibility but always returns false
  return false;
};

/**
 * Get working minutes breakdown for an entry
 * Useful for displaying detailed time information
 * 
 * @param {Object} entry - The entry object
 * @returns {Object} Breakdown of working minutes
 * 
 * @note Since officerWorkingMinutes now contains the final adjusted value,
 * this breakdown is simplified.
 */
export const getWorkingMinutesBreakdown = (entry) => {
  if (!entry) {
    return {
      total: 0,
      effective: 0,
      interruptions: 0,
      hasInterruptions: false
    };
  }
  
  const effective = getEffectiveWorkingMinutes(entry);
  
  return {
    total: effective,
    effective: effective,
    interruptions: 0,
    hasInterruptions: false
  };
};

