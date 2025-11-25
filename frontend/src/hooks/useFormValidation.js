/**
 * @file useFormValidation.js - Custom hook for form validation
 * @purpose Extract validation logic from form components
 * 
 * @hook useFormValidation
 * @dependencies
 * - React (useState, useCallback)
 * 
 * @features
 * - Configurable validation rules
 * - Real-time validation
 * - Custom validation functions
 * - Error state management
 * - Field-specific validation
 * 
 * @example
 * const { errors, validateForm, validateField, clearErrors } = useFormValidation({
 *   rules: validationRules,
 *   formData
 * });
 */

import { useState, useCallback } from 'react';

/**
 * useFormValidation - Hook for form validation logic
 * 
 * @param {Object} params - Hook parameters
 * @param {Object} params.rules - Validation rules configuration
 * @param {Object} params.formData - Form data to validate
 * @returns {Object} Hook return object
 * @returns {Object} returns.errors - Current validation errors
 * @returns {Function} returns.validateForm - Validate entire form
 * @returns {Function} returns.validateField - Validate specific field
 * @returns {Function} returns.clearErrors - Clear all or specific errors
 * @returns {Function} returns.clearFieldError - Clear specific field error
 * 
 * @example
 * const { errors, validateForm, validateField, clearErrors } = useFormValidation({
 *   rules: {
 *     staffName: { required: true },
 *     customerRim: { custom: 'validatePositiveNumber' }
 *   },
 *   formData
 * });
 */
const useFormValidation = ({ rules = {}, formData = {} }) => {
  const [errors, setErrors] = useState({});

  // Custom validation functions
  const validationFunctions = {
    validatePositiveNumber: (value) => {
      if (!value) return null;
      const num = parseFloat(value);
      return isNaN(num) || num < 0 ? "Must be a valid positive number" : null;
    },

    validateCurrency: (value) => {
      if (!value) return null;
      const num = parseFloat(value);
      return isNaN(num) || num < 0 ? "Amount must be a valid positive number" : null;
    },

    validateTimeSequence: (fieldName, formData) => {
      // Validate that times are in logical sequence
      if (fieldName === 'officerStartTime' && formData.inboxTime && formData.inboxDate && formData.officerStartDate) {
        const inboxDateTime = new Date(`${formData.inboxDate}T${formData.inboxTime}`);
        const startDateTime = new Date(`${formData.officerStartDate}T${formData.officerStartTime}`);
        
        if (inboxDateTime > startDateTime) {
          return "Officer start time must be after inbox time";
        }
      }

      if (fieldName === 'timeCompletedSubmitted' && formData.officerStartTime && formData.officerStartDate && formData.timeCompletedDate) {
        const startDateTime = new Date(`${formData.officerStartDate}T${formData.officerStartTime}`);
        const endDateTime = new Date(`${formData.timeCompletedDate}T${formData.timeCompletedSubmitted}`);
        
        if (startDateTime >= endDateTime) {
          return "Completion time must be after officer start time";
        }
      }

      return null;
    }
  };

  // Validate a single field
  const validateField = useCallback((fieldName, value) => {
    const fieldRules = rules[fieldName];
    if (!fieldRules) return null;

    // Required validation
    if (fieldRules.required && (!value || value.toString().trim() === '')) {
      return `${fieldRules.label || fieldName} is required`;
    }

    // Custom validation
    if (fieldRules.custom && validationFunctions[fieldRules.custom]) {
      if (fieldRules.custom === 'validateTimeSequence') {
        return validationFunctions[fieldRules.custom](fieldName, formData);
      } else {
        return validationFunctions[fieldRules.custom](value);
      }
    }

    return null;
  }, [rules, formData]);

  // Validate entire form
  const validateForm = useCallback(() => {
    const newErrors = {};

    // Validate all fields with rules
    Object.keys(rules).forEach(fieldName => {
      const error = validateField(fieldName, formData[fieldName]);
      if (error) {
        newErrors[fieldName] = error;
      }
    });

    // Additional form-level validations
    try {
      // Required field validations
      if (!formData.staffName?.toString().trim()) newErrors.staffName = "Staff name is required";
      if (!formData.date) newErrors.date = "Date is required";
      if (!formData.function?.toString().trim()) newErrors.function = "Function is required";
      if (!formData.territory?.toString().trim()) newErrors.territory = "Territory is required";
      if (!formData.branch?.toString().trim()) newErrors.branch = "Branch is required";
      if (!formData.region?.toString().trim()) newErrors.region = "Region is required";
    } catch (error) {
      console.error('[ERROR] Validation error:', error);
      newErrors.general = "Form validation error. Please check your inputs.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, rules, validateField]);

  // Clear all errors
  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  // Clear specific field error
  const clearFieldError = useCallback((fieldName) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  // Clear error when field changes
  const handleFieldChange = useCallback((fieldName) => {
    if (errors[fieldName]) {
      clearFieldError(fieldName);
    }
  }, [errors, clearFieldError]);

  return {
    errors,
    validateForm,
    validateField,
    clearErrors,
    clearFieldError,
    handleFieldChange
  };
};

export default useFormValidation;
