/**
 * @file AppContext.jsx - Global application state and context provider
 * @purpose Centralize ALL application state, data loading, and side effects in one place
 * 
 * @description
 * This is the CORE of the entire application. It provides a React Context that wraps the
 * entire app and manages:
 * 
 * **State Management:**
 * - App initialization (loading screen, progress tracking)
 * - User authentication (current user, role-based permissions)
 * - Data caching (staff entries, staff management, choice fields)
 * - Theme switching (light/dark mode)
 * - Notifications (success/error messages)
 * - Data refresh triggers
 * 
 * **Data Loading:**
 * - Initial app load (Dataverse or mock data)
 * - Choice field population (status, branch, region, territory, etc.)
 * - Staff data loading
 * - User authentication
 * - Background refresh
 * 
 * **Services Integration:**
 * - DataService (Dataverse API)
 * - CentralizedDataManager (data caching + filtering)
 * - DynamicChoiceFieldService (dynamic choice fields)
 * - RelationshipFilteringService (cascading dropdowns)
 * - UserService (authentication)
 * 
 * @context AppContext
 * @provider AppProvider
 * 
 * @state
 * - appInitialized {boolean}: Whether app has finished loading
 * - initializationStep {string}: Current loading step message
 * - initializationProgress {number}: Loading progress (0-100%)
 * - currentUser {Object}: Authenticated user data
 * - staffData {Array}: All staff management records
 * - staffEntries {Array}: All staff entry records (loan applications)
 * - notifications {Array}: Active notification messages
 * - theme {string}: Current theme ('light' or 'dark')
 * - Choice field states: statusChoices, branchChoices, regionChoices, etc.
 * 
 * @methods
 * - fetchData(): Reload all data from Dataverse
 * - toggleTheme(): Switch between light/dark mode
 * - addNotification(message, type): Show notification toast
 * - triggerRefresh(): Force data refresh
 * 
 * @initialization
 * On mount, the AppProvider:
 * 1. Loads user authentication
 * 2. Fetches all choice fields from Dataverse
 * 3. Loads staff management data
 * 4. Loads staff entry data (loan applications)
 * 5. Sets up relationship filtering
 * 6. Marks app as initialized
 * 
 * @usage
 * // In main.jsx:
 * import { AppProvider } from './context/AppContext.jsx';
 * 
 * function App() {
 *   return (
 *     <AppProvider>
 *       <YourApp />
 *     </AppProvider>
 *   );
 * }
 * 
 * // In any component:
 * import { useAppContext } from '../hooks/useAppContext.js';
 * 
 * function MyComponent() {
 *   const { currentUser, staffData, fetchData } = useAppContext();
 *   // ... use context
 * }
 * 
 * @see src/hooks/useAppContext.js - Hook to consume this context
 * @see src/services/DataService.js - Dataverse API service
 * @see src/services/CentralizedDataManager.js - Data caching layer
 * @see src/components/Layout/Layout.jsx - Shows loading screen while !appInitialized
 * @see docs/guides/technical/config-driven.md - Configuration guide
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { F } from '../utils/fieldHelpers.js';
import config from '../../configs/index.js';
import { dataService, DATA_SOURCES } from '../services/DataService.js';
import { centralizedDataManager } from '../services/CentralizedDataManager.js';
import { DynamicChoiceFieldService } from '../services/dynamicChoiceService.js';
import { relationshipFilteringService } from '../services/RelationshipFilteringService.js';
import { userService } from '../services/UserService.js';
import { PowerAppsIntegration } from '../services/PowerAppsIntegration.js';
import { isDataverseEnvironment } from '../../configs/core/environment.js';
// Mock data is dynamically imported only when needed to avoid bundling in production
// import moved to dynamic import inside useMockData function

// ============================================================================
// CREATE CONTEXT
// ============================================================================

const AppContext = createContext();

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

/**
 * AppProvider - Wraps entire application to provide global state
 * @param {Object} props
 * @param {React.ReactNode} props.children - App components to wrap
 */
