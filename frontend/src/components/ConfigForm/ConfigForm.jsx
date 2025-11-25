/**
 * @file ConfigForm.jsx - Base form component for config editing
 * @purpose Reusable form wrapper with save/cancel/reset functionality
 * 
 * @description
 * ConfigForm provides a consistent interface for editing any configuration object.
 * It handles form state, validation, and provides save/cancel/reset actions.
 * 
 * Features:
 * - Controlled form state (tracks changes)
 * - Save/Cancel/Reset buttons with confirmation
 * - Dirty state detection (unsaved changes warning)
 * - Validation support (optional validator function)
 * - Error display (field-level and form-level)
 * - Auto-save support (optional)
 * 
 * @component ConfigForm
 * @dependencies
 * - React (useState, useEffect)
 * - Button, Card (from components)
 * 
 * @props
 * - initialData: Object - Initial config values
 * - onSave: Function - Called when form is saved with edited data
 * - onCancel: Function - Called when form is cancelled
 * - title: String - Form title/heading
 * - description: String - Form description text
 * - validator: Function - Optional validation function (data) => errors
 * - children: ReactNode - Form fields (render prop pattern)
 * 
 * @example
 * <ConfigForm
 *   initialData={config.branding}
 *   onSave={(data) => handleSave(data)}
 *   onCancel={() => handleCancel()}
 *   title="Edit Branding"
 *   description="Update colors, logos, and company information"
 * >
 *   {(data, updateField, errors) => (
 *     <>
 *       <TextFieldEditor
 *         label="Company Name"
 *         value={data.companyName}
 *         onChange={(val) => updateField('companyName', val)}
 *         error={errors.companyName}
 *       />
 *     </>
 *   )}
 * </ConfigForm>
 * 
 * @see docs/guides/development/config-editor-cms-usage.md
 */

import React, { useState, useEffect } from 'react';
import { Button, Card } from '../index.js';

/**
 * ConfigForm - Base form component for config editing
 */
const ConfigForm = ({
  initialData = {},
  onSave,
  onCancel,
  title = 'Edit Configuration',
  description = '',
  validator = null,
  autoSave = false,
  autoSaveDelay = 1000,
  children
}) => {
  // Form state
  const [data, setData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Auto-save timer
  useEffect(() => {
    if (!autoSave || !isDirty) return;

    const timer = setTimeout(() => {
      handleSave();
    }, autoSaveDelay);

    return () => clearTimeout(timer);
  }, [data, autoSave, autoSaveDelay, isDirty]);

  // Warn about unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // Update single field
  const updateField = (path, value) => {
    setData(prev => {
      // If path is empty, replace entire data object
      if (path === '') {
        return value;
      }
      
      const newData = { ...prev };
      
      // Handle nested paths (e.g., 'colors.primary')
      const keys = path.split('.');
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newData;
    });
    
    setIsDirty(true);
    
    // Clear error for this field
    if (errors[path]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[path];
        return newErrors;
      });
    }
  };

  // Validate form data
  const validate = () => {
    if (!validator) return true;
    
    const validationErrors = validator(data);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return false;
    }
    
    setErrors({});
    return true;
  };

  // Handle save
  const handleSave = async () => {
    if (!validate()) return;
    
    setIsSaving(true);
    
    try {
      await onSave(data);
      setIsDirty(false);
      setErrors({});
    } catch (error) {
      setErrors({ _form: error.message || 'Failed to save changes' });
    } finally {
      setIsSaving(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (isDirty) {
      const confirmed = window.confirm('You have unsaved changes. Are you sure you want to cancel?');
      if (!confirmed) return;
    }
    
    setData(initialData);
    setIsDirty(false);
    setErrors({});
    onCancel?.();
  };

  // Handle reset
  const handleReset = () => {
    const confirmed = window.confirm('Reset all fields to original values?');
    if (!confirmed) return;
    
    setData(initialData);
    setIsDirty(false);
    setErrors({});
  };

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
          {isDirty && (
            <span className="px-2 py-1 text-xs font-medium text-orange-600 bg-orange-50 rounded">
              Unsaved Changes
            </span>
          )}
        </div>
        {description && (
          <p className="text-sm text-gray-600">{description}</p>
        )}
      </div>

      {/* Form-level errors */}
      {errors._form && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{errors._form}</p>
        </div>
      )}

      {/* Form fields (render prop) */}
      <div className="space-y-4 mb-6">
        {children(data, updateField, errors)}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={!isDirty || isSaving}
            loading={isSaving}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            }
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
          
          <Button
            onClick={handleCancel}
            variant="secondary"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            }
          >
            Cancel
          </Button>
        </div>

        <Button
          onClick={handleReset}
          variant="ghost"
          disabled={!isDirty}
          icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          }
        >
          Reset
        </Button>
      </div>

      {/* Auto-save indicator */}
      {autoSave && isDirty && (
        <div className="mt-3 text-xs text-gray-500 text-center">
          Auto-saving in {Math.ceil(autoSaveDelay / 1000)} seconds...
        </div>
      )}
    </Card>
  );
};

export default ConfigForm;

