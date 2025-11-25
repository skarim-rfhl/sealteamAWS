/**
 * @file DataContext.jsx - Data management context
 * @purpose Manage application data (staff, entries, choice fields)
 * 
 * @description
 * This context handles all data management logic:
 * - Loading staff management data
 * - Loading staff entries (loan applications)
 * - Loading choice fields (dropdowns)
 * - CRUD operations for staff and entries
 * - Power Apps integration
 * - Data caching and refresh
 * 
 * @state
 * - appInitialized {boolean}: Whether app has finished loading
 * - initializationStep {string}: Current loading step message
 * - initializationProgress {number}: Loading progress (0-100%)
 * - staffData {Array}: All staff management records
 * - staffEntries {Array}: All staff entry records
 * - dataLoading {boolean}: Whether data is being loaded
 * - dataError {string|null}: Data loading error message
 * - Choice field states: statusChoices, branchChoices, etc.
 * - Power Apps states: powerAppsIntegration, isPowerApps, powerAppsStatus
 * 
 * @methods
 * - addStaffMember(staff): Create new staff member
 * - updateStaffMember(id, staff): Update existing staff member
 * - deleteStaffMember(id): Delete staff member
 * - addStaffEntry(entry): Create new staff entry
 * - updateStaffEntry(id, entry): Update existing staff entry
 * - deleteStaffEntry(id): Delete staff entry
 * 
 * @usage
 * // In any component:
 * import { useData } from '../context/data';
 * 
 * function MyComponent() {
 *   const { staffData, staffEntries, addStaffEntry } = useData();
 *   // ... use data
 * }
 */

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { F } from '../../utils/fieldHelpers.js';
import config from '../../../configs/index.js';
import { dataService } from '../../services/DataService.js';
import { centralizedDataManager } from '../../services/CentralizedDataManager.js';
import { DynamicChoiceFieldService } from '../../services/dynamicChoiceService.js';
import { relationshipFilteringService } from '../../services/RelationshipFilteringService.js';
import { PowerAppsIntegration } from '../../services/PowerAppsIntegration.js';
import { isDataverseEnvironment } from '../../../configs/core/environment.js';

// ============================================================================
// CREATE CONTEXT
// ============================================================================

const DataContext = createContext();

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

/**
 * DataProvider - Manages application data
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to wrap
 * @param {Function} props.addNotification - Notification function from NotificationContext
 */
