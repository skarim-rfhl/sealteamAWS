/**
 * @file ChoiceFieldsManager.jsx - Manage Dataverse choice field options
 * @purpose Admin interface for viewing and managing choice field values from Dataverse
 * 
 * @description
 * The ChoiceFieldsManager page provides a comprehensive administrative interface for
 * managing Dataverse choice field options. It allows administrators to view all choice
 * fields configured in the system, inspect their values, and refresh field definitions
 * from the Dataverse backend.
 * 
 * Choice fields are dropdown/select options used throughout the application (e.g.,
 * Status, Territory, Branch, Function, Department, etc.). This page provides visibility
 * into what values are available and allows administrators to trigger data refresh.
 * 
 * @component ChoiceFieldsManager
 * @dependencies
 * - React (hooks: useState, useEffect)
 * - useAppContext (centralized data and state management)
 * 
 * @features
 * - View all choice fields configured in the system
 * - Select individual choice field to view details
 * - Display all options/values for selected choice field
 * - Refresh choice field data from Dataverse
 * - Real-time loading states
 * - Success/error notifications
 * - Accordion-style display for choice field values
 * - Admin-focused interface
 * 
 * @state
 * - selectedChoiceField: Currently selected choice field for viewing
 * - allChoiceFields: Complete mapping of all choice fields and their options
 * - currentChoices: Options for the currently selected choice field
 * - loading: Loading state for async operations
 * 
 * @choiceFields
 * Typical choice fields managed:
 * - sk_status: Application status options
 * - sk_territory: Territory options
 * - sk_region: Region options
 * - sk_branch: Branch options
 * - sk_function: Function/role options
 * - sk_department: Department options
 * - sk_reportfacilitytype: Report facility type options
 * - sk_reportfacilitystatus: Report facility status options
 * - sk_firsttimesubmissionloan: First-time submission options
 * - sk_currencytype: Currency type options
 * 
 * @dataRefresh
 * The refresh functionality:
 * - Calls centralizedDataManager.forceRefresh()
 * - Reloads all choice fields from Dataverse
 * - Updates local state with fresh data
 * - Notifies user of success/failure
 * 
 * @futureEnhancements
 * - Add ability to create new choice field values (if Dataverse permissions allow)
 * - Add ability to edit existing values
 * - Add ability to delete/deactivate values
 * - Add search/filter for choice fields
 * - Add bulk operations
 * - Add export functionality
 * 
 * @see docs/guides/technical/dataverse.md
 * @see src/services/DataverseService.js
 * @see src/context/AppContext.jsx
 */

import React, { useState, useEffect } from 'react';
import { useAppContext } from '../hooks/useAppContext.js';
import { PageWrapper, Button, FormModal, FormField } from '../components';
import { auditTrailService } from '../services/AuditTrailService.js';

// ============================================================================
// COMPONENT: ChoiceFieldsManager
// ============================================================================

