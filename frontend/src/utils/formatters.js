/**
 * @file formatters.js - Reusable formatting and conversion functions
 * @purpose Centralized utilities for date, time, number, and currency formatting
 * 
 * @description
 * This module provides shared formatting utilities used across multiple pages:
 * - **Date/Time Formatting**: Display and conversion utilities
 * - **Number Formatting**: Smart abbreviations (K, M, B), cleaning
 * - **Currency Formatting**: Amount display with suffixes
 * 
 * @usage
 * ```javascript
 * import { formatSmartAmount, formatDateTimeForDisplay, cleanNumericValue } from '../utils/formatters';
 * 
 * const formattedAmount = formatSmartAmount(2100000); // "$2.1M"
 * const displayDate = formatDateTimeForDisplay('2025-10-08T14:30'); // "10/08/2025 2:30 PM"
 * const cleanValue = cleanNumericValue('1,234.56'); // "1234.56"
 * ```
 * 
 * @see src/pages/Entries.jsx - Primary consumer
 * @see src/pages/Dashboard.jsx - Uses formatSmartAmount
 * @see src/pages/EditEntry.jsx - Uses date/number utilities
 */

// ============================================================================
// DATE & TIME FORMATTING
// ============================================================================

/**
 * Format datetime for display without timezone conversion
 * @param {string} dateTimeString - DateTime string in various formats
 * @returns {string} Formatted date/time string (MM/DD/YYYY HH:MM AM/PM)
 * 
 * @description
 * Handles multiple datetime formats:
 * - YYYY-MM-DDTHH:MM (datetime-local format) - No timezone conversion
 * - ISO format with Z (YYYY-MM-DDTHH:MM:SSZ) - Uses browser locale
 * - Preserves exact input time for form compatibility
 * 
 * @example
 * formatDateTimeForDisplay('2025-10-08T14:30'); // "10/08/2025 2:30 PM"
 * formatDateTimeForDisplay('2025-10-08T14:30:00Z'); // Uses browser locale
 * formatDateTimeForDisplay(null); // "N/A"
 */
