/**
 * @file useFormState.js - Custom hook for form state management
 * @purpose Simplify form state, validation, and submission handling
 * 
 * @example
 * import useFormState from '@/hooks/useFormState';
 * 
 * const { values, errors, handleChange, handleSubmit } = useFormState({
 *   initialValues: { name: '', email: '' },
 *   onSubmit: async (values) => { ... },
 *   validate: (values) => { ... }
 * });
 * 
 * @see docs/guides/technical/modular-components.md
 */

import { useState, useCallback } from 'react';

/**
 * Custom hook for form state management
 * @param {Object} config - Configuration object
 * @param {Object} config.initialValues - Initial form values
 * @param {Function} config.onSubmit - Submit handler
 * @param {Function} [config.validate] - Validation function
 * @param {Function} [config.onReset] - Reset handler
 * @returns {Object} Form state and handlers
 */
const useFormState = ({ initialValues = {}, onSubmit, validate, onReset } = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [submitCount, setSubmitCount] = useState(0);

  // Handle field change
  const handleChange = useCallback((nameOrEvent, value) => {
    const fieldName = typeof nameOrEvent === 'string' ? nameOrEvent : nameOrEvent?.target?.name;
    const fieldValue = typeof nameOrEvent === 'string' ? value : nameOrEvent?.target?.value;

    setValues(prev => ({
      ...prev,
      [fieldName]: fieldValue
    }));

    // Clear error on change
    if (errors[fieldName]) {
      setErrors(prev => ({
        ...prev,
        [fieldName]: undefined
      }));
    }
  }, [errors]);

  // Handle field blur
  const handleBlur = useCallback((nameOrEvent) => {
    const fieldName = typeof nameOrEvent === 'string' ? nameOrEvent : nameOrEvent?.target?.name;
    
    setTouched(prev => ({
      ...prev,
      [fieldName]: true
    }));

    // Validate on blur if validation function provided
    if (validate && touched[fieldName]) {
      setIsValidating(true);
      const validationErrors = validate(values);
      setErrors(validationErrors || {});
      setIsValidating(false);
    }
  }, [validate, values, touched]);

  // Set field value programmatically
  const setFieldValue = useCallback((name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  // Set field error programmatically
  const setFieldError = useCallback((name, error) => {
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  }, []);

  // Set field touched programmatically
  const setFieldTouched = useCallback((name, isTouched = true) => {
    setTouched(prev => ({
      ...prev,
      [name]: isTouched
    }));
  }, []);

  // Reset form
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    setSubmitCount(0);
    onReset?.();
  }, [initialValues, onReset]);

  // Handle form submission
  const handleSubmit = useCallback(async (e) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    setSubmitCount(prev => prev + 1);

    // Validate before submit
    if (validate) {
      setIsValidating(true);
      const validationErrors = validate(values);
      setErrors(validationErrors || {});
      setIsValidating(false);

      if (validationErrors && Object.keys(validationErrors).length > 0) {
        return;
      }
    }

    // Submit
    setIsSubmitting(true);
    try {
      await onSubmit?.(values);
    } catch (error) {
      console.error('Form submission error:', error);
      setErrors(prev => ({
        ...prev,
        _form: error.message || 'An error occurred during submission'
      }));
    } finally {
      setIsSubmitting(false);
    }
  }, [values, validate, onSubmit]);

  // Check if form is valid
  const isValid = Object.keys(errors).length === 0;

  // Check if form is dirty
  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValidating,
    isValid,
    isDirty,
    submitCount,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    setValues,
    setErrors,
    reset
  };
};

export default useFormState;