export function DataProvider({ children, addNotification }) {
  // Initialization state
  const [appInitialized, setAppInitialized] = useState(false);
  const [initializationStep, setInitializationStep] = useState('Starting application...');
  const [initializationProgress, setInitializationProgress] = useState(0);
  
  // Data state
  const [staffData, setStaffData] = useState([]);
  const [staffEntries, setStaffEntries] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState(null);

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

    // Format time fields for display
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
      ...data,  // This preserves ALL fields including sk_favorite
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
      // sk_favorite and isFavorite are preserved by ...data spread
    };
  };

  // Staff management functions
  const addStaffMember = async (staff) => {
    const tempId = `temp_staff_${Date.now()}`;
    const optimisticStaff = {
      ...staff,
      id: tempId,
      isOptimistic: true,
      isActive: true
    };

    try {
      setStaffData(prev => [optimisticStaff, ...prev]);
      addNotification?.(`Adding staff member: ${staff.sk_name}...`, "info");
      
      console.log('[REFRESH] [DataContext] Adding staff member to Dataverse:', staff);
      const result = await centralizedDataManager.createStaffMember(staff);
      console.log('[SUCCESS] [DataContext] Staff member created in Dataverse:', result);
      
      setStaffData(prev => prev.map(s => 
        s.id === tempId 
          ? { ...staff, id: result.id, isOptimistic: false }
          : s
      ));
      
      addNotification?.(`[SUCCESS] Added new staff member: ${staff.sk_name}`, "success");
      
    } catch (error) {
      setStaffData(prev => prev.filter(s => s.id !== tempId));
      console.error('[ERROR] [DataContext] Error adding staff member:', error);
      addNotification?.(`[ERROR] Error adding staff member: ${error.message}`, "error");
    }
  };

  const updateStaffMember = async (id, updatedStaff) => {
    try {
      console.log('[REFRESH] [DataContext] Updating staff member:', id, updatedStaff);
      await centralizedDataManager.updateStaffMember(id, updatedStaff);
      console.log('[SUCCESS] [DataContext] Staff member updated');
      
      await centralizedDataManager.forceRefresh();
      const refreshedStaffData = await centralizedDataManager.getStaffManagementData();
      setStaffData(refreshedStaffData);
      console.log(`[SUCCESS] [DataContext] Refreshed staff data: ${refreshedStaffData.length} members`);
      
      addNotification?.(`Updated staff member: ${updatedStaff.name}`, "info");
      
    } catch (error) {
      console.error('[ERROR] [DataContext] Error updating staff member:', error);
      addNotification?.(`Error updating staff member: ${error.message}`, "error");
    }
  };

  const deleteStaffMember = async (id) => {
    try {
      const staff = staffData.find((s) => s.id === id);
      console.log('[REFRESH] [DataContext] Deleting staff member:', id, staff?.name);
      
      await centralizedDataManager.deleteStaffMember(id);
      console.log('[SUCCESS] [DataContext] Staff member deleted');
      
      await centralizedDataManager.forceRefresh();
      const refreshedStaffData = await centralizedDataManager.getStaffManagementData();
      setStaffData(refreshedStaffData);
      console.log(`[SUCCESS] [DataContext] Refreshed staff data: ${refreshedStaffData.length} members`);
      
      addNotification?.(`Removed staff member: ${staff?.name}`, "warning");
      
    } catch (error) {
      console.error('[ERROR] [DataContext] Error deleting staff member:', error);
      addNotification?.(`Error deleting staff member: ${error.message}`, "error");
    }
  };

  // Staff entry functions with optimistic updates
  const addStaffEntry = async (entry) => {
    const tempId = `temp_${Date.now()}`;
    const optimisticEntry = {
      ...entry,
      id: tempId,
      isOptimistic: true,
      dateCreated: new Date().toISOString()
    };

    try {
      setStaffEntries(prev => [optimisticEntry, ...prev]);
      addNotification?.(`Adding staff entry: ${entry.staffName}...`, "info");
      
      const newEntryId = await centralizedDataManager.createStaffEntry(entry);
      
      const entryWithLabels = transformToLabels(entry);
      setStaffEntries(prev => prev.map(e => 
        e.id === tempId 
          ? { ...entryWithLabels, id: newEntryId, isOptimistic: false }
          : e
      ));
      
      // Efficient incremental refresh
      const confirmNewEntry = async (attempt = 1, maxAttempts = 3) => {
        try {
          console.log(`[REFRESH] [DataContext] Confirming new entry attempt ${attempt}/${maxAttempts}: ${newEntryId}`);
          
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
          
          const freshEntry = await centralizedDataManager.getStaffEntryById(newEntryId);
          
          if (freshEntry) {
            console.log(`[SUCCESS] [DataContext] New entry confirmed in attempt ${attempt}`);
            setStaffEntries(prev => prev.map(e => 
              e.id === newEntryId 
                ? { ...freshEntry, isOptimistic: false }
                : e
            ));
          } else if (attempt < maxAttempts) {
            console.log(`[WARNING] [DataContext] Retrying in ${attempt * 1000}ms...`);
            setTimeout(() => confirmNewEntry(attempt + 1, maxAttempts), attempt * 1000);
          } else {
            console.warn(`[WARNING] [DataContext] Not confirmed after ${maxAttempts} attempts`);
          }
        } catch (error) {
          console.error(`[ERROR] [DataContext] Error confirming entry:`, error);
          if (attempt < maxAttempts) {
            setTimeout(() => confirmNewEntry(attempt + 1, maxAttempts), attempt * 1000);
          }
        }
      };
      
      setTimeout(() => confirmNewEntry(), 1500);
      
      addNotification?.(`[SUCCESS] Added new staff entry: ${entry.staffName}`, "success");
    } catch (error) {
      setStaffEntries(prev => prev.filter(e => e.id !== tempId));
      console.error('[ERROR] [DataContext] Error creating staff entry:', error);
      addNotification?.(`[ERROR] Failed to create staff entry: ${error.message}`, "error");
      throw error;
    }
  };

  const updateStaffEntry = async (id, updatedEntry) => {
    const originalEntry = staffEntries.find(e => e.id === id);
    
    try {
      // Check if this is a favorite-only update
      const isFavoriteOnlyUpdate = Object.keys(updatedEntry).length <= 2 && 
                                    (updatedEntry.isFavorite !== undefined || updatedEntry.sk_favorite !== undefined);
      
      // For favorite-only updates, skip transformation (just update the field directly)
      // For other updates, transform choice fields to labels
      const transformedEntry = isFavoriteOnlyUpdate ? updatedEntry : transformToLabels(updatedEntry);
      
      setStaffEntries(prev => prev.map(e => 
        e.id === id 
          ? { ...e, ...transformedEntry, isOptimistic: true }
          : e
      ));
      
      // Skip generic notification for favorite-only updates (caller will show specific message)
      if (!isFavoriteOnlyUpdate) {
        addNotification?.(`[SUCCESS] Updated staff entry: ${transformedEntry.staffName || 'Entry'}`, "success");
      }
      
      const updatedRecord = await centralizedDataManager.updateStaffEntry(id, updatedEntry);
      console.log('[SUCCESS] [DataContext] Dataverse update result:', updatedRecord);
      
      setTimeout(async () => {
        try {
          console.log(`[REFRESH] [DataContext] Confirming updated entry: ${id}`);
          
          const freshEntry = await centralizedDataManager.getStaffEntryById(id);
          
          if (freshEntry) {
            console.log('[SUCCESS] [DataContext] Updated entry confirmed');
            setStaffEntries(prev => prev.map(e => 
              e.id === id 
                ? { ...freshEntry, isOptimistic: false }
                : e
            ));
          } else {
            console.warn('[WARNING] [DataContext] Updated entry not found');
          }
        } catch (error) {
          console.warn('[WARNING] [DataContext] Error confirming updated entry:', error);
        }
      }, 1000);
      
    } catch (error) {
      setStaffEntries(prev => prev.map(e => 
        e.id === id 
          ? { ...originalEntry, isOptimistic: false }
          : e
      ));
      console.error('[ERROR] [DataContext] Error updating staff entry:', error);
      addNotification?.(`[ERROR] Failed to update staff entry: ${error.message}`, "error");
    }
  };

  const deleteStaffEntry = async (id) => {
    const entry = staffEntries.find((e) => e.id === id);
    
    try {
      setStaffEntries(prev => prev.filter(e => e.id !== id));
      addNotification?.(`Deleting staff entry: ${entry?.staffName || 'Unknown'}...`, "info");
      
      await centralizedDataManager.deleteStaffEntry(id);
      
      addNotification?.(`[SUCCESS] Deleted staff entry: ${entry?.staffName || 'Unknown'}`, "warning");
    } catch (error) {
      setStaffEntries(prev => [entry, ...prev]);
      console.error('[ERROR] [DataContext] Error deleting staff entry:', error);
      addNotification?.(`[ERROR] Failed to delete staff entry: ${error.message}`, "error");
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
            console.log('[FIX] [DataContext] Power Apps integration complete:', result);
          },
          onError: (error) => {
            console.error('[FIX] [DataContext] Power Apps integration error:', error);
            setPowerAppsStatus('error');
          }
        });
        
        setPowerAppsIntegration(integration);
        await integration.initialize();
        
      } catch (error) {
        console.warn('[FIX] [DataContext] Power Apps integration failed:', error);
        setPowerAppsStatus('error');
      }
    };

    initializePowerApps();
  }, []);

  // Data loading effect
  useEffect(() => {
    const loadData = async () => {
      try {
        setDataLoading(true);
        
        setInitializationStep('Loading choice fields...');
        setInitializationProgress(20);

        // Load choice fields
        let statusOptions, branchOptions, regionOptions, territoryOptions, functionOptions;
        let reportFacilityTypeOptions, firstTimeSubmissionOptions, departmentOptions;
        let positionOptions, currencyTypeOptions;

        if (!isDataverseEnvironment()) {
          const { mockChoiceFields } = await import('../../services/mockData.js');
          statusOptions = mockChoiceFields.sk_status || [];
          branchOptions = [];
          regionOptions = [];
          territoryOptions = mockChoiceFields.sk_territory || [];
          functionOptions = mockChoiceFields.sk_function || [];
          reportFacilityTypeOptions = [];
          firstTimeSubmissionOptions = [];
          departmentOptions = [];
          positionOptions = [];
          currencyTypeOptions = [];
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
        setChoiceFieldsLoaded(true);

        // Set choice field data globally BEFORE loading staff entries (use filtered positions)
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
          const { mockStaffEntries } = await import('../../services/mockData.js');
          entries = mockStaffEntries;
        } else {
          entries = await dataService.getStaffEntries();
        }
        // DEBUG: Check if sk_favorite is in the data
        setStaffEntries(entries);
        console.log(`[SUCCESS] [DataContext] Staff entries loaded: ${entries.length} records`);

        setInitializationStep('Loading staff management data...');
        setInitializationProgress(80);

        // Load staff management data
        let staffManagementData;
        if (!isDataverseEnvironment()) {
          const { mockStaffData } = await import('../../services/mockData.js');
          staffManagementData = mockStaffData;
        } else {
          staffManagementData = await centralizedDataManager.getStaffManagementData();
        }
        setStaffData(staffManagementData);
        console.log(`[SUCCESS] [DataContext] Staff management data loaded: ${staffManagementData.length} records`);

        setInitializationStep('Ready!');
        setInitializationProgress(100);
        setAppInitialized(true);

        addNotification?.('Data loaded successfully', "success");
      } catch (error) {
        console.error('[ERROR] [DataContext] Error loading data:', error);
        setDataError(error.message);
        addNotification?.(`Error loading data: ${error.message}`, "error");
      } finally {
        setDataLoading(false);
      }
    };

    loadData();
  }, []); // Run once on mount

  // Cleanup Power Apps integration on unmount
  useEffect(() => {
    return () => {
      if (powerAppsIntegration) {
        powerAppsIntegration.cleanup();
      }
    };
  }, [powerAppsIntegration]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    // App state
    appInitialized,
    initializationStep,
    initializationProgress,
    
    // Data
    staffData,
    setStaffData,
    staffEntries,
    setStaffEntries,
    staffManagementData: staffData,
    
    // Staff management
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
    
    // Staff entries
    addStaffEntry,
    updateStaffEntry,
    deleteStaffEntry,

    // Power Apps integration state
    powerAppsIntegration,
    isPowerApps,
    powerAppsStatus,
    
    // Choice fields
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
  }), [
    appInitialized,
    initializationStep,
    initializationProgress,
    staffData,
    staffEntries,
    powerAppsIntegration,
    isPowerApps,
    powerAppsStatus,
    statusChoices,
    branchChoices,
    regionChoices,
    territoryChoices,
    functionChoices,
    reportFacilityTypeChoices,
    firstTimeSubmissionChoices,
    departmentChoices,
    positionChoices,
    currencyTypeChoices,
    choiceFieldsLoaded,
    dataLoading,
    dataError
  ]);

  return (
    <DataContext.Provider value={contextValue}>
      {children}
    </DataContext.Provider>
  );
}

// ============================================================================
// CUSTOM HOOK
// ============================================================================

/**
 * useData - Hook to access data context
 * @returns {Object} Data state and methods
 * @throws {Error} If used outside DataProvider
 */
export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
}

export { DataContext };

