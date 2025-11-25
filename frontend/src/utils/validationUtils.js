/**
 * @file validationUtils.js - Validation utility functions
 * @purpose Provide reusable validation logic for forms and inputs
 * 
 * @example
 * import { isValidEmail, isValidPhone, validateRequired } from '@/utils/validationUtils';
 * 
 * const emailError = isValidEmail(email) ? null : 'Invalid email address';
 * const phoneError = isValidPhone(phone) ? null : 'Invalid phone number';
 * 
 * @see docs/guides/technical/modular-components.md
 */

/**
 * Validate if a value is not empty
 * @param {*} value - Value to validate
 * @returns {boolean} True if value is not empty
 */
export const validateRequired = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
};

/**
 * Validate email address format
 * @param {string} email - Email to validate
 * @returns {boolean} True if email is valid
 */
export const isValidEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number format (flexible for various formats)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} True if phone is valid
 */
export const isValidPhone = (phone) => {
  if (!phone) return false;
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} True if URL is valid
 */
export const isValidURL = (url) => {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate minimum length
 * @param {string} value - Value to validate
 * @param {number} minLength - Minimum length
 * @returns {boolean} True if value meets minimum length
 */
export const validateMinLength = (value, minLength) => {
  if (!value) return false;
  return value.length >= minLength;
};

/**
 * Validate maximum length
 * @param {string} value - Value to validate
 * @param {number} maxLength - Maximum length
 * @returns {boolean} True if value meets maximum length
 */
export const validateMaxLength = (value, maxLength) => {
  if (!value) return true;
  return value.length <= maxLength;
};

/**
 * Validate numeric value
 * @param {*} value - Value to validate
 * @returns {boolean} True if value is numeric
 */
export const isNumeric = (value) => {
  if (value === null || value === undefined || value === '') return false;
  return !isNaN(parseFloat(value)) && isFinite(value);
};

/**
 * Validate value is within range
 * @param {number} value - Value to validate
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {boolean} True if value is within range
 */
export const isInRange = (value, min, max) => {
  const num = parseFloat(value);
  if (isNaN(num)) return false;
  return num >= min && num <= max;
};

/**
 * Validate date format (YYYY-MM-DD)
 * @param {string} date - Date string to validate
 * @returns {boolean} True if date is valid
 */
export const isValidDate = (date) => {
  if (!date) return false;
  const dateObj = new Date(date);
  return dateObj instanceof Date && !isNaN(dateObj);
};

/**
 * Validate date is in the past
 * @param {string} date - Date string to validate
 * @returns {boolean} True if date is in the past
 */
export const isDateInPast = (date) => {
  if (!isValidDate(date)) return false;
  return new Date(date) < new Date();
};

/**
 * Validate date is in the future
 * @param {string} date - Date string to validate
 * @returns {boolean} True if date is in the future
 */
export const isDateInFuture = (date) => {
  if (!isValidDate(date)) return false;
  return new Date(date) > new Date();
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @param {Object} options - Validation options
 * @param {number} options.minLength - Minimum length (default: 8)
 * @param {boolean} options.requireUppercase - Require uppercase letter (default: true)
 * @param {boolean} options.requireLowercase - Require lowercase letter (default: true)
 * @param {boolean} options.requireNumber - Require number (default: true)
 * @param {boolean} options.requireSpecial - Require special character (default: false)
 * @returns {Object} Object with isValid boolean and errors array
 */
export const validatePassword = (password, options = {}) => {
  const {
    minLength = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumber = true,
    requireSpecial = false
  } = options;

  const errors = [];

  if (!password || password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters long`);
  }

  if (requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (requireNumber && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (requireSpecial && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validate credit card number using Luhn algorithm
 * @param {string} cardNumber - Credit card number
 * @returns {boolean} True if card number is valid
 */
export const isValidCreditCard = (cardNumber) => {
  if (!cardNumber) return false;
  
  // Remove spaces and dashes
  const cleaned = cardNumber.replace(/[\s\-]/g, '');
  
  if (!/^\d+$/.test(cleaned)) return false;
  
  // Luhn algorithm
  let sum = 0;
  let isEven = false;
  
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
};

/**
 * Create a validation schema
 * @param {Object} schema - Validation schema
 * @returns {Function} Validation function
 * 
 * @example
 * const validateForm = createValidator({
 *   email: { required: true, email: true },
 *   age: { required: true, min: 18, max: 100 }
 * });
 * 
 * const errors = validateForm({ email: 'test@example.com', age: 25 });
 */
export const createValidator = (schema) => {
  return (data) => {
    const errors = {};
    
    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field];
      const fieldErrors = [];
      
      if (rules.required && !validateRequired(value)) {
        fieldErrors.push(`${field} is required`);
      }
      
      if (rules.email && value && !isValidEmail(value)) {
        fieldErrors.push(`${field} must be a valid email`);
      }
      
      if (rules.phone && value && !isValidPhone(value)) {
        fieldErrors.push(`${field} must be a valid phone number`);
      }
      
      if (rules.minLength && value && !validateMinLength(value, rules.minLength)) {
        fieldErrors.push(`${field} must be at least ${rules.minLength} characters`);
      }
      
      if (rules.maxLength && value && !validateMaxLength(value, rules.maxLength)) {
        fieldErrors.push(`${field} must be at most ${rules.maxLength} characters`);
      }
      
      if (rules.min !== undefined && value && parseFloat(value) < rules.min) {
        fieldErrors.push(`${field} must be at least ${rules.min}`);
      }
      
      if (rules.max !== undefined && value && parseFloat(value) > rules.max) {
        fieldErrors.push(`${field} must be at most ${rules.max}`);
      }
      
      if (rules.custom && typeof rules.custom === 'function') {
        const customError = rules.custom(value, data);
        if (customError) {
          fieldErrors.push(customError);
        }
      }
      
      if (fieldErrors.length > 0) {
        errors[field] = fieldErrors;
      }
    }
    
    return errors;
  };
};
