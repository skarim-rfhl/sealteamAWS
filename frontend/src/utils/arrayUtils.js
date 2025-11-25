/**
 * @file arrayUtils.js - Array manipulation utility functions
 * @purpose Provide reusable array manipulation and filtering logic
 * 
 * @example
 * import { groupBy, unique, sortBy } from '@/utils/arrayUtils';
 * 
 * const grouped = groupBy(items, 'category');
 * const uniqueItems = unique(items, 'id');
 * 
 * @see docs/guides/technical/modular-components.md
 */

/**
 * Remove duplicates from array
 * @param {Array} array - Array to process
 * @param {string} key - Key to check for uniqueness (optional)
 * @returns {Array} Array without duplicates
 */
export const unique = (array, key = null) => {
  if (!array || !Array.isArray(array)) return [];
  
  if (key) {
    const seen = new Set();
    return array.filter(item => {
      const keyValue = item[key];
      if (seen.has(keyValue)) return false;
      seen.add(keyValue);
      return true;
    });
  }
  
  return [...new Set(array)];
};

/**
 * Group array by key
 * @param {Array} array - Array to group
 * @param {string} key - Key to group by
 * @returns {Object} Grouped object
 */
export const groupBy = (array, key) => {
  if (!array || !Array.isArray(array)) return {};
  
  return array.reduce((acc, item) => {
    const groupKey = item[key];
    if (!acc[groupKey]) {
      acc[groupKey] = [];
    }
    acc[groupKey].push(item);
    return acc;
  }, {});
};

/**
 * Sort array by key
 * @param {Array} array - Array to sort
 * @param {string} key - Key to sort by
 * @param {string} direction - Sort direction ('asc' or 'desc', default: 'asc')
 * @returns {Array} Sorted array
 */
export const sortBy = (array, key, direction = 'asc') => {
  if (!array || !Array.isArray(array)) return [];
  
  return [...array].sort((a, b) => {
    const aValue = a[key];
    const bValue = b[key];
    
    if (aValue === bValue) return 0;
    
    const comparison = aValue < bValue ? -1 : 1;
    return direction === 'asc' ? comparison : -comparison;
  });
};

/**
 * Chunk array into smaller arrays
 * @param {Array} array - Array to chunk
 * @param {number} size - Chunk size
 * @returns {Array} Array of chunks
 */
export const chunk = (array, size) => {
  if (!array || !Array.isArray(array)) return [];
  
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * Flatten nested array
 * @param {Array} array - Array to flatten
 * @param {number} depth - Depth to flatten (default: 1)
 * @returns {Array} Flattened array
 */
export const flatten = (array, depth = 1) => {
  if (!array || !Array.isArray(array)) return [];
  
  if (depth === Infinity) {
    return array.flat(Infinity);
  }
  
  return array.flat(depth);
};

/**
 * Get random item from array
 * @param {Array} array - Array to sample from
 * @returns {*} Random item
 */
export const randomItem = (array) => {
  if (!array || !Array.isArray(array) || array.length === 0) return null;
  return array[Math.floor(Math.random() * array.length)];
};

/**
 * Get random items from array
 * @param {Array} array - Array to sample from
 * @param {number} count - Number of items to get
 * @returns {Array} Random items
 */
export const randomItems = (array, count) => {
  if (!array || !Array.isArray(array)) return [];
  
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

/**
 * Shuffle array
 * @param {Array} array - Array to shuffle
 * @returns {Array} Shuffled array
 */
export const shuffle = (array) => {
  if (!array || !Array.isArray(array)) return [];
  
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Find differences between two arrays
 * @param {Array} array1 - First array
 * @param {Array} array2 - Second array
 * @returns {Array} Items in array1 not in array2
 */
export const difference = (array1, array2) => {
  if (!array1 || !Array.isArray(array1)) return [];
  if (!array2 || !Array.isArray(array2)) return array1;
  
  return array1.filter(item => !array2.includes(item));
};

/**
 * Find intersection of two arrays
 * @param {Array} array1 - First array
 * @param {Array} array2 - Second array
 * @returns {Array} Items common to both arrays
 */
export const intersection = (array1, array2) => {
  if (!array1 || !Array.isArray(array1)) return [];
  if (!array2 || !Array.isArray(array2)) return [];
  
  return array1.filter(item => array2.includes(item));
};

/**
 * Find union of two arrays
 * @param {Array} array1 - First array
 * @param {Array} array2 - Second array
 * @returns {Array} Combined unique items from both arrays
 */
export const union = (array1, array2) => {
  if (!array1 || !Array.isArray(array1)) return array2 || [];
  if (!array2 || !Array.isArray(array2)) return array1;
  
  return unique([...array1, ...array2]);
};

/**
 * Partition array based on predicate
 * @param {Array} array - Array to partition
 * @param {Function} predicate - Function to test each item
 * @returns {Array} Array of two arrays [matching, notMatching]
 */
export const partition = (array, predicate) => {
  if (!array || !Array.isArray(array)) return [[], []];
  
  return array.reduce(
    ([pass, fail], item) => {
      return predicate(item) ? [[...pass, item], fail] : [pass, [...fail, item]];
    },
    [[], []]
  );
};

/**
 * Pluck values from array of objects
 * @param {Array} array - Array of objects
 * @param {string} key - Key to pluck
 * @returns {Array} Array of plucked values
 */
export const pluck = (array, key) => {
  if (!array || !Array.isArray(array)) return [];
  return array.map(item => item[key]);
};

/**
 * Remove falsy values from array
 * @param {Array} array - Array to filter
 * @returns {Array} Array without falsy values
 */
export const compact = (array) => {
  if (!array || !Array.isArray(array)) return [];
  return array.filter(Boolean);
};

/**
 * Count occurrences of values in array
 * @param {Array} array - Array to count
 * @returns {Object} Object with counts
 */
export const countBy = (array) => {
  if (!array || !Array.isArray(array)) return {};
  
  return array.reduce((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {});
};

/**
 * Find first item matching predicate
 * @param {Array} array - Array to search
 * @param {Function} predicate - Function to test each item
 * @returns {*} First matching item or undefined
 */
export const findFirst = (array, predicate) => {
  if (!array || !Array.isArray(array)) return undefined;
  return array.find(predicate);
};

/**
 * Find last item matching predicate
 * @param {Array} array - Array to search
 * @param {Function} predicate - Function to test each item
 * @returns {*} Last matching item or undefined
 */
export const findLast = (array, predicate) => {
  if (!array || !Array.isArray(array)) return undefined;
  
  for (let i = array.length - 1; i >= 0; i--) {
    if (predicate(array[i])) {
      return array[i];
    }
  }
  return undefined;
};

/**
 * Check if array is empty
 * @param {Array} array - Array to check
 * @returns {boolean} True if empty
 */
export const isEmpty = (array) => {
  return !array || !Array.isArray(array) || array.length === 0;
};

/**
 * Move item in array
 * @param {Array} array - Array to modify
 * @param {number} fromIndex - Current index
 * @param {number} toIndex - New index
 * @returns {Array} Array with moved item
 */
export const moveItem = (array, fromIndex, toIndex) => {
  if (!array || !Array.isArray(array)) return [];
  
  const result = [...array];
  const [removed] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, removed);
  return result;
};

/**
 * Create range array
 * @param {number} start - Start value
 * @param {number} end - End value
 * @param {number} step - Step value (default: 1)
 * @returns {Array} Range array
 */
export const range = (start, end, step = 1) => {
  const result = [];
  for (let i = start; i <= end; i += step) {
    result.push(i);
  }
  return result;
};
