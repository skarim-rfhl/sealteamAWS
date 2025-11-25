/**
 * @file DataverseSchemaInspector.jsx - Inspect and manage Dataverse schema
 * @purpose Load existing Dataverse schema and generate creation instructions for new elements
 * 
 * @description
 * This page allows developers to:
 * - Load existing choice fields, tables, and field definitions from Dataverse
 * - View schema in a structured, tabbed interface
 * - Generate AI-readable instructions to create new schema elements
 * 
 * @workflow
 * 1. Select tab (Choices/Tables/Fields)
 * 2. Click "Load from Dataverse"
 * 3. View existing schema
 * 4. (Future) Make edits and generate creation instructions
 * 
 * @devNote
 * Uses same pattern as ChoiceFields.jsx (working metadata API calls)
 * Requires Dataverse environment to be active
 */

import React, { useState, useEffect } from 'react';
import { PageWrapper, Button, Card, Flex, Modal, Input, FormField } from '../components';
import { dataverseSchemaService } from '../services/DataverseSchemaService.js';
import config from '../../configs/index.js';
import { createTestGlobalChoiceField } from '../flows/createGlobalChoiceField';

const DataverseSchemaInspector = () => {
  const [activeTab, setActiveTab] = useState('editor');
  const [activeSubTab, setActiveSubTab] = useState('choices');
  const [loading, setLoading] = useState(false);
  const [choicesData, setChoicesData] = useState(null);
  const [tablesData, setTablesData] = useState(null);
  const [fieldsData, setFieldsData] = useState(null);
  const [error, setError] = useState(null);
  
  // Modal states
  const [showCreateChoiceModal, setShowCreateChoiceModal] = useState(false);
  const [showEditChoiceModal, setShowEditChoiceModal] = useState(false);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [showCreateTableModal, setShowCreateTableModal] = useState(false);
  const [showCreateFieldModal, setShowCreateFieldModal] = useState(false);
  
  // Form states for creating choice field
  const [newChoiceName, setNewChoiceName] = useState('');
  const [newChoiceDisplayName, setNewChoiceDisplayName] = useState('');
  const [newChoiceDescription, setNewChoiceDescription] = useState('');
  const [newChoiceOptions, setNewChoiceOptions] = useState([{ value: 126480000, label: '' }]);
  
  // Edit/Delete states
  const [selectedChoiceField, setSelectedChoiceField] = useState(null);
  const [editingOptions, setEditingOptions] = useState([]);
  const [itemToDelete, setItemToDelete] = useState(null);
  
  // Form states for creating table
  const [newTableSchemaName, setNewTableSchemaName] = useState('');
  const [newTableDisplayName, setNewTableDisplayName] = useState('');
  const [newTablePluralName, setNewTablePluralName] = useState('');
  const [newTableDescription, setNewTableDescription] = useState('');
  const [newTableOwnershipType, setNewTableOwnershipType] = useState('UserOwned');
  const [newTablePrimaryNameField, setNewTablePrimaryNameField] = useState('name');
  const [newTableSolution, setNewTableSolution] = useState('Default');
  
  // Fields tab states
  const [selectedTableForFields, setSelectedTableForFields] = useState('');
  const [newFieldSchemaName, setNewFieldSchemaName] = useState('');
  const [newFieldDisplayName, setNewFieldDisplayName] = useState('');
  const [newFieldType, setNewFieldType] = useState('String');
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldMaxLength, setNewFieldMaxLength] = useState(100);
  const [newFieldMinValue, setNewFieldMinValue] = useState(0);
  const [newFieldMaxValue, setNewFieldMaxValue] = useState(2147483647);
  const [newFieldPrecision, setNewFieldPrecision] = useState(2);
  const [newFieldTrueLabel, setNewFieldTrueLabel] = useState('Yes');
  const [newFieldFalseLabel, setNewFieldFalseLabel] = useState('No');
  const [newFieldFormat, setNewFieldFormat] = useState('DateOnly');
  const [newFieldOptions, setNewFieldOptions] = useState([{ value: 100000000, label: '' }]);
  
  // JSON Import states
  const [showImportModal, setShowImportModal] = useState(false);
  const [showImportSuccessModal, setShowImportSuccessModal] = useState(false);
  const [importResults, setImportResults] = useState(null);
  const [importJson, setImportJson] = useState('');
  const [importProgress, setImportProgress] = useState([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importSolution, setImportSolution] = useState('');
  const [customSolutionName, setCustomSolutionName] = useState('');
  
  // Filtering and search states
  const [searchTerm, setSearchTerm] = useState('');
  const [prefixFilter, setPrefixFilter] = useState('');
  const [solutionFilter, setSolutionFilter] = useState('');
  const [publishers, setPublishers] = useState([]);
  const [solutions, setSolutions] = useState([]);
  const [filteredTables, setFilteredTables] = useState([]);
  const [filteredChoices, setFilteredChoices] = useState([]);
  const [filteredRelationships, setFilteredRelationships] = useState([]);
  
  // Relationships states
  const [relationshipsData, setRelationshipsData] = useState([]);
  const [showCreateRelationshipModal, setShowCreateRelationshipModal] = useState(false);
  const [newRelationshipName, setNewRelationshipName] = useState('');
  const [newRelationshipDisplayName, setNewRelationshipDisplayName] = useState('');
  const [newRelationshipType, setNewRelationshipType] = useState('OneToMany');
  const [newRelationshipReferencedEntity, setNewRelationshipReferencedEntity] = useState('');
  const [newRelationshipReferencingEntity, setNewRelationshipReferencingEntity] = useState('');
  
  // Comparison modal state
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [originalSchemaData, setOriginalSchemaData] = useState(null);
  
  // Robust global choice field creation state
  const [isCreatingRobustField, setIsCreatingRobustField] = useState(false);
  const [robustCreationResult, setRobustCreationResult] = useState(null);

  /**
   * Handle robust global choice field creation using the new flow
   */
  const handleRobustGlobalChoiceFieldCreation = async () => {
    setIsCreatingRobustField(true);
    setRobustCreationResult(null);
    setError(null);

    try {
      console.log('[ROBUST] Starting robust global choice field creation...');
      const result = await createTestGlobalChoiceField();
      
      setRobustCreationResult(result);
      
      if (result.success) {
        console.log('[ROBUST] Success:', result.message);
        // Refresh the data to show the new field
        await loadAllData();
      } else {
        console.error('[ROBUST] Failed:', result.message);
        setError(result.message);
      }
    } catch (error) {
      console.error('[ROBUST] Error:', error);
      setError(`Robust creation failed: ${error.message}`);
    } finally {
      setIsCreatingRobustField(false);
    }
  };

  /**
   * Initialize solution selection from localStorage
   */
  useEffect(() => {
    const savedSolution = localStorage.getItem('schemaInspector_importSolution');
    if (savedSolution) {
      setImportSolution(savedSolution);
    }
  }, []);

  /**
   * Auto-load data when component mounts
   */
  useEffect(() => {
    const initializeData = async () => {
      try {
        // Load metadata first (publishers, solutions)
        await loadMetadata();
        
        // Auto-load data based on current tab
        if (activeTab === 'editor') {
          switch (activeSubTab) {
            case 'choices':
              await loadChoiceFields();
              break;
            case 'tables':
              await loadTables();
              break;
            case 'fields':
              await loadFields();
              break;
            case 'relationships':
              await loadRelationships();
              break;
          }
        } else if (activeTab === 'bulk') {
          // Load all data for bulk operations
          await Promise.all([
            loadChoiceFields(),
            loadTables(),
            loadFields(),
            loadRelationships()
          ]);
        }
      } catch (error) {
        console.error('❌ [DataverseSchemaInspector] Auto-load error:', error);
        setError(error.message);
      }
    };

    initializeData();
  }, [activeTab, activeSubTab]);

  /**
   * Apply filters when filter values change
   */
  useEffect(() => {
    if (activeSubTab === 'tables' && tablesData) {
      applyTableFilters();
    } else if (activeSubTab === 'choices' && choicesData) {
      applyChoiceFilters();
    } else if (activeSubTab === 'relationships' && relationshipsData) {
      applyRelationshipFilters();
    }
  }, [searchTerm, prefixFilter, solutionFilter, tablesData, choicesData, relationshipsData, activeSubTab]);

  /**
   * Load publishers and solutions for filtering
   */
  const loadMetadata = async () => {
    try {
      const [publishersData, solutionsData] = await Promise.all([
        dataverseSchemaService.getPublishers(),
        dataverseSchemaService.getSolutions()
      ]);
      setPublishers(publishersData);
      setSolutions(solutionsData);
    } catch (err) {
      console.warn('[WARNING] Could not load metadata:', err.message);
    }
  };

  /**
   * Apply filters to tables data
   */
  const applyTableFilters = () => {
    if (!tablesData) return;

    let filtered = [...tablesData];

    // Filter by prefix (enhanced for dynamic data)
    if (prefixFilter) {
      const cleanPrefix = prefixFilter.replace('_', '').toLowerCase();
      filtered = filtered.filter(table => 
        table.prefix && table.prefix.toLowerCase() === cleanPrefix
      );
    }

    // Filter by search term (enhanced for dynamic data)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(table =>
        (table.logicalName && table.logicalName.toLowerCase().includes(term)) ||
        (table.displayName && table.displayName.toLowerCase().includes(term)) ||
        (table.schemaName && table.schemaName.toLowerCase().includes(term)) ||
        String(table.objectTypeCode || '').includes(term) ||
        (table.prefix && table.prefix.toLowerCase().includes(term))
      );
    }

    // Filter by solution (if implemented)
    if (solutionFilter) {
      // TODO: Implement solution filtering when we have solution metadata
      // For now, this is a placeholder
    }

    setFilteredTables(filtered);
  };

  /**
   * Apply filters to choices data
   */
  const applyChoiceFilters = () => {
    if (!choicesData) return;

    let filtered = Object.entries(choicesData);

    // Filter by prefix
    if (prefixFilter) {
      filtered = filtered.filter(([name]) => 
        name.startsWith(prefixFilter)
      );
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(([name, data]) =>
        name.toLowerCase().includes(term) ||
        data.displayName.toLowerCase().includes(term)
      );
    }

    setFilteredChoices(Object.fromEntries(filtered));
  };

  /**
   * Apply filters to relationships data
   */
  const applyRelationshipFilters = () => {
    if (!relationshipsData) return;

    let filtered = [...relationshipsData];

    // Filter by prefix
    if (prefixFilter) {
      const cleanPrefix = prefixFilter.replace('_', '').toLowerCase();
      filtered = filtered.filter(rel => 
        (rel.schemaName && rel.schemaName.toLowerCase().startsWith(cleanPrefix)) ||
        (rel.referencedEntity && rel.referencedEntity.toLowerCase().startsWith(cleanPrefix)) ||
        (rel.referencingEntity && rel.referencingEntity.toLowerCase().startsWith(cleanPrefix))
      );
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(rel =>
        (rel.schemaName && rel.schemaName.toLowerCase().includes(term)) ||
        (rel.referencedEntity && rel.referencedEntity.toLowerCase().includes(term)) ||
        (rel.referencingEntity && rel.referencingEntity.toLowerCase().includes(term))
      );
    }

    setFilteredRelationships(filtered);
  };

  /**
   * Generate a JSON template for import
   */
  const handleGenerateTemplate = () => {
    const template = {
      version: "1.0",
      publisher: config.prefix,
      description: "Dataverse schema definition for bulk import",
      choiceFields: [
        {
          logicalName: "priority",
          displayName: "Priority",
          description: "Priority level",
          options: [
            { value: 126480000, label: "Low" },
            { value: 126480001, label: "Medium" },
            { value: 126480002, label: "High" },
            { value: 126480003, label: "Critical" }
          ]
        }
      ],
      tables: [
        {
          schemaName: "AssetManagement",
          displayName: "Asset Management",
          pluralName: "Asset Management Records",
          description: "Track company assets",
          fields: [
            {
              schemaName: "assettag",
              displayName: "Asset Tag",
              type: "String",
              required: true,
              maxLength: 50
            },
            {
              schemaName: "assetname",
              displayName: "Asset Name",
              type: "String",
              required: true,
              maxLength: 200
            },
            {
              schemaName: "purchasedate",
              displayName: "Purchase Date",
              type: "DateTime",
              required: false
            },
            {
              schemaName: "purchasevalue",
              displayName: "Purchase Value",
              type: "Decimal",
              required: false,
              precision: 2,
              minValue: 0,
              maxValue: 1000000
            },
            {
              schemaName: "isactive",
              displayName: "Is Active",
              type: "Boolean",
              required: false,
              trueLabel: "Active",
              falseLabel: "Inactive"
            },
            {
              schemaName: "priority",
              displayName: "Priority",
              type: "Picklist",
              required: true,
              options: [
                { value: 100000000, label: "Low" },
                { value: 100000001, label: "Medium" },
                { value: 100000002, label: "High" },
                { value: 100000003, label: "Critical" }
              ]
            },
            {
              schemaName: "quantity",
              displayName: "Quantity",
              type: "Integer",
              required: true,
              minValue: 0,
              maxValue: 10000
            }
          ]
        }
      ]
    };

    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dataverse-schema-template-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setError(null);
    alert('Template downloaded! Edit it and import to create entities.');
  };

  /**
   * Import JSON and create all entities/fields/choices
   */
  const handleImportJson = async () => {
    if (!importJson.trim()) {
      setError('Please paste JSON content first');
      return;
    }

    if (!importSolution) {
      setError('Please select a target solution');
      return;
    }

    setIsImporting(true);
    setImportProgress([]);
    setError(null);

    const addProgress = (message, type = 'info') => {
      setImportProgress(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
    };

    try {
      const schema = JSON.parse(importJson);

      if (!schema.version || !schema.publisher) {
        throw new Error('Invalid schema format. Missing version or publisher.');
      }

      if (schema.publisher !== config.prefix) {
        throw new Error(`Publisher mismatch! Expected "${config.prefix}", got "${schema.publisher}"`);
      }

      // Determine target solution
      let targetSolution = importSolution;
      if (importSolution === 'LDC_Rejected' && schema.solution) {
        targetSolution = schema.solution;
        addProgress(`Using solution from JSON: ${targetSolution}`, 'info');
      } else if (importSolution === 'custom') {
        if (!customSolutionName.trim()) {
          throw new Error('Please enter a custom solution name');
        }
        targetSolution = customSolutionName.trim();
        addProgress(`Using custom solution: ${targetSolution}`, 'info');
      } else {
        addProgress(`Using selected solution: ${targetSolution}`, 'info');
      }

      addProgress(`Starting import for publisher: ${schema.publisher}`, 'info');

      // Step 1: Create Choice Fields
      if (schema.choiceFields && schema.choiceFields.length > 0) {
        addProgress(`Creating ${schema.choiceFields.length} choice fields...`, 'info');

        for (const choice of schema.choiceFields) {
          try {
            const fullName = config.prefix + choice.logicalName;
            addProgress(`Creating choice: ${fullName}`, 'info');

            await dataverseSchemaService.createChoiceField({
              name: fullName,
              displayName: choice.displayName,
              description: choice.description || '',
              options: choice.options
            });

            addProgress(`[SUCCESS] Created choice: ${choice.displayName}`, 'success');
          } catch (err) {
            addProgress(`[ERROR] Failed to create choice ${choice.logicalName}: ${err.message}`, 'error');
          }
        }
      }

      // Step 2: Create Tables
      if (schema.tables && schema.tables.length > 0) {
        addProgress(`Creating ${schema.tables.length} tables...`, 'info');

        for (const table of schema.tables) {
          try {
            const fullSchemaName = config.prefix + table.schemaName;
            addProgress(`Creating table: ${fullSchemaName}`, 'info');

            await dataverseSchemaService.createEntity({
              schemaName: fullSchemaName,
              displayName: table.displayName,
              pluralName: table.pluralName || `${table.displayName}s`,
              description: table.description || ''
            });

            addProgress(`[SUCCESS] Created table: ${table.displayName}`, 'success');

            // Step 3: Create Fields for this table
            if (table.fields && table.fields.length > 0) {
              addProgress(`  Creating ${table.fields.length} fields for ${table.displayName}...`, 'info');

              for (const field of table.fields) {
                try {
                  const fullFieldName = config.prefix + field.schemaName;
                  addProgress(`  Creating field: ${fullFieldName}`, 'info');

                  // Build type-specific data for all field types
                  const typeSpecificData = {};
                  
                  switch (field.type) {
                    case 'String':
                    typeSpecificData.maxLength = field.maxLength || 100;
                      break;
                    case 'Integer':
                      typeSpecificData.minValue = field.minValue || 0;
                      typeSpecificData.maxValue = field.maxValue || 2147483647;
                      break;
                    case 'Decimal':
                      typeSpecificData.precision = field.precision || 2;
                      typeSpecificData.minValue = field.minValue || -100000000000;
                      typeSpecificData.maxValue = field.maxValue || 100000000000;
                      break;
                    case 'DateTime':
                      typeSpecificData.format = field.format || 'DateOnly';
                      break;
                    case 'Boolean':
                      typeSpecificData.trueLabel = field.trueLabel || 'Yes';
                      typeSpecificData.falseLabel = field.falseLabel || 'No';
                      break;
                    case 'Picklist':
                      typeSpecificData.options = field.options || [];
                      break;
                  }

                  await dataverseSchemaService.createField(fullSchemaName, {
                    schemaName: fullFieldName,
                    displayName: field.displayName,
                    type: field.type,
                    required: field.required || false,
                    typeSpecificData
                  });

                  addProgress(`  [SUCCESS] Created field: ${field.displayName}`, 'success');
                } catch (err) {
                  addProgress(`  [ERROR] Failed to create field ${field.schemaName}: ${err.message}`, 'error');
                }
              }
            }
          } catch (err) {
            addProgress(`[ERROR] Failed to create table ${table.schemaName}: ${err.message}`, 'error');
          }
        }
      }

      // Publish all changes (CRITICAL!)
      addProgress('Publishing all changes to Dataverse...', 'info');
      try {
        await dataverseSchemaService.publishChanges(); // Publish all
        addProgress('Changes published successfully!', 'success');
      } catch (publishErr) {
        addProgress(`Warning: Publish may have failed: ${publishErr.message}`, 'error');
      }

      addProgress('Import complete!', 'success');
      
      // Refresh data after import
      setTimeout(() => {
        handleLoadClick();
      }, 2000);

    } catch (err) {
      setError(`Import failed: ${err.message}`);
      addProgress(`[ERROR] Import failed: ${err.message}`, 'error');
    } finally {
      setIsImporting(false);
    }
  };

  /**
   * Load all choice fields from Dataverse (EXACT COPY of ChoiceFieldsManager.jsx pattern)
   */
  const loadChoiceFields = async () => {
    setLoading(true);
    setError(null);

    try {
      if (typeof Xrm === 'undefined' || !Xrm.WebApi) {
        throw new Error('Xrm.WebApi not available. Are you running in Dataverse?');
      }

      console.log('[DEBUG] Loading choice fields from Dataverse...');

      // Get the base WebAPI URL (EXACT SAME as ChoiceFieldsManager.jsx lines 203-213)
      const context = window.Xrm?.Utility?.getGlobalContext?.() || parent.Xrm?.Utility?.getGlobalContext?.();
      const webApiUrl = context ? context.getClientUrl() + '/api/data/v9.2' : window.location.origin + '/api/data/v9.2';

      // EXACT SAME URL as ChoiceFieldsManager.jsx line 221
      const globalOptionSetsUrl = `/GlobalOptionSetDefinitions?$select=Name,DisplayName&$orderby=DisplayName/UserLocalizedLabel/Label`;

      console.log('[LINK] Fetching:', webApiUrl + globalOptionSetsUrl);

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

      console.log('[DATA] Received data:', data);

      // Filter to only sk_ choice fields (same as ChoiceFieldsManager.jsx lines 240-249)
      if (data.value && data.value.length > 0) {
        for (const optionSet of data.value) {
          if (optionSet.Name && optionSet.Name.startsWith(config.prefix)) {
            const displayName = optionSet.DisplayName?.UserLocalizedLabel?.Label || optionSet.Name;

            // Now load the options for this choice field (same as ChoiceFieldsManager.jsx lines 272-273)
            const globalOptionSetUrl = `/GlobalOptionSetDefinitions(Name='${optionSet.Name}')`;

            try {
              const optionsResponse = await fetch(webApiUrl + globalOptionSetUrl, {
                headers: {
                  'OData-MaxVersion': '4.0',
                  'OData-Version': '4.0',
                  'Accept': 'application/json',
                  'Content-Type': 'application/json'
                }
              });

              if (optionsResponse.ok) {
                const optionSetData = await optionsResponse.json();
                const options = [];

                // Extract options (same as ChoiceFieldsManager.jsx lines 291-294)
                if (optionSetData.Options && optionSetData.Options.length > 0) {
                  optionSetData.Options.forEach(option => {
                    options.push({
                      value: option.Value,
                      label: option.Label.UserLocalizedLabel.Label
                    });
                  });
                }

                choiceFields[optionSet.Name] = {
                  logicalName: optionSet.Name,
                  displayName: displayName,
                  options: options
                };

                console.log(`[SUCCESS] Loaded ${options.length} options for ${optionSet.Name}`);
              }
            } catch (err) {
              console.warn(`[WARNING] Error loading options for ${optionSet.Name}:`, err.message);
            }
          }
        }

        console.log(`[SUCCESS] Found ${Object.keys(choiceFields).length} sk_ choice fields`);
        setChoicesData(choiceFields);
        setFilteredChoices(choiceFields);
      } else {
        console.warn('[WARNING] No global choice fields found');
        setChoicesData({});
        setFilteredChoices({});
      }

    } catch (err) {
      console.error('[ERROR] Error loading choice fields:', err);
      setError(err.message || 'Failed to load choice fields from Dataverse');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create a new choice field in Dataverse
   */
  const handleCreateChoiceField = async () => {
    if (!newChoiceName || !newChoiceDisplayName || newChoiceOptions.some(opt => !opt.label)) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await dataverseSchemaService.createChoiceField({
        name: newChoiceName.startsWith(config.prefix) ? newChoiceName : `${config.prefix}${newChoiceName}`,
        displayName: newChoiceDisplayName,
        description: newChoiceDescription || newChoiceDisplayName,
        options: newChoiceOptions
      });

      // Reset form
      setNewChoiceName('');
      setNewChoiceDisplayName('');
      setNewChoiceDescription('');
      setNewChoiceOptions([{ value: 126480000, label: '' }]);
      setShowCreateChoiceModal(false);

      // Reload data
      await loadChoiceFields();

      alert(`[SUCCESS] Choice field "${newChoiceDisplayName}" created successfully!`);
    } catch (err) {
      console.error('[ERROR] Error creating choice field:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Add a new option row to the choice field form
   */
  const handleAddOption = () => {
    const lastValue = newChoiceOptions[newChoiceOptions.length - 1].value;
    setNewChoiceOptions([...newChoiceOptions, { value: lastValue + 1, label: '' }]);
  };

  /**
   * Remove an option from the choice field form
   */
  const handleRemoveOption = (index) => {
    if (newChoiceOptions.length > 1) {
      setNewChoiceOptions(newChoiceOptions.filter((_, i) => i !== index));
    }
  };

  /**
   * Update option value
   */
  const handleUpdateOptionValue = (index, value) => {
    const updated = [...newChoiceOptions];
    updated[index].value = parseInt(value, 10) || 0;
    setNewChoiceOptions(updated);
  };

  /**
   * Update option label
   */
  const handleUpdateOptionLabel = (index, label) => {
    const updated = [...newChoiceOptions];
    updated[index].label = label;
    setNewChoiceOptions(updated);
  };

  /**
   * Open edit modal for a choice field
   */
  const handleOpenEditChoiceModal = (choiceField) => {
    setSelectedChoiceField(choiceField);
    setEditingOptions([...choiceField.options]);
    setShowEditChoiceModal(true);
  };

  /**
   * Add option to editing list
   */
  const handleAddEditOption = () => {
    const lastValue = editingOptions[editingOptions.length - 1].value;
    setEditingOptions([...editingOptions, { value: lastValue + 1, label: '' }]);
  };

  /**
   * Update editing option value
   */
  const handleUpdateEditOptionValue = (index, value) => {
    const updated = [...editingOptions];
    updated[index].value = parseInt(value, 10) || 0;
    setEditingOptions(updated);
  };

  /**
   * Update editing option label
   */
  const handleUpdateEditOptionLabel = (index, label) => {
    const updated = [...editingOptions];
    updated[index].label = label;
    setEditingOptions(updated);
  };

  /**
   * Remove editing option
   */
  const handleRemoveEditOption = (index) => {
    if (editingOptions.length > 1) {
      setEditingOptions(editingOptions.filter((_, i) => i !== index));
    }
  };

  /**
   * Save edited choice field (add new options)
   */
  const handleSaveEditedChoiceField = async () => {
    setLoading(true);
    setError(null);

    try {
      const existingValues = selectedChoiceField.options.map(opt => opt.value);
      const newOptions = editingOptions.filter(opt => !existingValues.includes(opt.value) && opt.label.trim());
      const updatedOptions = editingOptions.filter(opt => {
        if (!existingValues.includes(opt.value)) return false;
        const existing = selectedChoiceField.options.find(o => o.value === opt.value);
        return existing && existing.label !== opt.label; // Only if label changed
      });

      // Add each new option
      for (const option of newOptions) {
        await dataverseSchemaService.addChoiceOption(
          selectedChoiceField.logicalName,
          option.value,
          option.label
        );
      }

      // Update labels for existing options that changed
      for (const option of updatedOptions) {
        await dataverseSchemaService.updateChoiceOption(
          selectedChoiceField.logicalName,
          option.value,
          option.label
        );
      }

      setShowEditChoiceModal(false);
      setSelectedChoiceField(null);
      setEditingOptions([]);

      // Reload data
      await loadChoiceFields();

      alert(`[SUCCESS] Choice field "${selectedChoiceField.displayName}" updated successfully!`);
    } catch (err) {
      console.error('[ERROR] Error updating choice field:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Delete an option from a choice field
   */
  const handleDeleteOption = async (value, label) => {
    if (!window.confirm(`[WARNING] PERMANENT DELETE\n\nThis will delete "${label}" (${value}) from ${selectedChoiceField.displayName}.\n\nExisting records will keep their data, but this option won't appear in dropdowns.\n\nContinue?`)) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Use the DeleteOptionValue action
      const webApiUrl = dataverseSchemaService.initialize();
      const response = await fetch(`${webApiUrl}/DeleteOptionValue`, {
        method: 'POST',
        headers: dataverseSchemaService.getHeaders(),
        body: JSON.stringify({
          OptionSetName: selectedChoiceField.logicalName,
          Value: parseInt(value)
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Delete failed: ${response.status} ${errorText}`);
      }

      // Remove from local state
      setEditingOptions(prev => prev.filter(opt => opt.value !== value));

      // Reload data to refresh
      await loadChoiceFields();

      alert(`[SUCCESS] Deleted "${label}" from ${selectedChoiceField.displayName}`);
    } catch (err) {
      console.error('[ERROR] Error deleting option:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Open delete confirmation modal
   */
  const handleOpenDeleteConfirm = (item, type) => {
    setItemToDelete({ item, type });
    setShowDeleteConfirmModal(true);
  };

  /**
   * Confirm delete action
   */
  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;

    setLoading(true);
    setError(null);

    try {
      const { item, type } = itemToDelete;

      switch (type) {
        case 'choice':
          await dataverseSchemaService.deleteChoiceField(item.logicalName);
          await loadChoiceFields();
          alert(`[SUCCESS] Choice field "${item.displayName}" deleted successfully!`);
          break;

        case 'table':
          await dataverseSchemaService.deleteEntity(item.logicalName);
          await loadTables();
          alert(`[SUCCESS] Table "${item.displayName}" deleted successfully!`);
          break;

        case 'field':
          await dataverseSchemaService.deleteField(item.entityLogicalName, item.logicalName);
          await loadFields();
          alert(`[SUCCESS] Field "${item.logicalName}" deleted successfully!`);
          break;

        default:
          break;
      }

      setShowDeleteConfirmModal(false);
      setItemToDelete(null);
    } catch (err) {
      console.error('[ERROR] Error deleting:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create a new table in Dataverse
   */
  const handleCreateTable = async () => {
    if (!newTableSchemaName || !newTableDisplayName) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fullSchemaName = newTableSchemaName.startsWith(config.prefix) ? newTableSchemaName : `${config.prefix}${newTableSchemaName}`;
      
      await dataverseSchemaService.createEntity({
        schemaName: fullSchemaName,
        displayName: newTableDisplayName,
        pluralName: newTablePluralName || newTableDisplayName + 's',
        description: newTableDescription || newTableDisplayName,
        ownershipType: newTableOwnershipType,
        primaryNameField: newTablePrimaryNameField,
        solutionUniqueName: newTableSolution
      });

      // Publish the new entity (CRITICAL!)
      await dataverseSchemaService.publishChanges(fullSchemaName.toLowerCase());

      // Reset form
      setNewTableSchemaName('');
      setNewTableDisplayName('');
      setNewTablePluralName('');
      setNewTableDescription('');
      setShowCreateTableModal(false);

      // Reload data
      await loadTables();

      alert(`Table "${newTableDisplayName}" created and published successfully!`);
    } catch (err) {
      console.error('[ERROR] Error creating table:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Load tables from Dataverse
   */
  const loadTables = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load metadata first
      await loadMetadata();
      
      // Load ALL tables dynamically (no prefix filter)
      const tables = await dataverseSchemaService.getAllEntities();
      setTablesData(tables);
      setFilteredTables(tables);
    } catch (err) {
      console.error('[ERROR] Error loading tables:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Load fields for selected table
   */
  const loadFields = async (tableName = selectedTableForFields) => {
    if (!tableName) {
      setFieldsData([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fields = await dataverseSchemaService.getEntityFields(tableName);
      setFieldsData(fields);
    } catch (err) {
      console.error('[ERROR] Error loading fields:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Load all relationships
   */
  const loadRelationships = async () => {
    setLoading(true);
    setError(null);

    try {
      const relationships = await dataverseSchemaService.getAllRelationships();
      setRelationshipsData(relationships);
    } catch (err) {
      console.error('[ERROR] Error loading relationships:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Add a new option row to the field form
   */
  const handleAddFieldOption = () => {
    const lastValue = newFieldOptions[newFieldOptions.length - 1].value;
    setNewFieldOptions([...newFieldOptions, { value: lastValue + 1, label: '' }]);
  };

  /**
   * Remove an option from the field form
   */
  const handleRemoveFieldOption = (index) => {
    if (newFieldOptions.length > 1) {
      setNewFieldOptions(newFieldOptions.filter((_, i) => i !== index));
    }
  };

  /**
   * Update field option value
   */
  const handleUpdateFieldOptionValue = (index, value) => {
    const updated = [...newFieldOptions];
    updated[index].value = parseInt(value, 10) || 0;
    setNewFieldOptions(updated);
  };

  /**
   * Update field option label
   */
  const handleUpdateFieldOptionLabel = (index, label) => {
    const updated = [...newFieldOptions];
    updated[index].label = label;
    setNewFieldOptions(updated);
  };

  /**
   * Create a new field on the selected table
   */
  const handleCreateField = async () => {
    if (!selectedTableForFields || !newFieldSchemaName || !newFieldDisplayName) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Build type-specific data
      const typeSpecificData = {};
      
      switch (newFieldType) {
        case 'String':
          typeSpecificData.maxLength = newFieldMaxLength;
          break;
        case 'Integer':
          typeSpecificData.minValue = newFieldMinValue;
          typeSpecificData.maxValue = newFieldMaxValue;
          break;
        case 'Decimal':
          typeSpecificData.precision = newFieldPrecision;
          typeSpecificData.minValue = newFieldMinValue;
          typeSpecificData.maxValue = newFieldMaxValue;
          break;
        case 'DateTime':
          typeSpecificData.format = newFieldFormat;
          break;
        case 'Boolean':
          typeSpecificData.trueLabel = newFieldTrueLabel;
          typeSpecificData.falseLabel = newFieldFalseLabel;
          break;
        case 'Picklist':
          typeSpecificData.options = newFieldOptions.filter(opt => opt.label.trim());
          break;
      }

      await dataverseSchemaService.createField(selectedTableForFields, {
        schemaName: newFieldSchemaName.startsWith(config.prefix) ? newFieldSchemaName : `${config.prefix}${newFieldSchemaName}`,
        displayName: newFieldDisplayName,
        type: newFieldType,
        required: newFieldRequired,
        typeSpecificData
      });

      // Publish the field changes (CRITICAL!)
      await dataverseSchemaService.publishChanges(selectedTableForFields.toLowerCase());

      // Reset form
      setNewFieldSchemaName('');
      setNewFieldDisplayName('');
      setNewFieldType('String');
      setNewFieldRequired(false);
      setNewFieldMaxLength(100);
      setNewFieldMinValue(0);
      setNewFieldMaxValue(2147483647);
      setNewFieldPrecision(2);
      setNewFieldTrueLabel('Yes');
      setNewFieldFalseLabel('No');
      setNewFieldFormat('DateOnly');
      setNewFieldOptions([{ value: 100000000, label: '' }]);
      setShowCreateFieldModal(false);

      // Reload data
      await loadFields();

      alert(`Field "${newFieldDisplayName}" created and published successfully!`);
    } catch (err) {
      console.error('[ERROR] Error creating field:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle load button click (loads data for active tab)
   */
  const handleLoadClick = () => {
    if (activeTab === 'editor') {
      switch (activeSubTab) {
      case 'choices':
        loadChoiceFields();
        break;
      case 'tables':
        loadTables();
        break;
      case 'fields':
        loadFields();
        break;
        case 'relationships':
          loadRelationships();
        break;
      }
    } else if (activeTab === 'bulk') {
      // Load all data for bulk operations
      loadChoiceFields();
      loadTables();
      loadFields();
      loadRelationships();
    }
  };

  /**
   * Handle import from project (ConfigEditor JSON)
   */
  const handleImportFromProject = async () => {
    // Create file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        setLoading(true);
        const text = await file.text();
        const schemaData = JSON.parse(text);

        // Validate schema format
        if (!schemaData.metadata || !schemaData.choiceFields || !schemaData.tables) {
          throw new Error('Invalid schema format. Expected ConfigEditor-compatible JSON.');
        }

        // Show comparison instead of direct import
        await compareSchemaWithDataverse(schemaData);
        
        console.log('✅ Schema imported successfully');
        // Note: Success modal will be shown by the comparison flow
      } catch (error) {
        console.error('❌ Import failed:', error);
        alert(`Import failed: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };
    input.click();
  };

  /**
   * Handle export to project (ConfigEditor-compatible JSON)
   */
  const handleExportToProject = async () => {
    try {
      setLoading(true);

      // Ensure we have current data
      if (!choicesData || !tablesData) {
        await loadChoiceFields();
        await loadTables();
      }
      
      // Load relationships if not already loaded
      if (!relationshipsData) {
        await loadRelationships();
      }

      // Filter data based on selected publisher and solution
      let filteredChoices = choicesData || {};
      let filteredTables = tablesData || [];
      let filteredRelationships = relationshipsData || [];

      // Apply publisher filter
      if (prefixFilter) {
        const cleanPrefix = prefixFilter.replace('_', '').toLowerCase();
        filteredChoices = Object.fromEntries(
          Object.entries(filteredChoices).filter(([name]) => 
            name.toLowerCase().startsWith(cleanPrefix)
          )
        );
        filteredTables = filteredTables.filter(table => 
          table.prefix && table.prefix.toLowerCase() === cleanPrefix
        );
        filteredRelationships = filteredRelationships.filter(rel => 
          (rel.schemaName && rel.schemaName.toLowerCase().startsWith(cleanPrefix)) ||
          (rel.referencedEntity && rel.referencedEntity.toLowerCase().startsWith(cleanPrefix)) ||
          (rel.referencingEntity && rel.referencingEntity.toLowerCase().startsWith(cleanPrefix))
        );
      }

      // Apply search filter if any
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filteredChoices = Object.fromEntries(
          Object.entries(filteredChoices).filter(([name, data]) =>
            name.toLowerCase().includes(term) ||
            data.displayName.toLowerCase().includes(term)
          )
        );
        filteredTables = filteredTables.filter(table =>
          (table.logicalName && table.logicalName.toLowerCase().includes(term)) ||
          (table.displayName && table.displayName.toLowerCase().includes(term)) ||
          (table.schemaName && table.schemaName.toLowerCase().includes(term))
        );
        filteredRelationships = filteredRelationships.filter(rel =>
          (rel.schemaName && rel.schemaName.toLowerCase().includes(term)) ||
          (rel.referencedEntity && rel.referencedEntity.toLowerCase().includes(term)) ||
          (rel.referencingEntity && rel.referencingEntity.toLowerCase().includes(term))
        );
      }

      // Load fields for filtered tables
      const allFields = [];
      for (const table of filteredTables) {
        try {
          const fields = await dataverseSchemaService.getEntityFields(table.logicalName);
          fields.forEach(field => {
            allFields.push({
              ...field,
              entityLogicalName: table.logicalName,
              entityDisplayName: table.displayName
            });
          });
        } catch (error) {
          console.warn(`Could not load fields for ${table.logicalName}:`, error.message);
        }
      }

      const schema = {
        metadata: {
          version: '1.0',
          timestamp: new Date().toISOString(),
          source: 'DataverseSchemaInspector',
          environment: 'dataverse',
          solution: solutionFilter || config.solutionName || 'Current Solution',
          publisher: prefixFilter || config.prefix || 'sk',
          projectName: config.appName || 'Dataverse Portal',
          filters: {
            searchTerm: searchTerm || '',
            prefixFilter: prefixFilter || '',
            solutionFilter: solutionFilter || '',
            publisherName: publishers.find(p => p.prefix === prefixFilter)?.friendlyName || prefixFilter || 'All Publishers',
            solutionName: solutions.find(s => s.uniquename === solutionFilter)?.friendlyName || solutionFilter || 'All Solutions'
          }
        },
        choiceFields: Object.entries(filteredChoices).map(([logicalName, data]) => ({
          logicalName,
          displayName: data.displayName,
          description: data.description || '',
          options: data.options || []
        })),
        tables: filteredTables.map(table => ({
          logicalName: table.logicalName,
          displayName: table.displayName,
          description: table.description || '',
          ownershipType: table.ownershipType || 'UserOwned',
          primaryNameField: table.primaryNameField || 'name',
          solutionUniqueName: solutionFilter || table.solutionUniqueName || '',
          // Include actual Dataverse fields for accurate comparison
          schemaName: table.schemaName,
          prefix: table.prefix,
          isCustom: table.isCustom,
          objectTypeCode: table.objectTypeCode,
          exists: table.exists
        })),
        fields: allFields.map(field => ({
          logicalName: field.logicalName,
          displayName: field.displayName,
          type: field.type,
          required: field.required,
          maxLength: field.maxLength,
          precision: field.precision,
          minValue: field.minValue,
          maxValue: field.maxValue,
          globalOptionSetName: field.globalOptionSetName, // ← ADD THIS!
          entityLogicalName: field.entityLogicalName,
          entityDisplayName: field.entityDisplayName
        })),
        relationships: filteredRelationships.map(rel => ({
          schemaName: rel.schemaName,
          referencedEntity: rel.referencedEntity,
          referencingEntity: rel.referencingEntity,
          referencedAttribute: rel.referencedAttribute,
          referencingAttribute: rel.referencingAttribute,
          type: rel.type
        }))
      };

      // Download as JSON
      const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dataverse-schema-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);

      console.log('✅ Schema exported successfully');
    } catch (error) {
      console.error('❌ Export failed:', error);
      alert(`Export failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Process choice fields import with conflict detection
   */
  const processChoiceFieldsImport = async (choiceFields) => {
    const results = { created: 0, updated: 0, skipped: 0, errors: 0 };
    
    for (const choiceField of choiceFields) {
      try {
        // Check if choice field already exists
        const existing = await dataverseSchemaService.getChoiceField(choiceField.logicalName);
        
        if (existing) {
          // TODO: Compare and update if different
          console.log(`⚠️ Choice field ${choiceField.logicalName} already exists - skipping`);
          results.skipped++;
        } else {
          await dataverseSchemaService.createChoiceField(choiceField);
          console.log(`✅ Created choice field: ${choiceField.logicalName}`);
          results.created++;
        }
      } catch (error) {
        console.error(`❌ Error with choice field ${choiceField.logicalName}:`, error);
        results.errors++;
      }
    }
    
    return results;
  };

  /**
   * Process choice fields based on comparison results (smart import)
   */
  const processChoiceFieldsFromComparison = async (choiceComparison) => {
    const results = { 
      created: 0, 
      updated: 0, 
      deleted: 0, 
      skipped: 0, 
      errors: 0,
      optionsAdded: 0,
      optionsUpdated: 0,
      optionsDeleted: 0
    };
    
    // Process items to create (entire choice field with all options)
    for (const choiceField of choiceComparison.toCreate) {
      try {
        await dataverseSchemaService.createChoiceField({
          name: choiceField.logicalName,
          displayName: choiceField.displayName,
          description: choiceField.description || '',
          options: choiceField.options
        });
        console.log(`✅ [CREATE] Created choice field: ${choiceField.logicalName} with ${choiceField.options?.length || 0} options`);
        results.created++;
      } catch (error) {
        console.error(`❌ [CREATE] Error creating choice field ${choiceField.logicalName}:`, error);
        results.errors++;
      }
    }
    
    // Process items to update (granular option-level changes)
    for (const updateItem of choiceComparison.toUpdate) {
      const { local, differences } = updateItem;
      const { optionsToAdd, optionsToUpdate, optionsToDelete } = differences;
      
      console.log(`[UPDATE] Processing ${local.logicalName}:`, {
        toAdd: optionsToAdd.length,
        toUpdate: optionsToUpdate.length,
        toDelete: optionsToDelete.length
      });
      
      let hasChanges = false;
      
      // Delete options FIRST (to avoid conflicts with value reuse)
      for (const option of optionsToDelete) {
        try {
          await dataverseSchemaService.deleteChoiceOption(
            local.logicalName,
            option.value
          );
          console.log(`✅ [DELETE OPTION] ${local.logicalName}: Deleted ${option.value} - "${option.label}"`);
          results.optionsDeleted++;
          hasChanges = true;
      } catch (error) {
          console.error(`❌ [DELETE OPTION] Error deleting option ${option.value} from ${local.logicalName}:`, error);
        results.errors++;
      }
    }
    
      // Update existing option labels
      for (const option of optionsToUpdate) {
        try {
          await dataverseSchemaService.updateChoiceOption(
            local.logicalName,
            option.value,
            option.newLabel
          );
          console.log(`✅ [UPDATE OPTION] ${local.logicalName}: Updated ${option.value} from "${option.oldLabel}" to "${option.newLabel}"`);
          results.optionsUpdated++;
          hasChanges = true;
        } catch (error) {
          console.error(`❌ [UPDATE OPTION] Error updating option ${option.value} in ${local.logicalName}:`, error);
          results.errors++;
        }
      }
      
      // Add new options LAST
      for (const option of optionsToAdd) {
        try {
          await dataverseSchemaService.addChoiceOption(
            local.logicalName,
            option.value,
            option.label
          );
          console.log(`✅ [ADD OPTION] ${local.logicalName}: Added ${option.value} - "${option.label}"`);
          results.optionsAdded++;
          hasChanges = true;
        } catch (error) {
          console.error(`❌ [ADD OPTION] Error adding option ${option.value} to ${local.logicalName}:`, error);
          results.errors++;
        }
      }
      
      // Mark choice field as updated if any option changes occurred
      if (hasChanges) {
        results.updated++;
      }
    }
    
    // Process items to delete (entire choice field)
    for (const choiceField of choiceComparison.toDelete) {
      try {
        await dataverseSchemaService.deleteChoiceField(choiceField.logicalName);
        console.log(`✅ [DELETE] Deleted choice field: ${choiceField.logicalName}`);
        results.deleted++;
      } catch (error) {
        console.error(`❌ [DELETE] Error deleting choice field ${choiceField.logicalName}:`, error);
        results.errors++;
      }
    }
    
    // Count unchanged items
    results.unchanged = choiceComparison.unchanged.length;
    
    return results;
  };

  /**
   * Process tables import with conflict detection
   */
  const processTablesImport = async (tables) => {
    const results = { created: 0, updated: 0, skipped: 0, errors: 0 };
    
    for (const table of tables) {
      try {
        // Check if table already exists
        const exists = await dataverseSchemaService.entityExists({
          schemaName: table.logicalName,
          logicalName: table.logicalName
        });
        
        if (exists) {
          console.log(`⚠️ Table ${table.logicalName} already exists - skipping`);
          results.skipped++;
        } else {
          await dataverseSchemaService.createEntity(table);
          console.log(`✅ Created table: ${table.logicalName}`);
          results.created++;
        }
      } catch (error) {
        console.error(`❌ Error with table ${table.logicalName}:`, error);
        results.errors++;
      }
    }
    
    return results;
  };

  /**
   * Process tables based on comparison results (smart import)
   * Creates tables and their fields in sequence
   */
  const processTablesFromComparison = async (tableComparison) => {
    const results = { 
      created: 0, 
      updated: 0, 
      deleted: 0, 
      skipped: 0, 
      errors: 0,
      fieldsCreated: 0,
      fieldsErrors: 0
    };
    
    // Process items to create (with fields)
    for (const table of tableComparison.toCreate) {
      try {
        // Create the table
        await dataverseSchemaService.createEntity(table);
        console.log(`✅ [CREATE] Created table: ${table.logicalName}`);
        results.created++;
        
        // Wait for table to be available before adding fields
        const isReady = await dataverseSchemaService.waitForEntityCreation(table.logicalName, 30000, 1000);
        
        if (!isReady) {
          console.error(`❌ [TIMEOUT] Table ${table.logicalName} not available after 30s, skipping fields`);
          continue;
        }
        
        // Now add fields for this table
        if (table.fields && table.fields.length > 0) {
          console.log(`[FIELDS] Adding ${table.fields.length} fields to ${table.logicalName}...`);
          
          for (const field of table.fields) {
            try {
              await dataverseSchemaService.createField(table.logicalName, field);
              console.log(`  ✅ Created field: ${table.logicalName}.${field.schemaName}`);
              results.fieldsCreated++;
            } catch (fieldError) {
              console.error(`  ❌ Failed to create field ${table.logicalName}.${field.schemaName}:`, fieldError);
              results.fieldsErrors++;
            }
          }
        }
        
      } catch (error) {
        console.error(`❌ [CREATE] Error creating table ${table.logicalName}:`, error);
        results.errors++;
      }
    }
    
    // Process items to update
    for (const updateItem of tableComparison.toUpdate) {
      try {
        await dataverseSchemaService.updateEntity(updateItem.local);
        console.log(`✅ [UPDATE] Updated table: ${updateItem.local.logicalName}`);
        results.updated++;
      } catch (error) {
        console.error(`❌ [UPDATE] Error updating table ${updateItem.local.logicalName}:`, error);
        results.errors++;
      }
    }
    
    // Process items to delete (if any)
    for (const table of tableComparison.toDelete) {
      try {
        await dataverseSchemaService.deleteEntity(table.logicalName);
        console.log(`✅ [DELETE] Deleted table: ${table.logicalName}`);
        results.deleted++;
      } catch (error) {
        console.error(`❌ [DELETE] Error deleting table ${table.logicalName}:`, error);
        results.errors++;
      }
    }
    
    // Count unchanged items
    results.unchanged = tableComparison.unchanged.length;
    
    return results;
  };

  /**
   * Process fields import with dependency resolution
   */
  const processFieldsImport = async (fields) => {
    const results = { created: 0, updated: 0, skipped: 0, errors: 0 };
    
    // Group fields by entity
    const fieldsByEntity = {};
    fields.forEach(field => {
      if (!fieldsByEntity[field.entityLogicalName]) {
        fieldsByEntity[field.entityLogicalName] = [];
      }
      fieldsByEntity[field.entityLogicalName].push(field);
    });
    
    // Process each entity's fields
    for (const [entityLogicalName, entityFields] of Object.entries(fieldsByEntity)) {
      console.log(`🔄 Processing ${entityFields.length} fields for ${entityLogicalName}...`);
      
      for (const field of entityFields) {
        try {
          // Check if field already exists
          const exists = await dataverseSchemaService.attributeExists(entityLogicalName, field.logicalName);
          
          if (exists) {
            console.log(`⚠️ Field ${entityLogicalName}.${field.logicalName} already exists - skipping`);
            results.skipped++;
          } else {
            await dataverseSchemaService.createField(entityLogicalName, field);
            console.log(`✅ Created field: ${entityLogicalName}.${field.logicalName}`);
            results.created++;
          }
        } catch (error) {
          console.error(`❌ Error with field ${entityLogicalName}.${field.logicalName}:`, error);
          results.errors++;
        }
      }
    }
    
    return results;
  };

  /**
   * Process relationships import (placeholder)
   */
  const processRelationshipsImport = async (relationships) => {
    const results = { created: 0, updated: 0, skipped: 0, errors: 0 };
    
    console.log(`🔄 Processing ${relationships.length} relationships...`);
    console.log('⚠️ Relationship creation not yet implemented');
    
    return results;
  };

  /**
   * Process fields based on comparison results (smart import)
   */
  const processFieldsFromComparison = async (fieldComparison) => {
    const results = { created: 0, updated: 0, deleted: 0, skipped: 0, errors: 0 };
    
    // Group fields by entity to handle table creation dependencies
    const fieldsByEntity = new Map();
    fieldComparison.toCreate.forEach(field => {
      if (!fieldsByEntity.has(field.entityLogicalName)) {
        fieldsByEntity.set(field.entityLogicalName, []);
      }
      fieldsByEntity.get(field.entityLogicalName).push(field);
    });
    
    // Process fields for each entity
    for (const [entityLogicalName, fields] of fieldsByEntity) {
      try {
        // Check if table exists, if not wait for it to be created
        let tableExists = false;
        let attempts = 0;
        const maxAttempts = 30; // 30 seconds max wait
        
        while (!tableExists && attempts < maxAttempts) {
          try {
            const entityFields = await dataverseSchemaService.getEntityFields(entityLogicalName);
            // Check if we got actual fields back (not empty array from non-existent table)
            if (entityFields && entityFields.length > 0) {
              tableExists = true;
              console.log(`✅ [TABLE CHECK] Table ${entityLogicalName} exists, proceeding with fields`);
            } else {
              throw new Error('Table does not exist or has no fields');
            }
          } catch (error) {
            attempts++;
            console.log(`⏳ [TABLE CHECK] Table ${entityLogicalName} not ready yet, waiting... (attempt ${attempts}/${maxAttempts})`);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
          }
        }
        
        if (!tableExists) {
          console.error(`❌ [TABLE CHECK] Table ${entityLogicalName} was not created within ${maxAttempts} seconds, skipping fields`);
          results.errors += fields.length;
          continue;
        }
        
        // Now create fields for this entity
        for (const field of fields) {
          try {
            // Map field data to the format expected by createField
            const fieldData = {
              logicalName: field.logicalName,
              schemaName: field.logicalName,
              displayName: field.displayName,
              description: field.description || field.displayName,
              required: field.required,
              type: field.type,
              globalOptionSetName: field.globalOptionSetName, // ← ADD THIS!
              typeSpecificData: {
                maxLength: field.maxLength,
                precision: field.precision,
                minValue: field.minValue,
                maxValue: field.maxValue,
                globalOptionSetName: field.globalOptionSetName // ← AND THIS!
              }
            };
            
            await dataverseSchemaService.createField(field.entityLogicalName, fieldData);
            console.log(`✅ [CREATE] Created field: ${field.entityLogicalName}.${field.logicalName}`);
            results.created++;
          } catch (error) {
            console.error(`❌ [CREATE] Error creating field ${field.entityLogicalName}.${field.logicalName}:`, error);
            results.errors++;
          }
        }
      } catch (error) {
        console.error(`❌ [ENTITY] Error processing entity ${entityLogicalName}:`, error);
        results.errors += fields.length;
      }
    }
    
    // Process items to update
    for (const updateItem of fieldComparison.toUpdate) {
      try {
        await dataverseSchemaService.updateField(updateItem.local.entityLogicalName, updateItem.local);
        console.log(`✅ [UPDATE] Updated field: ${updateItem.local.entityLogicalName}.${updateItem.local.logicalName}`);
        results.updated++;
      } catch (error) {
        console.error(`❌ [UPDATE] Error updating field ${updateItem.local.entityLogicalName}.${updateItem.local.logicalName}:`, error);
        results.errors++;
      }
    }
    
    // Process items to delete (if any)
    for (const field of fieldComparison.toDelete) {
      try {
        await dataverseSchemaService.deleteField(field.entityLogicalName, field.logicalName);
        console.log(`✅ [DELETE] Deleted field: ${field.entityLogicalName}.${field.logicalName}`);
        results.deleted = (results.deleted || 0) + 1;
      } catch (error) {
        console.error(`❌ [DELETE] Error deleting field ${field.entityLogicalName}.${field.logicalName}:`, error);
        results.errors++;
      }
    }
    
    // Count unchanged items
    results.unchanged = fieldComparison.unchanged.length;
    
    return results;
  };

  /**
   * Process relationships based on comparison results (smart import)
   */
  const processRelationshipsFromComparison = async (relationshipComparison) => {
    const results = { created: 0, updated: 0, deleted: 0, skipped: 0, errors: 0 };
    
    // Process items to create
    for (const relationship of relationshipComparison.toCreate) {
      try {
        await dataverseSchemaService.createRelationship(relationship);
        console.log(`✅ [CREATE] Created relationship: ${relationship.schemaName}`);
        results.created++;
      } catch (error) {
        console.error(`❌ [CREATE] Error creating relationship ${relationship.schemaName}:`, error);
        results.errors++;
      }
    }
    
    // Process items to update
    for (const updateItem of relationshipComparison.toUpdate) {
      try {
        await dataverseSchemaService.updateRelationship(updateItem.local);
        console.log(`✅ [UPDATE] Updated relationship: ${updateItem.local.schemaName}`);
        results.updated++;
      } catch (error) {
        console.error(`❌ [UPDATE] Error updating relationship ${updateItem.local.schemaName}:`, error);
        results.errors++;
      }
    }
    
    // Process items to delete (if any)
    for (const relationship of relationshipComparison.toDelete) {
      try {
        await dataverseSchemaService.deleteRelationship(relationship.schemaName);
        console.log(`✅ [DELETE] Deleted relationship: ${relationship.schemaName}`);
        results.deleted = (results.deleted || 0) + 1;
      } catch (error) {
        console.error(`❌ [DELETE] Error deleting relationship ${relationship.schemaName}:`, error);
        results.errors++;
      }
    }
    
    // Count unchanged items
    results.unchanged = relationshipComparison.unchanged.length;
    
    return results;
  };

  /**
   * Compare local schema with Dataverse and show differences
   */
  const compareSchemaWithDataverse = async (schemaData) => {
    try {
      setLoading(true);
      console.log('[COMPARE] Starting schema comparison...');

      // Extract filters from the imported schema
      const exportFilters = schemaData.metadata?.filters || {};
      console.log('[COMPARE] Using export filters:', exportFilters);

      // Get current Dataverse state with the same filters applied
      const currentChoices = await dataverseSchemaService.getAllChoiceFields();
      const currentTables = await dataverseSchemaService.getAllEntities();
      const currentRelationships = await dataverseSchemaService.getAllRelationships();

      // Apply the same filters that were used during export
      let filteredCurrentChoices = currentChoices;
      let filteredCurrentTables = currentTables;
      let filteredCurrentRelationships = currentRelationships;

      // Apply publisher filter
      if (exportFilters.prefixFilter) {
        const cleanPrefix = exportFilters.prefixFilter.replace('_', '').toLowerCase();
        filteredCurrentChoices = Object.fromEntries(
          Object.entries(filteredCurrentChoices).filter(([name]) => 
            name.toLowerCase().startsWith(cleanPrefix)
          )
        );
        filteredCurrentTables = filteredCurrentTables.filter(table => 
          table.prefix && table.prefix.toLowerCase() === cleanPrefix
        );
        filteredCurrentRelationships = filteredCurrentRelationships.filter(rel => 
          (rel.schemaName && rel.schemaName.toLowerCase().startsWith(cleanPrefix)) ||
          (rel.referencedEntity && rel.referencedEntity.toLowerCase().startsWith(cleanPrefix)) ||
          (rel.referencingEntity && rel.referencingEntity.toLowerCase().startsWith(cleanPrefix))
        );
      }

      // Apply search filter
      if (exportFilters.searchTerm) {
        const term = exportFilters.searchTerm.toLowerCase();
        filteredCurrentChoices = Object.fromEntries(
          Object.entries(filteredCurrentChoices).filter(([name, data]) =>
            name.toLowerCase().includes(term) ||
            data.displayName.toLowerCase().includes(term)
          )
        );
        filteredCurrentTables = filteredCurrentTables.filter(table =>
          (table.logicalName && table.logicalName.toLowerCase().includes(term)) ||
          (table.displayName && table.displayName.toLowerCase().includes(term)) ||
          (table.schemaName && table.schemaName.toLowerCase().includes(term))
        );
        filteredCurrentRelationships = filteredCurrentRelationships.filter(rel =>
          (rel.schemaName && rel.schemaName.toLowerCase().includes(term)) ||
          (rel.referencedEntity && rel.referencedEntity.toLowerCase().includes(term)) ||
          (rel.referencingEntity && rel.referencingEntity.toLowerCase().includes(term))
        );
      }

      console.log('[COMPARE] Filtered Dataverse state:', {
        choices: Object.keys(filteredCurrentChoices).length,
        tables: filteredCurrentTables.length,
        relationships: filteredCurrentRelationships.length
      });

      // Compare each section using filtered data
      const comparison = {
        choiceFields: compareChoiceFields(schemaData.choiceFields || [], filteredCurrentChoices),
        tables: compareTables(schemaData.tables || [], filteredCurrentTables),
        fields: await compareFields(schemaData.fields || [], filteredCurrentTables),
        relationships: compareRelationships(schemaData.relationships || [], filteredCurrentRelationships),
        filters: exportFilters
      };

      console.log('[COMPARE] Comparison complete:', comparison);
      
      // Show comparison UI
      setShowComparisonModal(true);
      setComparisonData(comparison);
      setOriginalSchemaData(schemaData);
      
    } catch (error) {
      console.error('❌ [COMPARE] Error during comparison:', error);
      alert(`Comparison failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Compare choice fields between local and Dataverse
   */
  const compareChoiceFields = (localChoices, dataverseChoices) => {
    const comparison = {
      toCreate: [],
      toUpdate: [],
      toDelete: [],
      unchanged: []
    };

    // dataverseChoices is already an object with logicalName as keys
    console.log('[COMPARE] Choice fields comparison:', {
      localCount: localChoices.length,
      dataverseKeys: Object.keys(dataverseChoices),
      dataverseCount: Object.keys(dataverseChoices).length
    });

    // Check local choices
    localChoices.forEach(localChoice => {
      const dataverseChoice = dataverseChoices[localChoice.logicalName];
      
      if (!dataverseChoice) {
        console.log('[COMPARE] Choice field to create:', localChoice.logicalName);
        comparison.toCreate.push(localChoice);
      } else {
        // Build option maps using NUMERICAL VALUES as keys
        const localOptionsMap = new Map();
        const dataverseOptionsMap = new Map();
        
        (localChoice.options || []).forEach(opt => {
          localOptionsMap.set(opt.value, opt.label);
        });
        
        (dataverseChoice.options || []).forEach(opt => {
          dataverseOptionsMap.set(opt.value, opt.label);
        });
        
        // Calculate granular option-level differences
        const optionsToAdd = [];
        const optionsToUpdate = [];
        const optionsToDelete = [];
        
        // Check for ADD and UPDATE
        localOptionsMap.forEach((label, value) => {
          if (!dataverseOptionsMap.has(value)) {
            // New option (numerical value doesn't exist in Dataverse)
            optionsToAdd.push({ value, label });
          } else if (dataverseOptionsMap.get(value) !== label) {
            // Existing option with changed label
            optionsToUpdate.push({
              value,
              oldLabel: dataverseOptionsMap.get(value),
              newLabel: label
            });
          }
        });
        
        // Check for DELETE
        dataverseOptionsMap.forEach((label, value) => {
          if (!localOptionsMap.has(value)) {
            // Option exists in Dataverse but not in local JSON
            optionsToDelete.push({ value, label });
          }
        });
        
        // Determine if any changes exist
        const hasChanges = optionsToAdd.length > 0 || 
                          optionsToUpdate.length > 0 || 
                          optionsToDelete.length > 0;
        
        if (hasChanges) {
          console.log('[COMPARE] Choice field to update:', localChoice.logicalName, {
            toAdd: optionsToAdd,
            toUpdate: optionsToUpdate,
            toDelete: optionsToDelete
          });
          
                    comparison.toUpdate.push({
                      local: localChoice,
                      dataverse: dataverseChoice,
            differences: {
              optionsToAdd,
              optionsToUpdate,
              optionsToDelete
            }
                    });
                  } else {
                    console.log('[COMPARE] Choice field unchanged:', localChoice.logicalName);
                    comparison.unchanged.push(localChoice);
                  }
      }
    });

    // Check for deletions (dataverse has choices not in local)
    const localNames = new Set(localChoices.map(c => c.logicalName));
    Object.values(dataverseChoices).forEach(dataverseChoice => {
      if (!localNames.has(dataverseChoice.logicalName)) {
        console.log('[COMPARE] Choice field to delete:', dataverseChoice.logicalName);
        comparison.toDelete.push(dataverseChoice);
      }
    });

    return comparison;
  };

  /**
   * Compare tables between local and Dataverse
   */
  const compareTables = (localTables, dataverseTables) => {
    const comparison = {
      toCreate: [],
      toUpdate: [],
      toDelete: [],
      unchanged: []
    };

    console.log('[COMPARE] Tables comparison:', {
      localCount: localTables.length,
      dataverseCount: dataverseTables.length,
      localTables: localTables.map(t => t.logicalName),
      dataverseTables: dataverseTables.map(t => t.logicalName)
    });

    const dataverseMap = new Map();
    dataverseTables.forEach(table => {
      dataverseMap.set(table.logicalName, table);
    });

    localTables.forEach(localTable => {
      const dataverseTable = dataverseMap.get(localTable.logicalName);
      
      if (!dataverseTable) {
        console.log('[COMPARE] Table to create:', localTable.logicalName);
        comparison.toCreate.push(localTable);
      } else {
        // Compare properties that actually exist in Dataverse API response
        // Dataverse API only returns: LogicalName,SchemaName,DisplayName,IsCustomEntity,ObjectTypeCode
        const normalizeValue = (val) => val === undefined || val === null ? '' : String(val);
        
        const differences = {
          displayName: normalizeValue(localTable.displayName) !== normalizeValue(dataverseTable.displayName),
          schemaName: normalizeValue(localTable.schemaName) !== normalizeValue(dataverseTable.schemaName)
          // description and ownershipType are not available in Dataverse metadata
        };
        
        if (Object.values(differences).some(diff => diff)) {
          console.log('[COMPARE] Table to update:', localTable.logicalName, differences);
          comparison.toUpdate.push({
            local: localTable,
            dataverse: dataverseTable,
            differences
          });
        } else {
          console.log('[COMPARE] Table unchanged:', localTable.logicalName);
          comparison.unchanged.push(localTable);
        }
      }
    });

    const localNames = new Set(localTables.map(t => t.logicalName));
    dataverseTables.forEach(dataverseTable => {
      if (!localNames.has(dataverseTable.logicalName)) {
        console.log('[COMPARE] Table to delete:', dataverseTable.logicalName);
        comparison.toDelete.push(dataverseTable);
      }
    });

    return comparison;
  };

  /**
   * Compare fields between local and Dataverse
   */
  const compareFields = async (localFields, dataverseTables) => {
    const comparison = {
      toCreate: [],
      toUpdate: [],
      toDelete: [],
      unchanged: []
    };

    // Group local fields by entity
    const localFieldsByEntity = new Map();
    localFields.forEach(field => {
      if (!localFieldsByEntity.has(field.entityLogicalName)) {
        localFieldsByEntity.set(field.entityLogicalName, []);
      }
      localFieldsByEntity.get(field.entityLogicalName).push(field);
    });

    // Compare each entity's fields
    for (const [entityLogicalName, localEntityFields] of localFieldsByEntity) {
      try {
        const dataverseFields = await dataverseSchemaService.getEntityFields(entityLogicalName);
        const dataverseFieldsMap = new Map();
        
        dataverseFields.forEach(field => {
          dataverseFieldsMap.set(field.logicalName, field);
        });

        localEntityFields.forEach(localField => {
          const dataverseField = dataverseFieldsMap.get(localField.logicalName);
          
          if (!dataverseField) {
            comparison.toCreate.push(localField);
          } else {
            // Compare field properties
            const differences = {
              displayName: localField.displayName !== dataverseField.displayName,
              type: localField.type !== dataverseField.type,
              required: localField.required !== dataverseField.required,
              maxLength: localField.maxLength !== dataverseField.maxLength,
              precision: localField.precision !== dataverseField.precision,
              minValue: localField.minValue !== dataverseField.minValue,
              maxValue: localField.maxValue !== dataverseField.maxValue
            };
            
            if (Object.values(differences).some(diff => diff)) {
              comparison.toUpdate.push({
                local: localField,
                dataverse: dataverseField,
                differences
              });
            } else {
              comparison.unchanged.push(localField);
            }
          }
        });

        // Check for deletions
        const localFieldNames = new Set(localEntityFields.map(f => f.logicalName));
        dataverseFields.forEach(dataverseField => {
          if (!localFieldNames.has(dataverseField.logicalName)) {
            comparison.toDelete.push({
              ...dataverseField,
              entityLogicalName: entityLogicalName  // Add entity context for deletion
            });
          }
        });

      } catch (error) {
        console.warn(`Could not compare fields for ${entityLogicalName}:`, error);
      }
    }

    return comparison;
  };

  /**
   * Compare relationships between local and Dataverse
   */
  const compareRelationships = (localRelationships, dataverseRelationships) => {
    const comparison = {
      toCreate: [],
      toUpdate: [],
      toDelete: [],
      unchanged: []
    };

    const dataverseMap = new Map();
    dataverseRelationships.forEach(rel => {
      dataverseMap.set(rel.schemaName, rel);
    });

    localRelationships.forEach(localRel => {
      const dataverseRel = dataverseMap.get(localRel.schemaName);
      
      if (!dataverseRel) {
        comparison.toCreate.push(localRel);
      } else {
        // Compare relationship properties
        const differences = {
          referencedEntity: localRel.referencedEntity !== dataverseRel.referencedEntity,
          referencingEntity: localRel.referencingEntity !== dataverseRel.referencingEntity,
          referencedAttribute: localRel.referencedAttribute !== dataverseRel.referencedAttribute,
          referencingAttribute: localRel.referencingAttribute !== dataverseRel.referencingAttribute
        };
        
        if (Object.values(differences).some(diff => diff)) {
          comparison.toUpdate.push({
            local: localRel,
            dataverse: dataverseRel,
            differences
          });
        } else {
          comparison.unchanged.push(localRel);
        }
      }
    });

    const localNames = new Set(localRelationships.map(r => r.schemaName));
    dataverseRelationships.forEach(dataverseRel => {
      if (!localNames.has(dataverseRel.schemaName)) {
        comparison.toDelete.push(dataverseRel);
      }
    });

    return comparison;
  };

  /**
   * Process schema import with enhanced conflict detection and resolution
   */
  const processSchemaImport = async (schemaData) => {
    try {
      setLoading(true);
      console.log('[IMPORT] Starting comprehensive schema import...');

      // Validate schema format
      if (!schemaData.metadata || !schemaData.choiceFields || !schemaData.tables || !schemaData.fields) {
        throw new Error('Invalid schema format. Missing required sections.');
      }

      console.log(`[IMPORT] Schema contains:
        - Choice Fields: ${schemaData.choiceFields.length}
        - Tables: ${schemaData.tables.length}
        - Fields: ${schemaData.fields.length}
        - Relationships: ${schemaData.relationships?.length || 0}`);

      // Declare results variables
      let choiceResults, tableResults, fieldResults, relationshipResults;
      
      // Use comparison data if available (smart import)
      if (comparisonData) {
        console.log('[IMPORT] Using comparison data for smart import...');
        
        // Step 1: Process Choice Fields based on comparison
        console.log('[IMPORT] Step 1: Processing Choice Fields...');
        choiceResults = await processChoiceFieldsFromComparison(comparisonData.choiceFields);
        
        // Step 2: Process Tables based on comparison
        console.log('[IMPORT] Step 2: Processing Tables...');
        tableResults = await processTablesFromComparison(comparisonData.tables);
        
        // Step 3: Process Fields based on comparison
        console.log('[IMPORT] Step 3: Processing Fields...');
        fieldResults = await processFieldsFromComparison(comparisonData.fields);
        
        // Step 4: Process Relationships based on comparison
        console.log('[IMPORT] Step 4: Processing Relationships...');
        relationshipResults = await processRelationshipsFromComparison(comparisonData.relationships);
        
        // Summary
        console.log('[IMPORT] Smart Import Summary:', {
          choiceFields: choiceResults,
          tables: tableResults,
          fields: fieldResults,
          relationships: relationshipResults
        });
      } else {
        // Fallback to old logic if no comparison data available
        console.log('[IMPORT] No comparison data available, using fallback logic...');
        
        // Step 1: Import Choice Fields (with conflict detection)
        console.log('[IMPORT] Step 1: Processing Choice Fields...');
        choiceResults = await processChoiceFieldsImport(schemaData.choiceFields);
        
        // Step 2: Import Tables (with conflict detection)
        console.log('[IMPORT] Step 2: Processing Tables...');
        tableResults = await processTablesImport(schemaData.tables);
        
        // Step 3: Import Fields (with dependency resolution)
        console.log('[IMPORT] Step 3: Processing Fields...');
        fieldResults = await processFieldsImport(schemaData.fields);
        
        // Step 4: Import Relationships (placeholder for now)
        console.log('[IMPORT] Step 4: Processing Relationships...');
        relationshipResults = await processRelationshipsImport(schemaData.relationships || []);
      }

      // Summary
      console.log('[IMPORT] Import Summary:', {
        choiceFields: choiceResults,
        tables: tableResults,
        fields: fieldResults,
        relationships: relationshipResults
      });

      // Refresh all data
      await handleLoadClick();
      
      // Show success modal with detailed results
      setShowImportSuccessModal(true);
      setImportResults({
        choiceFields: choiceResults,
        tables: tableResults,
        fields: fieldResults,
        relationships: relationshipResults
      });
        
    } catch (error) {
      console.error('❌ [IMPORT] Error during schema import:', error);
      alert(`Import failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };


  /**
   * Get current tab's data
   */
  const getCurrentData = () => {
    if (activeTab === 'editor') {
      switch (activeSubTab) {
      case 'choices':
        return choicesData;
      case 'tables':
        return tablesData;
      case 'fields':
        return fieldsData;
        case 'relationships':
          return relationshipsData;
      default:
        return null;
    }
    }
    return null;
  };

  /**
   * Count total choice fields
   */
  const getTotalChoiceFieldCount = () => {
    if (!choicesData) return 0;
    return Object.keys(choicesData).length;
  };

  const currentData = getCurrentData();
  const totalChoiceFields = getTotalChoiceFieldCount();

  return (
    <PageWrapper
      title="Dataverse Schema Manager"
      subtitle={`Create, edit, and delete entities, fields, and choice fields in Dataverse (Publisher: ${config.prefix})`}
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
        </svg>
      }
      badge={
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span>Schema Management: <strong>Active</strong></span>
        </div>
      }
      actions={
        <Flex gap="0.5rem">
          <Button
            onClick={handleGenerateTemplate}
            variant="secondary"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            }
          >
            Download Template
          </Button>
          <Button
            onClick={() => setShowImportModal(true)}
            variant="purple"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l4 4m0 0l-4 4m4-4H8" />
              </svg>
            }
          >
            Import JSON
          </Button>
          <Button
            onClick={handleLoadClick}
            disabled={loading}
            variant="primary"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            }
          >
            {loading ? 'Loading...' : 'Refresh'}
          </Button>
        </Flex>
      }
      maxWidth="7xl"
      contentPadding={true}
      className="bg-gray-50"
    >
      <div className="px-6 lg:px-8 py-6">
        {/* Main Tabs */}
        <Card className="mb-6">
          <div className="flex border-b border-gray-200">
            {[
              { 
                id: 'editor', 
                label: 'Schema Editor', 
                icon: (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                ),
                description: 'Interactive editing and development'
              },
              { 
                id: 'bulk', 
                label: 'Bulk Operations', 
                icon: (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                ),
                description: 'Deployment and environment sync'
              }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                <div className="text-left">
                  <div className="font-semibold">{tab.label}</div>
                  <div className="text-xs text-gray-500">{tab.description}</div>
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Schema Editor Sub-Tabs */}
        {activeTab === 'editor' && (
          <Card className="mb-6">
            <div className="flex border-b border-gray-200">
              {[
                { id: 'choices', label: 'Choice Fields', count: totalChoiceFields },
                { id: 'tables', label: 'Tables', count: filteredTables.length },
                { id: 'fields', label: 'Fields', count: 0 },
                { id: 'relationships', label: 'Relationships', count: 0 }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                    activeSubTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
            </div>
          </Card>
        )}

        {/* Filters and Search */}
        <Card className="mb-6">
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-4">Filters & Search</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search
                </label>
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, logical name, or schema..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Publisher Prefix
                </label>
                <select
                  value={prefixFilter}
                  onChange={(e) => setPrefixFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Publishers</option>
                  {publishers.map((publisher, index) => (
                    <option key={index} value={publisher.customizationprefix}>
                      {publisher.customizationprefix} - {publisher.friendlyname}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Solution
                </label>
                <select
                  value={solutionFilter}
                  onChange={(e) => setSolutionFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Solutions</option>
                  {solutions.map((solution, index) => (
                    <option key={index} value={solution.uniqueName}>
                      {solution.friendlyName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="mt-4 flex gap-2">
              <Button
                onClick={() => {
                  setSearchTerm('');
                  setPrefixFilter('');
                  setSolutionFilter('');
                  if (activeTab === 'tables') {
                    setFilteredTables(tablesData || []);
                  } else if (activeTab === 'choices') {
                    setFilteredChoices(choicesData || {});
                  }
                }}
                variant="secondary"
                size="sm"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </Card>

        {/* Error Display */}
        {error && (
          <Card className="mb-6 bg-red-50 border-red-200">
            <div className="text-red-800">
              <div className="flex items-center gap-2 font-semibold mb-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Error Loading Schema
              </div>
              <div className="text-sm">{error}</div>
              <div className="text-xs mt-2 text-red-600">
                Make sure you're running this in a Dataverse environment with the Xrm.WebApi available.
              </div>
            </div>
          </Card>
        )}

        {/* Loading State */}
        {loading && (
          <Card className="text-center py-12">
            <div className="flex justify-center mb-4">
              <svg className="w-16 h-16 text-blue-500 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div className="text-xl font-medium text-gray-700">Loading from Dataverse...</div>
            <div className="text-sm text-gray-500 mt-2">This may take a few seconds</div>
          </Card>
        )}

        {/* Schema Editor Tab Content */}
        {activeTab === 'editor' && (
          <div className="space-y-6">
            {/* Choices Sub-Tab Content */}
            {!loading && activeSubTab === 'choices' && filteredChoices && (
          <Card className="mb-6">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Choice Fields
              </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Manage global option sets that can be reused across tables
                  </p>
                </div>
              <Button
                onClick={() => setShowCreateChoiceModal(true)}
                variant="primary"
                  size="lg"
                  className="flex items-center gap-2 shadow-lg"
              >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create Choice Field
              </Button>
              </div>
              
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-600">
                    <span className="font-semibold text-gray-900">{Object.keys(filteredChoices).length}</span> of <span className="font-semibold text-gray-900">{totalChoiceFields}</span> total
                  </span>
                </div>
                <div className="text-gray-400">•</div>
                <div className="text-gray-600">
                  Global option sets for consistent data
                </div>
              </div>
            </div>

            {Object.keys(filteredChoices).length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📋</div>
                <div className="text-xl font-medium text-gray-700 mb-2">
                  No Choice Fields Found
                </div>
                <div className="text-sm text-gray-500 mb-6">
                  Create your first choice field to get started
                </div>
                <Button
                  onClick={() => setShowCreateChoiceModal(true)}
                  variant="primary"
                  size="lg"
                >
                  Create Your First Choice Field
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(filteredChoices).map(([fieldName, fieldData]) => (
                  <div key={fieldName} className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 hover:border-blue-300">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="font-mono text-sm font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-lg">
                          {fieldData.logicalName}
                        </div>
                            <div className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                              {fieldData.options.length} option{fieldData.options.length !== 1 ? 's' : ''}
                            </div>
                          </div>
                          <div className="text-lg font-semibold text-gray-900 mb-1">
                          {fieldData.displayName}
                        </div>
                          {fieldData.description && (
                            <div className="text-sm text-gray-600">
                              {fieldData.description}
                      </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleOpenEditChoiceModal(fieldData)}
                          variant="secondary"
                          size="sm"
                            className="flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                        </Button>
                        <Button
                          onClick={() => handleOpenDeleteConfirm(fieldData, 'choice')}
                          variant="danger"
                          size="sm"
                            className="flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                        </Button>
                      </div>
                    </div>

                      <details className="group">
                        <summary className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-800 select-none flex items-center gap-2 group-open:mb-4">
                          <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                          View all {fieldData.options.length} option{fieldData.options.length !== 1 ? 's' : ''}
                      </summary>
                        <div className="mt-4 pl-6 space-y-3 max-h-60 overflow-y-auto border-l-2 border-blue-100 bg-blue-50/30 rounded-r-lg p-4">
                        {fieldData.options.map((option, i) => (
                            <div key={i} className="flex items-center gap-4 text-sm bg-white rounded-lg p-3 shadow-sm">
                              <div className="font-mono text-xs text-gray-500 w-20 flex-shrink-0 text-center bg-gray-100 px-2 py-1 rounded">
                              {option.value}
                              </div>
                              <div className="text-gray-800 font-medium flex-1">{option.label}</div>
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                </div>
              ))}
            </div>
            )}

          </Card>
        )}

            {/* Tables Sub-Tab Content */}
            {!loading && activeSubTab === 'tables' && filteredTables && (
          <Card className="mb-6">
            <Flex justify="space-between" align="center" className="mb-4">
              <h3 className="text-lg font-semibold">
                Tables Discovered ({filteredTables.length} of {tablesData?.length || 0} total)
              </h3>
              <Button
                onClick={() => setShowCreateTableModal(true)}
                variant="primary"
                size="sm"
              >
                [ADD] Create New Table
              </Button>
            </Flex>

            <div className="space-y-3">
              {filteredTables.map((table, index) => (
                <div key={index} className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors">
                  <div className="p-4 hover:bg-gray-50">
                    <Flex justify="space-between" align="start">
                      <div className="flex-1">
                        <div className="font-mono text-sm font-medium text-purple-600">
                          {table.logicalName}
                        </div>
                        <div className="text-sm text-gray-700 mt-1 font-medium">
                          {table.displayName}
                        </div>
                        <div className="text-xs text-gray-500 mt-2 flex items-center gap-4">
                          <span className="font-mono">{table.schemaName}</span>
                          {table.prefix && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                              {table.prefix}
                            </span>
                          )}
                          <span className={`px-2 py-1 rounded text-xs ${
                            table.isCustom 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {table.isCustom ? 'Custom' : 'System'}
                          </span>
                          {table.objectTypeCode && (
                            <span className="text-gray-400">OTC: {table.objectTypeCode}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleOpenDeleteConfirm(table, 'table')}
                          variant="danger"
                          size="sm"
                        >
                          Delete
                        </Button>
                      </div>
                    </Flex>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

            {/* Fields Sub-Tab Content */}
            {!loading && activeSubTab === 'fields' && (
          <Card className="mb-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Table</label>
              <select
                value={selectedTableForFields}
                onChange={(e) => {
                  setSelectedTableForFields(e.target.value);
                  loadFields(e.target.value);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">-- Select a table --</option>
                {(filteredTables && filteredTables.length > 0) ? (
                  filteredTables.map((table) => (
                    <option key={table.logicalName} value={table.logicalName}>
                      {table.displayName} ({table.logicalName})
                    </option>
                  ))
                ) : tablesData && tablesData.length > 0 ? (
                  tablesData.map((table) => (
                    <option key={table.logicalName} value={table.logicalName}>
                      {table.displayName} ({table.logicalName})
                    </option>
                  ))
                ) : (
                  <option value="">No tables available</option>
                )}
              </select>
              {(!tablesData || tablesData.length === 0) && (
                <div className="text-xs text-gray-500 mt-1">
                  [TIP] Load Tables tab first to see all available tables
                </div>
              )}
            </div>

            {selectedTableForFields && fieldsData && (
              <>
                <Flex justify="space-between" align="center" className="mb-4">
                  <h3 className="text-lg font-semibold">
                    Fields in {selectedTableForFields} ({fieldsData.length} total)
                  </h3>
                  <Button
                    onClick={() => setShowCreateFieldModal(true)}
                    variant="primary"
                    size="sm"
                  >
                    Create New Field
                  </Button>
                </Flex>

                <div className="space-y-2">
                  {fieldsData.map((field, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors">
                      <div className="p-3 hover:bg-gray-50">
                        <Flex justify="space-between" align="start">
                          <div className="flex-1">
                            <div className="font-mono text-sm font-medium text-purple-600">
                              {field.logicalName}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-mono">
                                {field.type}
                              </span>
                              {field.formattedValue && (
                                <span className="text-xs text-gray-500">
                                  Sample: {String(field.formattedValue).substring(0, 50)}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => {
                                // TODO: Implement edit field functionality
                                console.log('Edit field:', field);
                                alert('Edit field functionality coming soon!');
                              }}
                              variant="secondary"
                              size="sm"
                            >
                              Edit
                            </Button>
                          <Button
                            onClick={() => handleOpenDeleteConfirm({ ...field, entityLogicalName: selectedTableForFields }, 'field')}
                            variant="danger"
                            size="sm"
                          >
                              Delete
                          </Button>
                          </div>
                        </Flex>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {!selectedTableForFields && (
              <div className="text-center py-12 text-gray-500">
                <div className="text-4xl mb-4">[CLIPBOARD]</div>
                <div className="text-lg font-medium">Select a table to view its fields</div>
              </div>
            )}
          </Card>
        )}

            {/* Relationships Sub-Tab Content */}
            {!loading && activeSubTab === 'relationships' && (
          <Card className="mb-6">
            <Flex justify="space-between" align="center" className="mb-4">
              <h3 className="text-lg font-semibold">
                Relationships Management
              </h3>
              <Button
                onClick={() => setShowCreateRelationshipModal(true)}
                variant="primary"
                size="sm"
              >
                Create New Relationship
              </Button>
            </Flex>

            {(filteredRelationships && filteredRelationships.length > 0) ? (
              <div className="space-y-4">
                {filteredRelationships.map((relationship, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {relationship.schemaName}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {relationship.referencedEntity} → {relationship.referencingEntity}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Type: {relationship.type}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            // TODO: Implement edit relationship
                            console.log('Edit relationship:', relationship);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            // TODO: Implement delete relationship
                            console.log('Delete relationship:', relationship);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <div className="text-4xl mb-4">🔗</div>
                <div className="text-lg font-medium">No Relationships Found</div>
                <div className="text-sm mt-2">
                  Create relationships between entities to establish data connections
                </div>
              </div>
            )}
          </Card>
        )}

          </div>
        )}

        {/* Bulk Operations Tab Content */}
        {activeTab === 'bulk' && (
          <div className="space-y-6">
            <Card className="mb-6">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Bulk Operations
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Import/export complete schema and sync with project configuration
                  </p>
                </div>
              </div>

              {/* Robust Global Choice Field Creation */}
              <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 mb-6">
                <h4 className="text-lg font-semibold text-blue-900 mb-2">
                  🚀 Robust Global Choice Field Creation
                </h4>
                <p className="text-sm text-blue-700 mb-4">
                  Test the new robust flow: Create local picklist → Bind to global choice → Publish
                </p>
                <div className="flex items-center space-x-4">
                  <Button
                    onClick={handleRobustGlobalChoiceFieldCreation}
                    variant="primary"
                    disabled={isCreatingRobustField}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isCreatingRobustField ? '⏳ Creating...' : '🧪 Test Robust Creation'}
                  </Button>
                  {robustCreationResult && (
                    <div className={`text-sm font-medium ${
                      robustCreationResult.success ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {robustCreationResult.message}
                    </div>
                  )}
                </div>
              </div>

              {/* Publisher and Solution Selection */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Export Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Publisher Prefix
                    </label>
                    <select
                      value={prefixFilter}
                      onChange={(e) => setPrefixFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">All Publishers</option>
                      {publishers.map((publisher, index) => (
                        <option key={index} value={publisher.customizationprefix}>
                          {publisher.customizationprefix} - {publisher.friendlyname}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Solution
                    </label>
                    <select
                      value={solutionFilter}
                      onChange={(e) => setSolutionFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">All Solutions</option>
                      {solutions.map((solution, index) => (
                        <option key={index} value={solution.uniqueName}>
                          {solution.friendlyName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Import from Project */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Import from Project</h4>
                      <p className="text-sm text-gray-600">Load schema from ConfigEditor JSON</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-4">
                    Import schema generated by the ConfigEditor to create/update Dataverse entities.
                  </p>
                  <Button
                    onClick={() => handleImportFromProject()}
                    variant="primary"
                    className="w-full"
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    }
                  >
                    Import Project Schema
                  </Button>
                </div>

                {/* Export to Project */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Export to Project</h4>
                      <p className="text-sm text-gray-600">Generate ConfigEditor-compatible JSON</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-4">
                    Export current Dataverse schema in ConfigEditor format for project sync.
                  </p>
                  <Button
                    onClick={() => handleExportToProject()}
                    variant="secondary"
                    className="w-full"
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    }
                  >
                    Export Dataverse Schema
                  </Button>
                </div>

                {/* Sync Dataverse */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Sync Dataverse</h4>
                      <p className="text-sm text-gray-600">Refresh from current environment</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-4">
                    Reload all schema data from Dataverse environment to ensure accuracy.
                  </p>
                  <Button
                    onClick={handleLoadClick}
                    disabled={loading}
                    variant="secondary"
                    className="w-full"
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    }
                  >
                    {loading ? 'Syncing...' : 'Sync from Dataverse'}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
          </div>
        )}

        {/* No Data State */}
        {!loading && !currentData && !error && (
          <Card>
            <div className="text-center py-12">
              <div className="text-6xl mb-4">[DEBUG]</div>
              <div className="text-xl font-medium text-gray-700 mb-2">
                Ready to Inspect Schema
              </div>
              <div className="text-sm text-gray-500">
                Click "Load from Dataverse" above to start
              </div>
            </div>
          </Card>
        )}

        {/* Create Choice Field Modal */}
        {showCreateChoiceModal && (
          <Modal
            isOpen={showCreateChoiceModal}
            onClose={() => setShowCreateChoiceModal(false)}
            title="Create New Choice Field"
            className="max-w-2xl"
          >
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-blue-900 mb-1">What are Choice Fields?</h4>
                    <p className="text-sm text-blue-700">
                      Choice fields are reusable option sets that can be used across multiple tables. 
                      They're perfect for standardized values like status, priority, or category lists.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={newChoiceDisplayName}
                  onChange={(e) => {
                    setNewChoiceDisplayName(e.target.value);
                    // Auto-generate logical name
                    const sanitized = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '');
                    setNewChoiceName(sanitized);
                  }}
                    placeholder="e.g., Priority Level"
                    className="text-lg"
                />
                  <div className="text-xs text-gray-500 mt-1">
                    This is what users will see in forms
                  </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Logical Name <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                    <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm font-mono text-gray-600 font-medium">
                    {config.prefix}
                  </span>
                  <Input
                    value={newChoiceName}
                    onChange={(e) => setNewChoiceName(e.target.value)}
                      placeholder="prioritylevel"
                      className="flex-1 font-mono"
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">
                    Will be created as: <span className="font-mono font-medium">{config.prefix}{newChoiceName || 'prioritylevel'}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newChoiceDescription}
                  onChange={(e) => setNewChoiceDescription(e.target.value)}
                  placeholder="Optional description of what this choice field represents..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={3}
                />
              </div>

              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Options <span className="text-red-500">*</span>
                  </label>
                    <div className="text-xs text-gray-500 mt-1">
                      Add the available choices for this field
                    </div>
                  </div>
                  <Button
                    onClick={handleAddOption}
                    variant="secondary"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Option
                  </Button>
                </div>

                <div className="space-y-3 max-h-60 overflow-y-auto bg-gray-50 rounded-lg p-4">
                  {newChoiceOptions.map((option, index) => (
                    <div key={index} className="flex items-center gap-3 bg-white rounded-lg p-3 shadow-sm border">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                      </div>
                      <Input
                        type="number"
                        value={option.value}
                        onChange={(e) => handleUpdateOptionValue(index, e.target.value)}
                        placeholder="126480000"
                        className="w-32 font-mono text-sm"
                      />
                      <Input
                        value={option.label}
                        onChange={(e) => handleUpdateOptionLabel(index, e.target.value)}
                        placeholder="Option Label"
                        className="flex-1"
                      />
                      {newChoiceOptions.length > 1 && (
                        <Button
                          onClick={() => handleRemoveOption(index)}
                          variant="danger"
                          size="sm"
                          className="flex items-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm flex items-start gap-3">
                  <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>{error}</div>
                </div>
              )}

              <Flex justify="end" gap={2} className="pt-4 border-t">
                <Button
                  onClick={() => setShowCreateChoiceModal(false)}
                  variant="secondary"
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateChoiceField}
                  variant="primary"
                  disabled={loading}
                >
                  {loading ? '⏳ Creating...' : '[SUCCESS] Create Choice Field'}
                </Button>
              </Flex>
            </div>
          </Modal>
        )}

        {/* Edit Choice Field Modal */}
        {showEditChoiceModal && selectedChoiceField && (
          <Modal
            isOpen={showEditChoiceModal}
            onClose={() => setShowEditChoiceModal(false)}
            title={`Edit Choice Field: ${selectedChoiceField.displayName}`}
          >
            <div className="space-y-4">
              <div className="p-3 bg-green-50 border border-green-200 rounded text-sm">
                <strong>✅ Full CRUD Available:</strong> You can add, edit, and delete options using Dataverse Web API.
              </div>

              <div className="border-t pt-4">
                <Flex justify="space-between" align="center" className="mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Options ({editingOptions.length} total)
                  </label>
                  <Button
                    onClick={handleAddEditOption}
                    variant="secondary"
                    size="sm"
                  >
                    [ADD] Add Option
                  </Button>
                </Flex>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {editingOptions.map((option, index) => {
                    const isExisting = selectedChoiceField.options.some(opt => opt.value === option.value);
                    return (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={option.value}
                          onChange={(e) => handleUpdateEditOptionValue(index, e.target.value)}
                          placeholder="126480000"
                          className="w-32"
                          disabled={isExisting}
                        />
                        <Input
                          value={option.label}
                          onChange={(e) => handleUpdateEditOptionLabel(index, e.target.value)}
                          placeholder="Option Label"
                          className="flex-1"
                        />
                        {isExisting ? (
                          <Flex gap={1}>
                            <Button
                              onClick={() => handleDeleteOption(option.value, option.label)}
                              variant="danger"
                              size="sm"
                              title="Delete this option from Dataverse"
                            >
                              Delete
                            </Button>
                          </Flex>
                        ) : (
                          <Button
                            onClick={() => handleRemoveEditOption(index)}
                            variant="danger"
                            size="sm"
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                  {error}
                </div>
              )}

              <Flex justify="end" gap={2} className="pt-4 border-t">
                <Button
                  onClick={() => setShowEditChoiceModal(false)}
                  variant="secondary"
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveEditedChoiceField}
                  variant="primary"
                  disabled={loading}
                >
                  {loading ? '⏳ Saving...' : '[SUCCESS] Save Changes'}
                </Button>
              </Flex>
            </div>
          </Modal>
        )}

        {/* Create Table Modal */}
        {showCreateTableModal && (
          <Modal
            isOpen={showCreateTableModal}
            onClose={() => setShowCreateTableModal(false)}
            title="Create New Table"
          >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name (Singular) <span className="text-red-500">*</span>
                </label>
                <Input
                  value={newTableDisplayName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewTableDisplayName(val);
                    // Auto-generate schema name
                    const sanitized = val.replace(/[^a-zA-Z0-9]/g, '');
                    setNewTableSchemaName(sanitized);
                    // Auto-generate plural
                    setNewTablePluralName(val + 's');
                  }}
                  placeholder="My Table"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Schema Name <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm font-mono text-gray-600">
                    {config.prefix}
                  </span>
                  <Input
                    value={newTableSchemaName}
                    onChange={(e) => setNewTableSchemaName(e.target.value)}
                    placeholder="MyTable"
                    className="flex-1"
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Will be created as: {config.prefix}{newTableSchemaName || 'MyTable'}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name (Plural)
                </label>
                <Input
                  value={newTablePluralName}
                  onChange={(e) => setNewTablePluralName(e.target.value)}
                  placeholder="My Tables"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Auto-generated: "{newTableDisplayName || 'My Table'}s"
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <Input
                  value={newTableDescription}
                  onChange={(e) => setNewTableDescription(e.target.value)}
                  placeholder="Optional description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ownership Type
                </label>
                <select
                  value={newTableOwnershipType}
                  onChange={(e) => setNewTableOwnershipType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="UserOwned">User Owned</option>
                  <option value="OrganizationOwned">Organization Owned</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Primary Name Field Schema
                </label>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm font-mono text-gray-600">
                    {config.prefix}
                  </span>
                  <Input
                    value={newTablePrimaryNameField}
                    onChange={(e) => setNewTablePrimaryNameField(e.target.value)}
                    placeholder="name"
                    className="flex-1"
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Will be created as: {config.prefix}{newTablePrimaryNameField || 'name'}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Solution
                </label>
                <select
                  value={newTableSolution}
                  onChange={(e) => setNewTableSolution(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Default">Default Solution</option>
                  {solutions.map((solution, index) => (
                    <option key={index} value={solution.uniqueName}>
                      {solution.friendlyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                <strong>Note:</strong> A primary name field will be created automatically with the specified schema.
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                  {error}
                </div>
              )}

              <Flex justify="end" gap={2} className="pt-4 border-t">
                <Button
                  onClick={() => setShowCreateTableModal(false)}
                  variant="secondary"
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateTable}
                  variant="primary"
                  disabled={loading}
                >
                  {loading ? '⏳ Creating...' : '[SUCCESS] Create Table'}
                </Button>
              </Flex>
            </div>
          </Modal>
        )}

        {/* Create Field Modal */}
        {showCreateFieldModal && (
          <Modal
            isOpen={showCreateFieldModal}
            onClose={() => setShowCreateFieldModal(false)}
            title={`Create New Field on ${selectedTableForFields}`}
          >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={newFieldDisplayName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewFieldDisplayName(val);
                    // Auto-generate schema name
                    const sanitized = val.toLowerCase().replace(/[^a-z0-9]/g, '');
                    setNewFieldSchemaName(sanitized);
                  }}
                  placeholder="My Field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Schema Name <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm font-mono text-gray-600">
                    {config.prefix}
                  </span>
                  <Input
                    value={newFieldSchemaName}
                    onChange={(e) => setNewFieldSchemaName(e.target.value)}
                    placeholder="myfield"
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Field Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={newFieldType}
                  onChange={(e) => {
                    setNewFieldType(e.target.value);
                    // Reset options when type changes
                    setNewFieldOptions([{ value: 100000000, label: '' }]);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="String">String (Text)</option>
                  <option value="Integer">Integer (Whole Number)</option>
                  <option value="Decimal">Decimal (Decimal Number)</option>
                  <option value="DateTime">DateTime (Date & Time)</option>
                  <option value="Boolean">Boolean (Yes/No)</option>
                  <option value="Picklist">Picklist (Choice)</option>
                </select>
              </div>

              {/* String field options */}
              {newFieldType === 'String' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Length</label>
                  <Input
                    type="number"
                    value={newFieldMaxLength}
                    onChange={(e) => setNewFieldMaxLength(parseInt(e.target.value, 10) || 100)}
                    placeholder="100"
                  />
                </div>
              )}

              {/* Integer field options */}
              {newFieldType === 'Integer' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Min Value</label>
                    <Input
                      type="number"
                      value={newFieldMinValue}
                      onChange={(e) => setNewFieldMinValue(parseInt(e.target.value, 10) || 0)}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Value</label>
                    <Input
                      type="number"
                      value={newFieldMaxValue}
                      onChange={(e) => setNewFieldMaxValue(parseInt(e.target.value, 10) || 2147483647)}
                      placeholder="2147483647"
                    />
                  </div>
                </div>
              )}

              {/* Decimal field options */}
              {newFieldType === 'Decimal' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Precision</label>
                    <Input
                      type="number"
                      value={newFieldPrecision}
                      onChange={(e) => setNewFieldPrecision(parseInt(e.target.value, 10) || 2)}
                      placeholder="2"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Min Value</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newFieldMinValue}
                        onChange={(e) => setNewFieldMinValue(parseFloat(e.target.value) || 0)}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Value</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newFieldMaxValue}
                        onChange={(e) => setNewFieldMaxValue(parseFloat(e.target.value) || 100000000000)}
                        placeholder="100000000000"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* DateTime field options */}
              {newFieldType === 'DateTime' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Format</label>
                  <select
                    value={newFieldFormat}
                    onChange={(e) => setNewFieldFormat(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="DateOnly">Date Only</option>
                    <option value="DateAndTime">Date and Time</option>
                  </select>
                </div>
              )}

              {/* Boolean field options */}
              {newFieldType === 'Boolean' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">True Label</label>
                    <Input
                      value={newFieldTrueLabel}
                      onChange={(e) => setNewFieldTrueLabel(e.target.value)}
                      placeholder="Yes"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">False Label</label>
                    <Input
                      value={newFieldFalseLabel}
                      onChange={(e) => setNewFieldFalseLabel(e.target.value)}
                      placeholder="No"
                    />
                  </div>
                </div>
              )}

              {/* Picklist field options */}
              {newFieldType === 'Picklist' && (
                <div>
                  <Flex justify="space-between" align="center" className="mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Options <span className="text-red-500">*</span>
                    </label>
                    <Button
                      onClick={handleAddFieldOption}
                      variant="secondary"
                      size="sm"
                    >
                      [ADD] Add Option
                    </Button>
                  </Flex>

                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {newFieldOptions.map((option, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={option.value}
                          onChange={(e) => handleUpdateFieldOptionValue(index, e.target.value)}
                          placeholder="100000000"
                          className="w-32"
                        />
                        <Input
                          value={option.label}
                          onChange={(e) => handleUpdateFieldOptionLabel(index, e.target.value)}
                          placeholder="Option Label"
                          className="flex-1"
                        />
                        {newFieldOptions.length > 1 && (
                          <Button
                            onClick={() => handleRemoveFieldOption(index)}
                            variant="danger"
                            size="sm"
                          >
                            [DELETE]
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newFieldRequired}
                    onChange={(e) => setNewFieldRequired(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">This field is required</span>
                </label>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                  {error}
                </div>
              )}

              <Flex justify="end" gap={2} className="pt-4 border-t">
                <Button
                  onClick={() => setShowCreateFieldModal(false)}
                  variant="secondary"
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateField}
                  variant="primary"
                  disabled={loading}
                >
                  {loading ? '⏳ Creating...' : '[SUCCESS] Create Field'}
                </Button>
              </Flex>
            </div>
          </Modal>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirmModal && itemToDelete && (
          <Modal
            isOpen={showDeleteConfirmModal}
            onClose={() => setShowDeleteConfirmModal(false)}
            title="Confirm Delete"
          >
            <div className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded">
                <div className="text-red-800 font-semibold mb-2">[WARNING] Warning: This action cannot be undone!</div>
                <div className="text-red-700 text-sm">
                  Are you sure you want to delete this {itemToDelete.type}?
                </div>
                <div className="mt-3 p-3 bg-white border border-red-200 rounded">
                  <div className="font-mono text-sm text-purple-600">
                    {itemToDelete.item.logicalName}
                  </div>
                  <div className="text-sm text-gray-700 mt-1">
                    {itemToDelete.item.displayName}
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                  {error}
                </div>
              )}

              <Flex justify="end" gap={2}>
                <Button
                  onClick={() => setShowDeleteConfirmModal(false)}
                  variant="secondary"
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmDelete}
                  variant="danger"
                  disabled={loading}
                >
                  {loading ? '⏳ Deleting...' : '[DELETE] Delete'}
                </Button>
              </Flex>
            </div>
          </Modal>
        )}

        {/* JSON Import Modal */}
        {showImportModal && (
          <Modal
            isOpen={showImportModal}
            onClose={() => {
              if (!isImporting) {
                setShowImportModal(false);
                setImportJson('');
                setImportProgress([]);
              }
            }}
            title="Import Schema from JSON"
            size="large"
          >
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded">
                <div className="text-blue-800 font-semibold mb-2">[CLIPBOARD] Instructions:</div>
                <ol className="text-blue-700 text-sm space-y-1 list-decimal list-inside">
                  <li>Click "Download Template" to get a sample JSON file</li>
                  <li>Edit the JSON to define your tables, fields, and choice fields</li>
                  <li>Paste the edited JSON below and click "Import"</li>
                  <li>Watch the progress log as entities are created</li>
                </ol>
              </div>

              {/* Solution Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Solution <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={importSolution}
                    onChange={(e) => {
                      const solution = e.target.value;
                      setImportSolution(solution);
                      localStorage.setItem('schemaInspector_importSolution', solution);
                      if (solution !== 'custom') {
                        setCustomSolutionName('');
                      }
                    }}
                    disabled={isImporting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select solution...</option>
                    <option value="LDC_Rejected">LDC_Rejected (from JSON)</option>
                    <option value="Default">Default Solution</option>
                    <option value="custom">Custom Solution Name</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Choose which solution to import entities into
                  </p>
                </div>
                
                {importSolution === 'custom' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Solution Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={customSolutionName}
                      onChange={(e) => setCustomSolutionName(e.target.value)}
                      disabled={isImporting}
                      placeholder="Enter solution name..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  JSON Schema <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={importJson}
                  onChange={(e) => {
                    setImportJson(e.target.value);
                    // Auto-detect solution from JSON
                    if (e.target.value.trim() && !importSolution) {
                      try {
                        const schema = JSON.parse(e.target.value);
                        if (schema.solution) {
                          setImportSolution('LDC_Rejected');
                          localStorage.setItem('schemaInspector_importSolution', 'LDC_Rejected');
                        }
                      } catch (err) {
                        // Ignore JSON parse errors during typing
                      }
                    }
                  }}
                  disabled={isImporting}
                  placeholder='Paste your JSON here...'
                  className="w-full h-64 px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Publisher prefix "{config.prefix}" will be automatically added to all logical names
                </div>
              </div>

              {/* Progress Log */}
              {importProgress.length > 0 && (
                <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-64 overflow-y-auto">
                  <div className="text-sm font-semibold text-gray-700 mb-2">[DATA] Import Progress:</div>
                  <div className="space-y-1">
                    {importProgress.map((log, idx) => (
                      <div
                        key={idx}
                        className={`text-xs font-mono ${
                          log.type === 'success'
                            ? 'text-green-700'
                            : log.type === 'error'
                            ? 'text-red-700'
                            : 'text-gray-600'
                        }`}
                      >
                        <span className="text-gray-400">[{log.time}]</span> {log.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                  {error}
                </div>
              )}

              <Flex justify="end" gap={2} className="pt-4 border-t">
                <Button
                  onClick={() => {
                    setShowImportModal(false);
                    setImportJson('');
                    setImportProgress([]);
                  }}
                  variant="secondary"
                  disabled={isImporting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleImportJson}
                  variant="primary"
                  disabled={isImporting || !importJson.trim() || !importSolution}
                >
                  {isImporting ? '⏳ Importing...' : '[INIT] Start Import'}
                </Button>
              </Flex>
            </div>
          </Modal>
        )}

        {/* Schema Comparison Modal */}
        {showComparisonModal && comparisonData && (
        <Modal
          isOpen={showComparisonModal}
          onClose={() => setShowComparisonModal(false)}
          title="Schema Comparison - Review Changes"
          size="full"
          className="w-[98vw] h-[98vh] max-w-none"
          overlayClassName="fullscreen-modal-overlay"
        >
            <div className="space-y-6 h-full overflow-y-auto">
              {/* Detailed Summary Statistics */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-2xl font-bold text-blue-900 mb-6">📊 Complete Change Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6 text-sm">
                  <div className="text-center bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-3xl font-bold text-green-600">{comparisonData.choiceFields.toCreate.length + comparisonData.tables.toCreate.length + comparisonData.fields.toCreate.length + (comparisonData.relationships?.toCreate?.length || 0)}</div>
                    <div className="text-gray-700 font-medium">To Create</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {comparisonData.choiceFields.toCreate.length} Choice Fields, {comparisonData.tables.toCreate.length} Tables, {comparisonData.fields.toCreate.length} Fields, {comparisonData.relationships?.toCreate?.length || 0} Relationships
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-3xl font-bold text-yellow-600">{comparisonData.choiceFields.toUpdate.length + comparisonData.tables.toUpdate.length + comparisonData.fields.toUpdate.length + (comparisonData.relationships?.toUpdate?.length || 0)}</div>
                    <div className="text-gray-700 font-medium">To Update</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {comparisonData.choiceFields.toUpdate.length} Choice Fields, {comparisonData.tables.toUpdate.length} Tables, {comparisonData.fields.toUpdate.length} Fields, {comparisonData.relationships?.toUpdate?.length || 0} Relationships
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-3xl font-bold text-red-600">{comparisonData.choiceFields.toDelete.length + comparisonData.tables.toDelete.length + comparisonData.fields.toDelete.length + (comparisonData.relationships?.toDelete?.length || 0)}</div>
                    <div className="text-gray-700 font-medium">To Delete</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {comparisonData.choiceFields.toDelete.length} Choice Fields, {comparisonData.tables.toDelete.length} Tables, {comparisonData.fields.toDelete.length} Fields, {comparisonData.relationships?.toDelete?.length || 0} Relationships
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-3xl font-bold text-gray-600">{comparisonData.choiceFields.unchanged.length + comparisonData.tables.unchanged.length + comparisonData.fields.unchanged.length + (comparisonData.relationships?.unchanged?.length || 0)}</div>
                    <div className="text-gray-700 font-medium">Unchanged</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {comparisonData.choiceFields.unchanged.length} Choice Fields, {comparisonData.tables.unchanged.length} Tables, {comparisonData.fields.unchanged.length} Fields, {comparisonData.relationships?.unchanged?.length || 0} Relationships
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-3xl font-bold text-purple-600">{comparisonData.choiceFields.toCreate.length + comparisonData.choiceFields.toUpdate.length + comparisonData.choiceFields.toDelete.length}</div>
                    <div className="text-gray-700 font-medium">Choice Fields</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Total Changes
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-3xl font-bold text-indigo-600">{comparisonData.tables.toCreate.length + comparisonData.tables.toUpdate.length + comparisonData.tables.toDelete.length}</div>
                    <div className="text-gray-700 font-medium">Tables</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Total Changes
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-3xl font-bold text-pink-600">{comparisonData.fields.toCreate.length + comparisonData.fields.toUpdate.length + comparisonData.fields.toDelete.length}</div>
                    <div className="text-gray-700 font-medium">Fields</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Total Changes
                    </div>
                  </div>
                  <div className="text-center bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-3xl font-bold text-orange-600">{(comparisonData.relationships?.toCreate?.length || 0) + (comparisonData.relationships?.toUpdate?.length || 0) + (comparisonData.relationships?.toDelete?.length || 0)}</div>
                    <div className="text-gray-700 font-medium">Relationships</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Total Changes
                    </div>
                  </div>
                </div>
              </div>

              {/* Debug Information - Show Raw Counts */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-yellow-900 mb-2">🔍 Debug: Raw Comparison Data</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="bg-white p-3 rounded border">
                    <div className="font-medium text-gray-700">Choice Fields</div>
                    <div className="text-xs text-gray-600">
                      Create: {comparisonData.choiceFields.toCreate.length}<br/>
                      Update: {comparisonData.choiceFields.toUpdate.length}<br/>
                      Delete: {comparisonData.choiceFields.toDelete.length}<br/>
                      Unchanged: {comparisonData.choiceFields.unchanged.length}
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border">
                    <div className="font-medium text-gray-700">Tables</div>
                    <div className="text-xs text-gray-600">
                      Create: {comparisonData.tables.toCreate.length}<br/>
                      Update: {comparisonData.tables.toUpdate.length}<br/>
                      Delete: {comparisonData.tables.toDelete.length}<br/>
                      Unchanged: {comparisonData.tables.unchanged.length}
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border">
                    <div className="font-medium text-gray-700">Fields</div>
                    <div className="text-xs text-gray-600">
                      Create: {comparisonData.fields.toCreate.length}<br/>
                      Update: {comparisonData.fields.toUpdate.length}<br/>
                      Delete: {comparisonData.fields.toDelete.length}<br/>
                      Unchanged: {comparisonData.fields.unchanged.length}
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border">
                    <div className="font-medium text-gray-700">Relationships</div>
                    <div className="text-xs text-gray-600">
                      Create: {comparisonData.relationships?.toCreate?.length || 0}<br/>
                      Update: {comparisonData.relationships?.toUpdate?.length || 0}<br/>
                      Delete: {comparisonData.relationships?.toDelete?.length || 0}<br/>
                      Unchanged: {comparisonData.relationships?.unchanged?.length || 0}
                    </div>
                  </div>
                </div>
                <div className="mt-3 text-xs text-yellow-700">
                  <strong>Total Changes:</strong> {(comparisonData.choiceFields.toCreate.length + comparisonData.tables.toCreate.length + comparisonData.fields.toCreate.length + comparisonData.relationships?.toCreate?.length || 0) + (comparisonData.choiceFields.toUpdate.length + comparisonData.tables.toUpdate.length + comparisonData.fields.toUpdate.length + comparisonData.relationships?.toUpdate?.length || 0) + (comparisonData.choiceFields.toDelete.length + comparisonData.tables.toDelete.length + comparisonData.fields.toDelete.length + comparisonData.relationships?.toDelete?.length || 0)} items
                </div>
              </div>

              {/* Filter Information */}
              {comparisonData.filters && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Export Filters Applied</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="font-medium text-gray-700">Publisher</div>
                      <div className="text-gray-600">{comparisonData.filters.publisherName || comparisonData.filters.prefixFilter || 'All Publishers'}</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-700">Solution</div>
                      <div className="text-gray-600">{comparisonData.filters.solutionName || comparisonData.filters.solutionFilter || 'All Solutions'}</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-700">Search Term</div>
                      <div className="text-gray-600">{comparisonData.filters.searchTerm || 'None'}</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-700">Prefix Filter</div>
                      <div className="text-gray-600">{comparisonData.filters.prefixFilter || 'None'}</div>
                    </div>
                  </div>
                </div>
              )}


              {/* Choice Fields Section */}
              <div className="border rounded-lg">
                <div className="bg-gray-50 px-4 py-3 border-b">
                  <h3 className="font-semibold text-gray-900">Choice Fields</h3>
                </div>
                <div className="p-4 space-y-6">
                  {/* Choice Fields Summary */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="grid grid-cols-4 gap-3 text-sm">
                      <div className="text-center">
                        <div className="text-xl font-bold text-green-600">{comparisonData.choiceFields.toCreate.length}</div>
                        <div className="text-gray-700 text-xs">Create</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-yellow-600">{comparisonData.choiceFields.toUpdate.length}</div>
                        <div className="text-gray-700 text-xs">Update</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-red-600">{comparisonData.choiceFields.toDelete.length}</div>
                        <div className="text-gray-700 text-xs">Delete</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-gray-600">{comparisonData.choiceFields.unchanged.length}</div>
                        <div className="text-gray-700 text-xs">Unchanged</div>
                      </div>
                    </div>
                  </div>

                  {comparisonData.choiceFields.toCreate.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-green-700 mb-2">🆕 To Create ({comparisonData.choiceFields.toCreate.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.choiceFields.toCreate.map((choice, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{choice.logicalName}</strong> - {choice.displayName}
                              </div>
                              <div className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                                New Choice Field
                              </div>
                            </div>
                            
                            {choice.description && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Description:</strong> {choice.description}
                              </div>
                            )}
                            
                            {choice.options && choice.options.length > 0 && (
                              <div className="mt-3">
                                <div className="font-medium text-gray-800 mb-2">Options ({choice.options.length}):</div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {choice.options.map((option, optIndex) => (
                                    <div key={optIndex} className="bg-white p-2 rounded border text-xs">
                                      <div className="font-medium text-gray-700">Value: {option.value}</div>
                                      <div className="text-gray-600">{option.label}</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {comparisonData.choiceFields.toUpdate.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-yellow-700 mb-2">🔄 To Update ({comparisonData.choiceFields.toUpdate.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.choiceFields.toUpdate.map((item, index) => {
                          const { optionsToAdd, optionsToUpdate, optionsToDelete } = item.differences;
                          const totalChanges = optionsToAdd.length + optionsToUpdate.length + optionsToDelete.length;
                          
                          return (
                          <div key={index} className="text-sm text-gray-700 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{item.local.logicalName}</strong> - {item.local.displayName}
                              </div>
                              <div className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                                  {totalChanges} option change{totalChanges !== 1 ? 's' : ''}
                              </div>
                            </div>
                            
                              <div className="space-y-3 mt-3">
                                {/* Options to ADD */}
                                {optionsToAdd.length > 0 && (
                                  <div className="bg-green-50 p-3 rounded border border-green-200">
                                    <div className="font-medium text-green-800 mb-2 flex items-center gap-2">
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                      </svg>
                                      Add {optionsToAdd.length} New Option{optionsToAdd.length !== 1 ? 's' : ''}
                                      </div>
                                    <div className="space-y-1">
                                      {optionsToAdd.map((opt, idx) => (
                                        <div key={idx} className="bg-white p-2 rounded border text-xs flex items-center justify-between">
                                          <span className="font-medium text-gray-700">Value: {opt.value}</span>
                                          <span className="text-green-700 bg-green-100 px-2 py-1 rounded">{opt.label}</span>
                                        </div>
                                      ))}
                                      </div>
                                    </div>
                                  )}
                                
                                {/* Options to UPDATE */}
                                {optionsToUpdate.length > 0 && (
                                  <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                                    <div className="font-medium text-yellow-800 mb-2 flex items-center gap-2">
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                      </svg>
                                      Update {optionsToUpdate.length} Label{optionsToUpdate.length !== 1 ? 's' : ''}
                                    </div>
                                    <div className="space-y-2">
                                      {optionsToUpdate.map((opt, idx) => (
                                        <div key={idx} className="bg-white p-2 rounded border text-xs">
                                          <div className="font-medium text-gray-700 mb-1">Value: {opt.value}</div>
                                          <div className="flex items-center gap-2">
                                            <span className="text-red-600">From:</span>
                                            <span className="bg-red-50 px-2 py-1 rounded text-red-800">{opt.oldLabel}</span>
                                                  </div>
                                                  <div className="flex items-center gap-2 mt-1">
                                            <span className="text-green-600">To:</span>
                                            <span className="bg-green-50 px-2 py-1 rounded text-green-800">{opt.newLabel}</span>
                                                  </div>
                                                </div>
                                      ))}
                                        </div>
                                    </div>
                                  )}
                                
                                {/* Options to DELETE */}
                                {optionsToDelete.length > 0 && (
                                  <div className="bg-red-50 p-3 rounded border border-red-200">
                                    <div className="font-medium text-red-800 mb-2 flex items-center gap-2">
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                      </svg>
                                      Delete {optionsToDelete.length} Option{optionsToDelete.length !== 1 ? 's' : ''}
                                    </div>
                                    <div className="space-y-1">
                                      {optionsToDelete.map((opt, idx) => (
                                        <div key={idx} className="bg-white p-2 rounded border text-xs flex items-center justify-between">
                                          <span className="font-medium text-gray-700">Value: {opt.value}</span>
                                          <span className="text-red-700 bg-red-100 px-2 py-1 rounded line-through">{opt.label}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {comparisonData.choiceFields.toDelete.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-red-700 mb-2">🗑️ To Delete ({comparisonData.choiceFields.toDelete.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.choiceFields.toDelete.map((choice, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-red-50 p-4 rounded-lg border border-red-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{choice.logicalName}</strong> - {choice.displayName}
                              </div>
                              <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                                Will be Deleted
                              </div>
                            </div>
                            
                            {choice.description && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Description:</strong> {choice.description}
                              </div>
                            )}
                            
                            {choice.options && choice.options.length > 0 && (
                              <div className="mt-3">
                                <div className="font-medium text-gray-800 mb-2">Current Options ({choice.options.length}):</div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {choice.options.slice(0, 6).map((option, optIndex) => (
                                    <div key={optIndex} className="bg-white p-2 rounded border text-xs">
                                      <div className="font-medium text-gray-700">Value: {option.value}</div>
                                      <div className="text-gray-600">{option.label}</div>
                                    </div>
                                  ))}
                                  {choice.options.length > 6 && (
                                    <div className="bg-gray-100 p-2 rounded border text-xs text-gray-500 text-center">
                                      +{choice.options.length - 6} more options...
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {comparisonData.choiceFields.unchanged.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">✅ Unchanged ({comparisonData.choiceFields.unchanged.length})</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                        {comparisonData.choiceFields.unchanged.map((choice, index) => (
                          <div key={index} className="text-xs text-gray-600 bg-gray-50 p-2 rounded border">
                            <div className="font-medium">{choice.logicalName}</div>
                            <div className="text-gray-500">{choice.displayName}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Tables Section */}
              <div className="border rounded-lg">
                <div className="bg-gray-50 px-4 py-3 border-b">
                  <h3 className="font-semibold text-gray-900">Tables</h3>
                </div>
                <div className="p-4 space-y-6">
                  {/* Tables Summary */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="grid grid-cols-4 gap-3 text-sm">
                      <div className="text-center">
                        <div className="text-xl font-bold text-green-600">{comparisonData.tables.toCreate.length}</div>
                        <div className="text-gray-700 text-xs">Create</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-yellow-600">{comparisonData.tables.toUpdate.length}</div>
                        <div className="text-gray-700 text-xs">Update</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-red-600">{comparisonData.tables.toDelete.length}</div>
                        <div className="text-gray-700 text-xs">Delete</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-gray-600">{comparisonData.tables.unchanged.length}</div>
                        <div className="text-gray-700 text-xs">Unchanged</div>
                      </div>
                    </div>
                  </div>
                  {comparisonData.tables.toCreate.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-green-700 mb-2">🆕 To Create ({comparisonData.tables.toCreate.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.tables.toCreate.map((table, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{table.logicalName}</strong> - {table.displayName}
                              </div>
                              <div className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                                New Table
                              </div>
                            </div>
                            
                            {table.description && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Description:</strong> {table.description}
                              </div>
                            )}
                            
                            <div className="mt-2 text-xs text-gray-600">
                              <strong>Ownership:</strong> {table.ownershipType || 'UserOwned'}
                            </div>
                            
                            {table.primaryNameField && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Primary Name Field:</strong> {table.primaryNameField}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {comparisonData.tables.toUpdate.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-yellow-700 mb-2">🔄 To Update ({comparisonData.tables.toUpdate.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.tables.toUpdate.map((item, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{item.local.logicalName}</strong> - {item.local.displayName}
                              </div>
                              <div className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                                {Object.entries(item.differences).filter(([_, changed]) => changed).length} changes
                              </div>
                            </div>
                            
                            <div className="space-y-2 mt-3">
                              {Object.entries(item.differences).filter(([_, changed]) => changed).map(([key, _]) => (
                                <div key={key} className="bg-white p-3 rounded border">
                                  <div className="font-medium text-gray-800 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                                  <div className="text-xs space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-red-600">From:</span>
                                      <span className="bg-red-50 px-2 py-1 rounded text-red-800">
                                        {item.dataverse?.[key] || 'N/A'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-green-600">To:</span>
                                      <span className="bg-green-50 px-2 py-1 rounded text-green-800">
                                        {item.local[key]}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {comparisonData.tables.toDelete.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-red-700 mb-2">🗑️ To Delete ({comparisonData.tables.toDelete.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.tables.toDelete.map((table, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-red-50 p-4 rounded-lg border border-red-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{table.logicalName}</strong> - {table.displayName}
                              </div>
                              <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                                Will be Deleted
                              </div>
                            </div>
                            
                            {table.description && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Description:</strong> {table.description}
                              </div>
                            )}
                            
                            <div className="mt-2 text-xs text-gray-600">
                              <strong>Ownership:</strong> {table.ownershipType || 'UserOwned'}
                            </div>
                            
                            <div className="mt-2 text-xs text-red-600 bg-red-100 p-2 rounded">
                              <strong>⚠️ Warning:</strong> This will permanently delete the table and all its data!
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {comparisonData.tables.unchanged.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">✅ Unchanged ({comparisonData.tables.unchanged.length})</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                        {comparisonData.tables.unchanged.map((table, index) => (
                          <div key={index} className="text-xs text-gray-600 bg-gray-50 p-2 rounded border">
                            <div className="font-medium">{table.logicalName}</div>
                            <div className="text-gray-500">{table.displayName}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Fields Section */}
              <div className="border rounded-lg">
                <div className="bg-gray-50 px-4 py-3 border-b">
                  <h3 className="font-semibold text-gray-900">Fields</h3>
                </div>
                <div className="p-4 space-y-6">
                  {/* Fields Summary */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="grid grid-cols-4 gap-3 text-sm">
                      <div className="text-center">
                        <div className="text-xl font-bold text-green-600">{comparisonData.fields.toCreate.length}</div>
                        <div className="text-gray-700 text-xs">Create</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-yellow-600">{comparisonData.fields.toUpdate.length}</div>
                        <div className="text-gray-700 text-xs">Update</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-red-600">{comparisonData.fields.toDelete.length}</div>
                        <div className="text-gray-700 text-xs">Delete</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-gray-600">{comparisonData.fields.unchanged.length}</div>
                        <div className="text-gray-700 text-xs">Unchanged</div>
                      </div>
                    </div>
                  </div>
                  {comparisonData.fields.toCreate.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-green-700 mb-2">🆕 To Create ({comparisonData.fields.toCreate.length})</h4>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {comparisonData.fields.toCreate.map((field, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{field.entityLogicalName}.{field.logicalName}</strong> - {field.displayName}
                                <div className="text-xs text-gray-500 mt-1">Type: {field.type}</div>
                              </div>
                              <div className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                                New Field
                              </div>
                            </div>
                            
                            {field.description && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Description:</strong> {field.description}
                              </div>
                            )}
                            
                            <div className="mt-2 text-xs text-gray-600">
                              <strong>Required:</strong> {field.required ? 'Yes' : 'No'}
                            </div>
                            
                            {field.maxLength && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Max Length:</strong> {field.maxLength}
                              </div>
                            )}
                            
                            {field.precision && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Precision:</strong> {field.precision}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {comparisonData.fields.toUpdate.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-yellow-700 mb-2">🔄 To Update ({comparisonData.fields.toUpdate.length})</h4>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {comparisonData.fields.toUpdate.map((item, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{item.local.entityLogicalName}.{item.local.logicalName}</strong> - {item.local.displayName}
                                <div className="text-xs text-gray-500 mt-1">Type: {item.local.type}</div>
                              </div>
                              <div className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                                {Object.entries(item.differences).filter(([_, changed]) => changed).length} changes
                              </div>
                            </div>
                            
                            <div className="space-y-2 mt-3">
                              {Object.entries(item.differences).filter(([_, changed]) => changed).map(([key, _]) => (
                                <div key={key} className="bg-white p-3 rounded border">
                                  <div className="font-medium text-gray-800 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                                  <div className="text-xs space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-red-600">From:</span>
                                      <span className="bg-red-50 px-2 py-1 rounded text-red-800">
                                        {item.dataverse?.[key] !== undefined ? String(item.dataverse[key]) : 'N/A'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-green-600">To:</span>
                                      <span className="bg-green-50 px-2 py-1 rounded text-green-800">
                                        {item.local[key] !== undefined ? String(item.local[key]) : 'N/A'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {comparisonData.fields.toDelete.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-red-700 mb-2">🗑️ To Delete ({comparisonData.fields.toDelete.length})</h4>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {comparisonData.fields.toDelete.map((field, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-red-50 p-4 rounded-lg border border-red-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{field.entityLogicalName}.{field.logicalName}</strong> - {field.displayName}
                                <div className="text-xs text-gray-500 mt-1">Type: {field.type}</div>
                              </div>
                              <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                                Will be Deleted
                              </div>
                            </div>
                            
                            {field.description && (
                              <div className="mt-2 text-xs text-gray-600">
                                <strong>Description:</strong> {field.description}
                              </div>
                            )}
                            
                            <div className="mt-2 text-xs text-gray-600">
                              <strong>Required:</strong> {field.required ? 'Yes' : 'No'}
                            </div>
                            
                            <div className="mt-2 text-xs text-red-600 bg-red-100 p-2 rounded">
                              <strong>⚠️ Warning:</strong> This will permanently delete the field and all its data!
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {comparisonData.fields.unchanged.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">✅ Unchanged ({comparisonData.fields.unchanged.length})</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                        {comparisonData.fields.unchanged.slice(0, 50).map((field, index) => (
                          <div key={index} className="text-xs text-gray-600 bg-gray-50 p-2 rounded border">
                            <div className="font-medium">{field.entityLogicalName}.{field.logicalName}</div>
                            <div className="text-gray-500">{field.displayName}</div>
                            <div className="text-gray-400">{field.type}</div>
                          </div>
                        ))}
                        {comparisonData.fields.unchanged.length > 50 && (
                          <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded border text-center">
                            +{comparisonData.fields.unchanged.length - 50} more fields...
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Relationships Section */}
              <div className="border rounded-lg">
                <div className="bg-gray-50 px-4 py-3 border-b">
                  <h3 className="font-semibold text-gray-900">Relationships</h3>
                </div>
                <div className="p-4 space-y-6">
                  {/* Relationships Summary */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="grid grid-cols-4 gap-3 text-sm">
                      <div className="text-center">
                        <div className="text-xl font-bold text-green-600">{comparisonData.relationships?.toCreate?.length || 0}</div>
                        <div className="text-gray-700 text-xs">Create</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-yellow-600">{comparisonData.relationships?.toUpdate?.length || 0}</div>
                        <div className="text-gray-700 text-xs">Update</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-red-600">{comparisonData.relationships?.toDelete?.length || 0}</div>
                        <div className="text-gray-700 text-xs">Delete</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-gray-600">{comparisonData.relationships?.unchanged?.length || 0}</div>
                        <div className="text-gray-700 text-xs">Unchanged</div>
                      </div>
                    </div>
                  </div>

                  {(comparisonData.relationships?.toCreate?.length || 0) > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-green-700 mb-2">🆕 To Create ({comparisonData.relationships.toCreate.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.relationships.toCreate.map((relationship, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{relationship.schemaName}</strong>
                                <div className="text-xs text-gray-500 mt-1">
                                  {relationship.referencedEntity} → {relationship.referencingEntity} ({relationship.type})
                                </div>
                              </div>
                              <div className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                                New Relationship
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(comparisonData.relationships?.toUpdate?.length || 0) > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-yellow-700 mb-2">🔄 To Update ({comparisonData.relationships.toUpdate.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.relationships.toUpdate.map((relationship, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{relationship.schemaName}</strong>
                                <div className="text-xs text-gray-500 mt-1">
                                  {relationship.referencedEntity} → {relationship.referencingEntity} ({relationship.type})
                                </div>
                              </div>
                              <div className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                                Will be Updated
                              </div>
                            </div>
                            
                            {relationship.changes && Object.keys(relationship.changes).length > 0 && (
                              <div className="mt-3">
                                <div className="font-medium text-gray-800 mb-2">Changes:</div>
                                <div className="space-y-1">
                                  {Object.entries(relationship.changes).map(([key, change]) => (
                                    <div key={key} className="text-xs bg-white p-2 rounded border">
                                      <div className="font-medium text-gray-700">{key}:</div>
                                      <div className="text-gray-600">
                                        From: <span className="text-red-600">{change.from}</span>
                                      </div>
                                      <div className="text-gray-600">
                                        To: <span className="text-green-600">{change.to}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(comparisonData.relationships?.toDelete?.length || 0) > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-red-700 mb-2">🗑️ To Delete ({comparisonData.relationships.toDelete.length})</h4>
                      <div className="space-y-3">
                        {comparisonData.relationships.toDelete.map((relationship, index) => (
                          <div key={index} className="text-sm text-gray-700 bg-red-50 p-4 rounded-lg border border-red-200">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <strong className="text-base">{relationship.schemaName}</strong>
                                <div className="text-xs text-gray-500 mt-1">
                                  {relationship.referencedEntity} → {relationship.referencingEntity} ({relationship.type})
                                </div>
                              </div>
                              <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                                Will be Deleted
                              </div>
                            </div>
                            
                            <div className="mt-2 text-xs text-red-600 bg-red-100 p-2 rounded">
                              <strong>⚠️ Warning:</strong> This will permanently delete the relationship!
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(comparisonData.relationships?.unchanged?.length || 0) > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">✅ Unchanged ({comparisonData.relationships.unchanged.length})</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                        {comparisonData.relationships.unchanged.slice(0, 50).map((relationship, index) => (
                          <div key={index} className="text-xs text-gray-600 bg-gray-50 p-2 rounded border">
                            <div className="font-medium">{relationship.schemaName}</div>
                            <div className="text-gray-500">{relationship.referencedEntity} → {relationship.referencingEntity}</div>
                            <div className="text-gray-400">{relationship.type}</div>
                          </div>
                        ))}
                        {(comparisonData.relationships.unchanged.length || 0) > 50 && (
                          <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded border text-center">
                            +{(comparisonData.relationships.unchanged.length || 0) - 50} more relationships...
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button
                  onClick={() => setShowComparisonModal(false)}
                  variant="secondary"
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    setShowComparisonModal(false);
                    // TODO: Implement selective import based on comparison
                    alert('Selective import not yet implemented. Use "Import All" for now.');
                  }}
                  variant="primary"
                  disabled={true}
                >
                  Import Selected Changes
                </Button>
                <Button
                  onClick={async () => {
                    setShowComparisonModal(false);
                    // Import everything using the original schema data
                    if (originalSchemaData) {
                      await processSchemaImport(originalSchemaData);
                    } else {
                      alert('Error: Original schema data not available');
                    }
                  }}
                  variant="primary"
                >
                  Import All Changes
                </Button>
              </div>
            </div>
          </Modal>
        )}

        {/* Import Success Modal */}
        {showImportSuccessModal && importResults && (
          <Modal
            isOpen={showImportSuccessModal}
            onClose={() => setShowImportSuccessModal(false)}
            title="Import Completed Successfully!"
            size="lg"
          >
            <div className="space-y-6">
              {/* Success Header */}
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                  <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Schema Import Complete
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  All operations have been processed successfully
                </p>
                <div className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                  Completed at {new Date().toLocaleString()}
                </div>
              </div>

              {/* Results Summary */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Operation Summary</h4>
                
                {/* Total Summary */}
                <div className="mb-4 p-3 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-900 dark:text-white">Total Operations:</span>
                    <div className="flex space-x-4">
                      {importResults.choiceFields.created + importResults.tables.created + importResults.fields.created + importResults.relationships.created > 0 && (
                        <span className="text-green-600 font-medium">
                          {importResults.choiceFields.created + importResults.tables.created + importResults.fields.created + importResults.relationships.created} Created
                        </span>
                      )}
                      {importResults.choiceFields.updated + importResults.tables.updated + importResults.fields.updated + importResults.relationships.updated > 0 && (
                        <span className="text-blue-600 font-medium">
                          {importResults.choiceFields.updated + importResults.tables.updated + importResults.fields.updated + importResults.relationships.updated} Updated
                        </span>
                      )}
                      {importResults.choiceFields.deleted + importResults.tables.deleted + importResults.fields.deleted + importResults.relationships.deleted > 0 && (
                        <span className="text-red-600 font-medium">
                          {importResults.choiceFields.deleted + importResults.tables.deleted + importResults.fields.deleted + importResults.relationships.deleted} Deleted
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {/* Choice Fields */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Choice Fields</div>
                    <div className="space-y-1 text-sm">
                      {importResults.choiceFields.created > 0 && (
                        <div className="flex justify-between">
                          <span className="text-green-600">Created:</span>
                          <span className="font-medium">{importResults.choiceFields.created}</span>
                        </div>
                      )}
                      {importResults.choiceFields.updated > 0 && (
                        <>
                        <div className="flex justify-between">
                          <span className="text-blue-600">Updated:</span>
                          <span className="font-medium">{importResults.choiceFields.updated}</span>
                          </div>
                          {importResults.choiceFields.optionsAdded > 0 && (
                            <div className="flex justify-between pl-4">
                              <span className="text-green-500 text-xs">└ Options Added:</span>
                              <span className="font-medium text-xs">{importResults.choiceFields.optionsAdded}</span>
                        </div>
                          )}
                          {importResults.choiceFields.optionsUpdated > 0 && (
                            <div className="flex justify-between pl-4">
                              <span className="text-blue-500 text-xs">└ Options Updated:</span>
                              <span className="font-medium text-xs">{importResults.choiceFields.optionsUpdated}</span>
                            </div>
                          )}
                          {importResults.choiceFields.optionsDeleted > 0 && (
                            <div className="flex justify-between pl-4">
                              <span className="text-orange-500 text-xs">└ Options Deleted:</span>
                              <span className="font-medium text-xs">{importResults.choiceFields.optionsDeleted}</span>
                            </div>
                          )}
                        </>
                      )}
                      {importResults.choiceFields.deleted > 0 && (
                        <div className="flex justify-between">
                          <span className="text-red-600">Deleted:</span>
                          <span className="font-medium">{importResults.choiceFields.deleted}</span>
                        </div>
                      )}
                      {importResults.choiceFields.errors > 0 && (
                        <div className="flex justify-between">
                          <span className="text-orange-600">Errors:</span>
                          <span className="font-medium">{importResults.choiceFields.errors}</span>
                        </div>
                      )}
                      {importResults.choiceFields.created === 0 && importResults.choiceFields.updated === 0 && importResults.choiceFields.deleted === 0 && importResults.choiceFields.errors === 0 && (
                        <div className="text-gray-500">No changes</div>
                      )}
                    </div>
                  </div>

                  {/* Tables */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Tables</div>
                    <div className="space-y-1 text-sm">
                      {importResults.tables.created > 0 && (
                        <div className="flex justify-between">
                          <span className="text-green-600">Created:</span>
                          <span className="font-medium">{importResults.tables.created}</span>
                        </div>
                      )}
                      {importResults.tables.updated > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-600">Updated:</span>
                          <span className="font-medium">{importResults.tables.updated}</span>
                        </div>
                      )}
                      {importResults.tables.deleted > 0 && (
                        <div className="flex justify-between">
                          <span className="text-red-600">Deleted:</span>
                          <span className="font-medium">{importResults.tables.deleted}</span>
                        </div>
                      )}
                      {importResults.tables.errors > 0 && (
                        <div className="flex justify-between">
                          <span className="text-orange-600">Errors:</span>
                          <span className="font-medium">{importResults.tables.errors}</span>
                        </div>
                      )}
                      {importResults.tables.created === 0 && importResults.tables.updated === 0 && importResults.tables.deleted === 0 && importResults.tables.errors === 0 && (
                        <div className="text-gray-500">No changes</div>
                      )}
                    </div>
                  </div>

                  {/* Fields */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Fields</div>
                    <div className="space-y-1 text-sm">
                      {importResults.fields.created > 0 && (
                        <div className="flex justify-between">
                          <span className="text-green-600">Created:</span>
                          <span className="font-medium">{importResults.fields.created}</span>
                        </div>
                      )}
                      {importResults.fields.updated > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-600">Updated:</span>
                          <span className="font-medium">{importResults.fields.updated}</span>
                        </div>
                      )}
                      {importResults.fields.deleted > 0 && (
                        <div className="flex justify-between">
                          <span className="text-red-600">Deleted:</span>
                          <span className="font-medium">{importResults.fields.deleted}</span>
                        </div>
                      )}
                      {importResults.fields.errors > 0 && (
                        <div className="flex justify-between">
                          <span className="text-orange-600">Errors:</span>
                          <span className="font-medium">{importResults.fields.errors}</span>
                        </div>
                      )}
                      {importResults.fields.created === 0 && importResults.fields.updated === 0 && importResults.fields.deleted === 0 && importResults.fields.errors === 0 && (
                        <div className="text-gray-500">No changes</div>
                      )}
                    </div>
                  </div>

                  {/* Relationships */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Relationships</div>
                    <div className="space-y-1 text-sm">
                      {importResults.relationships.created > 0 && (
                        <div className="flex justify-between">
                          <span className="text-green-600">Created:</span>
                          <span className="font-medium">{importResults.relationships.created}</span>
                        </div>
                      )}
                      {importResults.relationships.updated > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-600">Updated:</span>
                          <span className="font-medium">{importResults.relationships.updated}</span>
                        </div>
                      )}
                      {importResults.relationships.deleted > 0 && (
                        <div className="flex justify-between">
                          <span className="text-red-600">Deleted:</span>
                          <span className="font-medium">{importResults.relationships.deleted}</span>
                        </div>
                      )}
                      {importResults.relationships.errors > 0 && (
                        <div className="flex justify-between">
                          <span className="text-orange-600">Errors:</span>
                          <span className="font-medium">{importResults.relationships.errors}</span>
                        </div>
                      )}
                      {importResults.relationships.created === 0 && importResults.relationships.updated === 0 && importResults.relationships.deleted === 0 && importResults.relationships.errors === 0 && (
                        <div className="text-gray-500">No changes</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3">
                <Button
                  onClick={() => setShowImportSuccessModal(false)}
                  variant="primary"
                >
                  Close
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </PageWrapper>
  );
};

export default DataverseSchemaInspector;