export const formatDateTimeForDisplay = (dateTimeString) => {
  if (!dateTimeString) return "N/A";
  
  try {
    // If it's in datetime-local format (YYYY-MM-DDTHH:MM), format it directly without timezone conversion
    if (dateTimeString.includes('T') && !dateTimeString.includes('Z')) {
      // Parse the date parts directly without creating a Date object
      const [datePart, timePart] = dateTimeString.split('T');
      const [year, month, day] = datePart.split('-');
      const [hour, minute] = timePart.split(':');
      
      // Convert to 12-hour format
      let hour12 = parseInt(hour);
      const ampm = hour12 >= 12 ? 'PM' : 'AM';
      hour12 = hour12 % 12;
      if (hour12 === 0) hour12 = 12;
      
      // Format as MM/DD/YYYY HH:MM AM/PM
      return `${month}/${day}/${year} ${hour12}:${minute.padStart(2, '0')} ${ampm}`;
    }
    
    // If it's already in ISO format with timezone, just format it
    if (dateTimeString.includes('T') && dateTimeString.includes('Z')) {
      const date = new Date(dateTimeString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    }
    
    // Fallback to original string
    return dateTimeString;
  } catch (error) {
    console.warn('[ERROR] [formatters] DateTime formatting error:', error);
    return dateTimeString;
  }
};

/**
 * Convert date format from MM/dd/yyyy to yyyy-MM-dd (for form inputs)
 * @param {string} dateString - Date string in various formats
 * @returns {string} Date string in yyyy-MM-dd format
 * 
 * @description
 * Converts various date formats to HTML input[type="date"] compatible format:
 * - MM/dd/yyyy → yyyy-MM-dd
 * - ISO format (YYYY-MM-DDTHH:MM:SSZ) → yyyy-MM-dd
 * - Already yyyy-MM-dd → unchanged
 * 
 * @example
 * convertDateFormat('10/08/2025'); // "2025-10-08"
 * convertDateFormat('2025-10-08T14:30:00Z'); // "2025-10-08"
 * convertDateFormat('2025-10-08'); // "2025-10-08"
 * convertDateFormat(null); // ""
 */
export const convertDateFormat = (dateString) => {
  if (!dateString) return '';
  try {
    // Handle various date formats
    if (dateString.includes('/')) {
      // MM/dd/yyyy format
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    } else if (dateString.includes('T')) {
      // Already in ISO format
      return dateString.split('T')[0];
    }
    return dateString;
  } catch (error) {
    console.warn('[ERROR] [formatters] Date conversion error:', error);
    return dateString;
  }
};

/**
 * Convert datetime format for form inputs (datetime-local)
 * @param {string} dateTimeString - DateTime string in various formats
 * @returns {string} DateTime string in yyyy-MM-ddTHH:mm format
 * 
 * @description
 * Converts various datetime formats to HTML input[type="datetime-local"] compatible format:
 * - "9/13/2025 9:48 AM" → "2025-09-13T09:48"
 * - ISO format → "yyyy-MM-ddTHH:mm"
 * - Already in format → unchanged
 * 
 * @example
 * convertDateTimeFormat('9/13/2025 9:48 AM'); // "2025-09-13T09:48"
 * convertDateTimeFormat('2025-10-08T14:30:00Z'); // "2025-10-08T14:30"
 * convertDateTimeFormat('2025-10-08T14:30'); // "2025-10-08T14:30"
 * convertDateTimeFormat(null); // ""
 */
export const convertDateTimeFormat = (dateTimeString) => {
  if (!dateTimeString) return '';
  try {
    // Handle various datetime formats
    if (dateTimeString.includes(' ')) {
      // "9/13/2025 9:48 AM" format
      const date = new Date(dateTimeString);
      return date.toISOString().slice(0, 16); // yyyy-MM-ddTHH:mm
    } else if (dateTimeString.includes('T')) {
      // Already in ISO format
      return dateTimeString.slice(0, 16);
    }
    return dateTimeString;
  } catch (error) {
    console.warn('[ERROR] [formatters] DateTime conversion error:', error);
    return dateTimeString;
  }
};

// ============================================================================
// NUMBER & CURRENCY FORMATTING
// ============================================================================

/**
 * Smart number formatting function for amount values
 * @param {number|string} value - Numeric value to format
 * @returns {Object} Formatted amount object
 * @returns {string} returns.display - Formatted display string (e.g., "$2.1M")
 * @returns {string} returns.suffix - Suffix used (K, M, B, or empty)
 * @returns {number} returns.raw - Original numeric value
 * @returns {string} returns.formatted - Formatted string (same as display)
 * 
 * @description
 * Auto-formats large numbers with appropriate suffixes:
 * - >= 1B: Billions (e.g., "$2.5B")
 * - >= 1M: Millions (e.g., "$2.1M")
 * - >= 1K: Thousands (e.g., "$250.0K")
 * - < 1K: Cents (e.g., "$125.50")
 * 
 * Used in KPI cards and amount displays across Dashboard and Entries pages.
 * 
 * @example
 * formatSmartAmount(2100000); // { display: "$2.1M", suffix: "M", raw: 2100000, formatted: "$2.1M" }
 * formatSmartAmount(500); // { display: "$500.00", suffix: "", raw: 500, formatted: "$500.00" }
 * formatSmartAmount(0); // { display: "$0", suffix: "", raw: 0 }
 * formatSmartAmount(null); // { display: "$0", suffix: "", raw: 0 }
 */
export const formatSmartAmount = (value) => {
  if (!value || value === 0) return { display: '$0', suffix: '', raw: 0 };
  
  const num = parseFloat(value);
  const absNum = Math.abs(num);
  
  if (absNum >= 1000000000) {
    return {
      display: `$${(num / 1000000000).toFixed(1)}B`,
      suffix: 'B',
      raw: num,
      formatted: `$${(num / 1000000000).toFixed(1)}B`
    };
  } else if (absNum >= 1000000) {
    return {
      display: `$${(num / 1000000).toFixed(1)}M`,
      suffix: 'M',
      raw: num,
      formatted: `$${(num / 1000000).toFixed(1)}M`
    };
  } else if (absNum >= 1000) {
    return {
      display: `$${(num / 1000).toFixed(1)}K`,
      suffix: 'K',
      raw: num,
      formatted: `$${(num / 1000).toFixed(1)}K`
    };
  } else {
    return {
      display: `$${num.toFixed(2)}`,
      suffix: '',
      raw: num,
      formatted: `$${num.toFixed(2)}`
    };
  }
};

/**
 * Clean numeric values by removing commas and converting to string
 * @param {number|string} value - Numeric value with potential formatting
 * @returns {string} Cleaned numeric string without commas
 * 
 * @description
 * Removes formatting characters from numeric values:
 * - Removes commas (1,234 → 1234)
 * - Converts numbers to strings
 * - Returns empty string for null/undefined
 * 
 * Used primarily in form data preparation for EditEntry page.
 * 
 * @example
 * cleanNumericValue('1,234.56'); // "1234.56"
 * cleanNumericValue(1234); // "1234"
 * cleanNumericValue(null); // ""
 * cleanNumericValue(''); // ""
 */
export const cleanNumericValue = (value) => {
  if (!value) return '';
  if (typeof value === 'number') return value.toString();
  // Remove commas and convert to string
  return value.toString().replace(/,/g, '');
};












