/**
 * @file stringUtils.js - String manipulation utility functions
 * @purpose Provide reusable string manipulation and formatting logic
 * 
 * @example
 * import { capitalize, truncate, slugify } from '@/utils/stringUtils';
 * 
 * const capitalized = capitalize('hello world');
 * const truncated = truncate('Lorem ipsum dolor sit amet', 20);
 * 
 * @see docs/guides/technical/modular-components.md
 */

/**
 * Capitalize first letter of string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Capitalize first letter of each word
 * @param {string} str - String to capitalize
 * @returns {string} Title case string
 */
export const titleCase = (str) => {
  if (!str) return '';
  return str.split(' ').map(capitalize).join(' ');
};

/**
 * Convert string to camelCase
 * @param {string} str - String to convert
 * @returns {string} camelCase string
 */
export const camelCase = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase());
};

/**
 * Convert string to snake_case
 * @param {string} str - String to convert
 * @returns {string} snake_case string
 */
export const snakeCase = (str) => {
  if (!str) return '';
  return str
    .replace(/\W+/g, ' ')
    .split(/ |\B(?=[A-Z])/)
    .map(word => word.toLowerCase())
    .join('_');
};

/**
 * Convert string to kebab-case
 * @param {string} str - String to convert
 * @returns {string} kebab-case string
 */
export const kebabCase = (str) => {
  if (!str) return '';
  return str
    .replace(/\W+/g, ' ')
    .split(/ |\B(?=[A-Z])/)
    .map(word => word.toLowerCase())
    .join('-');
};

/**
 * Create URL-friendly slug
 * @param {string} str - String to slugify
 * @returns {string} Slugified string
 */
export const slugify = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Truncate string to specified length
 * @param {string} str - String to truncate
 * @param {number} length - Maximum length
 * @param {string} suffix - Suffix to add (default: '...')
 * @returns {string} Truncated string
 */
export const truncate = (str, length, suffix = '...') => {
  if (!str) return '';
  if (str.length <= length) return str;
  return str.substring(0, length) + suffix;
};

/**
 * Truncate string to specified number of words
 * @param {string} str - String to truncate
 * @param {number} wordCount - Maximum number of words
 * @param {string} suffix - Suffix to add (default: '...')
 * @returns {string} Truncated string
 */
export const truncateWords = (str, wordCount, suffix = '...') => {
  if (!str) return '';
  const words = str.split(' ');
  if (words.length <= wordCount) return str;
  return words.slice(0, wordCount).join(' ') + suffix;
};

/**
 * Remove HTML tags from string
 * @param {string} html - HTML string
 * @returns {string} Plain text string
 */
export const stripHTML = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '');
};

/**
 * Escape HTML special characters
 * @param {string} str - String to escape
 * @returns {string} Escaped string
 */
export const escapeHTML = (str) => {
  if (!str) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;'
  };
  return str.replace(/[&<>"'/]/g, char => map[char]);
};

/**
 * Check if string contains substring (case-insensitive)
 * @param {string} str - String to search
 * @param {string} substring - Substring to find
 * @returns {boolean} True if contains substring
 */
export const containsIgnoreCase = (str, substring) => {
  if (!str || !substring) return false;
  return str.toLowerCase().includes(substring.toLowerCase());
};

/**
 * Count occurrences of substring in string
 * @param {string} str - String to search
 * @param {string} substring - Substring to count
 * @returns {number} Number of occurrences
 */
export const countOccurrences = (str, substring) => {
  if (!str || !substring) return 0;
  return (str.match(new RegExp(substring, 'g')) || []).length;
};

/**
 * Reverse string
 * @param {string} str - String to reverse
 * @returns {string} Reversed string
 */
export const reverse = (str) => {
  if (!str) return '';
  return str.split('').reverse().join('');
};

/**
 * Check if string is palindrome
 * @param {string} str - String to check
 * @returns {boolean} True if palindrome
 */
export const isPalindrome = (str) => {
  if (!str) return false;
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  return cleaned === reverse(cleaned);
};

/**
 * Remove extra whitespace
 * @param {string} str - String to clean
 * @returns {string} Cleaned string
 */
export const removeExtraWhitespace = (str) => {
  if (!str) return '';
  return str.replace(/\s+/g, ' ').trim();
};

/**
 * Pad string to specified length
 * @param {string} str - String to pad
 * @param {number} length - Target length
 * @param {string} char - Padding character (default: ' ')
 * @param {string} position - Padding position ('start' or 'end', default: 'end')
 * @returns {string} Padded string
 */
export const pad = (str, length, char = ' ', position = 'end') => {
  if (!str) return '';
  const strLength = str.length;
  if (strLength >= length) return str;
  
  const padding = char.repeat(length - strLength);
  return position === 'start' ? padding + str : str + padding;
};

/**
 * Extract initials from name
 * @param {string} name - Full name
 * @param {number} maxInitials - Maximum number of initials (default: 2)
 * @returns {string} Initials
 */
export const getInitials = (name, maxInitials = 2) => {
  if (!name) return '';
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .slice(0, maxInitials)
    .join('');
};

/**
 * Mask string (e.g., for credit cards, SSNs)
 * @param {string} str - String to mask
 * @param {number} visibleChars - Number of characters to leave visible (default: 4)
 * @param {string} maskChar - Masking character (default: '*')
 * @param {string} position - Position of visible chars ('start' or 'end', default: 'end')
 * @returns {string} Masked string
 */
export const maskString = (str, visibleChars = 4, maskChar = '*', position = 'end') => {
  if (!str) return '';
  if (str.length <= visibleChars) return str;
  
  const masked = maskChar.repeat(str.length - visibleChars);
  return position === 'start' ? str.substring(0, visibleChars) + masked : masked + str.substring(str.length - visibleChars);
};

/**
 * Generate random string
 * @param {number} length - Length of string
 * @param {string} charset - Character set (default: alphanumeric)
 * @returns {string} Random string
 */
export const randomString = (length, charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789') => {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return result;
};

/**
 * Check if string is empty or whitespace
 * @param {string} str - String to check
 * @returns {boolean} True if empty or whitespace
 */
export const isBlank = (str) => {
  return !str || str.trim().length === 0;
};

/**
 * Convert string to boolean
 * @param {string} str - String to convert
 * @returns {boolean} Boolean value
 */
export const toBoolean = (str) => {
  if (!str) return false;
  const lowerStr = str.toString().toLowerCase();
  return lowerStr === 'true' || lowerStr === '1' || lowerStr === 'yes';
};
