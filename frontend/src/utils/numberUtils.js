/**
 * @file numberUtils.js - Number formatting and manipulation utilities
 * @purpose Provide reusable number formatting and calculation logic
 * 
 * @example
 * import { formatCurrency, formatNumber, formatPercent } from '@/utils/numberUtils';
 * 
 * const price = formatCurrency(1234.56, 'USD');
 * const number = formatNumber(1234567);
 * 
 * @see docs/guides/technical/modular-components.md
 */

/**
 * Format number as currency
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: 'USD')
 * @param {string} locale - Locale (default: 'en-US')
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, currency = 'USD', locale = 'en-US') => {
  if (amount === null || amount === undefined || isNaN(amount)) return '';
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency
  }).format(amount);
};

/**
 * Format number with thousands separator
 * @param {number} number - Number to format
 * @param {number} decimals - Number of decimal places (default: 0)
 * @param {string} locale - Locale (default: 'en-US')
 * @returns {string} Formatted number string
 */
export const formatNumber = (number, decimals = 0, locale = 'en-US') => {
  if (number === null || number === undefined || isNaN(number)) return '';
  
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(number);
};

/**
 * Format number as percentage
 * @param {number} value - Value to format (0-1 or 0-100)
 * @param {number} decimals - Number of decimal places (default: 0)
 * @param {boolean} isDecimal - Whether value is decimal (0-1) or percentage (0-100)
 * @returns {string} Formatted percentage string
 */
export const formatPercent = (value, decimals = 0, isDecimal = true) => {
  if (value === null || value === undefined || isNaN(value)) return '';
  
  const percentage = isDecimal ? value * 100 : value;
  return `${percentage.toFixed(decimals)}%`;
};

/**
 * Parse currency string to number
 * @param {string} currencyString - Currency string to parse
 * @returns {number} Parsed number
 */
export const parseCurrency = (currencyString) => {
  if (!currencyString) return 0;
  
  // Remove currency symbols, commas, and spaces
  const cleaned = currencyString.replace(/[^0-9.-]/g, '');
  return parseFloat(cleaned) || 0;
};

/**
 * Round number to specified decimal places
 * @param {number} number - Number to round
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {number} Rounded number
 */
export const roundNumber = (number, decimals = 2) => {
  if (isNaN(number)) return 0;
  
  const factor = Math.pow(10, decimals);
  return Math.round(number * factor) / factor;
};

/**
 * Calculate percentage
 * @param {number} value - Value
 * @param {number} total - Total
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {number} Percentage
 */
export const calculatePercent = (value, total, decimals = 2) => {
  if (!total || isNaN(value) || isNaN(total)) return 0;
  
  const percent = (value / total) * 100;
  return roundNumber(percent, decimals);
};

/**
 * Calculate percentage change
 * @param {number} oldValue - Old value
 * @param {number} newValue - New value
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {number} Percentage change
 */
export const calculatePercentChange = (oldValue, newValue, decimals = 2) => {
  if (!oldValue || isNaN(oldValue) || isNaN(newValue)) return 0;
  
  const change = ((newValue - oldValue) / Math.abs(oldValue)) * 100;
  return roundNumber(change, decimals);
};

/**
 * Format number as compact notation (e.g., 1.2K, 3.4M)
 * @param {number} number - Number to format
 * @param {number} decimals - Number of decimal places (default: 1)
 * @returns {string} Formatted compact number
 */
export const formatCompact = (number, decimals = 1) => {
  if (number === null || number === undefined || isNaN(number)) return '';
  
  const absNum = Math.abs(number);
  const sign = number < 0 ? '-' : '';
  
  if (absNum >= 1e9) {
    return sign + (absNum / 1e9).toFixed(decimals) + 'B';
  }
  if (absNum >= 1e6) {
    return sign + (absNum / 1e6).toFixed(decimals) + 'M';
  }
  if (absNum >= 1e3) {
    return sign + (absNum / 1e3).toFixed(decimals) + 'K';
  }
  return sign + absNum.toString();
};

/**
 * Clamp number between min and max
 * @param {number} number - Number to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped number
 */
export const clamp = (number, min, max) => {
  return Math.min(Math.max(number, min), max);
};

/**
 * Generate random number in range
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @param {boolean} integer - Return integer (default: false)
 * @returns {number} Random number
 */
export const randomInRange = (min, max, integer = false) => {
  const random = Math.random() * (max - min) + min;
  return integer ? Math.floor(random) : random;
};

/**
 * Calculate average of array of numbers
 * @param {number[]} numbers - Array of numbers
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {number} Average
 */
export const average = (numbers, decimals = 2) => {
  if (!numbers || !numbers.length) return 0;
  
  const sum = numbers.reduce((acc, num) => acc + num, 0);
  const avg = sum / numbers.length;
  return roundNumber(avg, decimals);
};

/**
 * Calculate sum of array of numbers
 * @param {number[]} numbers - Array of numbers
 * @returns {number} Sum
 */
export const sum = (numbers) => {
  if (!numbers || !numbers.length) return 0;
  return numbers.reduce((acc, num) => acc + num, 0);
};

/**
 * Find minimum value in array
 * @param {number[]} numbers - Array of numbers
 * @returns {number} Minimum value
 */
export const min = (numbers) => {
  if (!numbers || !numbers.length) return 0;
  return Math.min(...numbers);
};

/**
 * Find maximum value in array
 * @param {number[]} numbers - Array of numbers
 * @returns {number} Maximum value
 */
export const max = (numbers) => {
  if (!numbers || !numbers.length) return 0;
  return Math.max(...numbers);
};

/**
 * Format file size
 * @param {number} bytes - Size in bytes
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Formatted file size
 */
export const formatFileSize = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return roundNumber(bytes / Math.pow(k, i), decimals) + ' ' + sizes[i];
};

/**
 * Check if number is even
 * @param {number} number - Number to check
 * @returns {boolean} True if even
 */
export const isEven = (number) => {
  return number % 2 === 0;
};

/**
 * Check if number is odd
 * @param {number} number - Number to check
 * @returns {boolean} True if odd
 */
export const isOdd = (number) => {
  return number % 2 !== 0;
};
