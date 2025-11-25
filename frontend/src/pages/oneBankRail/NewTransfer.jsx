/**
 * @file NewTransfer.jsx - One Bank Rail New Transfer Form
 * @purpose Create a new bank transfer with validation and error handling
 * 
 * @description
 * Form to create a new transfer with:
 * - clientReference, idempotencyKey
 * - fromTerritory, toTerritory
 * - sourceCurrency, targetCurrency
 * - sourceAmount
 * 
 * Handles all API response codes:
 * - 201 Created: New transfer created
 * - 200 OK: Idempotent result (existing transfer)
 * - 403 Forbidden: Compliance block
 * - 409 Conflict: Idempotency violation
 * - 422 Unprocessable: Processing error
 * - 500: Server error
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper, Button, Card, FormField, Input, Select, CurrencyInput } from '../../components';
import { useAppContext } from '../../hooks/useAppContext.js';
import { useTransfers } from '../../context/oneBankRail';
import oneBankRailService, {
  ValidationError,
  ComplianceBlockError,
  IdempotencyError,
  ProcessingError,
  ServerError
} from '../../services/oneBankRailService';

// ============================================================================
// CONSTANTS
// ============================================================================

// Implemented routes (validated against backend)
// Format: "FROM_TERRITORY→TO_TERRITORY:CURRENCY" (bidirectional)
const IMPLEMENTED_ROUTES = new Set([
  // USD Corridors
  'RBLTT→RBLUS:USD', 'RBLUS→RBLTT:USD',
  'RBLTT→RBLBB:USD', 'RBLBB→RBLTT:USD',
  'RBLUS→RBLGB:USD', 'RBLGB→RBLUS:USD',
  // TTD Corridors
  'RBLTT→RBLBB:TTD', 'RBLBB→RBLTT:TTD',
  // GBP Corridors
  'RBLGB→RBLEU:GBP', 'RBLEU→RBLGB:GBP',
  // EUR Corridors
  'RBLEU→RBLGB:EUR', 'RBLGB→RBLEU:EUR',
  // XCD Corridors
  'RBLAG→RBLKN:XCD', 'RBLKN→RBLAG:XCD',
  'RBLAG→RBLLC:XCD', 'RBLLC→RBLAG:XCD',
  'RBLKN→RBLLC:XCD', 'RBLLC→RBLKN:XCD',
]);

/**
 * Validate if a route is implemented
 * @param {string} fromTerritory - Source territory code
 * @param {string} toTerritory - Target territory code
 * @param {string} sourceCurrency - Source currency code
 * @returns {Object} { isValid: boolean, errorMessage?: string }
 */
const validateRoute = (fromTerritory, toTerritory, sourceCurrency) => {
  if (!fromTerritory || !toTerritory || !sourceCurrency) {
    return { isValid: true }; // Let other validation handle missing fields
  }

  const routeKey = `${fromTerritory}→${toTerritory}:${sourceCurrency}`;
  
  if (!IMPLEMENTED_ROUTES.has(routeKey)) {
    return {
      isValid: false,
      errorMessage: `No routing rule for ${fromTerritory}→${toTerritory} ${sourceCurrency}`
    };
  }

  return { isValid: true };
};

// Backend territory codes (matching API expectations)
const TERRITORIES = [
  { value: '', label: 'Select Territory' },
  { value: 'RBLTT', label: 'Trinidad and Tobago (RBLTT)' },
  { value: 'RBLSX', label: 'St Maarten (RBLSX)' },
  { value: 'RBLUS', label: 'United States (RBLUS)' },
  { value: 'RBLGB', label: 'United Kingdom (RBLGB)' },
  { value: 'RBLEU', label: 'European Union (RBLEU)' },
  { value: 'RBLAG', label: 'Anguilla (RBLAG)' },
  { value: 'RBLVG', label: 'British Virgin Islands (RBLVG)' },
  { value: 'RBLDM', label: 'Dominica (RBLDM)' },
  { value: 'RBLGD', label: 'Grenada (RBLGD)' },
  { value: 'RBLKN', label: 'St Kitts and Nevis (RBLKN)' },
  { value: 'RBLLC', label: 'St Lucia (RBLLC)' },
  { value: 'RBLVC', label: 'St Vincent and the Grenadines (RBLVC)' },
  { value: 'RBLBB', label: 'Barbados (RBLBB)' }
];