export function AppProvider({ children }) {
  // State management
  const [appInitialized, setAppInitialized] = useState(false);
  const [initializationStep, setInitializationStep] = useState('Starting application...');
  const [initializationProgress, setInitializationProgress] = useState(0);
  
  const [staffData, setStaffData] = useState([]);
  const [staffEntries, setStaffEntries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState(null);

  // User state
  const [currentUser, setCurrentUser] = useState(null);
  const [userLoading, setUserLoading] = useState(false);

  // Power Apps integration state
  const [powerAppsIntegration, setPowerAppsIntegration] = useState(null);
  const [isPowerApps, setIsPowerApps] = useState(false);
  const [powerAppsStatus, setPowerAppsStatus] = useState('idle');

  // Dynamic choice field states
  const [statusChoices, setStatusChoices] = useState([]);
  const [branchChoices, setBranchChoices] = useState([]);
  const [regionChoices, setRegionChoices] = useState([]);
  const [territoryChoices, setTerritoryChoices] = useState([]);
  const [functionChoices, setFunctionChoices] = useState([]);
  const [reportFacilityTypeChoices, setReportFacilityTypeChoices] = useState([]);
  const [firstTimeSubmissionChoices, setFirstTimeSubmissionChoices] = useState([]);
  const [departmentChoices, setDepartmentChoices] = useState([]);
  const [positionChoices, setPositionChoices] = useState([]);
  const [currencyTypeChoices, setCurrencyTypeChoices] = useState([]);
  const [choiceFieldService] = useState(() => new DynamicChoiceFieldService());
  const [choiceFieldsLoaded, setChoiceFieldsLoaded] = useState(false);

  // Create choiceFields array for Field Relationships page
  const choiceFields = [
    { name: F.staffEntry.reportFacilityStatus, displayName: 'Status', entity: config.tables.staffEntry },
    { name: F.staffEntry.branch, displayName: 'Branch', entity: config.tables.staffEntry },
    { name: F.staffEntry.region, displayName: 'Region', entity: config.tables.staffEntry },
    { name: F.staffEntry.territory, displayName: 'Territory', entity: config.tables.staffEntry },
    { name: F.staffEntry.function, displayName: 'Function', entity: config.tables.staffEntry },
    { name: F.staffEntry.reportFacilityType, displayName: 'Report Type', entity: config.tables.staffEntry },
    { name: F.staffEntry.firstTimeSubmissionLoan, displayName: 'First Time Submission', entity: config.tables.staffEntry },
    { name: F.staffManagement.department, displayName: 'Department', entity: config.tables.staffManagement },
    { name: F.staffManagement.position, displayName: 'Position', entity: config.tables.staffManagement }
  ];

  // Make choice field data globally available for CentralizedDataManager
  useEffect(() => {
    window.choiceFieldData = {
      sk_territoryChoices: territoryChoices,
      sk_branchChoices: branchChoices,
      sk_regionChoices: regionChoices,
      sk_functionChoices: functionChoices,
      sk_reportfacilitystatusChoices: statusChoices,
      sk_reportfacilitytypeChoices: reportFacilityTypeChoices,
      sk_firsttimesubmissionloanfundingonlyChoices: firstTimeSubmissionChoices,
      sk_departmentChoices: departmentChoices,
      sk_positionChoices: positionChoices,
      sk_currencyChoices: currencyTypeChoices
    };
  }, [territoryChoices, branchChoices, regionChoices, functionChoices, statusChoices, reportFacilityTypeChoices, firstTimeSubmissionChoices, departmentChoices, positionChoices, currencyTypeChoices]);

  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    const initialTheme = saved || "light";
    const html = document.documentElement;
    html.classList.remove("light", "dark");
    html.classList.add(initialTheme);
    html.setAttribute("data-theme", initialTheme);
    return initialTheme;
  });

  // Notification management
  const addNotification = useCallback((message, type = "info") => {
    const notification = {
      id: Date.now(),
      message,
      type,
      timestamp: Date.now(),
    };
    setNotifications([notification]);
    setTimeout(() => {
      setNotifications([]);
    }, 2000);
  }, []);

  // Staff management functions
  const addStaffMember = async (staff) => {
    // Generate temporary ID for optimistic update
    const tempId = `temp_staff_${Date.now()}`;
    const optimisticStaff = {
      ...staff,
      id: tempId,
      isOptimistic: true,
      isActive: true
    };

    try {
      // 1. OPTIMISTIC UPDATE - Show immediately
      setStaffData(prev => [optimisticStaff, ...prev]);
      addNotification(`Adding staff member: ${staff.sk_name}...`, "info");
      
      // 2. Create in Dataverse
      console.log('[REFRESH] Adding staff member to Dataverse:', staff);
      const result = await centralizedDataManager.createStaffMember(staff);
      console.log('[SUCCESS] Staff member created in Dataverse:', result);
      
      // 3. Replace optimistic entry with real data
      setStaffData(prev => prev.map(s => 
        s.id === tempId 
          ? { ...staff, id: result.id, isOptimistic: false }
          : s
      ));
      
      addNotification(`[SUCCESS] Added new staff member: ${staff.sk_name}`, "success");
      
    } catch (error) {
      // 4. REVERT on failure
      setStaffData(prev => prev.filter(s => s.id !== tempId));
      console.error('[ERROR] Error adding staff member to Dataverse:', error);
      addNotification(`[ERROR] Error adding staff member: ${error.message}`, "error");
    }
  };

  const updateStaffMember = async (id, updatedStaff) => {
    try {
      console.log('[REFRESH] Updating staff member in Dataverse:', id, updatedStaff);
      await centralizedDataManager.updateStaffMember(id, updatedStaff);
      console.log('[SUCCESS] Staff member updated in Dataverse');
      
      // Refresh the centralized data manager to get the latest data
      console.log('[REFRESH] Refreshing centralized data manager...');
      await centralizedDataManager.forceRefresh();
      
      // Reload staff data from the refreshed centralized manager
      const refreshedStaffData = await centralizedDataManager.getStaffManagementData();
      setStaffData(refreshedStaffData);
      console.log(`[SUCCESS] Refreshed staff data: ${refreshedStaffData.length} members`);
      
      addNotification(`Updated staff member: ${updatedStaff.name}`, "info");
      
    } catch (error) {
      console.error('[ERROR] Error updating staff member in Dataverse:', error);
      addNotification(`Error updating staff member: ${error.message}`, "error");
    }
  };

  const deleteStaffMember = async (id) => {
    try {
      const staff = staffData.find((s) => s.id === id);
      console.log('[REFRESH] Deleting staff member from Dataverse:', id, staff?.name);
      
      await centralizedDataManager.deleteStaffMember(id);
      console.log('[SUCCESS] Staff member deleted from Dataverse');
      
      // Refresh the centralized data manager to get the latest data
      console.log('[REFRESH] Refreshing centralized data manager...');
      await centralizedDataManager.forceRefresh();
      
      // Reload staff data from the refreshed centralized manager
      const refreshedStaffData = await centralizedDataManager.getStaffManagementData();
      setStaffData(refreshedStaffData);
      console.log(`[SUCCESS] Refreshed staff data: ${refreshedStaffData.length} members`);
      
      addNotification(`Removed staff member: ${staff?.name}`, "warning");
      
    } catch (error) {
      console.error('[ERROR] Error deleting staff member from Dataverse:', error);
      addNotification(`Error deleting staff member: ${error.message}`, "error");
    }
  };

  // Shared function to transform entry data to show text labels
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

    // Format time fields for display (same logic as table display)
    const formatTimeForDisplay = (timeString) => {
      if (!timeString) return '';
      if (timeString.includes('T') && !timeString.includes('Z')) {
        const [datePart, timePart] = timeString.split('T');
        const [year, month, day] = datePart.split('-');
        const [hour, minute] = timePart.split(':');
        
        let hour12 = parseInt(hour);
        const ampm = hour12 >= 12 ? 'PM' : 'AM';
        hour12 = hour12 % 12;
        if (hour12 === 0) hour12 = 12;
        
        return `${month}/${day}/${year} ${hour12}:${minute.padStart(2, '0')} ${ampm}`;
      }
      return timeString;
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
      currencyType: getLabel('currencyType', data.currencyType),
      // Format time fields for display
      inboxTime: formatTimeForDisplay(data.inboxTime),
      officerStartTime: formatTimeForDisplay(data.officerStartTime),
      timeCompletedSubmitted: formatTimeForDisplay(data.timeCompletedSubmitted)
    };
  };

  // Staff entry functions with optimistic updates
  const addStaffEntry = async (entry) => {
    // Generate temporary ID for optimistic update
    const tempId = `temp_${Date.now()}`;
    const optimisticEntry = {
      ...entry,
      id: tempId,
      isOptimistic: true,
      dateCreated: new Date().toISOString()
    };

    try {
      // 1. OPTIMISTIC UPDATE - Show immediately
      setStaffEntries(prev => [optimisticEntry, ...prev]);
      addNotification(`Adding staff entry: ${entry.staffName}...`, "info");
      
      // 2. Create in Dataverse
      const newEntryId = await centralizedDataManager.createStaffEntry(entry);
      
      // 3. Transform entry data to show text labels in optimistic update

      // Update the optimistic entry with the real ID and text labels
      const entryWithLabels = transformToLabels(entry);
      setStaffEntries(prev => prev.map(e => 
        e.id === tempId 
          ? { ...entryWithLabels, id: newEntryId, isOptimistic: false }
          : e
      ));
      
      // 4. Efficient incremental refresh - fetch only the new entry
      const confirmNewEntry = async (attempt = 1, maxAttempts = 3) => {
        try {
          console.log(`[REFRESH] Confirming new entry attempt ${attempt}/${maxAttempts}: ${newEntryId}`);
          
          // CRITICAL: Ensure choice field data is available
          window.choiceFieldData = {
            sk_territoryChoices: territoryChoices,
            sk_branchChoices: branchChoices,
            sk_regionChoices: regionChoices,
            sk_functionChoices: functionChoices,
            sk_reportfacilitystatusChoices: statusChoices,
            sk_reportfacilitytypeChoices: reportFacilityTypeChoices,
            sk_firsttimesubmissionloanfundingonlyChoices: firstTimeSubmissionChoices,
            sk_departmentChoices: departmentChoices,
            sk_positionChoices: positionChoices,
            sk_currencyChoices: currencyTypeChoices
          };
          
          // Fetch ONLY the new entry by ID (much more efficient than full refresh)
          const freshEntry = await centralizedDataManager.getStaffEntryById(newEntryId);
          
          if (freshEntry) {
            console.log(`[SUCCESS] New entry confirmed in attempt ${attempt}, merging with state`);
            // Replace optimistic entry with real data
            setStaffEntries(prev => prev.map(e => 
              e.id === newEntryId 
                ? { ...freshEntry, isOptimistic: false }
                : e
            ));
          } else if (attempt < maxAttempts) {
            console.log(`[WARNING] New entry not found in attempt ${attempt}, retrying in ${attempt * 1000}ms...`);
            setTimeout(() => confirmNewEntry(attempt + 1, maxAttempts), attempt * 1000);
          } else {
            console.warn(`[WARNING] New entry not confirmed after ${maxAttempts} attempts, keeping optimistic entry`);
            // Keep the optimistic entry - it will be confirmed on next manual refresh
          }
        } catch (error) {
          console.error(`[ERROR] Error confirming new entry in attempt ${attempt}:`, error);
          if (attempt < maxAttempts) {
            setTimeout(() => confirmNewEntry(attempt + 1, maxAttempts), attempt * 1000);
          }
        }
      };
      
      // Start the efficient confirmation after a delay
      setTimeout(() => confirmNewEntry(), 1500);
      
      addNotification(`[SUCCESS] Added new staff entry: ${entry.staffName}`, "success");
    } catch (error) {
      // 4. REVERT on failure
      setStaffEntries(prev => prev.filter(e => e.id !== tempId));
      console.error('[ERROR] Error creating staff entry:', error);
      addNotification(`[ERROR] Failed to create staff entry: ${error.message}`, "error");
      throw error;
    }
  };

  const updateStaffEntry = async (id, updatedEntry) => {
    // Store original entry for revert
    const originalEntry = staffEntries.find(e => e.id === id);
    
    try {
      // 1. OPTIMISTIC UPDATE - Transform and show changes immediately with labels
      const transformedEntry = transformToLabels(updatedEntry);
      setStaffEntries(prev => prev.map(e => 
        e.id === id 
          ? { ...e, ...transformedEntry, isOptimistic: true }
          : e
      ));
      addNotification(`[SUCCESS] Updated staff entry: ${transformedEntry.staffName}`, "success");
      
      // 2. Update in Dataverse (background)
      const updatedRecord = await centralizedDataManager.updateStaffEntry(id, updatedEntry);
      console.log('[SUCCESS] Dataverse update result:', updatedRecord);
      
      // 3. Efficient confirmation - fetch only the updated entry
      setTimeout(async () => {
        try {
          console.log(`[REFRESH] Confirming updated entry: ${id}`);
          
          // Fetch ONLY the updated entry by ID (much more efficient than full refresh)
          const freshEntry = await centralizedDataManager.getStaffEntryById(id);
          
          if (freshEntry) {
            console.log('[SUCCESS] Updated entry confirmed, merging with state');
            // Replace optimistic entry with real data
            setStaffEntries(prev => prev.map(e => 
              e.id === id 
                ? { ...freshEntry, isOptimistic: false }
                : e
            ));
            
            // Data has been confirmed and merged with state
          } else {
            console.warn('[WARNING] Updated entry not found, keeping optimistic entry');
          }
        } catch (error) {
          console.warn('[WARNING] Error confirming updated entry:', error);
        }
      }, 1000);
      
    } catch (error) {
      // 4. REVERT on failure
      setStaffEntries(prev => prev.map(e => 
        e.id === id 
          ? { ...originalEntry, isOptimistic: false }
          : e
      ));
      console.error('[ERROR] Error updating staff entry:', error);
      addNotification(`[ERROR] Failed to update staff entry: ${error.message}`, "error");
    }
  };

  const deleteStaffEntry = async (id) => {
    // Store entry for revert
    const entry = staffEntries.find((e) => e.id === id);
    
    try {
      // 1. OPTIMISTIC UPDATE - Remove immediately
      setStaffEntries(prev => prev.filter(e => e.id !== id));
      addNotification(`Deleting staff entry: ${entry?.staffName || 'Unknown'}...`, "info");
      
      // 2. Delete in Dataverse
      await centralizedDataManager.deleteStaffEntry(id);
      
      addNotification(`[SUCCESS] Deleted staff entry: ${entry?.staffName || 'Unknown'}`, "warning");
    } catch (error) {
      // 3. REVERT on failure - add entry back
      setStaffEntries(prev => [entry, ...prev]);
      console.error('[ERROR] Error deleting staff entry:', error);
      addNotification(`[ERROR] Failed to delete staff entry: ${error.message}`, "error");
    }
  };

  // Theme toggle
  const toggleTheme = useCallback((event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const newTheme = theme === "light" ? "dark" : "light";
    console.log("[REFRESH] Switching from", theme, "to", newTheme);

    const html = document.documentElement;
    html.classList.remove("light", "dark");
    html.classList.add(newTheme);
    html.setAttribute("data-theme", newTheme);

    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  }, [theme]);

  // Load current user
  const loadCurrentUser = async () => {
    try {
      setUserLoading(true);
      console.log('[REFRESH] Loading current user...');
      
      // Use mock data in development (check at runtime, not import time)
      if (!isDataverseEnvironment()) {
        const { mockCurrentUser } = await import('../services/mockData.js');
        setCurrentUser(mockCurrentUser);
        return;
      }
      
      const user = await userService.getCurrentUser();
      setCurrentUser(user);
      
      console.log('[SUCCESS] Current user loaded:', user);
    } catch (error) {
      console.error('[ERROR] Error loading current user:', error);
      // Set fallback user
      setCurrentUser({
        id: 'unknown',
        fullName: 'Current User',
        displayName: 'Current User',
        department: config.appName,
        initials: 'CU'
      });
    } finally {
      setUserLoading(false);
    }
  };

  // Power Apps integration effect
  useEffect(() => {
    const initializePowerApps = async () => {
      if (!config.powerApps?.enabled) {
        return;
      }

      try {
        setInitializationStep('Initializing Power Apps integration...');
        
        const integration = new PowerAppsIntegration({
          onIntegrationComplete: (result) => {
            setIsPowerApps(result.isPowerApps);
            setPowerAppsStatus(result.status);
            console.log('[FIX] Power Apps integration complete:', result);
          },
          onError: (error) => {
            console.error('[FIX] Power Apps integration error:', error);
            setPowerAppsStatus('error');
          }
        });
        
        setPowerAppsIntegration(integration);
        await integration.initialize();
        
      } catch (error) {
        console.warn('[FIX] Power Apps integration failed, continuing without it:', error);
        setPowerAppsStatus('error');
      }
    };

    initializePowerApps();
  }, []); // Run once on mount

  // Data loading effect
  useEffect(() => {
    const loadData = async () => {
      try {
        setDataLoading(true);
        
        // Load current user first
        setInitializationStep('Loading user information...');
        setInitializationProgress(10);
        await loadCurrentUser();
        
        setInitializationStep('Loading choice fields...');
        setInitializationProgress(20);

        // Load choice fields
        let statusOptions, branchOptions, regionOptions, territoryOptions, functionOptions;
        let reportFacilityTypeOptions, firstTimeSubmissionOptions, departmentOptions;
        let positionOptions, currencyTypeOptions;

        if (!isDataverseEnvironment()) {
          // Use mock data for choice fields
          const { mockChoiceFields } = await import('../services/mockData.js');
          
          // Debug: Check what mockChoiceFields contains
          console.log('[DEBUG] mockChoiceFields keys:', Object.keys(mockChoiceFields));
          console.log('[DEBUG] sk_reportfacilitytype sample:', mockChoiceFields.sk_reportfacilitytype?.slice(0, 2));
          console.log('[DEBUG] sk_branch sample:', mockChoiceFields.sk_branch?.slice(0, 2));
          console.log('[DEBUG] sk_currency sample:', mockChoiceFields.sk_currency);
          
          statusOptions = mockChoiceFields.sk_reportfacilitystatus || [];
          branchOptions = mockChoiceFields.sk_branch || [];
          regionOptions = mockChoiceFields.sk_region || [];
          territoryOptions = mockChoiceFields.sk_territory || [];
          functionOptions = mockChoiceFields.sk_function || [];
          reportFacilityTypeOptions = mockChoiceFields.sk_reportfacilitytype || [];
          firstTimeSubmissionOptions = mockChoiceFields.sk_firsttimesubmissionloanfundingonly || [];
          departmentOptions = mockChoiceFields.sk_department || [];
          positionOptions = mockChoiceFields.sk_position || [];
          currencyTypeOptions = mockChoiceFields.sk_currency || [];
          
          console.log('[DEBUG] Loaded options counts:', {
            status: statusOptions.length,
            branch: branchOptions.length,
            region: regionOptions.length,
            territory: territoryOptions.length,
            function: functionOptions.length,
            reportType: reportFacilityTypeOptions.length,
            firstTime: firstTimeSubmissionOptions.length,
            department: departmentOptions.length,
            position: positionOptions.length,
            currency: currencyTypeOptions.length
          });
        } else {
          [
            statusOptions,
            branchOptions,
            regionOptions,
            territoryOptions,
            functionOptions,
            reportFacilityTypeOptions,
            firstTimeSubmissionOptions,
            departmentOptions,
            positionOptions,
            currencyTypeOptions
          ] = await Promise.all([
            choiceFieldService.getChoiceOptions(F.staffEntry.reportFacilityStatus),
            choiceFieldService.getChoiceOptions(F.staffEntry.branch),
            choiceFieldService.getChoiceOptions(F.staffEntry.region),
            choiceFieldService.getChoiceOptions(F.staffEntry.territory),
            choiceFieldService.getChoiceOptions(F.staffEntry.function),
            choiceFieldService.getChoiceOptions(F.staffEntry.reportFacilityType),
            choiceFieldService.getChoiceOptions(F.staffEntry.firstTimeSubmissionLoan),
            choiceFieldService.getChoiceOptions(F.staffManagement.department, config.tables.staffManagement),
            choiceFieldService.getChoiceOptions(F.staffManagement.position, config.tables.staffManagement),
            choiceFieldService.getChoiceOptions(F.staffEntry.currencyType)
          ]);
        }
        
        // console.log('[DEBUG] Choice fields loaded:', {
        //   departmentOptions: departmentOptions?.length || 0,
        //   positionOptions: positionOptions?.length || 0,
        //   departmentSample: departmentOptions?.slice(0, 3),
        //   positionSample: positionOptions?.slice(0, 3)
        // });

        // Filter out "Deleted" option from status choices for forms
        const filteredStatusOptions = statusOptions.filter(option => option.label !== 'Deleted');
        setStatusChoices(filteredStatusOptions);
        setBranchChoices(branchOptions);
        setRegionChoices(regionOptions);
        setTerritoryChoices(territoryOptions);
        setFunctionChoices(functionOptions);
        setReportFacilityTypeChoices(reportFacilityTypeOptions);
        setFirstTimeSubmissionChoices(firstTimeSubmissionOptions);
        setDepartmentChoices(departmentOptions);
        
        // Filter out hidden roles ("Developer", "super_dupa") - only existing users can keep these roles
        const filteredPositionOptions = positionOptions.filter(opt => {
          const label = String(opt.label || '').toLowerCase();
          return label !== 'developer' && label !== 'super_dupa';
        });
        setPositionChoices(filteredPositionOptions);
        
        setCurrencyTypeChoices(currencyTypeOptions);
        
        // Debug function choices (removed for performance)
        // console.log('[DEBUG] Function choices loaded:', functionOptions);
        // console.log('[DEBUG] Department choices loaded:', departmentOptions);
        // console.log('[DEBUG] Position choices loaded:', positionOptions);
        setChoiceFieldsLoaded(true);

        // CRITICAL: Set choice field data globally BEFORE loading staff entries (use filtered positions)
        // This ensures the transformation logic has access to the choice field data
        window.choiceFieldData = {
          sk_territoryChoices: territoryOptions,
          sk_branchChoices: branchOptions,
          sk_regionChoices: regionOptions,
          sk_functionChoices: functionOptions,
          sk_reportfacilitystatusChoices: statusOptions,
          sk_reportfacilitytypeChoices: reportFacilityTypeOptions,
          sk_firsttimesubmissionloanfundingonlyChoices: firstTimeSubmissionOptions,
          sk_departmentChoices: departmentOptions,
          sk_positionChoices: filteredPositionOptions, // Use filtered version
          sk_currencyChoices: currencyTypeOptions
        };

        setInitializationStep('Loading staff entries...');
        setInitializationProgress(40);

        // Load staff entries
        let entries;
        if (!isDataverseEnvironment()) {
          const { mockStaffEntries } = await import('../services/mockData.js');
          entries = mockStaffEntries;
        } else {
          entries = await dataService.getStaffEntries();
        }
        setStaffEntries(entries);
        console.log(`[SUCCESS] Staff entries loaded: ${entries.length} records`);

        setInitializationStep('Loading staff management data...');
        setInitializationProgress(80);

        // Load staff management data
        let staffManagementData;
        if (!isDataverseEnvironment()) {
          const { mockStaffData } = await import('../services/mockData.js');
          staffManagementData = mockStaffData;
        } else {
          staffManagementData = await centralizedDataManager.getStaffManagementData();
        }
        setStaffData(staffManagementData);
        console.log(`[SUCCESS] Staff management data loaded: ${staffManagementData.length} records`);
        // console.log('[DEBUG] Staff management data sample:', staffManagementData.slice(0, 3));

        setInitializationStep('Ready!');
        setInitializationProgress(100);
        setAppInitialized(true);

        addNotification('Data loaded successfully', "success");
      } catch (error) {
        console.error('[ERROR] Error loading data:', error);
        setDataError(error.message);
        addNotification(`Error loading data: ${error.message}`, "error");
      } finally {
        setDataLoading(false);
      }
    };

    loadData();
  }, []); // Empty dependency array - only run once on mount

  // Cleanup Power Apps integration on unmount
  useEffect(() => {
    return () => {
      if (powerAppsIntegration) {
        powerAppsIntegration.cleanup();
      }
    };
  }, [powerAppsIntegration]);

  const contextValue = {
    // App state
    appInitialized,
    initializationStep,
    initializationProgress,
    
    // Data
    staffData,
    setStaffData,
    staffEntries,
    setStaffEntries,
    staffManagementData: staffData, // Alias for clarity
    
    // Staff management
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
    
    // Staff entries
    addStaffEntry,
    updateStaffEntry,
    deleteStaffEntry,
    
    // User state
    currentUser,
    userLoading,

    // Power Apps integration state
    powerAppsIntegration,
    isPowerApps,
    powerAppsStatus,
    
    // UI state
    notifications,
    addNotification,
    theme,
    toggleTheme,
    
    // Choice fields - ensure they're always arrays
    choiceFields: choiceFields || [],
    statusChoices: statusChoices || [],
    branchChoices: branchChoices || [],
    regionChoices: regionChoices || [],
    territoryChoices: territoryChoices || [],
    functionChoices: functionChoices || [],
    reportFacilityTypeChoices: reportFacilityTypeChoices || [],
    firstTimeSubmissionChoices: firstTimeSubmissionChoices || [],
    departmentChoices: departmentChoices || [],
    positionChoices: positionChoices || [],
    currencyTypeChoices: currencyTypeChoices || [],
    choiceFieldsLoaded: choiceFieldsLoaded || false,
    
    // Choice field service functions
    getChoiceOptions: (fieldName, entity) => choiceFieldService.getChoiceOptions(fieldName, entity),
    
    // Relationship filtering service
    relationshipFilteringService,
    
    // Data manager for refreshing
    centralizedDataManager,
    
    // Loading states
    dataLoading,
    dataError
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

// Custom hook to use the context
// NOTE: This old AppContext is NO LONGER USED!
// Components should use the new individual hooks from hooks/useAppContext.js
// which is a compatibility layer that merges the new 4 contexts.
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider (OLD - should not see this error)');
  }
  return context;
}

export { AppContext };
