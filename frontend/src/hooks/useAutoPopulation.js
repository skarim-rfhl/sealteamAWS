/**
 * @file useAutoPopulation.js - Custom hook for form auto-population
 * @purpose Extract auto-population logic from form components
 * 
 * @hook useAutoPopulation
 * @dependencies
 * - React (useState, useEffect, useCallback)
 * 
 * @features
 * - Auto-populate current user as staff name
 * - Set default dates to today
 * - Set default times to current time
 * - Auto-populate first options for choice fields
 * - Configurable auto-population rules
 * - Dependency tracking for smart updates
 * 
 * @example
 * const { autoPopulateFields, autoPopulateUser, autoPopulateDefaults } = useAutoPopulation({
 *   formData,
 *   setFormData,
 *   currentUser,
 *   staffData,
 *   choiceFields
 * });
 */

import { useState, useEffect, useCallback } from 'react';
import { autoPopulateFields } from '../utils/autoPopulateHelpers.js';

/**
 * useAutoPopulation - Hook for form auto-population logic
 * 
 * @param {Object} params - Hook parameters
 * @param {Object} params.formData - Current form data
 * @param {Function} params.setFormData - Form data setter function
 * @param {Object} params.currentUser - Current logged-in user
 * @param {Array} params.staffData - Available staff members
 * @param {Object} params.choiceFields - Available choice field options
 * @returns {Object} Hook return object
 * @returns {Function} returns.autoPopulateFields - Auto-populate based on configuration
 * @returns {Function} returns.autoPopulateUser - Auto-populate current user as staff
 * @returns {Function} returns.autoPopulateDefaults - Auto-populate default values
 * @returns {Function} returns.autoPopulateDates - Auto-populate dates and times
 * 
 * @example
 * const { autoPopulateFields, autoPopulateUser, autoPopulateDefaults } = useAutoPopulation({
 *   formData,
 *   setFormData,
 *   currentUser: { fullName: 'John Doe' },
 *   staffData: [{ sk_name: 'John Doe' }],
 *   choiceFields: { statusChoices: [{ value: '1', label: 'Pending' }] }
 * });
 */
