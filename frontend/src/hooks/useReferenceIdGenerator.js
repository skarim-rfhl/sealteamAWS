/**
 * @file useReferenceIdGenerator.js - Custom hook for generating reference IDs
 * @purpose Extract reference ID generation logic from AddEntry component
 * 
 * @hook useReferenceIdGenerator
 * @dependencies
 * - React (useState, useEffect, useMemo)
 * 
 * @features
 * - Generate unique reference IDs based on date, staff, and function
 * - Real-time preview of reference ID
 * - Running number calculation for same-day entries
 * - Abbreviation generation for staff names and functions
 * - Dependency tracking for automatic regeneration
 * 
 * @example
 * const { referenceId, referenceIdPreview, generateReferenceId } = useReferenceIdGenerator({
 *   formData,
 *   staffEntries,
 *   functionChoices
 * });
 */

import { useState, useEffect, useMemo } from 'react';

/**
 * useReferenceIdGenerator - Hook for generating and previewing reference IDs
 * 
 * @param {Object} params - Hook parameters
 * @param {Object} params.formData - Form data containing date, function, staffName
 * @param {Array} params.staffEntries - Existing staff entries for running number calculation
 * @param {Array} params.functionChoices - Function choices for label resolution
 * @returns {Object} Hook return object
 * @returns {string} returns.referenceId - Generated reference ID (null until form is submitted)
 * @returns {string} returns.referenceIdPreview - Real-time preview of reference ID
 * @returns {Function} returns.generateReferenceId - Function to generate reference ID for submission
 * 
 * @example
 * const { referenceId, referenceIdPreview, generateReferenceId } = useReferenceIdGenerator({
 *   formData: { date: '2025-01-10', function: '126480000', staffName: 'John Doe' },
 *   staffEntries: [...],
 *   functionChoices: [{ value: '126480000', label: 'Loan Processing' }]
 * });
 */
