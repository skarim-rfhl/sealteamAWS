/**
 * @file EditEntry.jsx - Form for editing existing loan application entries
 * @purpose Provide interface for modifying existing staff entries with full data preservation
 * 
 * @description
 * The EditEntry page allows users to modify existing loan application entries while
 * preserving data integrity and tracking changes. It loads the current entry data,
 * populates the form, and handles updates with proper validation and normalization.
 * 
 * This page mirrors the AddEntry form structure but includes additional logic for:
 * - Loading existing entry data from Dataverse
 * - Preserving original values for audit purposes
 * - Handling date/time format conversions for HTML inputs
 * - Managing navigation state (return to previous location)
 * - Role-based field restrictions for clerical users
 * 
 * @component EditEntry
 * @dependencies
 * - React (hooks: useState, useEffect)
 * - react-router-dom (useParams, useNavigate, useLocation for routing)
 * - useAppContext (centralized data and state management)
 * - SearchableDropdown (dropdown with search/filter capability)
 * - RelationshipFilteredDropdown (cascading dropdowns based on relationships)
 * - DynamicRelationshipField (auto-populating fields based on selections)
 * - SmartTimeInput (intelligent time input with validation)
 * - Button (modular button component)
 * - isUserClerical (RBAC utility for role checking)
 * - convertDateFormat, cleanNumericValue (formatters for data normalization)
 * 
 * @features
 * - Load and populate existing entry data
 * - Date/time format conversion (Dataverse → HTML input formats)
 * - Relationship-based filtering (region/branch/territory cascading)
 * - Real-time data normalization before update
 * - Role-based field restrictions (clerical users have limited access)
 * - Smart navigation (return to previous location or default to /entries)
 * - Loading states with user feedback
 * - Error handling with user notifications
 * - Modular UI components for consistency
 * 
 * @formData
 * Same structure as AddEntry.jsx:
 * - staffName, date, function, reportFacilityType
 * - territory, region, branch (location hierarchy)
 * - customerRim, customerName
 * - firstTimeSubmissionLoan, ticketNumberAccount, reportFacilityStatus
 * - inboxDate/Time, officerStartDate/Time, timeCompletedDate/Submitted
 * - officerWorkingMinutes, actionTakenComments
 * - amount, currencyType
 * - supervisor1/2 fields (multi-level review tracking)
 * 
 * @validation
 * - Required fields enforced before submission
 * - Numeric fields cleaned (remove commas, non-numeric characters)
 * - Date/time fields validated and converted to proper formats
 * - Empty strings converted to null for Dataverse compatibility
 * - Original data preserved for comparison
 * 
 * @navigation
 * - Uses location.state.from to return to previous page
 * - Defaults to /entries if no previous location
 * - Preserves search and filter state when returning
 * 
 * @dataConversion
 * - Dates: MM/DD/YYYY → YYYY-MM-DD (for HTML date input)
 * - DateTimes: "9/13/2025 9:48 AM" → "2025-09-13T09:48" (for HTML datetime-local)
 * - Numbers: "$1,234.56" → "1234.56" (remove formatting)
 * 
 * @see docs/guides/technical/react-patterns.md
 * @see docs/guides/technical/dataverse.md
 * @see src/utils/formatters.js
 * @see .ai/conventions.md
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext.js';
import SearchableDropdown from '../components/SearchableDropdown';
import RelationshipFilteredDropdown from '../components/RelationshipFilteredDropdown';
import DynamicRelationshipField from '../components/DynamicRelationshipField';
import SmartTimeInput from '../components/SmartTimeInput';
import { Button, FormSection, FormGrid, FormField, DateInput, InfoBox } from '../components';
import { isUserClerical } from '../utils/roleBasedAccess.js';
import { convertDateFormat, cleanNumericValue } from '../utils/formatters.js';
import { autoPopulateFields } from '../utils/autoPopulateHelpers.js';
import config from '../../configs/index.js';

// ============================================================================
// COMPONENT: EditEntry
// ============================================================================

const EditEntry = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    addNotification, 
    statusChoices, 
    branchChoices,
    regionChoices,
    territoryChoices,
    functionChoices,
    reportFacilityTypeChoices,
    firstTimeSubmissionChoices,
    currencyTypeChoices,
    choiceFieldsLoaded,
    staffData,
    staffEntries,
    updateStaffEntry,
    currentUser,
    staffManagementData
  } = useAppContext();

  const [formData, setFormData] = useState({
    staffName: "",
    date: "",
    function: "",
    reportFacilityType: "",
    territory: "",
    branch: "",
    region: "",
    customerRim: "",
    customerName: "",
    firstTimeSubmissionLoan: "",
    ticketNumberAccount: "",
    reportFacilityStatus: "",
    inboxDate: "",
    inboxTime: "",
    officerStartDate: "",
    officerStartTime: "",
    timeCompletedDate: "",
    timeCompletedSubmitted: "",
    officerWorkingMinutes: "",
    actionTakenComments: "",
    amount: "",
    currencyType: "",
    
    // Supervisor 1 fields
    supervisor1Comments: "",
    supervisor1InboxDate: "",
    supervisor1StartDate: "",
    supervisor1EndDate: "",
    supervisor1InboxTime: "",
    supervisor1StartTime: "",
    supervisor1EndTime: "",
    
    // Supervisor 2 fields
    supervisor2Comments: "",
    supervisor2InboxDate: "",
    supervisor2StartDate: "",
    supervisor2EndDate: "",
    supervisor2InboxTime: "",
    supervisor2StartTime: "",
    supervisor2EndTime: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [referenceIdPreview, setReferenceIdPreview] = useState('');
  const [entry, setEntry] = useState(null);

  // Collapsible supervisor section state
  const [supervisorSectionExpanded, setSupervisorSectionExpanded] = useState(false);
  
  // Favorite state
  const [isFavorite, setIsFavorite] = useState(false);

  // Check if current user is clerical (hide supervisor fields for clerical users)
  const isClerical = isUserClerical(currentUser, staffManagementData);
  
  // Debug logging for clerical check
  console.log('[DEBUG] EditEntry Clerical Check:', {
    currentUser: currentUser,
    staffManagementData: staffManagementData?.length,
    isClerical: isClerical
  });

  // Helper function to convert display labels back to choice values
  const getChoiceValue = (choices, displayLabel) => {
    if (!choices || !displayLabel) return '';
    const choice = choices.find(c => c.label === displayLabel);
    return choice ? choice.value : displayLabel; // Fallback to original value if not found
  };

  // Convert UTC ISO string to datetime-local format for HTML inputs
  const convertUTCToDateTimeLocal = (utcString) => {
    if (!utcString) return '';
    try {
      // If it's already in datetime-local format (YYYY-MM-DDTHH:MM), return as-is
      if (utcString.includes('T') && !utcString.includes('Z')) {
        return utcString;
      }
      // If it's UTC ISO string (YYYY-MM-DDTHH:MM:SSZ), convert to datetime-local
      if (utcString.includes('T') && utcString.includes('Z')) {
        const date = new Date(utcString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
      }
      return utcString;
    } catch (error) {
      console.warn('DateTime conversion error:', error);
      return utcString;
    }
  };

  // Helper function to extract date from datetime string
  const extractDateFromDateTime = (dateTimeString) => {
    if (!dateTimeString) return '';
    try {
      const date = new Date(dateTimeString);
      if (isNaN(date.getTime())) return '';
      
      // Use local date methods to avoid timezone conversion issues
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Error extracting date:', error);
      return '';
    }
  };

  // Helper function to extract time from datetime string (returns 24-hour format for SmartTimeInput)
  const extractTimeFromDateTime = (dateTimeString) => {
    if (!dateTimeString) return '';
    try {
      const date = new Date(dateTimeString);
      if (isNaN(date.getTime())) return '';
      
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      
      return `${hours}:${minutes}`;
    } catch (error) {
      console.error('Error extracting time:', error);
      return '';
    }
  };

  // Load entry data when component mounts
  useEffect(() => {
    const loadEntryData = () => {
      console.log('[DEBUG] EditEntry loading data:', {
        id,
        staffEntriesLength: staffEntries?.length,
        choiceFieldsLoaded
      });

      if (!id || !staffEntries?.length) {
        console.log('[ERROR] Missing data:', { id, staffEntriesLength: staffEntries?.length });
        return;
      }

      const foundEntry = staffEntries.find(e => e.id === id);
      console.log('[DEBUG] Found entry:', foundEntry);
      
      if (!foundEntry) {
        addNotification('Entry not found', 'error');
        navigate('/entries');
        return;
      }

      setEntry(foundEntry);
      console.log('[DEBUG] Loading entry for edit:', foundEntry);

      // Load favorite status
      const favoriteStatus = foundEntry.sk_favorite || foundEntry.isFavorite || "NO";
      setIsFavorite(favoriteStatus === "YES");
      
      // Convert display labels back to choice values for editing
      const mappedData = {
        id: foundEntry.id,
        staffName: foundEntry.staffName || '',
        date: convertDateFormat(foundEntry.date),
        function: getChoiceValue(functionChoices, foundEntry.function),
        reportFacilityType: getChoiceValue(reportFacilityTypeChoices, foundEntry.reportFacilityType),
        territory: getChoiceValue(territoryChoices, foundEntry.territory),
        branch: getChoiceValue(branchChoices, foundEntry.branch),
        region: getChoiceValue(regionChoices, foundEntry.region),
        customerRim: cleanNumericValue(foundEntry.customerRim),
        customerName: foundEntry.customerName || '',
        firstTimeSubmissionLoan: getChoiceValue(firstTimeSubmissionChoices, foundEntry.firstTimeSubmissionLoan),
        ticketNumberAccount: foundEntry.ticketNumberAccount || '',
        reportFacilityStatus: getChoiceValue(statusChoices, foundEntry.reportFacilityStatus),
        // Always load saved inbox date/time if present (do not auto-populate for non-loan)
        inboxDate: extractDateFromDateTime(foundEntry.inboxTime) || '',
        inboxTime: extractTimeFromDateTime(foundEntry.inboxTime) || '',
        officerStartDate: extractDateFromDateTime(foundEntry.officerStartTime),
        officerStartTime: extractTimeFromDateTime(foundEntry.officerStartTime),
        timeCompletedDate: extractDateFromDateTime(foundEntry.timeCompletedSubmitted),
        timeCompletedSubmitted: extractTimeFromDateTime(foundEntry.timeCompletedSubmitted),
        officerWorkingMinutes: cleanNumericValue(foundEntry.officerWorkingMinutes),
        actionTakenComments: foundEntry.actionTakenComments || '',
        amount: cleanNumericValue(foundEntry.amount),
        currencyType: foundEntry.currencyType || '', // Keep original value as-is
        
        // Supervisor 1 fields
        supervisor1Comments: foundEntry.supervisor1Comments || '',
        supervisor1InboxDate: extractDateFromDateTime(foundEntry.supervisor1InboxTime) || new Date().toISOString().split('T')[0],
        supervisor1StartDate: extractDateFromDateTime(foundEntry.supervisor1StartTime) || new Date().toISOString().split('T')[0],
        supervisor1EndDate: extractDateFromDateTime(foundEntry.supervisor1EndTime) || new Date().toISOString().split('T')[0],
        supervisor1InboxTime: extractTimeFromDateTime(foundEntry.supervisor1InboxTime),
        supervisor1StartTime: extractTimeFromDateTime(foundEntry.supervisor1StartTime),
        supervisor1EndTime: extractTimeFromDateTime(foundEntry.supervisor1EndTime),
        
        // Supervisor 2 fields
        supervisor2Comments: foundEntry.supervisor2Comments || '',
        supervisor2InboxDate: extractDateFromDateTime(foundEntry.supervisor2InboxTime) || new Date().toISOString().split('T')[0],
        supervisor2StartDate: extractDateFromDateTime(foundEntry.supervisor2StartTime) || new Date().toISOString().split('T')[0],
        supervisor2EndDate: extractDateFromDateTime(foundEntry.supervisor2EndTime) || new Date().toISOString().split('T')[0],
        supervisor2InboxTime: extractTimeFromDateTime(foundEntry.supervisor2InboxTime),
        supervisor2StartTime: extractTimeFromDateTime(foundEntry.supervisor2StartTime),
        supervisor2EndTime: extractTimeFromDateTime(foundEntry.supervisor2EndTime),
      };
      
      console.log('[DEBUG] Edit form data mapping:', {
        original: foundEntry,
        mapped: mappedData
      });
      
      // Debug amount and currency specifically
      console.log('[DEBUG] AMOUNT DEBUG:', {
        originalAmount: foundEntry.amount,
        cleanedAmount: cleanNumericValue(foundEntry.amount),
        originalCurrency: foundEntry.currencyType,
        currencyChoices: currencyTypeChoices,
        mappedCurrency: getChoiceValue(currencyTypeChoices, foundEntry.currencyType),
        ALL_FIELDS: Object.keys(foundEntry),
        ENTRY_DATA: foundEntry
      });
      
      setFormData(mappedData);
      setIsLoading(false);
    };

    if (choiceFieldsLoaded && staffEntries?.length) {
      loadEntryData();
    }
  }, [id, staffEntries, choiceFieldsLoaded, functionChoices, reportFacilityTypeChoices, territoryChoices, branchChoices, regionChoices, statusChoices, firstTimeSubmissionChoices, currencyTypeChoices, addNotification, navigate]);

  // Auto-calculate officer working minutes when start time or completion time changes
  useEffect(() => {
    if (formData.officerStartTime && formData.timeCompletedSubmitted && formData.officerStartDate && formData.timeCompletedDate) {
      // Validate times are in proper format before creating dates
      const timePattern = /^\d{1,2}:\d{2}$/;
      if (!timePattern.test(formData.officerStartTime) || !timePattern.test(formData.timeCompletedSubmitted)) {
        setFormData(prev => ({
          ...prev,
          officerWorkingMinutes: ""
        }));
        return;
      }
      
      // Combine date with time to create full datetime strings
      const startDateTime = new Date(`${formData.officerStartDate}T${formData.officerStartTime}`);
      const endDateTime = new Date(`${formData.timeCompletedDate}T${formData.timeCompletedSubmitted}`);
      
      // Validate the dates are valid
      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        setFormData(prev => ({
          ...prev,
          officerWorkingMinutes: ""
        }));
        return;
      }
      
      if (endDateTime > startDateTime) {
        const diffInMs = endDateTime - startDateTime;
        const diffInMinutes = Math.round(diffInMs / (1000 * 60) * 10) / 10; // Round to 1 decimal place
        
        setFormData(prev => ({
          ...prev,
          officerWorkingMinutes: diffInMinutes.toString()
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          officerWorkingMinutes: ""
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        officerWorkingMinutes: ""
      }));
    }
  }, [formData.officerStartTime, formData.timeCompletedSubmitted, formData.officerStartDate, formData.timeCompletedDate]);

  // Auto-populate fields based on configuration rules
  // Uses centralized utility to eliminate code duplication
  useEffect(() => {
    autoPopulateFields(formData, setFormData, { debug: false });
  }, [formData.function]);

  // Generate reference ID preview when key fields change
  useEffect(() => {
    const generatePreview = () => {
      if (!formData.date || !formData.function || !formData.staffName) {
        setReferenceIdPreview('Fill in Date, Function, and Staff Name to see Reference ID');
        return;
      }

      try {
        const date = new Date(formData.date);
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        
        // Get function abbreviation
        const functionAbbr = formData.function ? formData.function.toString().substring(0, 3).toUpperCase() : 'XXX';
        
        // Get staff name abbreviation (first 2 letters of first name + first 2 letters of last name)
        const staffAbbr = formData.staffName ? 
          formData.staffName.toString().split(' ').map(name => name.substring(0, 2)).join('').substring(0, 4).toUpperCase() : 'XXXX';
        
        const preview = `${year}${month}${day}-001-${functionAbbr}-${staffAbbr}`;
        setReferenceIdPreview(preview);
      } catch (error) {
        setReferenceIdPreview('Error generating preview');
      }
    };

    generatePreview();
  }, [formData.date, formData.function, formData.staffName]);

  const validateForm = () => {
    const newErrors = {};

    try {
      if (!formData.date) newErrors.date = "Date is required";
      
      const staffNameStr = formData.staffName ? formData.staffName.toString().trim() : '';
      if (!staffNameStr) newErrors.staffName = "Staff name is required";
      
      const functionStr = formData.function ? formData.function.toString().trim() : '';
      if (!functionStr) newErrors.function = "Function is required";
    } catch (error) {
      console.error('[ERROR] Validation error:', error);
      newErrors.general = "Form validation error. Please check your inputs.";
    }
    if (!formData.branch) newErrors.branch = "Branch is required";
    if (!formData.region) newErrors.region = "Branch region is required";
    if (!formData.territory) newErrors.territory = "Territory is required";

  // Customer RIM is optional in edit form; no validation when blank

    if (
      formData.inboxTime &&
      formData.officerStartTime &&
      new Date(formData.inboxTime) > new Date(formData.officerStartTime)
    ) {
      newErrors.officerStartTime =
        "Officer start time must be after inbox time";
    }

    if (
      formData.officerStartTime &&
      formData.timeCompletedSubmitted &&
      new Date(formData.officerStartTime) >
        new Date(formData.timeCompletedSubmitted)
    ) {
      newErrors.timeCompletedSubmitted =
        "Completion time must be after officer start time";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      
      // Clear currency type if amount becomes empty
      if (name === 'amount' && (!value || value.trim() === '')) {
        newData.currencyType = '';
      }
      
      return newData;
    });

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log('[DEBUG] Form submission debug:', {
      formData,
      functionType: typeof formData.function,
      functionValue: formData.function,
      staffNameType: typeof formData.staffName,
      staffNameValue: formData.staffName,
      supervisor1Comments: formData.supervisor1Comments,
      supervisor1InboxTime: formData.supervisor1InboxTime,
      supervisor2Comments: formData.supervisor2Comments,
      supervisor2InboxTime: formData.supervisor2InboxTime
    });

    if (!validateForm()) {
      addNotification("Please fix the errors in the form", "error");
      return;
    }

    setIsSubmitting(true);

    try {
      // Clear currency if amount is empty before submission
      const submissionData = {
        ...formData,
        currencyType: (!formData.amount || formData.amount.trim() === '') ? '' : formData.currencyType
      };

      // Combine date with time fields to create datetime strings for Dataverse
      const combineDatetime = (time, date) => {
        // Validate both time and date are present and valid
        if (!time || !date || time === '--' || time.includes('--')) return '';
        // Also check if time is in valid format (HH:MM)
        if (!time.match(/^\d{1,2}:\d{2}$/)) return '';
        return `${date}T${time}`;
      };

      // Build entry data - send all fields with proper cleaning
      const entryData = {
        ...submissionData,
        // Clean numeric fields - keep empty if already empty
        officerWorkingMinutes: (() => {
          if (!submissionData.officerWorkingMinutes || submissionData.officerWorkingMinutes === '' || submissionData.officerWorkingMinutes === '--') return null;
          const numericStr = String(submissionData.officerWorkingMinutes).replace(/[^\d.-]/g, '');
          const minutes = parseFloat(numericStr);
          return (!isNaN(minutes) && minutes >= 0) ? minutes : null;
        })(),
        customerRim: (() => {
          if (!submissionData.customerRim || submissionData.customerRim === '--') return '';
          return String(submissionData.customerRim).replace(/[^\d]/g, '');
        })(),
        amount: (() => {
          if (!submissionData.amount || submissionData.amount === '' || submissionData.amount === '--' || submissionData.amount === '0') return null;
          const numericStr = String(submissionData.amount).replace(/[^\d.-]/g, '');
          const num = parseFloat(numericStr);
          return (!isNaN(num) && num > 0) ? num : null;
        })(),
        // Clean ALL optional choice fields - replace '--', empty, or 'Not Set' with null (they're integer choice fields)
        currencyType: (submissionData.currencyType === '--' || submissionData.currencyType === '' || submissionData.currencyType === 'Not Set') ? null : submissionData.currencyType,
        firstTimeSubmissionLoan: (submissionData.firstTimeSubmissionLoan === '--' || submissionData.firstTimeSubmissionLoan === '' || submissionData.firstTimeSubmissionLoan === 'Not Set') ? null : submissionData.firstTimeSubmissionLoan,
        reportFacilityType: (submissionData.reportFacilityType === '--' || submissionData.reportFacilityType === '' || submissionData.reportFacilityType === 'Not Set') ? null : submissionData.reportFacilityType,
        // Location choice fields
        territory: (submissionData.territory === '--' || submissionData.territory === '' || submissionData.territory === 'Not Set') ? null : submissionData.territory,
        branch: (submissionData.branch === '--' || submissionData.branch === '' || submissionData.branch === 'Not Set') ? null : submissionData.branch,
        region: (submissionData.region === '--' || submissionData.region === '' || submissionData.region === 'Not Set') ? null : submissionData.region,
      };
      
      // Override with properly combined datetime fields
      entryData.inboxTime = combineDatetime(submissionData.inboxTime, submissionData.inboxDate);
      entryData.officerStartTime = combineDatetime(submissionData.officerStartTime, submissionData.officerStartDate);
      entryData.timeCompletedSubmitted = combineDatetime(submissionData.timeCompletedSubmitted, submissionData.timeCompletedDate);
      // Include supervisor comments
      entryData.supervisor1Comments = submissionData.supervisor1Comments || '';
      entryData.supervisor1InboxTime = combineDatetime(submissionData.supervisor1InboxTime, submissionData.supervisor1InboxDate);
      entryData.supervisor1StartTime = combineDatetime(submissionData.supervisor1StartTime, submissionData.supervisor1StartDate);
      entryData.supervisor1EndTime = combineDatetime(submissionData.supervisor1EndTime, submissionData.supervisor1EndDate);
      entryData.supervisor2Comments = submissionData.supervisor2Comments || '';
      entryData.supervisor2InboxTime = combineDatetime(submissionData.supervisor2InboxTime, submissionData.supervisor2InboxDate);
      entryData.supervisor2StartTime = combineDatetime(submissionData.supervisor2StartTime, submissionData.supervisor2StartDate);
      entryData.supervisor2EndTime = combineDatetime(submissionData.supervisor2EndTime, submissionData.supervisor2EndDate);
      
      // Update favorite status
      entryData.isFavorite = isFavorite ? "YES" : "NO";
      entryData.sk_favorite = isFavorite ? "YES" : "NO";
      
      // Remove the temporary date fields that shouldn't be sent to Dataverse
      delete entryData.inboxDate;
      delete entryData.officerStartDate;
      delete entryData.timeCompletedDate;
      delete entryData.supervisor1InboxDate;
      delete entryData.supervisor1StartDate;
      delete entryData.supervisor1EndDate;
      delete entryData.supervisor2InboxDate;
      delete entryData.supervisor2StartDate;
      delete entryData.supervisor2EndDate;

      console.log('[DEBUG] EDIT ENTRY DEBUG:', {
        originalRIM: submissionData.customerRim,
        cleanedRIM: entryData.customerRim,
        originalAmount: submissionData.amount,
        cleanedAmount: entryData.amount,
        originalOfficerMinutes: submissionData.officerWorkingMinutes,
        cleanedOfficerMinutes: entryData.officerWorkingMinutes,
        rawTimes: {
          inboxTime: submissionData.inboxTime,
          officerStartTime: submissionData.officerStartTime,
          timeCompletedSubmitted: submissionData.timeCompletedSubmitted,
          supervisor1InboxTime: submissionData.supervisor1InboxTime,
          supervisor1StartTime: submissionData.supervisor1StartTime,
          supervisor1EndTime: submissionData.supervisor1EndTime,
          supervisor2InboxTime: submissionData.supervisor2InboxTime,
          supervisor2StartTime: submissionData.supervisor2StartTime,
          supervisor2EndTime: submissionData.supervisor2EndTime
        },
        rawDates: {
          supervisor1InboxDate: submissionData.supervisor1InboxDate,
          supervisor1StartDate: submissionData.supervisor1StartDate,
          supervisor1EndDate: submissionData.supervisor1EndDate,
          supervisor2InboxDate: submissionData.supervisor2InboxDate,
          supervisor2StartDate: submissionData.supervisor2StartDate,
          supervisor2EndDate: submissionData.supervisor2EndDate
        },
        combinedTimes: {
          inboxTime: entryData.inboxTime,
          officerStartTime: entryData.officerStartTime,
          timeCompletedSubmitted: entryData.timeCompletedSubmitted,
          supervisor1InboxTime: entryData.supervisor1InboxTime,
          supervisor1StartTime: entryData.supervisor1StartTime,
          supervisor1EndTime: entryData.supervisor1EndTime,
          supervisor2InboxTime: entryData.supervisor2InboxTime,
          supervisor2StartTime: entryData.supervisor2StartTime,
          supervisor2EndTime: entryData.supervisor2EndTime
        },
        amount: submissionData.amount,
        currencyType: submissionData.currencyType
      });

      console.log('[DEBUG] EDIT ENTRY - Calling updateStaffEntry with:', {
        id,
        entryDataKeys: Object.keys(entryData),
        entryData
      });
      
      await updateStaffEntry(id, entryData);
      
      console.log('[SUCCESS] EDIT ENTRY - updateStaffEntry completed successfully');
      
      // Wait a moment for the optimistic update to complete, then navigate
      setTimeout(() => {
        // Return to origin if provided (e.g., EntryDetails), else Entries
        const from = location?.state?.from;
        if (from) {
          // Build full path from location object
          const fullPath = from.pathname + (from.search || '') + (from.hash || '');
          console.log('[DEBUG] Navigating back to:', fullPath);
          
          // Pass refresh trigger to EntryDetails to reload audit trail
          navigate(fullPath, {
            state: { 
              ...location.state,
              refreshAuditTrail: Date.now() // Unique timestamp to trigger refresh
            }
          });
        } else {
          navigate('/entries');
        }
      }, 500);
    } catch (error) {
      console.error('[ERROR] Error updating entry:', error);
      addNotification(`Error: ${error.message}`, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !choiceFieldsLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading entry data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Reference ID Preview with Buttons */}
        <InfoBox
          variant="info"
          title="Reference ID"
          className="mb-6"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <code className="inline-flex items-center px-3 py-1 rounded-md text-sm font-mono bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-700">
                {entry?.sk_name || 'Loading...'}
              </code>
              <button
                type="button"
                onClick={() => setIsFavorite(!isFavorite)}
                className="p-1 hover:scale-110 transition-transform"
                title={isFavorite ? "Remove from favorites" : "Add to favorites"}
              >
                <svg 
                  className="w-5 h-5" 
                  fill={isFavorite ? "currentColor" : "none"} 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  style={{ color: isFavorite ? '#fbbf24' : '#9ca3af' }}
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" 
                  />
                </svg>
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  console.log('[DEBUG] Duplicate Entry - Current formData:', formData);
                  
                  // Prepare data for duplication - copy all form data but reset date to today
                  const dataToCopy = {
                    ...formData,
                    date: new Date().toISOString().split('T')[0], // Set to today
                    reportFacilityStatus: "" // Clear status for new entry
                  };
                  
                  console.log('[DEBUG] Duplicate Entry - Data to copy:', dataToCopy);
                  console.log('[DEBUG] Duplicate Entry - Navigating to /add-entry with state');
                  
                  // Navigate to AddEntry with copied data
                  navigate('/add-entry', { 
                    state: { copyData: dataToCopy },
                    replace: false
                  });
                  
                  // Show notification
                  addNotification('Entry data copied! Review and submit the new entry.', 'info');
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Duplicate Entry
              </button>
              <button
                type="button"
                onClick={() => {
                  const from = location?.state?.from;
                  if (from) {
                    navigate(from.pathname + from.search + from.hash);
                  } else {
                    navigate('/entries');
                  }
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                ← Back to Entries
              </button>
            </div>
          </div>
        </InfoBox>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Staff, Date, Function, Facility Type */}
          <FormSection variant="divider">
            <FormGrid columns={4}>
              <div>
                <SearchableDropdown
                  label="Staff Name"
                  required={true}
                  options={staffData?.map(staff => ({ 
                    value: staff.sk_name || '', 
                    label: staff.sk_name || '' 
                  })) || []}
                  value={formData.staffName}
                  onChange={(value) => setFormData(prev => ({ ...prev, staffName: value }))}
                  placeholder="Select Staff Member"
                  searchPlaceholder="Search staff members..."
                  disabled={true}
                  className="w-full"
                />
              </div>
              
              <DateInput
                label="Date"
                value={formData.date}
                onChange={(value) => setFormData(prev => ({ ...prev, date: value }))}
                error={errors.date}
                required
                disabled={true}
              />

              <div>
                <SearchableDropdown
                  label="Function"
                  required={true}
                  options={functionChoices}
                  value={formData.function}
                  onChange={(value) => setFormData(prev => ({ ...prev, function: value }))}
                  placeholder="Select Function"
                  searchPlaceholder="Search functions..."
                  disabled={true}
                  className="w-full"
                />
              </div>

              <div>
                <DynamicRelationshipField
                  fieldName="sk_reportfacilitytype"
                  parentValue={formData.function}
                  entity={config.tables.staffEntry}
                  label="Report / Facility Type"
                  value={formData.reportFacilityType}
                  onChange={(value) => setFormData(prev => ({ ...prev, reportFacilityType: value }))}
                  placeholder="Select Report / Facility Type"
                  searchPlaceholder="Search report types..."
                  disabled={!choiceFieldsLoaded}
                  className="w-full"
                  options={reportFacilityTypeChoices}
                />
                {errors.reportFacilityType && (
                  <p className="mt-1 text-sm text-red-600">{errors.reportFacilityType}</p>
                )}
              </div>
            </FormGrid>
          </FormSection>

          {/* Section 2: Territory, Branch, Branch Region, Status */}
          <FormSection variant="divider">
            <FormGrid columns={4}>
              <div>
                <DynamicRelationshipField
                  fieldName="sk_territory"
                  parentValue=""
                  entity={config.tables.staffEntry}
                  label="Territory"
                  required={true}
                  value={formData.territory}
                  onChange={(value) => setFormData(prev => ({ ...prev, territory: value }))}
                  placeholder="Select Territory"
                  disabled={!choiceFieldsLoaded}
                  className="w-full"
                  options={territoryChoices}
                />
                {errors.territory && (
                  <p className="mt-1 text-sm text-red-600">{errors.territory}</p>
                )}
              </div>
              <div>
                <DynamicRelationshipField
                  fieldName="sk_branch"
                  parentValue={formData.territory}
                  entity={config.tables.staffEntry}
                  label="Branch"
                  required={true}
                  value={formData.branch}
                  onChange={(value) => setFormData(prev => ({ ...prev, branch: value }))}
                  placeholder="Select Branch"
                  searchPlaceholder="Search branches..."
                  disabled={!choiceFieldsLoaded}
                  className="w-full"
                  options={branchChoices}
                />
                {errors.branch && (
                  <p className="mt-1 text-sm text-red-600">{errors.branch}</p>
                )}
              </div>
              <div>
                <DynamicRelationshipField
                  fieldName="sk_region"
                  parentValue={formData.branch}
                  entity={config.tables.staffEntry}
                  label="Branch Region"
                  required={true}
                  value={formData.region}
                  onChange={(value) => setFormData(prev => ({ ...prev, region: value }))}
                  placeholder="Select Region"
                  searchPlaceholder="Search regions..."
                  disabled={!choiceFieldsLoaded}
                  className="w-full"
                  options={regionChoices}
                />
                {errors.region && (
                  <p className="mt-1 text-sm text-red-600">{errors.region}</p>
                )}
              </div>

              <div>
                <SearchableDropdown
                  label="Status"
                  options={statusChoices}
                  value={formData.reportFacilityStatus}
                  onChange={(value) => setFormData(prev => ({ ...prev, reportFacilityStatus: value }))}
                  placeholder="Select Status"
                  searchPlaceholder="Search status options..."
                  disabled={!choiceFieldsLoaded}
                  className="w-full"
                />
              </div>
            </FormGrid>
          </FormSection>

          {/* Section 3: Customer RIM, Customer Name, Ticket Number (Smart Widths: 20% / 50% / 30%) */}
          <FormSection variant="divider">
            <div className="grid grid-cols-10 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Customer RIM
                </label>
                <input
                  type="text"
                  name="customerRim"
                  value={formData.customerRim}
                  onChange={handleInputChange}
                  placeholder="Enter RIM"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                />
                {errors.customerRim && (
                  <p className="mt-1 text-sm text-red-600">{errors.customerRim}</p>
                )}
              </div>
              
              <div className="col-span-5">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Customer Name
                </label>
                <textarea
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  placeholder="Enter customer name and details"
                  rows={1}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                />
              </div>

              <div className="col-span-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Ticket Number / Account Number
                </label>
                <textarea
                  name="ticketNumberAccount"
                  value={formData.ticketNumberAccount}
                  onChange={handleInputChange}
                  placeholder="Enter ticket or account number"
                  rows={1}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                />
              </div>
            </div>
          </FormSection>

          {/* Section 4: Amount, Currency Type, First Time Submission */}
          <FormSection variant="divider">
            <FormGrid columns={3}>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Amount ($)
                </label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="Enter amount"
                  step="0.01"
                  onWheel={(e) => e.currentTarget.blur()}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                />
              </div>
              
              <div>
                <SearchableDropdown
                  label="Currency Type"
                  options={currencyTypeChoices}
                  value={formData.currencyType}
                  onChange={(value) => setFormData(prev => ({ ...prev, currencyType: value }))}
                  placeholder="Select currency"
                  disabled={!choiceFieldsLoaded || !formData.amount || formData.amount.trim() === ''}
                  className="w-full"
                />
              </div>

              <div>
                <SearchableDropdown
                  label="First Time Submission"
                  options={firstTimeSubmissionChoices}
                  value={formData.firstTimeSubmissionLoan}
                  onChange={(value) => setFormData(prev => ({ ...prev, firstTimeSubmissionLoan: value }))}
                  placeholder="Select"
                  searchPlaceholder="Search options..."
                  disabled={!choiceFieldsLoaded}
                  className="w-full"
                />
              </div>
            </FormGrid>
          </FormSection>

          {/* Section 5: Time Tracking */}
          <FormSection variant="divider">
            {/* Row 1: Start Date/Time + Completion Date/Time (4 columns) */}
            <FormGrid columns={4}>
              <DateInput
                label="Start Date"
                value={formData.officerStartDate}
                onChange={(value) => handleInputChange({ target: { name: 'officerStartDate', value } })}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Start Time
                </label>
                <SmartTimeInput
                  name="officerStartTime"
                  value={formData.officerStartTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, officerStartTime: e.target.value }))}
                  showNowButton={false}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                />
                {errors.officerStartTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.officerStartTime}</p>
                )}
              </div>

              <DateInput
                label="Completion Date"
                value={formData.timeCompletedDate}
                onChange={(value) => handleInputChange({ target: { name: 'timeCompletedDate', value } })}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Completed Time
                </label>
                <SmartTimeInput
                  name="timeCompletedSubmitted"
                  value={formData.timeCompletedSubmitted}
                  onChange={(e) => setFormData(prev => ({ ...prev, timeCompletedSubmitted: e.target.value }))}
                  showNowButton={false}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                />
                {errors.timeCompletedSubmitted && (
                  <p className="mt-1 text-sm text-red-600">{errors.timeCompletedSubmitted}</p>
                )}
              </div>
            </FormGrid>

            {/* Row 2: Inbox Date/Time (25% + 25%) + Working Minutes (50%) */}
            <div className="grid grid-cols-4 gap-4">
              <DateInput
                label="Inbox Date"
                value={formData.inboxDate}
                onChange={(value) => handleInputChange({ target: { name: 'inboxDate', value } })}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Inbox Time
                </label>
                <SmartTimeInput
                  name="inboxTime"
                  value={formData.inboxTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, inboxTime: e.target.value }))}
                  showNowButton={false}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Officer Working Minutes <span className="text-xs text-gray-500">(Auto-calculated)</span>
                </label>
                <div className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-50 dark:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold flex items-center">
                  {formData.officerWorkingMinutes ? (
                    <>
                      <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {formData.officerWorkingMinutes} minutes
                    </>
                  ) : (
                    <span className="text-gray-500 dark:text-gray-400 font-normal">Enter start and completion times</span>
                  )}
                </div>
              </div>
            </div>
          </FormSection>

          {/* Section 6: Action Comments */}
          <FormSection variant="divider">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Action Taken/Comments/Reason for Reject or Failed
              </label>
              <textarea
                name="actionTakenComments"
                value={formData.actionTakenComments}
                onChange={handleInputChange}
                placeholder="Enter detailed comments, actions taken, or reasons for rejection/failure..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
              />
            </div>
          </FormSection>

          {/* Supervisor Sections - Collapsible */}
          {!isClerical && (
            <FormSection variant="divider">
              {/* Collapsible Header */}
              <button
                type="button"
                onClick={() => setSupervisorSectionExpanded(!supervisorSectionExpanded)}
                className="w-full flex items-center justify-between py-2 px-4 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
              >
                <span className="text-base font-semibold text-gray-800 dark:text-gray-200">
                  For Supervisors (Optional)
                </span>
                <svg
                  className={`w-5 h-5 text-gray-600 dark:text-gray-400 transition-transform ${supervisorSectionExpanded ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

                {/* Collapsible Content */}
                {supervisorSectionExpanded && (
                  <div className="mt-4 space-y-6">
                    {['1', '2'].map(level => (
                      <div key={`supervisor-${level}`} className="space-y-4 pb-6 border-b border-gray-200 dark:border-gray-700 last:border-0">
                        {/* Supervisor Level Header */}
                        <h4 className="text-base font-semibold text-gray-800 dark:text-gray-200">
                          Supervisor {level}
                        </h4>

                        {/* Dates */}
                        <FormGrid columns={3}>
                          <DateInput
                            label="Inbox Date"
                            value={formData[`supervisor${level}InboxDate`]}
                            onChange={(value) => handleInputChange({ target: { name: `supervisor${level}InboxDate`, value } })}
                          />
                          <DateInput
                            label="Start Date"
                            value={formData[`supervisor${level}StartDate`]}
                            onChange={(value) => handleInputChange({ target: { name: `supervisor${level}StartDate`, value } })}
                          />
                          <DateInput
                            label="End Date"
                            value={formData[`supervisor${level}EndDate`]}
                            onChange={(value) => handleInputChange({ target: { name: `supervisor${level}EndDate`, value } })}
                          />
                        </FormGrid>

                        {/* Times */}
                        <FormGrid columns={3}>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Inbox Time
                            </label>
                            <SmartTimeInput
                              name={`supervisor${level}InboxTime`}
                              value={formData[`supervisor${level}InboxTime`]}
                              onChange={(e) => setFormData(prev => ({ ...prev, [`supervisor${level}InboxTime`]: e.target.value }))}
                              showNowButton={false}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Start Time
                            </label>
                            <SmartTimeInput
                              name={`supervisor${level}StartTime`}
                              value={formData[`supervisor${level}StartTime`]}
                              onChange={(e) => setFormData(prev => ({ ...prev, [`supervisor${level}StartTime`]: e.target.value }))}
                              showNowButton={false}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              End Time
                            </label>
                            <SmartTimeInput
                              name={`supervisor${level}EndTime`}
                              value={formData[`supervisor${level}EndTime`]}
                              onChange={(e) => setFormData(prev => ({ ...prev, [`supervisor${level}EndTime`]: e.target.value }))}
                              showNowButton={false}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                            />
                          </div>
                        </FormGrid>

                        {/* Comments */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Comments
                          </label>
                          <textarea
                            name={`supervisor${level}Comments`}
                            value={formData[`supervisor${level}Comments`]}
                            onChange={handleInputChange}
                            placeholder={`Enter supervisor ${level} comments...`}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </FormSection>
            )}

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6">
              <Button
                variant="ghost"
                size="lg"
                onClick={() => {
                  const from = location?.state?.from;
                  if (from) {
                    navigate(from.pathname + from.search + from.hash);
                  } else {
                    navigate('/entries');
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : 'Update Entry'}
              </Button>
            </div>
          </form>
      </div>
    </div>
  );
};

export default EditEntry;
