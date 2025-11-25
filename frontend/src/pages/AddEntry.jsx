/**
 * @file AddEntry.jsx - Form for creating new loan application entries
 * @purpose Provide a user-friendly interface for adding new staff entries with comprehensive data capture
 * 
 * @description
 * The AddEntry page is a full-featured form for creating new loan application entries.
 * It includes intelligent field grouping, role-based access controls, data validation,
 * and relationship-based filtering for dependent dropdowns.
 * 
 * The form is organized into logical sections:
 * 1. Staff & Date (who and when)
 * 2. Location & Function (where and what)
 * 3. Customer Information (who is the customer)
 * 4. Processing Timeline (when things happened)
 * 5. Amount & Currency (financial details)
 * 6. Supervisor Reviews (multi-level approval tracking)
 * 
 * @component AddEntry
 * @dependencies
 * - React (hooks: useState, useEffect)
 * - react-router-dom (useNavigate for navigation)
 * - useAppContext (centralized data and state management)
 * - SearchableDropdown (dropdown with search/filter capability)
 * - RelationshipFilteredDropdown (cascading dropdowns based on relationships)
 * - DynamicRelationshipField (auto-populating fields based on selections)
 * - SmartTimeInput (intelligent time input with "Now" button and validation)
 * - AutocompleteInput (input with autocomplete suggestions)
 * - Button (modular button component)
 * - isUserClerical (RBAC utility for role checking)
 * 
 * @features
 * - Comprehensive form validation (required fields, data types, formats)
 * - Role-based field visibility (clerical users have limited access)
 * - Relationship-based filtering (region/branch/territory cascading)
 * - Smart time input with auto-population (current date/time buttons)
 * - Autocomplete for customer names (prevents duplicates, improves consistency)
 * - Supervisor review tracking (two-level approval system)
 * - Real-time data normalization (cleans data before submission)
 * - Loading states with user feedback
 * - Cancel navigation with route state preservation
 * - Modular UI components for consistency
 * 
 * @formData
 * - staffName: Selected staff member (lookup relationship)
 * - date: Application date (date field)
 * - function: Staff function/role (choice field)
 * - reportFacilityType: Type of facility being reported (choice field)
 * - territory, region, branch: Location hierarchy (choice fields with relationships)
 * - customerRim, customerName: Customer identifiers
 * - firstTimeSubmissionLoan: Whether this is a first submission (choice field)
 * - ticketNumberAccount: Tracking number
 * - reportFacilityStatus: Current status (choice field)
 * - inboxDate/Time: When application arrived
 * - officerStartDate/Time: When officer began work
 * - timeCompletedDate/Submitted: When work finished
 * - officerWorkingMinutes: Calculated working duration
 * - actionTakenComments: Officer notes
 * - amount, currencyType: Financial information
 * - supervisor1/2 fields: Multi-level review tracking
 * 
 * @validation
 * - Required fields enforced before submission
 * - Numeric fields cleaned (remove commas, non-numeric characters)
 * - Date/time fields validated for proper format
 * - Empty strings converted to null for Dataverse compatibility
 * 
 * @see docs/guides/technical/react-patterns.md
 * @see docs/guides/technical/dataverse.md
 * @see .ai/conventions.md
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAppContext } from '../hooks/useAppContext.js';
import { useNavigate, useLocation } from 'react-router-dom';
import SearchableDropdown from '../components/SearchableDropdown';
import RelationshipFilteredDropdown from '../components/RelationshipFilteredDropdown';
import DynamicRelationshipField from '../components/DynamicRelationshipField';
import AutocompleteInput from '../components/AutocompleteInput';
import { Button, FormSection, FormGrid, FormField, DateInput, SmartTimeInput, Card, InfoBox, DraftRestoreModal } from '../components';
import { isUserClerical } from '../utils/roleBasedAccess.js';
import { autoPopulateFields } from '../utils/autoPopulateHelpers.js';
import config from '../../configs/index.js';

// ============================================================================
// COMPONENT: AddEntry
// ============================================================================

const AddEntry = () => {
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
    addStaffEntry,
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
    interruptions: "",
    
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

  // Collapsible supervisor section state
  const [supervisorSectionExpanded, setSupervisorSectionExpanded] = useState(false);

  // Ref for auto-focusing date field after staff name selection
  const dateInputRef = useRef(null);

  // Tab-based interruption system
  const [tabs, setTabs] = useState([
    { 
      id: 'main', 
      label: 'Main Form', 
      type: 'main',
      formData: { ...formData }
    }
  ]);
  const [activeTab, setActiveTab] = useState('main');
  
  // Draft restoration modal state
  const [draftModalState, setDraftModalState] = useState({
    isOpen: false,
    draft: null
  });
  
  // Favorite state for new entry
  const [isFavorite, setIsFavorite] = useState(false);

  // Auto-populate supervisor dates with today's date on mount
  useEffect(() => {
    const todayDate = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
    
    setFormData(prev => ({
      ...prev,
      supervisor1InboxDate: todayDate,
      supervisor1StartDate: todayDate,
      supervisor1EndDate: todayDate,
      supervisor2InboxDate: todayDate,
      supervisor2StartDate: todayDate,
      supervisor2EndDate: todayDate,
    }));
  }, []); // Empty dependency array = run once on mount

  // Get current tab's form data
  const currentTabData = tabs.find(tab => tab.id === activeTab)?.formData || formData;

  // Update current tab's form data
  const updateTabFormData = (updates) => {
    setTabs(prevTabs => prevTabs.map(tab => 
      tab.id === activeTab 
        ? { ...tab, formData: { ...tab.formData, ...updates } }
        : tab
    ));
  };

  // Add Additional Form Tab
  const addAdditionalForm = () => {
    const now = new Date();
    const todayDate = now.toISOString().split('T')[0];
    const formNumber = tabs.length + 1;
    
    // Determine staff name (prefer current user, fallback to current tab)
    let staffName = currentTabData.staffName;
    if (currentUser && currentUser.fullName && staffData && staffData.length > 0) {
      const matchingStaff = staffData.find(
        staff => staff.sk_name && staff.sk_name.toLowerCase() === currentUser.fullName.toLowerCase()
      );
      if (matchingStaff) {
        staffName = matchingStaff.sk_name;
      }
    }

    // Create new independent form tab
    const newTab = {
      id: `form-${Date.now()}`,
      label: `Form ${formNumber}`, // Will be updated when function is selected
      type: 'additional',
      formData: {
        // Only auto-populate staff name and date
        staffName: staffName,
        date: todayDate,
        
        // Everything else EMPTY (user fills manually)
        customerName: '',
        customerRim: '',
        territory: '',
        branch: '',
        region: '',
        function: '',
        reportFacilityType: '',
        reportFacilityStatus: '',
        ticketNumberAccount: '',
        amount: '',
        currencyType: '',
        firstTimeSubmissionLoan: '',
        timeCompletedDate: '',
        timeCompletedSubmitted: '',
        inboxDate: '',
        inboxTime: '',
        officerWorkingMinutes: '',
        actionTakenComments: '',
        supervisor1Comments: '',
        supervisor1InboxDate: todayDate,
        supervisor1StartDate: todayDate,
        supervisor1EndDate: todayDate,
        supervisor1InboxTime: '',
        supervisor1StartTime: '',
        supervisor1EndTime: '',
        supervisor2Comments: '',
        supervisor2InboxDate: todayDate,
        supervisor2StartDate: todayDate,
        supervisor2EndDate: todayDate,
        supervisor2InboxTime: '',
        supervisor2StartTime: '',
        supervisor2EndTime: '',
      }
    };

    setTabs(prevTabs => [...prevTabs, newTab]);
    setActiveTab(newTab.id); // Switch to new tab
    addNotification(`Additional form ${formNumber} added`, 'success');
  };

  // Check if copying from existing entry (from Edit -> Duplicate)
  useEffect(() => {
    console.log('[DEBUG] AddEntry - Checking for copyData in location.state:', location?.state);
    const copyData = location?.state?.copyData;
    if (copyData) {
      console.log('[DEBUG] AddEntry - Received copyData:', copyData);
      
      // Pre-fill form with copied data (date already reset to today in EditEntry)
      const newFormData = {
        ...copyData,
        // Ensure date is today if not already set
        date: copyData.date || new Date().toISOString().split('T')[0],
        // Clear status if not already cleared
        reportFacilityStatus: copyData.reportFacilityStatus || ""
      };
      
      console.log('[DEBUG] AddEntry - Prepared newFormData:', newFormData);
      
      // Update both formData and main tab
      setFormData(newFormData);
      setTabs(prev => {
        const updatedTabs = [...prev];
        if (updatedTabs[0]) {
          updatedTabs[0].formData = newFormData;
        }
        return updatedTabs;
      });
      
      // Clear the location state to prevent re-copying on component updates
      window.history.replaceState({}, document.title);
      
      console.log('[SUCCESS] AddEntry - Entry duplicated successfully with data');
    } else {
      console.log('[DEBUG] AddEntry - No copyData found in location.state');
    }
  }, [location?.state?.copyData, addNotification]);

  // Auto-focus date field after staff name is selected
  useEffect(() => {
    if (formData.staffName && dateInputRef.current) {
      // Small delay to ensure dropdown closes first
      setTimeout(() => {
        dateInputRef.current?.focus();
      }, 150);
    }
  }, [formData.staffName]);

  // Auto-calculate working minutes for current tab when start/completion times change
  useEffect(() => {
    if (!currentTabData.officerStartTime || !currentTabData.timeCompletedSubmitted) {
      return;
    }

    try {
      // Parse times (format: HH:MM or H:MM)
      const [startHour, startMin] = currentTabData.officerStartTime.split(':').map(Number);
      const [endHour, endMin] = currentTabData.timeCompletedSubmitted.split(':').map(Number);
      
      // Check if valid numbers
      if (isNaN(startHour) || isNaN(startMin) || isNaN(endHour) || isNaN(endMin)) {
        return;
      }

      // Convert to minutes since midnight
      const startTotalMinutes = startHour * 60 + startMin;
      const endTotalMinutes = endHour * 60 + endMin;
      
      // Calculate difference (handle overnight if needed)
      let workingMinutes = endTotalMinutes - startTotalMinutes;
      if (workingMinutes < 0) {
        workingMinutes += 24 * 60; // Add 24 hours if it crossed midnight
      }

      // Update the current tab's working minutes
      updateTabFormData({ officerWorkingMinutes: workingMinutes });

      // Also update main formData if we're on main tab (for backward compatibility)
      if (activeTab === 'main') {
        setFormData(prev => ({ ...prev, officerWorkingMinutes: workingMinutes }));
      }

      console.log(`[AUTO-CALC] Working minutes calculated: ${workingMinutes} min (${currentTabData.officerStartTime} → ${currentTabData.timeCompletedSubmitted})`);
    } catch (error) {
      console.error('[ERROR] Failed to calculate working minutes:', error);
    }
  }, [currentTabData.officerStartTime, currentTabData.timeCompletedSubmitted, activeTab]);

  // Debug function choices and form data
  useEffect(() => {
    console.log('[DEBUG] Function choices in AddEntry:', functionChoices);
    console.log('[DEBUG] Form data function value:', formData.function);
  }, [functionChoices, formData.function]);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referenceIdPreview, setReferenceIdPreview] = useState('');

  // Check if current user is clerical (hide supervisor fields for clerical users)
  const isClerical = isUserClerical(currentUser, staffManagementData);
  
  // Check if selected function is "Loan Funding" (time tracking required)
  const isLoanFunding = useMemo(() => {
    if (!currentTabData.function || !functionChoices.length) return false;
    const selectedFunction = functionChoices.find(f => f.value === currentTabData.function);
    return selectedFunction?.label === "Loan Funding";
  }, [currentTabData.function, functionChoices]);
  
  // Debug logging for clerical check
  console.log('[DEBUG] AddEntry Clerical Check:', {
    currentUser: currentUser,
    staffManagementData: staffManagementData?.length,
    isClerical: isClerical,
    isLoanFunding: isLoanFunding
  });

  // Helper function to create safe abbreviation (moved outside useEffect for reuse)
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

  useEffect(() => {
    // Set default date to today and only START time to current time
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0];
    // Format current time as HH:MM for time input
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const currentTime = `${hours}:${minutes}`;
    
    console.log('[REFRESH] Auto-populating date and start times:', { dateStr, currentTime });
    
    const updates = {
      date: dateStr, // Keep the main date for reference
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
    };
    
    setFormData(prev => ({
      ...prev,
      ...updates
    }));
    
    // ALSO update the Main tab's formData
    setTabs(prevTabs => prevTabs.map(tab => 
      tab.id === 'main' 
        ? { ...tab, formData: { ...tab.formData, ...updates } }
        : tab
    ));
  }, []);

  // Auto-populate fields based on configuration rules
  // Uses centralized utility to eliminate code duplication
  useEffect(() => {
    autoPopulateFields(formData, setFormData, { debug: false });
  }, [formData.function]);

  // Auto-populate staff name with current signed-in user
  useEffect(() => {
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
        
        // ALSO update the Main tab's formData
        setTabs(prevTabs => prevTabs.map(tab => 
          tab.id === 'main' 
            ? { ...tab, formData: { ...tab.formData, staffName: matchingStaff.sk_name } }
            : tab
        ));
      } else {
        console.log('[WARNING] Current user not found in staff list:', currentUser.fullName);
      }
    }
  }, [currentUser, staffData]);

  // Auto-populate common fields with first option (for faster data entry)
  useEffect(() => {
    // Only auto-populate if fields are empty and choices are available
    const updates = {};
    
    // Status - default to first option (usually "Pending" or "Completed")
    if (!formData.reportFacilityStatus && statusChoices && statusChoices.length > 0) {
      updates.reportFacilityStatus = statusChoices[0].value;
      console.log('[REFRESH] Auto-populating Status with:', statusChoices[0].label);
    }
    
    // First Time Submission - default to first option (usually "1st")
    if (!formData.firstTimeSubmissionLoan && firstTimeSubmissionChoices && firstTimeSubmissionChoices.length > 0) {
      updates.firstTimeSubmissionLoan = firstTimeSubmissionChoices[0].value;
      console.log('[REFRESH] Auto-populating First Time Submission with:', firstTimeSubmissionChoices[0].label);
    }
    
    // Currency Type - default to first option (usually most common currency)
    if (!formData.currencyType && currencyTypeChoices && currencyTypeChoices.length > 0) {
      updates.currencyType = currencyTypeChoices[0].value;
      console.log('[REFRESH] Auto-populating Currency Type with:', currencyTypeChoices[0].label);
    }
    
    // Apply updates if any
    if (Object.keys(updates).length > 0) {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  }, [statusChoices, firstTimeSubmissionChoices, currencyTypeChoices, formData.reportFacilityStatus, formData.firstTimeSubmissionLoan, formData.currencyType]);

  // Autofocus first empty required field after form loads
  useEffect(() => {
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
  }, [formData.function, choiceFieldsLoaded]);

  // Auto-save form to local storage every 30 seconds (NOW INCLUDES TABS!)
  useEffect(() => {
    const saveToLocalStorage = () => {
      // Check if any tab has meaningful data
      const hasData = tabs.some(tab => 
        tab.formData.function || tab.formData.customerRim || tab.formData.customerName
      );
      
      if (hasData) {
        const formState = {
          tabs, // Save entire tabs array
          activeTab, // Save which tab was active
          savedAt: new Date().toISOString()
        };
        localStorage.setItem('addEntry_draft', JSON.stringify(formState));
        console.log('[SAVE] Auto-saved form with', tabs.length, 'tabs to local storage');
      }
    };

    // Auto-save every 30 seconds
    const interval = setInterval(saveToLocalStorage, 30000);
    
    // Save on unmount (when user navigates away)
    return () => {
      clearInterval(interval);
      saveToLocalStorage(); // Save immediately before component unmounts
      console.log('[SAVE] Component unmounting, saved draft');
    };
  }, [tabs, activeTab]);

  // Load draft from local storage on mount (NOW RESTORES TABS!)
  useEffect(() => {
    const loadDraft = () => {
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
            
            // Check if draft has tabs (new format) or just formData (old format)
            const draftHasTabs = draft.tabs && Array.isArray(draft.tabs);
            const tabCount = draftHasTabs ? draft.tabs.length : 1;
            
            // Show modal instead of browser confirm
            setDraftModalState({
              isOpen: true,
              draft: { ...draft, tabCount }
            });
          } else {
            // Remove old drafts
            localStorage.removeItem('addEntry_draft');
          }
        }
      } catch (error) {
        console.error('[ERROR] Error loading draft:', error);
      }
    };

    loadDraft();
  }, []); // Only run on mount
  
  // Handle draft restoration
  const handleRestoreDraft = () => {
    const { draft } = draftModalState;
    if (!draft) return;
    
    try {
      const draftHasTabs = draft.tabs && Array.isArray(draft.tabs);
      
      if (draftHasTabs) {
        // New format: Restore tabs and activeTab
        setTabs(draft.tabs);
        setActiveTab(draft.activeTab || draft.tabs[0]?.id || 'main');
        console.log('[SUCCESS] Draft restored with', draft.tabs.length, 'tabs');
      } else {
        // Old format: Just restore formData to main tab
        setFormData(draft);
        console.log('[SUCCESS] Draft restored (old format)');
      }
      
      addNotification('Draft restored successfully', 'success');
      setDraftModalState({ isOpen: false, draft: null });
    } catch (error) {
      console.error('[ERROR] Error restoring draft:', error);
      addNotification('Failed to restore draft', 'error');
    }
  };
  
  // Handle draft discard
  const handleDiscardDraft = () => {
    localStorage.removeItem('addEntry_draft');
    setDraftModalState({ isOpen: false, draft: null });
    console.log('[DELETE] Draft discarded by user');
  };

  // NOTE: Working minutes calculation is now handled by the tab-aware useEffect above (line 290-327)
  // The old formData-based calculation has been removed to prevent conflicts with the tab system

  // Generate reference ID preview when key fields change (per active tab)
  useEffect(() => {
    const generatePreview = () => {
      if (!currentTabData.date || !currentTabData.function || !currentTabData.staffName) {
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
          if (currentTabData.function && functionChoices.length > 0) {
            const choice = functionChoices.find(c => c.value === currentTabData.function);
            return choice ? choice.label : currentTabData.function;
          }
          return currentTabData.function;
        })();
        const staffLabel = currentTabData.staffName;
        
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
        
        // For interruption tabs, account for tabs before this one
        const currentTabIndex = tabs.findIndex(t => t.id === activeTab);
        const nextRunningNumber = String(maxRunningNumber + currentTabIndex + 1).padStart(3, '0');
        
        const previewId = `${datePrefix}-${staffAbbr}-${nextRunningNumber}-${functionAbbr}`;
        console.log('[DEBUG] Preview ID generated for tab', currentTabIndex, ':', previewId);
        setReferenceIdPreview(previewId);
      } catch (error) {
        setReferenceIdPreview('Error generating preview');
      }
    };

    generatePreview();
  }, [currentTabData.date, currentTabData.function, currentTabData.staffName, staffEntries, activeTab, tabs]);

  const validateForm = () => {
    const newErrors = {};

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

    // Number validations
    if (
      formData.customerRim &&
      (isNaN(formData.customerRim) || formData.customerRim < 0)
    ) {
      newErrors.customerRim = "Customer RIM must be a valid positive number";
    }

    // Date/time validations - combine date with time for proper comparison
    if (formData.inboxTime && formData.officerStartTime && formData.inboxDate && formData.officerStartDate) {
      const inboxDateTime = new Date(`${formData.inboxDate}T${formData.inboxTime}`);
      const startDateTime = new Date(`${formData.officerStartDate}T${formData.officerStartTime}`);
      
      if (inboxDateTime > startDateTime) {
        newErrors.officerStartTime = "Officer start time must be after inbox time";
      }
    }

    if (formData.officerStartTime && formData.timeCompletedSubmitted && formData.officerStartDate && formData.timeCompletedDate) {
      const startDateTime = new Date(`${formData.officerStartDate}T${formData.officerStartTime}`);
      const endDateTime = new Date(`${formData.timeCompletedDate}T${formData.timeCompletedSubmitted}`);
      
      if (startDateTime >= endDateTime) {
        newErrors.timeCompletedSubmitted = "Completion time must be after officer start time";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Debug: Log time field changes
    if (name === 'inboxTime' || name === 'officerStartTime' || name === 'timeCompletedSubmitted') {
      console.log(`[DEBUG] ${name.toUpperCase()} CHANGED:`, value);
    }
    
    // Update current tab's form data
    updateTabFormData({ [name]: value });

    // Also update base formData for the main tab
    if (activeTab === 'main') {
      setFormData((prev) => {
        const newData = { ...prev, [name]: value };
        
        // Clear currency type if amount becomes empty
        if (name === 'amount' && (!value || value.trim() === '')) {
          newData.currencyType = '';
        }
        
        return newData;
      });
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e, isDraft = false) => {
    e.preventDefault();

    console.log('[DEBUG] Form submission debug (Multi-form):', { tabs, isDraft });

    // Validate all tabs if not draft
    if (!isDraft) {
      for (const tab of tabs) {
        // Basic validation for each tab
        if (!tab.formData.staffName || !tab.formData.date) {
          addNotification(`Please complete required fields in "${tab.label}"`, "error");
          setActiveTab(tab.id); // Switch to problematic tab
          return;
        }
      }
    }
    
    // For draft (pending status), just need staff name and date at minimum in main tab
    if (isDraft) {
      const mainTab = tabs.find(t => t.type === 'main');
      if (!mainTab || !mainTab.formData.staffName || !mainTab.formData.date) {
        addNotification("Staff Name and Date are required to save as pending in Main Form", "error");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      // Transform numerical IDs to text labels for optimistic update
      const transformToLabels = (data) => {
        const getLabel = (fieldName, value) => {
          if (!value) return value;
          const choices = {
            function: functionChoices,
            reportFacilityType: reportFacilityTypeChoices,
            territory: territoryChoices,
            branch: branchChoices,
            region: regionChoices,
            reportFacilityStatus: statusChoices,
            firstTimeSubmissionLoan: firstTimeSubmissionChoices,
            currencyType: currencyTypeChoices
          };
          const fieldChoices = choices[fieldName];
          if (fieldChoices) {
            const choice = fieldChoices.find(c => c.value === value);
            return choice ? choice.label : value;
          }
          return value;
        };

        return {
          ...data,
          function: getLabel('function', data.function),
          reportFacilityType: getLabel('reportFacilityType', data.reportFacilityType),
          territory: getLabel('territory', data.territory),
          branch: getLabel('branch', data.branch),
          region: getLabel('region', data.region),
          reportFacilityStatus: getLabel('reportFacilityStatus', data.reportFacilityStatus),
          firstTimeSubmissionLoan: getLabel('firstTimeSubmissionLoan', data.firstTimeSubmissionLoan),
          currencyType: getLabel('currencyType', data.currencyType)
        };
      };

      // Generate the reference ID with running number
      const generateReferenceId = (entries, staffName, functionValue) => {
        console.log('[DEBUG] generateReferenceId called with entries:', entries);
        const today = new Date();
        const datePrefix = today.toISOString().slice(2, 10).replace(/-/g, '');
        
        // Convert staff name to abbreviation
        const staffAbbr = createAbbreviation(staffName, 4);
        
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
          if (functionValue && functionChoices.length > 0) {
            const choice = functionChoices.find(c => c.value === functionValue);
            return choice ? choice.label : functionValue;
          }
          return functionValue;
        })();
        const functionAbbr = createAbbreviation(functionLabel, 4);
        
        const refId = `${datePrefix}-${staffAbbr}-${nextRunningNumber}-${functionAbbr}`;
        console.log('[DEBUG] Generated reference ID:', refId);
        return refId;
      };

      // Combine date with time fields to create datetime strings for Dataverse
      // Only combine if BOTH date AND time are present (so empty supervisor times don't get posted)
      const combineDatetime = (time, date) => {
        if (!time || !date || time.trim() === '' || date.trim() === '') return '';
        return `${date}T${time}`;
      };

      // Clear currency if amount is empty before submission
      // Set status to Pending if isDraft is true
      const pendingStatusValue = statusChoices.find(s => s.label === 'Pending')?.value;
      const submissionData = {
        ...formData,
        currencyType: (!formData.amount || formData.amount.trim() === '') ? '' : formData.currencyType,
        // If saving as draft, set status to Pending; otherwise keep user's selection or default to empty
        reportFacilityStatus: isDraft ? pendingStatusValue : formData.reportFacilityStatus
      };

      const entryData = {
        ...submissionData,
        sk_name: generateReferenceId(staffEntries), // Add the generated reference ID
        officerWorkingMinutes: parseFloat(submissionData.officerWorkingMinutes) || 0,
        id: Date.now(),
        dateCreated: new Date().toISOString(),
        // Clean Customer RIM - remove all non-numeric characters
        customerRim: submissionData.customerRim ? submissionData.customerRim.replace(/[^\d]/g, '') : '',
        // Set favorite status
        isFavorite: isFavorite ? "YES" : "NO",
        sk_favorite: isFavorite ? "YES" : "NO",
        // DEBUG
        ...(console.log('[DEBUG] Main Entry - Favorite status:', { isFavorite, sending: isFavorite ? "YES" : "NO" }), {}),
        // Convert time fields to full datetime for Dataverse
        inboxTime: combineDatetime(submissionData.inboxTime, submissionData.inboxDate),
        officerStartTime: combineDatetime(submissionData.officerStartTime, submissionData.officerStartDate),
        timeCompletedSubmitted: combineDatetime(submissionData.timeCompletedSubmitted, submissionData.timeCompletedDate),
        supervisor1Comments: submissionData.supervisor1Comments || '',
        supervisor1InboxTime: combineDatetime(submissionData.supervisor1InboxTime, submissionData.supervisor1InboxDate),
        supervisor1StartTime: combineDatetime(submissionData.supervisor1StartTime, submissionData.supervisor1StartDate),
        supervisor1EndTime: combineDatetime(submissionData.supervisor1EndTime, submissionData.supervisor1EndDate),
        supervisor2Comments: submissionData.supervisor2Comments || '',
        supervisor2InboxTime: combineDatetime(submissionData.supervisor2InboxTime, submissionData.supervisor2InboxDate),
        supervisor2StartTime: combineDatetime(submissionData.supervisor2StartTime, submissionData.supervisor2StartDate),
        supervisor2EndTime: combineDatetime(submissionData.supervisor2EndTime, submissionData.supervisor2EndDate)
      };

      // Debug: Log the form data being sent
      console.log('[DEBUG] ADD ENTRY FORM DATA:', {
        inboxTime: submissionData.inboxTime,
        officerStartTime: submissionData.officerStartTime,
        timeCompletedSubmitted: submissionData.timeCompletedSubmitted,
        originalRIM: submissionData.customerRim,
        cleanedRIM: entryData.customerRim,
        amount: submissionData.amount,
        currencyType: submissionData.currencyType,
        allFormData: submissionData
      });

      // LOOP THROUGH ALL TABS AND CREATE ENTRIES
      const createdEntries = []; // Array to store created entry objects {refId, id, workingMinutes}
      let mainEntryId = null;

      for (let i = 0; i < tabs.length; i++) {
        const tab = tabs[i];
        const tabData = tab.formData;

        // Clear currency if amount is empty before submission
        // Set status to Pending if isDraft is true
        const pendingStatusValue = statusChoices.find(s => s.label === 'Pending')?.value;
        const submissionData = {
          ...tabData,
          currencyType: (!tabData.amount || tabData.amount.trim() === '') ? '' : tabData.currencyType,
          // If saving as draft, set status to Pending; otherwise keep user's selection or default to empty
          reportFacilityStatus: isDraft ? pendingStatusValue : tabData.reportFacilityStatus
        };

        const tabEntryData = {
          ...submissionData,
          // EACH tab gets its own unique reference ID (including interruptions)
          // Pass existing entries + already created entries from this batch to avoid duplicates
          sk_name: generateReferenceId(
            [...staffEntries, ...createdEntries.map(e => ({ sk_name: e.refId }))],
            submissionData.staffName,
            submissionData.function
          ),
          officerWorkingMinutes: parseFloat(submissionData.officerWorkingMinutes) || 0,
          id: Date.now() + i, // Unique ID for each
          dateCreated: new Date().toISOString(),
          // Clean Customer RIM - remove all non-numeric characters
          customerRim: submissionData.customerRim ? submissionData.customerRim.replace(/[^\d]/g, '') : '',
          // Set favorite status
          isFavorite: isFavorite ? "YES" : "NO",
          sk_favorite: isFavorite ? "YES" : "NO",
          // Convert time fields to full datetime for Dataverse (FIXED: use correct field names)
          inboxTime: combineDatetime(submissionData.inboxTime, submissionData.inboxDate),
          officerStartTime: combineDatetime(submissionData.officerStartTime, submissionData.officerStartDate),
          timeCompletedSubmitted: combineDatetime(submissionData.timeCompletedSubmitted, submissionData.timeCompletedDate),
          supervisor1Comments: submissionData.supervisor1Comments || '',
          supervisor1InboxTime: combineDatetime(submissionData.supervisor1InboxTime, submissionData.supervisor1InboxDate),
          supervisor1StartTime: combineDatetime(submissionData.supervisor1StartTime, submissionData.supervisor1StartDate),
          supervisor1EndTime: combineDatetime(submissionData.supervisor1EndTime, submissionData.supervisor1EndDate),
          supervisor2Comments: submissionData.supervisor2Comments || '',
          supervisor2InboxTime: combineDatetime(submissionData.supervisor2InboxTime, submissionData.supervisor2InboxDate),
          supervisor2StartTime: combineDatetime(submissionData.supervisor2StartTime, submissionData.supervisor2StartDate),
          supervisor2EndTime: combineDatetime(submissionData.supervisor2EndTime, submissionData.supervisor2EndDate)
        };

        // Debug: Log supervisor time fields
        console.log('[DEBUG] Tab', i, 'supervisor times:', {
          sup1InboxTime: submissionData.supervisor1InboxTime,
          sup1InboxDate: submissionData.supervisor1InboxDate,
          sup1InboxCombined: tabEntryData.supervisor1InboxTime,
          sup1StartTime: submissionData.supervisor1StartTime,
          sup1StartDate: submissionData.supervisor1StartDate,
          sup1StartCombined: tabEntryData.supervisor1StartTime,
          sup1EndTime: submissionData.supervisor1EndTime,
          sup1EndDate: submissionData.supervisor1EndDate,
          sup1EndCombined: tabEntryData.supervisor1EndTime
        });

        // Send to Dataverse - returns the created entry object
        const createdEntry = await addStaffEntry(tabEntryData);
        
        // Store created entry info for interrupt calculation
        createdEntries.push({
          refId: tabEntryData.sk_name,
          id: createdEntry?.sk_staff_entriesid || tabEntryData.id,
          workingMinutes: tabEntryData.officerWorkingMinutes
        });
        
        // Store main entry ID for later update
        if (i === 0) {
          mainEntryId = createdEntry?.sk_staff_entriesid || tabEntryData.id;
        }
      }

      // IF THERE ARE INTERRUPTIONS: Calculate and update officerWorkingMinutes for main entry
      if (tabs.length > 1 && mainEntryId) {
        // Get main tab (first tab)
        const mainTab = tabs[0];
        const mainTabData = mainTab.formData;
        
        // Calculate sum of interruption working minutes
        let totalInterruptionMinutes = 0;
        for (let i = 1; i < createdEntries.length; i++) {
          totalInterruptionMinutes += createdEntries[i].workingMinutes;
        }
        
        // Calculate main entry's interrupt-adjusted working minutes
        const mainWorkingMinutes = createdEntries[0].workingMinutes;
        const adjustedWorkingMinutes = Math.max(0, mainWorkingMinutes - totalInterruptionMinutes);
        
        console.log('[INTERRUPT CALC]', {
          mainWorkingMinutes,
          totalInterruptionMinutes,
          adjustedWorkingMinutes,
          mainEntryId
        });
        
        // Update main entry with adjusted working minutes
        try {
          await updateStaffEntry(mainEntryId, {
            officerWorkingMinutes: adjustedWorkingMinutes
          });
          console.log('[SUCCESS] Updated main entry with adjusted working minutes:', adjustedWorkingMinutes);
        } catch (updateError) {
          console.error('[ERROR] Failed to update working minutes:', updateError);
          // Don't fail the whole submission, just log the error
        }
      }

      addNotification(`Successfully created ${tabs.length} ${tabs.length > 1 ? 'entries' : 'entry'}`, "success");
      
      // Clear auto-saved draft after successful submission
      localStorage.removeItem('addEntry_draft');
      console.log('[DELETE] Cleared auto-saved draft');
      
      // Wait a moment for the refresh to complete, then navigate
      setTimeout(() => {
        navigate('/entries');
      }, 500);
    } catch (error) {
      console.error('[ERROR] Error submitting form:', error);
      addNotification(`Error: ${error.message}`, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!choiceFieldsLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading form options...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Reference ID Preview with Back Button - Always visible, updates per tab */}
        <InfoBox
          variant="info"
          title={`Reference ID - ${tabs.find(t => t.id === activeTab)?.label || 'Main Form'}`}
          className="mb-6"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <code className="inline-flex items-center px-3 py-1 rounded-md text-sm font-mono bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-700">
                {referenceIdPreview}
                {activeTab !== 'main' && tabs.findIndex(t => t.id === activeTab) > 0 && (
                  <span className="ml-1 text-orange-600 dark:text-orange-400 font-bold">
                    -INT{tabs.findIndex(t => t.id === activeTab)}
                  </span>
                )}
              </code>
              <button
                type="button"
                onClick={() => {
                  const newValue = !isFavorite;
                  setIsFavorite(newValue);
                  console.log('[DEBUG] Favorite toggled:', newValue ? 'YES' : 'NO');
                }}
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
              {activeTab !== 'main' && (
                <span className="px-2 py-0.5 text-xs bg-orange-100 text-orange-600 rounded font-medium">
                  Interruption
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate('/entries')}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              ← Back to Entries
            </button>
          </div>
        </InfoBox>

        {/* Tab System for Interruptions */}
        <div className="mb-6 flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={addAdditionalForm}
            className="px-4 py-2 text-sm font-medium text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors whitespace-nowrap"
          >
            <svg className="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Form
          </button>
        </div>

        {/* Entry Form */}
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
                    value={currentTabData.staffName}
                    onChange={(value) => updateTabFormData({ staffName: value })}
                    placeholder="Select Staff Member"
                    searchPlaceholder="Search staff members..."
                    disabled={!staffData?.length}
                    className="w-full"
                  />
                  {errors.staffName && (
                    <p className="mt-1 text-sm text-red-600">{errors.staffName}</p>
                  )}
                </div>
                
                <DateInput
                  ref={dateInputRef}
                  label="Date"
                  value={currentTabData.date}
                  onChange={(value) => handleInputChange({ target: { name: 'date', value } })}
                  error={errors.date}
                  required
                />

                <div>
                  <SearchableDropdown
                    label="Function"
                    required={true}
                    options={functionChoices}
                    value={currentTabData.function}
                    onChange={(value) => {
                      updateTabFormData({ function: value });
                      
                      // Update tab name to use function name
                      if (value) {
                        const selectedFunction = functionChoices.find(f => f.value === value);
                        if (selectedFunction) {
                          setTabs(prevTabs => prevTabs.map(tab => 
                            tab.id === activeTab 
                              ? { ...tab, label: selectedFunction.label }
                              : tab
                          ));
                        }
                      }
                    }}
                    placeholder="Select Function"
                    searchPlaceholder="Search functions..."
                    disabled={!choiceFieldsLoaded}
                    className="w-full"
                  />
                  {errors.function && (
                    <p className="mt-1 text-sm text-red-600">{errors.function}</p>
                  )}
                </div>

                <div>
                  <DynamicRelationshipField
                    fieldName="sk_reportfacilitytype"
                    parentValue={currentTabData.function}
                    entity={config.tables.staffEntry}
                    label="Report / Facility Type"
                    value={currentTabData.reportFacilityType}
                    onChange={(value) => updateTabFormData({ reportFacilityType: value })}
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
                    value={currentTabData.territory}
                    onChange={(value) => updateTabFormData({ territory: value })}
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
                    parentValue={currentTabData.territory}
                    entity={config.tables.staffEntry}
                    label="Branch"
                    required={true}
                    value={currentTabData.branch}
                    onChange={(value) => updateTabFormData({ branch: value })}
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
                    parentValue={currentTabData.branch}
                    entity={config.tables.staffEntry}
                    label="Branch Region"
                    required={true}
                    value={currentTabData.region}
                    onChange={(value) => updateTabFormData({ region: value })}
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
                    value={currentTabData.reportFacilityStatus}
                    onChange={(value) => updateTabFormData({ reportFacilityStatus: value })}
                    placeholder="Select Status"
                    searchPlaceholder="Search status options..."
                    disabled={!choiceFieldsLoaded}
                    className="w-full"
                  />
                </div>
              </FormGrid>
            </FormSection>

            {/* Section 3: Customer RIM, Customer Name, Ticket Number (Smart Widths: 15% / 55% / 30%) */}
            <FormSection variant="divider">
              <div className="grid grid-cols-20 gap-4">
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Customer RIM
                  </label>
                  <input
                    type="text"
                    name="customerRim"
                    value={currentTabData.customerRim}
                    onChange={handleInputChange}
                    placeholder="Enter RIM"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                  />
                  {errors.customerRim && (
                    <p className="mt-1 text-sm text-red-600">{errors.customerRim}</p>
                  )}
                </div>
                
                <div className="col-span-11">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Customer Name
                  </label>
                  <textarea
                    name="customerName"
                    value={currentTabData.customerName}
                    onChange={handleInputChange}
                    placeholder="Enter customer name and details"
                    rows={1}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                  />
                </div>

                <div className="col-span-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Ticket Number / Account Number
                  </label>
                  <textarea
                    name="ticketNumberAccount"
                    value={currentTabData.ticketNumberAccount}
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
                    value={currentTabData.amount}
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
                    value={currentTabData.currencyType}
                    onChange={(value) => updateTabFormData({ currencyType: value })}
                    placeholder="Select currency"
                    disabled={!choiceFieldsLoaded || !formData.amount || formData.amount.trim() === ''}
                    className="w-full"
                  />
                </div>

                <div>
                  <SearchableDropdown
                    label="First Time Submission"
                    options={firstTimeSubmissionChoices}
                    value={currentTabData.firstTimeSubmissionLoan}
                    onChange={(value) => updateTabFormData({ firstTimeSubmissionLoan: value })}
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
              {/* Row 1: Start Date/Time + Completion Date/Time */}
              <FormGrid columns={4}>
                <DateInput
                  label="Start Date"
                  value={currentTabData.officerStartDate}
                  onChange={(value) => handleInputChange({ target: { name: 'officerStartDate', value } })}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Start Time
                  </label>
                  <SmartTimeInput
                    name="officerStartTime"
                    value={currentTabData.officerStartTime}
                    onChange={handleInputChange}
                  />
                  {errors.officerStartTime && (
                    <p className="mt-1 text-sm text-red-600">{errors.officerStartTime}</p>
                  )}
                </div>

                <DateInput
                  label="Completion Date"
                  value={currentTabData.timeCompletedDate}
                  onChange={(value) => handleInputChange({ target: { name: 'timeCompletedDate', value } })}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Completed Time
                  </label>
                  <SmartTimeInput
                    name="timeCompletedSubmitted"
                    value={currentTabData.timeCompletedSubmitted}
                    onChange={handleInputChange}
                  />
                  {errors.timeCompletedSubmitted && (
                    <p className="mt-1 text-sm text-red-600">{errors.timeCompletedSubmitted}</p>
                  )}
                </div>
              </FormGrid>

              {/* Row 2: Inbox Date/Time + Working Minutes */}
              <FormGrid columns={4}>
                <DateInput
                  label="Inbox Date"
                  value={currentTabData.inboxDate}
                  onChange={(value) => handleInputChange({ target: { name: 'inboxDate', value } })}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Inbox Time
                  </label>
                  <SmartTimeInput
                    name="inboxTime"
                    value={currentTabData.inboxTime}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Officer Working Minutes <span className="text-xs text-gray-500">(Auto-calculated)</span>
                  </label>
                  <div className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-50 dark:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold flex items-center">
                    {currentTabData.officerWorkingMinutes ? (
                      <>
                        <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {currentTabData.officerWorkingMinutes} minutes
                      </>
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400 font-normal">Enter start and completion times</span>
                    )}
                  </div>
                </div>
              </FormGrid>
            </FormSection>

            {/* Section 6: Action/Comments (Full Width) */}
            <FormSection variant="divider">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Action Taken/Comments/Reason for Reject or Failed
                </label>
                <textarea
                  name="actionTakenComments"
                  value={currentTabData.actionTakenComments}
                  onChange={handleInputChange}
                  placeholder="Enter detailed comments, actions taken, or reasons for rejection/failure..."
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                />
              </div>
            </FormSection>

            {/* Supervisor Sections - Hidden for clerical users, Collapsible */}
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
                      <div key={`supervisor-${level}`} className="space-y-4">
                        {/* Supervisor Level Header */}
                        <h4 className="text-base font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-4">
                          Supervisor {level}
                        </h4>

                        {/* All Dates & Times in One Row */}
                        <FormGrid columns={6}>
                          <DateInput
                            label="Inbox Date"
                            value={currentTabData[`supervisor${level}InboxDate`]}
                            onChange={(value) => handleInputChange({ target: { name: `supervisor${level}InboxDate`, value } })}
                          />
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Inbox Time
                            </label>
                            <SmartTimeInput
                              name={`supervisor${level}InboxTime`}
                              value={currentTabData[`supervisor${level}InboxTime`]}
                              onChange={handleInputChange}
                            />
                          </div>

                          <DateInput
                            label="Start Date"
                            value={currentTabData[`supervisor${level}StartDate`]}
                            onChange={(value) => handleInputChange({ target: { name: `supervisor${level}StartDate`, value } })}
                          />
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Start Time
                            </label>
                            <SmartTimeInput
                              name={`supervisor${level}StartTime`}
                              value={currentTabData[`supervisor${level}StartTime`]}
                              onChange={handleInputChange}
                            />
                          </div>

                          <DateInput
                            label="End Date"
                            value={currentTabData[`supervisor${level}EndDate`]}
                            onChange={(value) => handleInputChange({ target: { name: `supervisor${level}EndDate`, value } })}
                          />
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              End Time
                            </label>
                            <SmartTimeInput
                              name={`supervisor${level}EndTime`}
                              value={currentTabData[`supervisor${level}EndTime`]}
                              onChange={handleInputChange}
                            />
                          </div>
                        </FormGrid>

                        {/* Comments in One Row */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Comments
                          </label>
                          <textarea
                            name={`supervisor${level}Comments`}
                            value={currentTabData[`supervisor${level}Comments`]}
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
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="ghost"
                size="lg"
                onClick={() => navigate('/entries')}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={(e) => handleSubmit(e, true)}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving as Pending...' : 'Save as Pending'}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating Entry...' : 'Create Entry'}
              </Button>
            </div>
          </form>
      </div>
      
      {/* Draft Restore Modal */}
      <DraftRestoreModal
        isOpen={draftModalState.isOpen}
        tabCount={draftModalState.draft?.tabCount || 1}
        savedTime={draftModalState.draft?.savedAt}
        onRestore={handleRestoreDraft}
        onDiscard={handleDiscardDraft}
      />
    </div>
  );
};

export default AddEntry;