const useReferenceIdGenerator = ({ formData, staffEntries, functionChoices }) => {
  const [referenceId, setReferenceId] = useState(null);
  const [referenceIdPreview, setReferenceIdPreview] = useState('');

  // Helper function to create safe abbreviation
  const createAbbreviation = (text, maxLength = 4) => {
    if (!text) return 'UNK';
    
    // Split the text into words
    const words = text.toString().trim().split(/\s+/);
    
    if (words.length === 1) {
      // If only one word, take first 4 characters
      return words[0]
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .substring(0, 4)
        .padEnd(3, 'X');
    } else {
      // Multiple words: first 3 letters of first word + first 2 letters of last word
      const firstWord = words[0].toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 3);
      const lastWord = words[words.length - 1].toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 2);
      return (firstWord + lastWord).padEnd(3, 'X');
    }
  };

  // Generate reference ID preview when key fields change
  useEffect(() => {
    const generatePreview = () => {
      if (!formData.date || !formData.function || !formData.staffName) {
        setReferenceIdPreview('Fill in Date, Function, and Staff Name to see Reference ID');
        return;
      }

      try {
        // Use today's date for preview, not the form's date field
        const today = new Date();
        const year = today.getFullYear().toString().slice(-2);
        const month = (today.getMonth() + 1).toString().padStart(2, '0');
        const day = today.getDate().toString().padStart(2, '0');
        const datePrefix = `${year}${month}${day}`;

        // Get the display labels instead of values for better readability
        const functionLabel = (() => {
          // Convert numeric function value to display text
          if (formData.function && functionChoices.length > 0) {
            const choice = functionChoices.find(c => c.value === formData.function);
            return choice ? choice.label : formData.function;
          }
          return formData.function;
        })();
        const staffLabel = formData.staffName;
        
        const functionAbbr = createAbbreviation(functionLabel, 4);
        const staffAbbr = createAbbreviation(staffLabel, 4);

        // Calculate running number for preview (same logic as submission)
        let maxRunningNumber = 0;
        console.log('[DEBUG] Preview calculation - staffEntries length:', staffEntries?.length);
        console.log('[DEBUG] Date prefix:', datePrefix);
        console.log('[DEBUG] Staff abbreviation:', staffAbbr);
        if (staffEntries && staffEntries.length > 0) {
          const searchPrefix = `${datePrefix}-${staffAbbr}`;
          console.log('[DEBUG] Looking for prefix:', searchPrefix);
          console.log('[DEBUG] All existing ref IDs:', staffEntries.map(e => e.sk_name).filter(Boolean));
          staffEntries.forEach(entry => {
            // CRITICAL FIX: Convert sk_name to string (might be numeric from Dataverse)
            const refId = String(entry.sk_name || '');
            if (refId && refId.startsWith(searchPrefix)) {
              console.log('[DEBUG] Found matching entry:', refId);
              const parts = refId.split('-');
              if (parts.length >= 3) {
                const runningNum = parseInt(parts[2]);
                console.log('[DEBUG] Running number found:', runningNum);
                if (!isNaN(runningNum) && runningNum > maxRunningNumber) {
                  maxRunningNumber = runningNum;
                  console.log('[DEBUG] New max running number:', maxRunningNumber);
                }
              }
            }
          });
        }
        console.log('[DEBUG] Final max running number:', maxRunningNumber);
        
        // Next running number for preview
        const nextRunningNumber = String(maxRunningNumber + 1).padStart(3, '0');
        const previewId = `${datePrefix}-${staffAbbr}-${nextRunningNumber}-${functionAbbr}`;
        console.log('[DEBUG] Preview ID generated:', previewId);
        setReferenceIdPreview(previewId);
      } catch (error) {
        setReferenceIdPreview('Error generating preview');
      }
    };

    generatePreview();
  }, [formData.date, formData.function, formData.staffName, staffEntries, functionChoices]);

  // Function to generate reference ID for submission
  const generateReferenceId = useMemo(() => {
    return (entries) => {
      console.log('[DEBUG] generateReferenceId called with entries:', entries);
      const today = new Date();
      const datePrefix = today.toISOString().slice(2, 10).replace(/-/g, '');
      
      // Convert staff name to abbreviation
      const staffAbbr = createAbbreviation(formData.staffName, 4);
      
      // Find the highest running number for today's date + staff combination
      let maxRunningNumber = 0;
      if (entries && entries.length > 0) {
        const searchPrefix = `${datePrefix}-${staffAbbr}`;
        console.log('[DEBUG] Looking for entries with prefix:', searchPrefix);
        entries.forEach(entry => {
          // CRITICAL FIX: Convert sk_name to string (might be numeric from Dataverse)
          const refId = String(entry.sk_name || '');
          if (refId && refId.startsWith(searchPrefix)) {
            // Extract running number from ref ID (format: YYMMDD-STAFF-XXX-FUNC)
            const parts = refId.split('-');
            if (parts.length >= 3) {
              const runningNum = parseInt(parts[2]);
              if (!isNaN(runningNum) && runningNum > maxRunningNumber) {
                maxRunningNumber = runningNum;
              }
            }
          }
        });
      }
      
      // Increment for new entry
      const nextRunningNumber = String(maxRunningNumber + 1).padStart(3, '0');
      
      // Convert function to abbreviation
      const functionLabel = (() => {
        if (formData.function && functionChoices.length > 0) {
          const choice = functionChoices.find(c => c.value === formData.function);
          return choice ? choice.label : formData.function;
        }
        return formData.function;
      })();
      const functionAbbr = createAbbreviation(functionLabel, 4);
      
      const refId = `${datePrefix}-${staffAbbr}-${nextRunningNumber}-${functionAbbr}`;
      console.log('[DEBUG] Generated reference ID:', refId);
      return refId;
    };
  }, [formData.staffName, formData.function, functionChoices]);

  return {
    referenceId,
    referenceIdPreview,
    generateReferenceId
  };
};

export default useReferenceIdGenerator;