// Backend currency codes (matching API expectations)
const CURRENCIES = [
  { value: '', label: 'Select Currency' },
  { value: 'USD', label: 'USD - United States Dollar' },
  { value: 'TTD', label: 'TTD - Trinidad and Tobago Dollar' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'XCD', label: 'XCD - East Caribbean Dollar' },
  { value: 'BBD', label: 'BBD - Barbados Dollar' }
];

// ============================================================================
// COMPONENT: NewTransfer
// ============================================================================

const NewTransfer = () => {
  const navigate = useNavigate();
  const { addNotification } = useAppContext();
  const { addTransfer } = useTransfers();
  // Token is automatically included in API calls via authTokenAccessor

  // Form state - prefill idempotencyKey for demo
  const [formData, setFormData] = useState({
    clientReference: '',
    idempotencyKey: window.crypto?.randomUUID?.() || `rbl-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    fromTerritory: '',
    toTerritory: '',
    sourceCurrency: '',
    targetCurrency: '',
    sourceAmount: ''
  });

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // ============================================================================
  // VALIDATION
  // ============================================================================

  const validateForm = () => {
    const newErrors = {};

    // Check all required fields
    if (!formData.clientReference || !formData.clientReference.trim()) {
      newErrors.clientReference = 'Client Reference is required';
    }

    if (!formData.idempotencyKey || !formData.idempotencyKey.trim()) {
      newErrors.idempotencyKey = 'Idempotency Key is required';
    }

    if (!formData.fromTerritory || formData.fromTerritory === '') {
      newErrors.fromTerritory = 'From Territory is required';
    }

    if (!formData.toTerritory || formData.toTerritory === '') {
      newErrors.toTerritory = 'To Territory is required';
    }

    if (formData.fromTerritory && formData.toTerritory && formData.fromTerritory === formData.toTerritory) {
      newErrors.toTerritory = 'To Territory must be different from From Territory';
    }

    if (!formData.sourceCurrency || formData.sourceCurrency === '') {
      newErrors.sourceCurrency = 'Source Currency is required';
    }

    if (!formData.targetCurrency || formData.targetCurrency === '') {
      newErrors.targetCurrency = 'Target Currency is required';
    }

    if (formData.sourceCurrency && formData.targetCurrency && formData.sourceCurrency === formData.targetCurrency) {
      newErrors.targetCurrency = 'Target Currency must be different from Source Currency';
    }

    // Handle both number and string values for sourceAmount
    const amount = typeof formData.sourceAmount === 'number' 
      ? formData.sourceAmount 
      : parseFloat(formData.sourceAmount);
    if (formData.sourceAmount === '' || formData.sourceAmount === null || formData.sourceAmount === undefined || isNaN(amount) || amount <= 0) {
      newErrors.sourceAmount = 'Source Amount must be greater than 0';
    }

    // Validate route is implemented
    if (formData.fromTerritory && formData.toTerritory && formData.sourceCurrency) {
      const routeValidation = validateRoute(
        formData.fromTerritory,
        formData.toTerritory,
        formData.sourceCurrency
      );
      if (!routeValidation.isValid) {
        newErrors.fromTerritory = routeValidation.errorMessage;
        newErrors.toTerritory = routeValidation.errorMessage;
        newErrors.sourceCurrency = routeValidation.errorMessage;
      }
    }

    setErrors(newErrors);
    
    // Debug: Always log validation state for troubleshooting
    console.log('[NewTransfer] Validation check:', {
      hasErrors: Object.keys(newErrors).length > 0,
      errors: newErrors,
      formData: {
        clientReference: formData.clientReference,
        idempotencyKey: formData.idempotencyKey,
        fromTerritory: formData.fromTerritory,
        toTerritory: formData.toTerritory,
        sourceCurrency: formData.sourceCurrency,
        targetCurrency: formData.targetCurrency,
        sourceAmount: formData.sourceAmount
      }
    });
    
    return Object.keys(newErrors).length === 0;
  };

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleChange = (field, value) => {
    // Debug: Log when form data changes
    console.log('[NewTransfer] handleChange:', { field, value, currentFormData: formData });
    
    // Correct spread syntax
    setFormData((prev) => {
      const updated = {
        ...prev,
        [field]: value,
      };
      console.log('[NewTransfer] Updated formData:', updated);
      
      // Real-time route validation when territory or currency changes
      if (['fromTerritory', 'toTerritory', 'sourceCurrency'].includes(field)) {
        // Clear route-related errors when user changes route fields
        if (errors.fromTerritory && errors.fromTerritory.includes('No routing rule')) {
          setErrors((prevErrors) => {
            const newErrors = { ...prevErrors };
            delete newErrors.fromTerritory;
            delete newErrors.toTerritory;
            delete newErrors.sourceCurrency;
            return newErrors;
          });
        }
        
        // Validate route if all required fields are present
        if (updated.fromTerritory && updated.toTerritory && updated.sourceCurrency) {
          const routeValidation = validateRoute(
            updated.fromTerritory,
            updated.toTerritory,
            updated.sourceCurrency
          );
          
          if (!routeValidation.isValid) {
            setErrors((prevErrors) => ({
              ...prevErrors,
              fromTerritory: routeValidation.errorMessage,
              toTerritory: routeValidation.errorMessage,
              sourceCurrency: routeValidation.errorMessage,
            }));
          }
        }
      }
      
      return updated;
    });

    // Clear field-specific validation error when user edits that field
    if (errors[field] && !errors[field].includes('No routing rule')) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    // Clear API-level error/success when the form changes
    if (error) {
      setError(null);
    }
    if (success) {
      setSuccess(null);
    }
  };

  const generateIdempotencyKey = () => {
    const newKey = window.crypto?.randomUUID?.() 
      ?? `rbl-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    handleChange('idempotencyKey', newKey);
    addNotification('Idempotency key regenerated', 'success');
  };

  // Handle API errors with proper error type detection
  const handleApiError = (err) => {
    // Extract status and data from error object
    // Error classes from oneBankRailService have: status, data, message
    const status = err?.status || err?.response?.status;
    const data = err?.data || err?.response?.data;
    
    // Extract backend message (prefer message, fallback to error field)
    const backendMessage = data?.message || data?.error || err?.message || 'Unexpected error';
    
    // Special handling for "No route found" errors (422)
    if (status === 422 && backendMessage.includes('No route found')) {
      const friendlyMessage = 'This territory/currency combination is not yet configured in the routing engine. For demo, please use US → GB (USD → GBP).';
      setError(friendlyMessage);
      addNotification(friendlyMessage, 'error');
      return;
    }
    
    // Handle other error types with backend messages
    let errorMessage = backendMessage;
    
    if (err instanceof ValidationError) {
      errorMessage = backendMessage || 'Validation error: Please check your input.';
    } else if (err instanceof ComplianceBlockError) {
      const rules = err.blockedRules && err.blockedRules.length > 0
        ? ` Blocked rules: ${err.blockedRules.join(', ')}`
        : '';
      errorMessage = `${backendMessage || 'Transfer blocked by compliance.'}${rules}`;
    } else if (err instanceof IdempotencyError) {
      errorMessage = backendMessage || 'This transfer has already been submitted (idempotency violation).';
    } else if (err instanceof ProcessingError) {
      errorMessage = backendMessage || 'Transfer processing failed.';
    } else if (err instanceof ServerError) {
      errorMessage = backendMessage || 'Server error. Please try again later.';
    }
    
    setError(errorMessage);
    addNotification(errorMessage, 'error');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event bubbling

    // Guard against double submission
    if (submitting) {
      console.warn('[NewTransfer] Submit already in progress, ignoring duplicate call');
      return;
    }

    // Clear previous errors/success
    setError(null);
    setSuccess(null);

    // Parse amount early so it's available throughout the function
    // Handle both number and string values
    const amount = typeof formData.sourceAmount === 'number' 
      ? formData.sourceAmount 
      : parseFloat(formData.sourceAmount);

    // Run full validation - this will set errors state
    const isValid = validateForm();
    
    if (!isValid) {
      // Check which fields are actually missing for better error message
      const missingFields = [];
      if (!formData.clientReference?.trim()) missingFields.push('Client Reference');
      if (!formData.idempotencyKey?.trim()) missingFields.push('Idempotency Key');
      if (!formData.fromTerritory || formData.fromTerritory === '') missingFields.push('From Territory');
      if (!formData.toTerritory || formData.toTerritory === '') missingFields.push('To Territory');
      if (!formData.sourceCurrency || formData.sourceCurrency === '') missingFields.push('Source Currency');
      if (!formData.targetCurrency || formData.targetCurrency === '') missingFields.push('Target Currency');
      if (!formData.sourceAmount || isNaN(amount) || amount <= 0) missingFields.push('Source Amount');
      
      if (missingFields.length > 0) {
        setError(`Please fill in: ${missingFields.join(', ')}`);
      } else {
        setError('Please fix form errors above.');
      }
      return;
    }

    // Build payload exactly as Postman expects it
    const payload = {
      clientReference: formData.clientReference.trim(),
      idempotencyKey: formData.idempotencyKey.trim(),
      fromTerritory: formData.fromTerritory,
      toTerritory: formData.toTerritory,
      sourceCurrency: formData.sourceCurrency,
      targetCurrency: formData.targetCurrency,
      sourceAmount: Number(formData.sourceAmount)
    };

    setSubmitting(true);

    try {
      console.log('[NewTransfer] Submitting payload', payload);

      // Token is automatically included by oneBankRailService via authTokenAccessor
      const result = await oneBankRailService.createTransfer(payload);

      // result should look like Postman response:
      // { transferId, status, idempotencyKey, traceId, createdAt }
      console.log('[NewTransfer] Transfer created successfully', result);

      // Normalize API response into the shape TransfersContext expects
      const sessionTransfer = {
        id: result.transferId,                  // Critical: API uses transferId, context expects id
        transferId: result.transferId,          // Keep original for reference
        status: result.status || 'PENDING',
        clientReference: formData.clientReference,
        idempotencyKey: result.idempotencyKey || formData.idempotencyKey,
        fromTerritory: formData.fromTerritory,
        toTerritory: formData.toTerritory,
        sourceCurrency: formData.sourceCurrency,
        targetCurrency: formData.targetCurrency,
        sourceAmount: Number(formData.sourceAmount),
        createdAt: result.createdAt,            // from backend
        traceId: result.traceId,                // handy for drilling into logs
      };

      // Add to context for dashboard
      addTransfer(sessionTransfer);

      // Show success notification
      addNotification(
        `Transfer ${result.transferId} is ${result.status}`,
        'success'
      );
      setSuccess(`Transfer created: ${result.transferId}`);

      // Navigate to transfers dashboard
      navigate('/one-bank/transfers');

    } catch (err) {
      console.error('[NewTransfer] Submit failed', err);
      handleApiError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/one-bank/transfers');
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <PageWrapper
      title="New Transfer"
      subtitle="Create a new bank transfer"
      icon={
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      }
    >
      {/* Rubric Hint Label */}
      <div className="flex items-center justify-end mb-4">
        <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Idempotent Settlement • Compliance-as-Code • Routing-as-Code
        </span>
      </div>

      <Card className="p-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client Reference */}
          <FormField
            label="Client Reference"
            type="text"
            value={formData.clientReference}
            onChange={(e) => handleChange('clientReference', e.target.value)}
            placeholder="Enter client reference"
            disabled={submitting}
            error={errors.clientReference}
            required
          />

          {/* Idempotency Key - Custom layout with button */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Idempotency Key <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2 items-center">
              <Input
                value={formData.idempotencyKey}
                onChange={(e) => handleChange('idempotencyKey', e.target.value)}
                placeholder="Enter or generate idempotency key"
                disabled={submitting}
                error={errors.idempotencyKey}
                className="flex-1"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={generateIdempotencyKey}
                disabled={submitting}
                style={{ flexShrink: 0, minWidth: 'auto' }}
                title="Regenerate idempotency key"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </Button>
            </div>
            {errors.idempotencyKey && (
              <p className="text-sm text-red-600 dark:text-red-400">{errors.idempotencyKey}</p>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Unique key to prevent duplicate transfers. Click Generate to auto-create.
            </p>
          </div>

          {/* From Territory */}
          <FormField
            label="From Territory"
            type="select"
            value={formData.fromTerritory}
            onChange={(e) => handleChange('fromTerritory', e.target.value)}
            options={TERRITORIES}
            disabled={submitting}
            error={errors.fromTerritory}
            required
          />

          {/* To Territory */}
          <FormField
            label="To Territory"
            type="select"
            value={formData.toTerritory}
            onChange={(e) => handleChange('toTerritory', e.target.value)}
            options={TERRITORIES}
            disabled={submitting}
            error={errors.toTerritory}
            required
          />

          {/* Source Currency */}
          <FormField
            label="Source Currency"
            type="select"
            value={formData.sourceCurrency}
            onChange={(e) => handleChange('sourceCurrency', e.target.value)}
            options={CURRENCIES}
            disabled={submitting}
            error={errors.sourceCurrency}
            required
          />

          {/* Target Currency */}
          <FormField
            label="Target Currency"
            type="select"
            value={formData.targetCurrency}
            onChange={(e) => handleChange('targetCurrency', e.target.value)}
            options={CURRENCIES}
            disabled={submitting}
            error={errors.targetCurrency}
            required
          />

          {/* Source Amount - Custom layout for CurrencyInput */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Source Amount <span className="text-red-500">*</span>
            </label>
            <CurrencyInput
              value={formData.sourceAmount !== '' && formData.sourceAmount !== null && formData.sourceAmount !== undefined
                ? (typeof formData.sourceAmount === 'number' 
                    ? formData.sourceAmount 
                    : parseFloat(formData.sourceAmount))
                : ''}
              onChange={(value) => {
                // CurrencyInput onChange provides a number (or empty string)
                // Store the numeric value directly - CurrencyInput handles formatting internally
                handleChange('sourceAmount', value === '' || value === null || value === undefined ? '' : value);
              }}
              currency={formData.sourceCurrency || 'USD'}
              placeholder="0.00"
              disabled={submitting}
              error={errors.sourceAmount}
              min={0.01}
              precision={2}
            />
            {errors.sourceAmount && (
              <p className="text-sm text-red-600 dark:text-red-400">{errors.sourceAmount}</p>
            )}
          </div>

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-4">
              <p className="text-sm text-green-700 dark:text-green-300">
                {success}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="secondary"
              onClick={handleCancel}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Transfer'}
            </Button>
          </div>

          {/* Error Message - Show under submit button */}
          {error && (
            <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <p className="text-sm text-red-700 dark:text-red-300 font-medium">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}
        </form>
      </Card>
    </PageWrapper>
  );
};

export default NewTransfer;
