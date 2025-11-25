/**
 * @file EditStaff.jsx - Form for editing existing staff member records
 * @purpose Provide interface for modifying existing staff member information
 * 
 * @description
 * The EditStaff page allows users to modify existing staff member records.
 * It loads the current staff member data, populates the form, and handles
 * updates with proper validation. Similar to AddStaff but includes data loading.
 * 
 * @component EditStaff
 * @dependencies
 * - React (hooks: useState, useEffect)
 * - react-router-dom (useNavigate, useParams for routing and ID param)
 * - useAppContext (centralized data and state management)
 * - SearchableDropdown (dropdown with search/filter capability)
 * - Button (modular button component)
 * 
 * @features
 * - Load existing staff member data by ID
 * - Pre-populate form with current values
 * - Searchable dropdowns for position and department
 * - Real-time form validation (required field checks)
 * - Error display for invalid fields
 * - Loading state during data fetch
 * - Submission loading state
 * - Success/error notifications
 * - Navigate back to staff list after update
 * - Handle staff member not found (redirect with error)
 * 
 * @formData
 * - sk_name: Staff member's full name (text input)
 * - sk_position: Staff member's position (choice field dropdown)
 * - sk_department: Staff member's department (choice field dropdown)
 * 
 * @validation
 * - All fields are required
 * - Trimmed strings to prevent whitespace-only values
 * - Validation runs on submit
 * - Error messages displayed below each invalid field
 * 
 * @see docs/guides/technical/react-patterns.md
 * @see src/pages/AddStaff.jsx
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext.js';
import SearchableDropdown from '../components/SearchableDropdown';
import { Button, FormSection, FormGrid, FormField } from '../components';

// ============================================================================
// COMPONENT: EditStaff
// ============================================================================

const EditStaff = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { 
    addNotification, 
    departmentChoices, 
    positionChoices,
    choiceFieldsLoaded,
    staffData,
    updateStaffMember
  } = useAppContext();

  const [formData, setFormData] = useState({
    sk_name: '',
    sk_department: '',
    sk_position: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Find the staff member to edit - handle multiple ID field variations
  useEffect(() => {
    console.log('[DEBUG] EditStaff - Looking for staff member with ID:', id);
    console.log('[DEBUG] EditStaff - staffData loaded:', staffData?.length, 'records');
    console.log('[DEBUG] EditStaff - choiceFieldsLoaded:', choiceFieldsLoaded);
    
    // Wait for both staffData and choice fields to load
    if (!staffData || staffData.length === 0 || !choiceFieldsLoaded) {
      console.log('⏳ EditStaff - Waiting for data to load...');
      return;
    }

    // Try multiple ID field variations (id, sk_staff_managementid)
    const staffMember = staffData.find(staff => 
      staff.id === id || 
      staff.sk_staff_managementid === id ||
      String(staff.id) === String(id) ||
      String(staff.sk_staff_managementid) === String(id)
    );
    
    console.log('[DEBUG] EditStaff - Found staff member:', staffMember);
    
    if (staffMember) {
      // Use the original choice values (numeric) for editing, not the labels
      const positionValue = staffMember.sk_position_value || staffMember.sk_position;
      const departmentValue = staffMember.sk_department_value || staffMember.sk_department;
      
      console.log('[DEBUG] EditStaff - Setting form data:', {
        name: staffMember.sk_name || staffMember.name,
        department: departmentValue,
        position: positionValue
      });
      
      setFormData({
        sk_name: staffMember.sk_name || staffMember.name || '',
        sk_department: departmentValue || '',
        sk_position: positionValue || ''
      });
      setLoading(false);
    } else {
      // Staff member not found
      console.error('[ERROR] EditStaff - Staff member not found. Available IDs:', 
        staffData.map(s => ({ id: s.id, sk_id: s.sk_staff_managementid, name: s.sk_name }))
      );
      addNotification("Staff member not found", "error");
      navigate('/staff');
    }
  }, [id, staffData, choiceFieldsLoaded, addNotification, navigate]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.sk_name || (typeof formData.sk_name === 'string' && formData.sk_name.trim() === '')) {
      newErrors.sk_name = 'Name is required';
    }
    
    if (!formData.sk_department || (typeof formData.sk_department === 'string' && formData.sk_department.trim() === '')) {
      newErrors.sk_department = 'Department is required';
    }
    
    if (!formData.sk_position || (typeof formData.sk_position === 'string' && formData.sk_position.trim() === '')) {
      newErrors.sk_position = 'Position is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('[DEBUG] EditStaff form submitted with data:', formData);
    console.log('[DEBUG] updateStaffMember function available:', typeof updateStaffMember);
    console.log('[DEBUG] Staff ID:', id);
    
    if (!validateForm()) {
      console.log('[ERROR] Form validation failed');
      addNotification("Please fix the errors in the form", "error");
      return;
    }
    
    console.log('[SUCCESS] Form validation passed, submitting...');
    setIsSubmitting(true);
    try {
      console.log('[REFRESH] Calling updateStaffMember with ID:', id, 'and data:', formData);
      await updateStaffMember(id, formData);
      console.log('[SUCCESS] updateStaffMember completed successfully');
      addNotification("Staff member updated successfully", "success");
      navigate('/staff');
    } catch (error) {
      console.error('[ERROR] Error updating staff member:', error);
      addNotification(`Error: ${error.message}`, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  if (loading || !choiceFieldsLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Note: Staff member validation is handled in useEffect
  // If staff not found, useEffect navigates away with error notification

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Edit Staff Member
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Update staff member information
              </p>
            </div>
            <button
              onClick={() => navigate('/staff')}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form - Using NEW FormSection and FormGrid Components */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            <FormSection title="Basic Information" variant="default">
              <FormGrid columns={2}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="sk_name"
                    value={formData.sk_name}
                    onChange={(e) => handleChange('sk_name', e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-gray-200"
                  />
                  {errors.sk_name && (
                    <p className="mt-1 text-sm text-red-600">{errors.sk_name}</p>
                  )}
                </div>

                <div>
                  <SearchableDropdown
                    label="Position"
                    required={true}
                    options={Array.isArray(positionChoices) ? positionChoices : []}
                    value={formData.sk_position}
                    onChange={(value) => handleChange('sk_position', value)}
                    placeholder="Select position"
                    className="w-full"
                  />
                  {errors.sk_position && (
                    <p className="mt-1 text-sm text-red-600">{errors.sk_position}</p>
                  )}
                </div>

                <div>
                  <SearchableDropdown
                    label="Department"
                    required={true}
                    options={Array.isArray(departmentChoices) ? departmentChoices : []}
                    value={formData.sk_department}
                    onChange={(value) => handleChange('sk_department', value)}
                    placeholder="Select department"
                    className="w-full"
                  />
                  {errors.sk_department && (
                    <p className="mt-1 text-sm text-red-600">{errors.sk_department}</p>
                  )}
                </div>
              </FormGrid>
            </FormSection>

            {/* Actions */}
            <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="ghost"
                size="lg"
                onClick={() => navigate('/staff')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : 'Update Staff Member'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditStaff;