const ChoiceFieldsManager = () => {
  const { addNotification, centralizedDataManager } = useAppContext();
  
  // Refresh function - data only, no full page reload
  const handleRefresh = async () => {
    try {
      addNotification('Refreshing data...', 'info');
      
      // Force refresh the centralized data manager
      await centralizedDataManager.forceRefresh();
      
      // Reload choice fields
      await loadAllChoiceFields();
      
      addNotification('Data refreshed successfully', 'success');
    } catch (error) {
      console.error('Error refreshing data:', error);
      addNotification('Error refreshing data', 'error');
    }
  };
  const [selectedChoiceField, setSelectedChoiceField] = useState('');
  const [allChoiceFields, setAllChoiceFields] = useState({});
  const [currentChoices, setCurrentChoices] = useState({});
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingChoice, setEditingChoice] = useState(null);
  const [logEntries, setLogEntries] = useState([]);
  
  // Form states
  const [newChoiceLabel, setNewChoiceLabel] = useState('');
  const [newChoiceValue, setNewChoiceValue] = useState('');
  const [editChoiceLabel, setEditChoiceLabel] = useState('');
  const [editChoiceValue, setEditChoiceValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('manage');
  const [auditTrailData, setAuditTrailData] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  // Mapping of choice field names to user-friendly form field names
  const choiceFieldNameMapping = {
    'sk_report_facilitytype': 'Report Facility Type',
    'sk_department': 'Department',
    'sk_position': 'Position',
    'sk_status': 'Status',
    'sk_branch': 'Branch',
    'sk_region': 'Region',
    'sk_territory': 'Territory',
    'sk_function': 'Function',
    'sk_firsttimesubmissionloan': 'First Time Submission',
    'sk_firsttimesubmissionloanfundingonly': 'First Time Submission',
    'sk_reportfacilitystatus': 'Report Facility Status',
    'sk_reportfacilitytype': 'Function'
  };

  useEffect(() => {
    loadAllChoiceFields();
    loadAuditTrail();
    addLogEntry('Choice Fields Manager initialized', 'info');
  }, []);

  // Live refresh when audit trail is updated
  useEffect(() => {
    const handleAuditLogged = (e) => {
      if (e?.detail?.entryId?.startsWith('choice-fields-audit-')) {
        console.log('[NOTIFY] Choice Fields: Received auditTrailLogged event, refreshing audit trail');
        loadAuditTrail();
      }
    };
    
    window.addEventListener('auditTrailLogged', handleAuditLogged);
    return () => {
      window.removeEventListener('auditTrailLogged', handleAuditLogged);
    };
  }, []);

  const loadAuditTrail = async () => {
    try {
      setAuditLoading(true);
      const auditData = await auditTrailService.getChoiceFieldsAuditTrail();
      setAuditTrailData(auditData);
    } catch (error) {
      console.error('Failed to load audit trail:', error);
    } finally {
      setAuditLoading(false);
    }
  };

  const addLogEntry = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    const entry = { timestamp, message, type };
    setLogEntries(prev => [...prev.slice(-19), entry]); // Keep last 20 entries
  };

  const getChoiceFieldDisplayName = (fieldName) => {
    return choiceFieldNameMapping[fieldName] || fieldName;
  };

  const getFilteredChoices = () => {
    if (!searchTerm.trim()) {
      return currentChoices;
    }
    
    const searchLower = searchTerm.toLowerCase();
    const filtered = {};
    
    Object.entries(currentChoices).forEach(([value, label]) => {
      if (label.toLowerCase().includes(searchLower) || value.includes(searchLower)) {
        filtered[value] = label;
      }
    });
    
    return filtered;
  };

  const ensureXrmAccess = () => {
    if (typeof window !== 'undefined' && window.Xrm?.WebApi) {
      return window.Xrm.WebApi;
    }
    if (typeof parent !== 'undefined' && parent.Xrm?.WebApi) {
      return parent.Xrm.WebApi;
    }
    throw new Error('Xrm.WebApi not available. Make sure this tool is running in a Dataverse context.');
  };

  const getWebApiUrl = () => {
    try {
      const context = window.Xrm?.Utility?.getGlobalContext?.() || parent.Xrm?.Utility?.getGlobalContext?.();
      if (context) {
        return context.getClientUrl() + '/api/data/v9.2';
      }
      return window.location.origin + '/api/data/v9.2';
    } catch (error) {
      return window.location.origin + '/api/data/v9.2';
    }
  };

  const loadAllChoiceFields = async () => {
    setLoading(true);
    addLogEntry('[WEB] Loading all global choice fields from Dataverse...', 'info');
    
    try {
      const webApiUrl = getWebApiUrl();
      const globalOptionSetsUrl = `/GlobalOptionSetDefinitions?$select=Name,DisplayName&$orderby=DisplayName/UserLocalizedLabel/Label`;
      
      const response = await fetch(webApiUrl + globalOptionSetsUrl, {
        headers: {
          'OData-MaxVersion': '4.0',
          'OData-Version': '4.0',
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to load global option sets: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const choiceFields = {};
      
      if (data.value && data.value.length > 0) {
        data.value.forEach(optionSet => {
          if (optionSet.Name && optionSet.Name.startsWith('sk_')) {
            const displayName = optionSet.DisplayName?.UserLocalizedLabel?.Label || optionSet.Name;
            choiceFields[optionSet.Name] = {
              name: optionSet.Name,
              displayName: displayName,
              choices: {}
            };
          }
        });
        
        setAllChoiceFields(choiceFields);
        addLogEntry(`[SUCCESS] Found ${Object.keys(choiceFields).length} sk_ choice fields`, 'success');
      } else {
        addLogEntry('[WARNING] No global choice fields found', 'warning');
      }
      
    } catch (error) {
      addLogEntry(`[ERROR] Failed to load choice fields: ${error.message}`, 'error');
      addNotification(`Failed to load choice fields: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadChoicesForField = async (fieldName) => {
    if (!fieldName) return;
    
    setLoading(true);
    addLogEntry(`[DATA] Loading options for choice field: ${fieldName}...`, 'info');
    
    try {
      const webApiUrl = getWebApiUrl();
      const globalOptionSetUrl = `/GlobalOptionSetDefinitions(Name='${fieldName}')`;
      
      const response = await fetch(webApiUrl + globalOptionSetUrl, {
        headers: {
          'OData-MaxVersion': '4.0',
          'OData-Version': '4.0',
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to load options: ${response.status} ${response.statusText}`);
      }

      const optionSetData = await response.json();
      const choices = {};
      
      if (optionSetData.Options && optionSetData.Options.length > 0) {
        optionSetData.Options.forEach(option => {
          choices[option.Value] = option.Label.UserLocalizedLabel.Label;
        });
        
        setCurrentChoices(choices);
        addLogEntry(`[SUCCESS] Loaded ${Object.keys(choices).length} options for ${fieldName}`, 'success');
      } else {
        setCurrentChoices({});
        addLogEntry(`[WARNING] No options found for ${fieldName}`, 'warning');
      }
      
    } catch (error) {
      addLogEntry(`[ERROR] Failed to load choices for ${fieldName}: ${error.message}`, 'error');
      addNotification(`Failed to load choices: ${error.message}`, 'error');
      setCurrentChoices({});
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (fieldName) => {
    setSelectedChoiceField(fieldName);
    setSearchTerm(''); // Clear search when changing fields
    if (fieldName) {
      loadChoicesForField(fieldName);
    } else {
      setCurrentChoices({});
    }
  };

  const generateNextChoiceValue = () => {
    const existingValues = Object.keys(currentChoices).map(v => parseInt(v));
    if (existingValues.length === 0) {
      return 126480000;
    }
    return Math.max(...existingValues) + 1;
  };

  const handleAddChoice = () => {
    if (!selectedChoiceField) {
      addNotification('Please select a choice field first', 'error');
      return;
    }
    setNewChoiceLabel('');
    setNewChoiceValue(generateNextChoiceValue().toString());
    setShowAddModal(true);
  };

  const handleEditChoice = (value, label) => {
    setEditChoiceValue(value);
    setEditChoiceLabel(label);
    setEditingChoice({ value, label });
    setShowEditModal(true);
  };

  const addChoiceOption = async () => {
    if (!newChoiceLabel.trim()) {
      addNotification('Option Label is required', 'error');
      return;
    }

    const label = newChoiceLabel.trim();
    const value = newChoiceValue.trim();

    addLogEntry(`[ADD] Adding new option to ${selectedChoiceField}: ${label} (${value})...`, 'info');

    try {
      const webApiUrl = getWebApiUrl();
      const addChoiceUrl = `/InsertOptionValue`;
      const requestBody = {
        OptionSetName: selectedChoiceField,
        Value: parseInt(value),
        Label: {
          "@odata.type": "Microsoft.Dynamics.CRM.Label",
          LocalizedLabels: [
            {
              "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
              Label: label,
              LanguageCode: 1033
            }
          ]
        }
      };

      const response = await fetch(webApiUrl + addChoiceUrl, {
        method: 'POST',
        headers: {
          'OData-MaxVersion': '4.0',
          'OData-Version': '4.0',
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        setCurrentChoices(prev => ({ ...prev, [value]: label }));
        addLogEntry(`[SUCCESS] Option SUCCESSFULLY ADDED to ${selectedChoiceField}: ${label} (${value})`, 'success');
        addNotification(`Successfully added "${label}" to ${selectedChoiceField}`, 'success');
        
        // Log to audit trail
        await auditTrailService.logChoiceFieldOperation(
          'Created',
          selectedChoiceField,
          value,
          label,
          { operation: 'Add Choice Option' }
        );
        
        setShowAddModal(false);
        setNewChoiceLabel('');
        setNewChoiceValue('');
      } else {
        const errorData = await response.json();
        throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }
      
    } catch (error) {
      addLogEntry(`[ERROR] REAL Dataverse operation failed: ${error.message}`, 'error');
      addNotification(`Failed to add choice option: ${error.message}`, 'error');
    }
  };

  const updateChoiceOption = async () => {
    if (!editChoiceLabel.trim()) {
      addNotification('Option Label is required', 'error');
      return;
    }

    const newLabel = editChoiceLabel.trim();
    const value = editChoiceValue;

    addLogEntry(`[EDIT] Updating option in ${selectedChoiceField}: ${value} to "${newLabel}"...`, 'info');

    try {
      const webApiUrl = getWebApiUrl();
      const updateChoiceUrl = `/UpdateOptionValue`;
      const requestBody = {
        OptionSetName: selectedChoiceField,
        Value: parseInt(value),
        Label: {
          "@odata.type": "Microsoft.Dynamics.CRM.Label",
          LocalizedLabels: [
            {
              "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel",
              Label: newLabel,
              LanguageCode: 1033
            }
          ]
        },
        MergeLabels: false
      };

      const response = await fetch(webApiUrl + updateChoiceUrl, {
        method: 'POST',
        headers: {
          'OData-MaxVersion': '4.0',
          'OData-Version': '4.0',
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        const oldLabel = currentChoices[value];
        setCurrentChoices(prev => ({ ...prev, [value]: newLabel }));
        addLogEntry(`[SUCCESS] Option SUCCESSFULLY UPDATED in ${selectedChoiceField}: ${oldLabel} → ${newLabel}`, 'success');
        addNotification(`Successfully updated "${oldLabel}" to "${newLabel}"`, 'success');
        
        // Log to audit trail
        await auditTrailService.logChoiceFieldOperation(
          'Updated',
          selectedChoiceField,
          value,
          newLabel,
          { 
            operation: 'Update Choice Option',
            oldLabel: { oldValue: oldLabel, newValue: newLabel }
          }
        );
        
        setShowEditModal(false);
        setEditingChoice(null);
      } else {
        const errorData = await response.json();
        throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }
      
    } catch (error) {
      addLogEntry(`[ERROR] REAL Dataverse operation failed: ${error.message}`, 'error');
      addNotification(`Failed to update choice option: ${error.message}`, 'error');
    }
  };

  const deleteChoiceOption = async (value, label) => {
    if (!window.confirm(`[WARNING] REAL DATAVERSE OPERATION [WARNING]\n\nThis will permanently delete "${label}" (${value}) from the ${selectedChoiceField} choice field.\n\nExisting records using this value will keep their data, but the choice option will be removed from dropdowns.\n\nThis action cannot be undone. Continue?`)) {
      return;
    }

    addLogEntry(`[DELETE] Deleting option from ${selectedChoiceField}: ${label} (${value})...`, 'warning');

    try {
      const webApiUrl = getWebApiUrl();
      const deleteChoiceUrl = `/DeleteOptionValue`;
      const requestBody = {
        OptionSetName: selectedChoiceField,
        Value: parseInt(value)
      };

      const response = await fetch(webApiUrl + deleteChoiceUrl, {
        method: 'POST',
        headers: {
          'OData-MaxVersion': '4.0',
          'OData-Version': '4.0',
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        setCurrentChoices(prev => {
          const updated = { ...prev };
          delete updated[value];
          return updated;
        });
        addLogEntry(`[SUCCESS] Option SUCCESSFULLY DELETED from ${selectedChoiceField}: ${label} (${value})`, 'success');
        addNotification(`Successfully deleted "${label}"`, 'success');
        
        // Log to audit trail
        await auditTrailService.logChoiceFieldOperation(
          'Deleted',
          selectedChoiceField,
          value,
          label,
          { operation: 'Delete Choice Option' }
        );
      } else {
        const errorData = await response.json();
        throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }
      
    } catch (error) {
      addLogEntry(`[ERROR] REAL Dataverse operation failed: ${error.message}`, 'error');
      addNotification(`Failed to delete choice option: ${error.message}`, 'error');
    }
  };

  return (
    <PageWrapper
      title="Choice Fields"
      subtitle="Manage Global Choice Field Options in Dataverse"
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      }
      badge={
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span>Live Data: <strong>Ready</strong></span>
        </div>
      }
      actions={null}
      maxWidth={false}
      contentPadding={false}
    >
      {/* Main content with padding */}
      <div className="px-6 lg:px-8 py-6">

        {/* Tab Navigation */}
        <div className="mb-6">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('manage')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'manage'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span>Manage Choice Fields</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('audit')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'audit'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Audit Trail</span>
                  {auditTrailData.length > 0 && (
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                      {auditTrailData.length}
                    </span>
                  )}
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'manage' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Left Column - Choice Field Management */}
          <div className="space-y-6">
            {/* Choice Field Selection */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                  <svg className="w-6 h-6 mr-2 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Global Choice Fields
                </h2>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {Object.keys(allChoiceFields).length} fields available
                </span>
              </div>
              
              <div className="space-y-4">
                <select
                  value={selectedChoiceField}
                  onChange={(e) => handleFieldChange(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                  disabled={loading}
                >
                  <option value="">
                    {loading ? 'Loading choice fields...' : 'Select a choice field...'}
                  </option>
                  {Object.entries(allChoiceFields).map(([name, field]) => (
                    <option key={name} value={name}>
                      {getChoiceFieldDisplayName(name)}
                    </option>
                  ))}
                </select>
                
                <div className="flex space-x-3">
                  <Button
                    onClick={loadAllChoiceFields}
                    disabled={loading}
                    variant="secondary"
                    className="flex-1"
                  >
                    {loading ? 'Loading...' : 'Refresh All'}
                  </Button>
                  <Button
                    onClick={handleAddChoice}
                    disabled={!selectedChoiceField || loading}
                    variant="success"
                    className="flex-1"
                  >
                    Add Option
                  </Button>
                </div>
              </div>
            </div>

            {/* Choice Options Display */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {selectedChoiceField ? 
                  `Options for: ${getChoiceFieldDisplayName(selectedChoiceField)}` : 
                  'Choice Options'}
              </h3>
              
              {/* Search Bar */}
              {selectedChoiceField && Object.keys(currentChoices).length > 0 && (
                <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Search Options
                    </label>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {Object.keys(getFilteredChoices()).length} of {Object.keys(currentChoices).length} options
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Type to search options..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition-all duration-200"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              )}
              
              <div className="max-h-96 overflow-y-auto">
                {!selectedChoiceField ? (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                    Select a choice field to view and manage its options
                  </p>
                ) : Object.keys(currentChoices).length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                    {loading ? 'Loading options...' : 'No options found for selected choice field'}
                  </p>
                ) : (() => {
                  const filteredChoices = getFilteredChoices();
                  return Object.keys(filteredChoices).length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                      No options match your search criteria
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {Object.entries(filteredChoices).map(([value, label]) => (
                      <div key={value} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow duration-200">
                        <div className="flex justify-between items-center">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-900 dark:text-white text-lg">{label}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">Value: {value}</div>
                          </div>
                          <div className="flex space-x-2 ml-4 flex-shrink-0">
                            <Button
                              onClick={() => handleEditChoice(value, label)}
                              variant="warning"
                              size="sm"
                              icon={
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              }
                            >
                              Edit
                            </Button>
                            <Button
                              onClick={() => deleteChoiceOption(value, label)}
                              variant="rejected"
                              size="sm"
                              icon={
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              }
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Right Column - Activity Log */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <svg className="w-6 h-6 mr-2 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Activity Log
              <span className="ml-auto text-sm text-gray-500 dark:text-gray-400 font-normal">
                {logEntries.length} entries
              </span>
            </h2>
            
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 p-4 h-96 overflow-y-auto">
              {logEntries.length === 0 ? (
                <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                  <svg className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-sm">No activity yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {logEntries.map((entry, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-600 hover:shadow-sm transition-shadow">
                      <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                        entry.type === 'success' ? 'bg-green-500' :
                        entry.type === 'error' ? 'bg-red-500' :
                        entry.type === 'warning' ? 'bg-yellow-500' :
                        'bg-blue-500'
                      }`}></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            {entry.timestamp}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            entry.type === 'success' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                            entry.type === 'error' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' :
                            entry.type === 'warning' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                            'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                          }`}>
                            {entry.type.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-900 dark:text-white mt-1 leading-relaxed">
                          {entry.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        )}

        {/* Audit Trail Tab */}
        {activeTab === 'audit' && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Choice Fields Audit Trail</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Complete history of all choice field operations
              </p>
            </div>

            {auditLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading audit trail...</span>
              </div>
            ) : auditTrailData.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 text-4xl mb-4">[CLIPBOARD]</div>
                <h3 className="text-gray-600 font-medium mb-2">No audit trail found</h3>
                <p className="text-gray-500 text-sm">
                  No choice field operations have been recorded yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {auditTrailData.map((entry, index) => (
                  <div key={entry.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${
                          entry.action === 'Created' ? 'bg-green-500' :
                          entry.action === 'Updated' ? 'bg-blue-500' :
                          'bg-red-500'
                        }`}></div>
                        <div>
                          <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                            entry.action === 'Created' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                            entry.action === 'Updated' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
                            'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                          }`}>
                            {entry.action}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-medium text-gray-900 dark:text-white">{entry.choiceFieldName}</span>
                          {entry.optionLabel && (
                            <span className="text-gray-500 dark:text-gray-400"> - {entry.optionLabel}</span>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {entry.formattedTimestamp}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-700 dark:text-gray-300">
                        by <span className="font-medium text-gray-900 dark:text-white">{entry.user}</span>
                        {entry.userRole && (
                          <span className="text-gray-500 dark:text-gray-400"> ({entry.userRole})</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Summary */}
            {auditTrailData.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium">{auditTrailData.length}</span> audit entries found
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add Choice Modal - Using NEW FormModal Component */}
        <FormModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSubmit={addChoiceOption}
          title="Add New Choice Option"
          submitText="[ADD] Add Option"
          cancelText="Cancel"
        >
          <FormField
            label="Option Label"
            name="newChoiceLabel"
            value={newChoiceLabel}
            onChange={(e) => setNewChoiceLabel(e.target.value)}
            placeholder="e.g., Finance"
            required
          />
          
          <FormField
            label="Choice Value (Auto-Generated)"
            name="newChoiceValue"
            type="number"
            value={newChoiceValue}
            disabled
            inputProps={{ onWheel: (e) => e.currentTarget.blur() }}
          />
        </FormModal>

        {/* Edit Choice Modal - Using NEW FormModal Component */}
        <FormModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onSubmit={updateChoiceOption}
          title="Edit Choice Option"
          submitText="[EDIT] Update Option"
          cancelText="Cancel"
        >
          <FormField
            label="Option Label"
            name="editChoiceLabel"
            value={editChoiceLabel}
            onChange={(e) => setEditChoiceLabel(e.target.value)}
            required
          />
          
          <FormField
            label="Choice Value"
            name="editChoiceValue"
            type="number"
            value={editChoiceValue}
            disabled
            inputProps={{ onWheel: (e) => e.currentTarget.blur() }}
          />
        </FormModal>
      </div>
    </PageWrapper>
  );
};

export default ChoiceFieldsManager;