const useAutoPopulation = ({
  formData,
  setFormData,
  currentUser,
  staffData,
  choiceFields = {}
}) => {
  // Auto-populate fields based on configuration rules
  const autoPopulateFieldsConfig = useCallback(() => {
    autoPopulateFields(formData, setFormData, { debug: false });
  }, [formData, setFormData]);

  // Auto-populate current user as staff name
  const autoPopulateUser = useCallback(() => {
    if (currentUser && currentUser.fullName && staffData && staffData.length > 0) {
      // Check if the current user's name exists in the staff list
      const matchingStaff = staffData.find(
        staff => staff.sk_name && staff.sk_name.toLowerCase() === currentUser.fullName.toLowerCase()
      );
      
      if (matchingStaff) {
        console.log('[REFRESH] Auto-populating staff name with current user:', matchingStaff.sk_name);
        setFormData(prev => ({
          ...prev,
          staffName: matchingStaff.sk_name
        }));
      } else {
        console.log('[WARNING] Current user not found in staff list:', currentUser.fullName);
      }
    }
  }, [currentUser, staffData, setFormData]);

  // Auto-populate default values for choice fields
  const autoPopulateDefaults = useCallback(() => {
    const updates = {};
    
    // Status - default to first option (usually "Pending" or "Completed")
    if (!formData.reportFacilityStatus && choiceFields.statusChoices && choiceFields.statusChoices.length > 0) {
      updates.reportFacilityStatus = choiceFields.statusChoices[0].value;
      console.log('[REFRESH] Auto-populating Status with:', choiceFields.statusChoices[0].label);
    }
    
    // First Time Submission - default to first option (usually "1st")
    if (!formData.firstTimeSubmissionLoan && choiceFields.firstTimeSubmissionChoices && choiceFields.firstTimeSubmissionChoices.length > 0) {
      updates.firstTimeSubmissionLoan = choiceFields.firstTimeSubmissionChoices[0].value;
      console.log('[REFRESH] Auto-populating First Time Submission with:', choiceFields.firstTimeSubmissionChoices[0].label);
    }
    
    // Currency Type - default to first option (usually most common currency)
    if (!formData.currencyType && choiceFields.currencyTypeChoices && choiceFields.currencyTypeChoices.length > 0) {
      updates.currencyType = choiceFields.currencyTypeChoices[0].value;
      console.log('[REFRESH] Auto-populating Currency Type with:', choiceFields.currencyTypeChoices[0].label);
    }
    
    // Apply updates if any
    if (Object.keys(updates).length > 0) {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  }, [
    formData.reportFacilityStatus,
    formData.firstTimeSubmissionLoan,
    formData.currencyType,
    choiceFields.statusChoices,
    choiceFields.firstTimeSubmissionChoices,
    choiceFields.currencyTypeChoices,
    setFormData
  ]);

  // Auto-populate dates and times
  const autoPopulateDates = useCallback(() => {
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0];
    // Format current time as HH:MM for time input
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const currentTime = `${hours}:${minutes}`;
    
    console.log('[REFRESH] Auto-populating date and start times:', { dateStr, currentTime });
    
    setFormData(prev => ({
      ...prev,
      date: dateStr, // Keep the main date for reference
      // inboxDate: dateStr, // Don't auto-populate inbox date initially
      officerStartDate: dateStr,
      timeCompletedDate: dateStr,
      officerStartTime: currentTime,
      // Auto-populate supervisor dates with today (times left empty for user)
      supervisor1InboxDate: dateStr,
      supervisor1StartDate: dateStr,
      supervisor1EndDate: dateStr,
      supervisor2InboxDate: dateStr,
      supervisor2StartDate: dateStr,
      supervisor2EndDate: dateStr
      // Note: timeCompletedSubmitted is NOT auto-populated - user must set it after start time
    }));
  }, [setFormData]);

  // Auto-calculate officer working minutes when start time or completion time changes
  const autoCalculateWorkingMinutes = useCallback(() => {
    if (formData.officerStartTime && formData.timeCompletedSubmitted && formData.officerStartDate && formData.timeCompletedDate) {
      // Combine date with time to create full datetime strings
      const startDateTime = new Date(`${formData.officerStartDate}T${formData.officerStartTime}`);
      const endDateTime = new Date(`${formData.timeCompletedDate}T${formData.timeCompletedSubmitted}`);
      
      if (endDateTime > startDateTime) {
        const diffInMs = endDateTime - startDateTime;
        const diffInMinutes = Math.round(diffInMs / (1000 * 60) * 10) / 10; // Round to 1 decimal place
        
        setFormData(prev => ({
          ...prev,
          officerWorkingMinutes: diffInMinutes.toString()
        }));
      } else {
        // Clear if end time is before start time
        setFormData(prev => ({
          ...prev,
          officerWorkingMinutes: ""
        }));
      }
    } else {
      // Clear if either time is missing
      setFormData(prev => ({
        ...prev,
        officerWorkingMinutes: ""
      }));
    }
  }, [formData.officerStartTime, formData.timeCompletedSubmitted, formData.officerStartDate, formData.timeCompletedDate, setFormData]);

  // Auto-focus first empty required field after form loads
  const autoFocusFirstField = useCallback(() => {
    // Wait for form to fully render and auto-populate to complete
    const timer = setTimeout(() => {
      // Function field is first empty required field after auto-population
      const functionField = document.querySelector('[name="function"]');
      if (functionField && !formData.function) {
        // Focus the searchable dropdown input
        const searchInput = functionField.closest('.relative')?.querySelector('input[type="text"]');
        if (searchInput) {
          searchInput.focus();
          console.log('[TARGET] Autofocused Function field');
        }
      }
    }, 500); // Wait for auto-population to complete
    
    return () => clearTimeout(timer);
  }, [formData.function]);

  // Auto-save form to local storage
  const autoSaveForm = useCallback(() => {
    const saveToLocalStorage = () => {
      // Only save if form has been modified (has at least function filled)
      if (formData.function || formData.customerRim || formData.customerName) {
        const formState = {
          ...formData,
          savedAt: new Date().toISOString()
        };
        localStorage.setItem('addEntry_draft', JSON.stringify(formState));
        console.log('[SAVE] Auto-saved form to local storage');
      }
    };

    // Auto-save every 30 seconds
    const interval = setInterval(saveToLocalStorage, 30000);
    
    return () => clearInterval(interval);
  }, [formData]);

  // Load draft from local storage
  const loadDraft = useCallback(() => {
    const loadFromStorage = () => {
      try {
        const savedDraft = localStorage.getItem('addEntry_draft');
        if (savedDraft) {
          const draft = JSON.parse(savedDraft);
          const savedTime = new Date(draft.savedAt);
          const now = new Date();
          const hoursSinceSave = (now - savedTime) / (1000 * 60 * 60);
          
          // Only load draft if it's less than 24 hours old
          if (hoursSinceSave < 24) {
            console.log('[OPEN] Found saved draft from:', savedTime.toLocaleString());
            // Ask user if they want to restore
            if (window.confirm(`Found a saved draft from ${savedTime.toLocaleString()}. Would you like to restore it?`)) {
              setFormData(draft);
              console.log('[SUCCESS] Draft restored');
            } else {
              localStorage.removeItem('addEntry_draft');
            }
          } else {
            // Remove old drafts
            localStorage.removeItem('addEntry_draft');
          }
        }
      } catch (error) {
        console.error('[ERROR] Error loading draft:', error);
      }
    };

    loadFromStorage();
  }, [setFormData]);

  return {
    autoPopulateFields: autoPopulateFieldsConfig,
    autoPopulateUser,
    autoPopulateDefaults,
    autoPopulateDates,
    autoCalculateWorkingMinutes,
    autoFocusFirstField,
    autoSaveForm,
    loadDraft
  };
};

export default useAutoPopulation;
