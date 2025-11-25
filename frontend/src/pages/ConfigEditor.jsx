/**
 * @file ConfigEditor.jsx - Development-only configuration editor (CMS)
 * @purpose Visual editor for managing portal configuration and generating AI change instructions
 * 
 * @description
 * This is a DEVELOPMENT-ONLY page that provides a visual interface for:
 * - Viewing all project configurations (tables, fields, choices, relationships)
 * - Editing configurations through forms (in-memory changes)
 * - Tracking changes (diff original vs edited state)
 * - Generating AI-readable change instructions (JSON format)
 * - Exporting Dataverse schema for Power Apps import
 * 
 * **CRITICAL:** This page is NEVER included in production builds.
 * It only appears in development mode (import.meta.env.DEV = true).
 * 
 * @workflow
 * 1. User opens /config-editor (dev only)
 * 2. UI displays all configs loaded from imports
 * 3. User edits configs through forms (in-memory only)
 * 4. User clicks "Generate Change Instructions"
 * 5. System creates JSON file with:
 *    - What changed (before/after)
 *    - Which files need updating
 *    - AI instructions for making changes
 *    - Context about project rules
 * 6. User downloads JSON file
 * 7. User provides file to AI: "@changes.json make these changes"
 * 8. AI reads instructions and makes edits following project patterns
 * 
 * @features
 * - Config viewer (tables, fields, choices, relationships)
 * - Edit forms (reusing existing components: FormField, Input, Select)
 * - Change tracking (stores original vs edited state)
 * - AI instruction generator (structured JSON format)
 * - Dataverse schema exporter (entities, fields, relationships, choices)
 * - Download handlers (changes.json, dataverse-schema.json)
 * 
 * @devOnly
 * This entire page is wrapped in:
 * ```javascript
 * if (!import.meta.env.DEV) return null;
 * ```
 * 
 * @aiForward
 * The AI instruction format includes:
 * - Project context (.cursor/rules/ location, config patterns)
 * - File paths (exact locations to update)
 * - Change descriptions (human-readable explanations)
 * - Before/after values (exact changes needed)
 * - Validation rules (what to check after changes)
 * 
 * @components
 * - ConfigEditor (main page component)
 * - ConfigViewer (displays current config values)
 * - ConfigEditForm (edit interface for each config type)
 * - ChangeTracker (tracks all modifications)
 * - InstructionGenerator (creates AI-readable JSON)
 * - DataverseExporter (generates Dataverse import schema)
 * 
 * @state
 * - originalConfig: Loaded from configs/ (immutable)
 * - editedConfig: In-memory edits (mutable)
 * - changes: Array of modifications (for tracking)
 * 
 * @security
 * - No file system access (browser only)
 * - No server required (pure client-side)
 * - No production risk (dev-only code)
 * - No Dataverse writes (read-only import)
 * 
 * @see docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md
 * @see .cursor/rules/CORE.mdc - Config-driven principles
 * @see configs/index.js - All configuration imports
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  PageWrapper,
  Card,
  Button,
  Flex,
  ConfigForm,
  TextFieldEditor,
  NumberFieldEditor,
  ColorFieldEditor,
  BooleanFieldEditor,
  ObjectFieldEditor,
  ArrayFieldEditor
} from '../components';
import config from '../../configs/index.js';
import staffEntryFields from '../../configs/schema/fields/staffEntry.js';
import auditTrailFields from '../../configs/schema/fields/auditTrail.js';
import staffManagementFields from '../../configs/schema/fields/staffManagement.js';

// ============================================================================
// DEV-ONLY GUARD: This entire component only renders in development
// ============================================================================

const ConfigEditor = () => {
  // 🚫 PRODUCTION PROTECTION: Never render in production builds
  if (!import.meta.env.DEV) {
    return null;
  }

  // ============================================================================
  // STATE: Original configs, edited configs, and change tracking
  // ============================================================================

  const [originalConfig] = useState(() => {
    // Load all configs from imports (immutable)
    // Note: Using raw field imports (not config.fields) to get full field definitions
    return {
      tables: config.tables,
      fields: {
        staffEntry: staffEntryFields,
        auditTrail: auditTrailFields,
        staffManagement: staffManagementFields
      },
      choices: config.choiceFieldOptions,
      relationships: config.relationships,
      branding: {
        // Use ACTUAL field names from real configs (for accurate JSON generation)
        // From branding.js:
        primaryColor: config.branding.primaryColor || '#1e99c6',
        accentColor: config.branding.accentColor || '#C93593',
        logo: {
          dataverse: config.branding.logo.dataverse || '/rfhl_logo.svg',
          fallback: config.branding.logo.fallback || '/rfhl_logo.svg'
        },
        // From company.js:
        company: {
          fullName: config.company.fullName || 'Company Name',
          name: config.company.name || 'SHORT'
        }
      },
      features: config.features
    };
  });

  const [editedConfig, setEditedConfig] = useState(() => {
    // Start with copy of original (mutable)
    return JSON.parse(JSON.stringify({
      tables: config.tables,
      fields: {
        staffEntry: staffEntryFields,
        auditTrail: auditTrailFields,
        staffManagement: staffManagementFields
      },
      choices: config.choiceFieldOptions,
      relationships: config.relationships,
      branding: {
        // Use ACTUAL field names from real configs (for accurate JSON generation)
        // From branding.js:
        primaryColor: config.branding.primaryColor || '#1e99c6',
        accentColor: config.branding.accentColor || '#C93593',
        logo: {
          dataverse: config.branding.logo.dataverse || '/rfhl_logo.svg',
          fallback: config.branding.logo.fallback || '/rfhl_logo.svg'
        },
        // From company.js:
        company: {
          fullName: config.company.fullName || 'Company Name',
          name: config.company.name || 'SHORT'
        }
      },
      features: config.features
    }));
  });

  const [activeTab, setActiveTab] = useState('tables');
  const [editMode, setEditMode] = useState(false);
  const [editingChoice, setEditingChoice] = useState(null);
  const [showAddTableForm, setShowAddTableForm] = useState(false);
  const [newTableKey, setNewTableKey] = useState('');
  const [selectedTableForFields, setSelectedTableForFields] = useState('staffEntry');
  const [selectedField, setSelectedField] = useState('');
  const [showAddFieldForm, setShowAddFieldForm] = useState(false);
  const [newFieldKey, setNewFieldKey] = useState('');
  const [selectedChoiceField, setSelectedChoiceField] = useState('branch');
  const [selectedChoiceOption, setSelectedChoiceOption] = useState(0);
  const [choiceSearchQuery, setChoiceSearchQuery] = useState('');
  const [showAddChoiceForm, setShowAddChoiceForm] = useState(false);
  const [newChoiceValue, setNewChoiceValue] = useState('');
  const [newChoiceLabel, setNewChoiceLabel] = useState('');
  
  // Relationships tab state
  const [showCreateRelationshipForm, setShowCreateRelationshipForm] = useState(false);
  const [selectedParentField, setSelectedParentField] = useState('');
  const [selectedChildField, setSelectedChildField] = useState('');
  const [expandedRelationships, setExpandedRelationships] = useState({});

  // Track all changes (for AI instructions)
  const changes = useMemo(() => {
    const changeList = [];
    
    // Helper: Deep diff two objects
    const findChanges = (original, edited, path, configType) => {
      // Handle primitives
      if (typeof edited !== 'object' || edited === null) {
        if (original !== edited) {
          const configFile = getConfigFile(configType, path);
          changeList.push({
            type: 'modify',
            file: configFile,
            section: path,
            before: original,
            after: edited,
            description: `Changed ${path} from "${original}" to "${edited}"`,
            instructions: `In ${configFile}, change ${path} from ${JSON.stringify(original)} to ${JSON.stringify(edited)}`,
            context: `Config type: ${configType}`
          });
        }
        return;
      }
      
      // Handle objects/arrays
      Object.keys(edited).forEach(key => {
        const newPath = path ? `${path}.${key}` : key;
        const originalValue = original?.[key];
        const editedValue = edited[key];
        
        if (typeof editedValue === 'object' && editedValue !== null) {
          findChanges(originalValue, editedValue, newPath, configType);
        } else if (originalValue !== editedValue) {
          const configFile = getConfigFile(configType, newPath);
          changeList.push({
            type: originalValue === undefined ? 'add' : 'modify',
            file: configFile,
            section: newPath,
            before: originalValue,
            after: editedValue,
            description: originalValue === undefined 
              ? `Added ${newPath} = "${editedValue}"`
              : `Changed ${newPath} from "${originalValue}" to "${editedValue}"`,
            instructions: originalValue === undefined
              ? `In ${configFile}, add ${newPath}: ${JSON.stringify(editedValue)}`
              : `In ${configFile}, change ${newPath} from ${JSON.stringify(originalValue)} to ${JSON.stringify(editedValue)}`,
            context: `Config type: ${configType}`
          });
        }
      });
      
      // Check for deletions
      if (original) {
        Object.keys(original).forEach(key => {
          if (!(key in edited)) {
            const deletePath = path ? `${path}.${key}` : key;
            const configFile = getConfigFile(configType, deletePath);
            changeList.push({
              type: 'delete',
              file: configFile,
              section: deletePath,
              before: original[key],
              after: undefined,
              description: `Deleted ${deletePath}`,
              instructions: `In ${configFile}, remove ${deletePath}`,
              context: `Config type: ${configType}`
            });
          }
        });
      }
    };
    
    // Helper: Get config file path (with smart detection for nested structures)
    const getConfigFile = (configType, fieldPath = '') => {
      // Special handling for branding - it spans multiple files
      if (configType === 'branding') {
        // Company fields go to company.js
        if (fieldPath.startsWith('company.')) {
          return 'configs/core/company.js';
        }
        // Logo fields go to branding.js → logo object
        if (fieldPath.startsWith('logo.')) {
          return 'configs/visual/branding.js';
        }
        // Color fields go to branding.js
        if (fieldPath === 'primaryColor' || fieldPath === 'accentColor' || fieldPath === 'primaryHover' || fieldPath === 'primaryLight' || fieldPath === 'primaryBorder') {
          return 'configs/visual/branding.js';
        }
        // Default to branding.js
        return 'configs/visual/branding.js';
      }
      
      // Standard file mapping for other config types
      const fileMap = {
        tables: 'configs/schema/tables.js',
        fields: 'configs/schema/fields/*.js',
        choices: 'configs/schema/choiceFieldOptions.js',
        relationships: 'configs/schema/relationshipMappings.js',
        features: 'configs/business/features.js'
      };
      return fileMap[configType] || 'configs/index.js';
    };
    
    // Compare each config section
    Object.keys(editedConfig).forEach(configType => {
      findChanges(originalConfig[configType], editedConfig[configType], '', configType);
    });
    
    return changeList;
  }, [originalConfig, editedConfig]);

  // ============================================================================
  // HANDLERS: Generate AI instructions and Dataverse schema
  // ============================================================================

  const handleGenerateInstructions = () => {
    const timestamp = new Date().toISOString();
    const dateStr = timestamp.split('T')[0];
    
    const instructions = {
      version: '1.0',
      timestamp,
      generatedBy: 'Config Editor (CMS)',
      projectName: config.appName,
      
      // === PROJECT CONTEXT ===
      projectContext: {
        name: 'RFHL Portals Baseline',
        type: 'Dataverse Portal (React + Vite)',
        architecture: 'Config-driven, AI-forward',
        rulesLocation: '.cursor/rules/',
        configsLocation: 'configs/',
        patterns: {
          configDriven: true,
          barrelExports: true,
          cssModules: true,
          aiForwardHeaders: true
        }
      },
      
      // === CRITICAL RULES ===
      criticalRules: [
        'ALWAYS follow .cursor/rules/CORE.mdc principles',
        'NEVER hardcode values - use configs/',
        'ALWAYS add JSDoc headers (@file, @purpose, @description)',
        'ALWAYS use barrel exports (from index.js)',
        'ALWAYS run `pnpm build` after changes to verify',
        'Update mock data in src/services/mockData.js to match schema changes'
      ],
      
      // === CHANGES SUMMARY ===
      summary: {
        totalChanges: changes.length,
        changeTypes: {
          add: changes.filter(c => c.type === 'add').length,
          modify: changes.filter(c => c.type === 'modify').length,
          delete: changes.filter(c => c.type === 'delete').length
        },
        affectedFiles: [...new Set(changes.map(c => c.file))],
        affectedConfigTypes: [...new Set(changes.map(c => c.context.replace('Config type: ', '')))]
      },
      
      // === DETAILED CHANGES ===
      changes: changes.map((change, index) => ({
        id: index + 1,
        type: change.type,
        file: change.file,
        section: change.section,
        changeDescription: change.description,
        aiInstructions: change.instructions,
        before: change.before,
        after: change.after,
        context: change.context
      })),
      
      // === POST-CHANGE CHECKLIST ===
      postChangeChecklist: [
        '[ ] All changes applied following project patterns',
        '[ ] No hardcoded values introduced',
        '[ ] JSDoc headers added to new files',
        '[ ] Mock data updated to match changes',
        '[ ] Build passes: `pnpm build`',
        '[ ] No linter errors',
        '[ ] Verified in dev mode: `pnpm dev`',
        '[ ] Commit with clear message'
      ],
      
      // === AI INSTRUCTIONS ===
      aiInstructions: {
        step1: 'Read .cursor/rules/CORE.mdc to understand project patterns',
        step2: 'Apply each change from the changes array above',
        step3: 'Follow the exact file paths and section names provided',
        step4: 'Maintain existing code style and formatting',
        step5: 'Update src/services/mockData.js if schema changed',
        step6: 'Run `pnpm build` to verify no errors',
        step7: 'Test in development mode',
        step8: 'Review post-change checklist'
      }
    };

    // Download as JSON
    const blob = new Blob([JSON.stringify(instructions, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `config-changes-${dateStr}-${changes.length}-changes.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    // Show success notification (could integrate with notification system)
    console.log(`[SUCCESS] Generated AI instructions with ${changes.length} changes`);
  };

  const handleExportDataverseSchema = () => {
    const schema = {
      metadata: {
        version: '1.0',
        timestamp: new Date().toISOString(),
        source: 'ConfigEditor',
        environment: 'dev',
        solution: config.solutionName || 'LDC_Rejected',
        projectName: config.appName || 'LDC Portal'
      },
      choiceFields: Object.entries(config.choiceFieldOptions || {}).map(([key, options]) => ({
        logicalName: key,
        displayName: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        description: `Choice field for ${key}`,
        options: Object.entries(options).map(([value, label]) => ({
          value: parseInt(value),
          label: label
        }))
      })),
      tables: Object.entries(config.tables).map(([key, tableName]) => ({
        logicalName: tableName,
        displayName: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        description: `Entity for ${key}`,
        ownershipType: 'UserOwned',
        primaryNameField: 'name',
        solutionUniqueName: config.solutionName || 'LDC_Rejected'
      })),
      fields: Object.entries(config.fields).flatMap(([entity, fields]) =>
        Object.entries(fields).map(([key, field]) => ({
          tableLogicalName: config.tables[entity],
          logicalName: field.logicalName,
          displayName: field.displayName || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          description: field.description || `Field for ${key}`,
          type: field.type || 'String',
          required: field.required || false,
          searchable: true,
          typeSpecificData: {
            maxLength: field.maxLength || null,
            minValue: field.minValue || null,
            maxValue: field.maxValue || null,
            precision: field.precision || null,
            format: field.format || null
          }
        }))
      ),
      relationships: config.relationships || []
    };

    // Download as JSON
    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dataverse-schema-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ============================================================================
  // RENDER: Config viewer with tabs
  // ============================================================================

  return (
    <PageWrapper
      title="Configuration Editor"
      subtitle="Dev-only: Edit configs and generate AI change instructions"
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      }
      badge={
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
          <span className="text-orange-600 font-semibold">DEV ONLY</span>
        </div>
      }
      actions={
        <Flex gap="0.5rem">
          <Button
            onClick={handleExportDataverseSchema}
            variant="secondary"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            }
          >
            Export Dataverse Schema
          </Button>
          <Button
            onClick={handleGenerateInstructions}
            disabled={changes.length === 0}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            }
          >
            Generate AI Instructions ({changes.length})
          </Button>
        </Flex>
      }
      maxWidth={false}
      contentPadding={false}
      className="bg-gray-50"
    >
      <div className="px-6 lg:px-8 py-6">
        {/* Warning Banner */}
        <Card className="mb-6 bg-orange-50 border-orange-200">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-orange-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-1.964-1.333-2.732 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <h3 className="font-semibold text-orange-900 mb-1">Development Only - Not Included in Production</h3>
            <p className="text-sm text-orange-700 mb-2">
              This page allows you to visually edit configurations and generate AI-readable change instructions.
              Changes are tracked in-memory only. No files are modified directly.
            </p>
            <p className="text-sm text-orange-700">
              <strong>Workflow:</strong> Make edits → Generate Instructions → Download JSON → Give to AI → AI makes changes
            </p>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {['tables', 'fields', 'choices', 'relationships', 'branding', 'features'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium text-sm transition-colors ${
              activeTab === tab
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Config Display/Editor */}
      {editMode ? (
        /* Active Editor */
        <>
          {activeTab === 'choices' && (
            <ConfigForm
              key={`${selectedChoiceField}-${selectedChoiceOption}`}
              initialData={editedConfig.choices[selectedChoiceField] || []}
              onSave={(data) => {
                setEditedConfig(prev => ({
                  ...prev,
                  choices: {
                    ...prev.choices,
                    [selectedChoiceField]: data
                  }
                }));
                setEditMode(false);
                setShowAddChoiceForm(false);
                setSelectedChoiceOption(0);
              }}
              onCancel={() => {
                setEditMode(false);
                setShowAddChoiceForm(false);
                setSelectedChoiceOption(0);
                setChoiceSearchQuery('');
              }}
              title={`Edit Choice Options: ${selectedChoiceField}`}
              description="Select and edit individual dropdown options"
            >
              {(data, updateField, errors) => {
                // Auto-select first option if none selected
                if (Array.isArray(data) && data.length > 0 && selectedChoiceOption >= data.length) {
                  setSelectedChoiceOption(0);
                }

                const choiceFieldKeys = Object.keys(editedConfig.choices);
                const currentOption = Array.isArray(data) && data[selectedChoiceOption] ? data[selectedChoiceOption] : null;

                return (
                  <div className="space-y-6">
                    {/* Choice Field Selector */}
                    <div className="pb-4 border-b border-gray-200">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Choice Field
                      </label>
                      <select
                        value={selectedChoiceField}
                        onChange={(e) => {
                          setSelectedChoiceField(e.target.value);
                          setSelectedChoiceOption(0);
                          setShowAddChoiceForm(false);
                          setChoiceSearchQuery('');
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        {choiceFieldKeys.map(fieldKey => (
                          <option key={fieldKey} value={fieldKey}>
                            {fieldKey}
                          </option>
                        ))}
                      </select>
                      <p className="text-sm text-gray-500 mt-2">
                        {Array.isArray(data) ? data.length : 0} option{Array.isArray(data) && data.length !== 1 ? 's' : ''} defined
                      </p>
                    </div>

                    {/* Add New Option Form */}
                    {showAddChoiceForm ? (
                      <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                        <h4 className="text-md font-semibold mb-3 text-gray-900">Add New Option</h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Value (Dataverse Number)
                            </label>
                            <input
                              type="number"
                              value={newChoiceValue}
                              onChange={(e) => setNewChoiceValue(e.target.value)}
                              placeholder="e.g., 126480000"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              autoFocus
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Numeric value stored in Dataverse
                            </p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Label (Display Text)
                            </label>
                            <input
                              type="text"
                              value={newChoiceLabel}
                              onChange={(e) => setNewChoiceLabel(e.target.value)}
                              placeholder="e.g., New Branch Location"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Human-readable label shown to users
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (newChoiceValue.trim() && newChoiceLabel.trim()) {
                                  const newOption = {
                                    value: parseInt(newChoiceValue.trim()),
                                    label: newChoiceLabel.trim()
                                  };
                                  const newData = Array.isArray(data) ? [...data, newOption] : [newOption];
                                  updateField('', newData);
                                  setSelectedChoiceOption(newData.length - 1);
                                  setNewChoiceValue('');
                                  setNewChoiceLabel('');
                                  setShowAddChoiceForm(false);
                                }
                              }}
                              disabled={!newChoiceValue.trim() || !newChoiceLabel.trim()}
                              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                              Add Option
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddChoiceForm(false);
                                setNewChoiceValue('');
                                setNewChoiceLabel('');
                              }}
                              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : !Array.isArray(data) || data.length === 0 ? (
                      /* Empty State */
                      <div className="text-center py-12">
                        <div className="text-gray-400 mb-4">
                          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No options defined</h3>
                        <p className="text-sm text-gray-500 mb-4">
                          This choice field doesn't have any options yet. Add your first option to get started.
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowAddChoiceForm(true)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          Add First Option
                        </button>
                      </div>
                    ) : (
                      /* Option Selector + Editor */
                      <>
                        {/* Option Selector with Search */}
                        <div className="pb-4 border-b border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Select Option to Edit
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowAddChoiceForm(true)}
                              className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                              </svg>
                              Add New Option
                            </button>
                          </div>
                          
                          {/* Search Input */}
                          <div className="relative mb-2">
                            <input
                              type="text"
                              value={choiceSearchQuery}
                              onChange={(e) => setChoiceSearchQuery(e.target.value)}
                              placeholder="Search options..."
                              className="w-full px-3 py-2 pl-9 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                            <svg className="w-4 h-4 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            {choiceSearchQuery && (
                              <button
                                type="button"
                                onClick={() => setChoiceSearchQuery('')}
                                className="absolute right-2 top-2 p-1 text-gray-400 hover:text-gray-600"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            )}
                          </div>

                          {/* Filtered Dropdown */}
                          <select
                            value={selectedChoiceOption}
                            onChange={(e) => {
                              setSelectedChoiceOption(parseInt(e.target.value));
                              setChoiceSearchQuery(''); // Clear search after selection
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            size={Math.min(10, data.filter(opt => 
                              opt.label.toLowerCase().includes(choiceSearchQuery.toLowerCase()) ||
                              opt.value.toString().includes(choiceSearchQuery)
                            ).length || 1)}
                          >
                            {data
                              .map((option, index) => ({ option, index }))
                              .filter(({ option }) => 
                                !choiceSearchQuery || 
                                option.label.toLowerCase().includes(choiceSearchQuery.toLowerCase()) ||
                                option.value.toString().includes(choiceSearchQuery)
                              )
                              .map(({ option, index }) => (
                                <option key={index} value={index}>
                                  {option.label} ({option.value})
                                </option>
                              ))}
                          </select>
                          
                          <p className="text-xs text-gray-500 mt-2">
                            {choiceSearchQuery ? (
                              <>
                                Showing {data.filter(opt => 
                                  opt.label.toLowerCase().includes(choiceSearchQuery.toLowerCase()) ||
                                  opt.value.toString().includes(choiceSearchQuery)
                                ).length} of {data.length} options
                              </>
                            ) : (
                              <>Editing option {selectedChoiceOption + 1} of {data.length}</>
                            )}
                          </p>
                        </div>

                        {/* Option Editor */}
                        {currentOption && (
                          <div className="p-6 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="text-lg font-semibold text-gray-900">{currentOption.label}</h4>
                              <button
                                type="button"
                                onClick={() => {
                                  const confirmed = window.confirm(`Remove option "${currentOption.label}"?\n\nThis will delete it from the choice field.`);
                                  if (confirmed) {
                                    const newData = data.filter((_, i) => i !== selectedChoiceOption);
                                    updateField('', newData);
                                    setSelectedChoiceOption(Math.max(0, selectedChoiceOption - 1));
                                  }
                                }}
                                className="text-sm text-red-600 hover:text-red-700 font-medium"
                              >
                                Remove Option
                              </button>
                            </div>
                            
                            <div className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Value (Dataverse Number)
                                </label>
                                <input
                                  type="number"
                                  value={currentOption.value}
                                  onChange={(e) => {
                                    const newData = [...data];
                                    newData[selectedChoiceOption] = { ...currentOption, value: parseInt(e.target.value) || 0 };
                                    updateField('', newData);
                                  }}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                  placeholder="e.g., 126480000"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                  Numeric value stored in Dataverse (must be unique)
                                </p>
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Label (Display Text)
                                </label>
                                <input
                                  type="text"
                                  value={currentOption.label}
                                  onChange={(e) => {
                                    const newData = [...data];
                                    newData[selectedChoiceOption] = { ...currentOption, label: e.target.value };
                                    updateField('', newData);
                                  }}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                  placeholder="e.g., Branch Name"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                  Human-readable name shown to users in dropdowns
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              }}
            </ConfigForm>
          )}

          {activeTab === 'branding' && (
            <ConfigForm
              initialData={editedConfig.branding}
              onSave={(data) => {
                setEditedConfig(prev => ({ ...prev, branding: data }));
                setEditMode(false);
              }}
              onCancel={() => setEditMode(false)}
              title="Edit Branding"
              description="Update colors, logos, and company information"
            >
              {(data, updateField, errors) => (
                <div className="space-y-6">
                  {/* Colors Section - branding.js */}
                  <div className="border-b border-gray-200 pb-6">
                    <h4 className="text-md font-semibold mb-4 text-gray-900">Brand Colors</h4>
                    <p className="text-xs text-gray-500 mb-3">File: configs/visual/branding.js</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <ColorFieldEditor
                        label="primaryColor"
                        value={data.primaryColor}
                        onChange={(val) => updateField('primaryColor', val)}
                        error={errors.primaryColor}
                        helpText="Main brand color (CSS variable or hex)"
                      />
                      <ColorFieldEditor
                        label="accentColor"
                        value={data.accentColor}
                        onChange={(val) => updateField('accentColor', val)}
                        error={errors.accentColor}
                        helpText="Accent/secondary color"
                      />
                    </div>
                  </div>

                  {/* Logo Section - branding.js */}
                  <div className="border-b border-gray-200 pb-6">
                    <h4 className="text-md font-semibold mb-4 text-gray-900">Logo</h4>
                    <p className="text-xs text-gray-500 mb-3">File: configs/visual/branding.js → logo object</p>
                    <div className="space-y-4">
                      <TextFieldEditor
                        label="logo.dataverse"
                        value={data.logo?.dataverse}
                        onChange={(val) => updateField('logo.dataverse', val)}
                        error={errors.logo?.dataverse}
                        helpText="Dataverse web resource path"
                      />
                      <TextFieldEditor
                        label="logo.fallback"
                        value={data.logo?.fallback}
                        onChange={(val) => updateField('logo.fallback', val)}
                        error={errors.logo?.fallback}
                        helpText="Fallback logo path (public folder)"
                      />
                    </div>
                  </div>

                  {/* Company Info Section - company.js */}
                  <div className="border-b border-gray-200 pb-6">
                    <h4 className="text-md font-semibold mb-4 text-gray-900">Company Information</h4>
                    <p className="text-xs text-gray-500 mb-3">File: configs/core/company.js</p>
                    <div className="space-y-4">
                      <TextFieldEditor
                        label="company.fullName"
                        value={data.company?.fullName}
                        onChange={(val) => updateField('company.fullName', val)}
                        error={errors.company?.fullName}
                        required
                        helpText="Full legal company name"
                      />
                      <TextFieldEditor
                        label="company.name"
                        value={data.company?.name}
                        onChange={(val) => updateField('company.name', val)}
                        error={errors.company?.name}
                        helpText="Short company name/acronym"
                      />
                    </div>
                  </div>

                  {/* Preview */}
                  <div>
                    <h4 className="text-md font-semibold mb-4 text-gray-900">Live Preview</h4>
                    <div className="p-6 bg-gray-50 rounded-lg border-2 border-gray-200">
                      <div className="flex items-center gap-4 mb-4">
                        <div
                          className="w-16 h-16 rounded-lg flex items-center justify-center text-white font-bold text-xl"
                          style={{ backgroundColor: data.primaryColor || '#1a7fa0' }}
                        >
                          {(data.company?.name || 'RFHL').charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold" style={{ color: data.primaryColor || '#1a7fa0' }}>
                            {data.company?.fullName || 'Company Name'}
                          </h3>
                          <p className="text-sm text-gray-600">{data.company?.name || 'SHORT'}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="px-4 py-2 rounded-lg text-white font-medium"
                          style={{ backgroundColor: data.primaryColor || '#1a7fa0' }}
                        >
                          Primary Button
                        </button>
                        <button
                          className="px-4 py-2 rounded-lg text-white font-medium"
                          style={{ backgroundColor: data.accentColor || '#C93593' }}
                        >
                          Accent Button
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </ConfigForm>
          )}

          {activeTab === 'tables' && (
            <ConfigForm
              initialData={editedConfig.tables}
              onSave={(data) => {
                setEditedConfig(prev => ({ ...prev, tables: data }));
                setEditMode(false);
                setShowAddTableForm(false);
                setNewTableKey('');
              }}
              onCancel={() => {
                setEditMode(false);
                setShowAddTableForm(false);
                setNewTableKey('');
              }}
              title="Edit Tables"
              description="Manage Dataverse table definitions and logical names"
            >
              {(data, updateField, errors) => (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Table Definitions
                    </label>
                    <p className="text-sm text-gray-500 mb-4">
                      Key: entity name (e.g., 'staffEntry'), Value: table suffix (e.g., 'staff_entries') - Prefix 'sk_' is automatically added
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    {Object.entries(data).filter(([key]) => key !== '').map(([key, val]) => {
                      // Extract suffix from full table name (remove sk_ prefix)
                      const suffix = val.replace(/^sk_/, '');
                      
                      return (
                        <div key={key} className="flex items-center gap-3">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">{key}:</span>
                            <div className="flex items-center gap-1 flex-1">
                              <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">sk_</span>
                              <input
                                type="text"
                                value={suffix}
                                onChange={(e) => {
                                  const newSuffix = e.target.value;
                                  const newValue = `sk_${newSuffix}`;
                                  const newData = {
                                    ...data,
                                    [key]: newValue
                                  };
                                  // Clean up empty keys
                                  if (newData['']) delete newData[''];
                                  updateField('', newData);
                                }}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const confirmed = window.confirm(`Remove table "${key}"?`);
                              if (confirmed) {
                                const newData = { ...data };
                                delete newData[key];
                                if (newData['']) delete newData[''];
                                updateField('', newData);
                              }
                            }}
                            className="text-red-500 hover:text-red-700 flex-shrink-0"
                            title="Remove table"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add new table */}
                  <div className="mt-4 pt-3 border-t border-gray-200">
                    {showAddTableForm ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-700">New Table:</span>
                          <input
                            type="text"
                            value={newTableKey}
                            onChange={(e) => setNewTableKey(e.target.value)}
                            placeholder="Enter table key (e.g., 'newTable')"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && newTableKey.trim()) {
                                const newValue = `sk_${newTableKey.trim().toLowerCase()}`;
                                const newData = {
                                  ...data,
                                  [newTableKey.trim()]: newValue
                                };
                                if (newData['']) delete newData[''];
                                updateField('', newData);
                                setNewTableKey('');
                                setShowAddTableForm(false);
                              }
                            }}
                            autoFocus
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (newTableKey.trim()) {
                                const newValue = `sk_${newTableKey.trim().toLowerCase()}`;
                                const newData = {
                                  ...data,
                                  [newTableKey.trim()]: newValue
                                };
                                if (newData['']) delete newData[''];
                                updateField('', newData);
                                setNewTableKey('');
                                setShowAddTableForm(false);
                              }
                            }}
                            disabled={!newTableKey.trim()}
                            className="px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                          >
                            Add Table
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddTableForm(false);
                              setNewTableKey('');
                            }}
                            className="px-3 py-2 bg-gray-500 text-white text-sm rounded-lg hover:bg-gray-600"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowAddTableForm(true)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add Table
                      </button>
                    )}
                  </div>

                  {/* Empty state */}
                  {Object.keys(data).filter(key => key !== '').length === 0 && (
                    <div className="text-center py-4 text-sm text-gray-500">
                      No tables defined. Click "Add Table" to add one.
                    </div>
                  )}
                </div>
              )}
            </ConfigForm>
          )}

          {activeTab === 'features' && (
            <ConfigForm
              initialData={editedConfig.features}
              onSave={(data) => {
                setEditedConfig(prev => ({ ...prev, features: data }));
                setEditMode(false);
              }}
              onCancel={() => setEditMode(false)}
              title="Edit Features"
              description="Toggle feature flags and business rules"
            >
              {(data, updateField, errors) => (
                <div className="space-y-4">
                  {Object.entries(data).map(([key, value]) => (
                    <BooleanFieldEditor
                      key={key}
                      label={key.replace(/([A-Z])/g, ' $1').trim().replace(/^./, str => str.toUpperCase())}
                      value={value}
                      onChange={(val) => updateField(key, val)}
                      error={errors[key]}
                      trueLabel="Enabled"
                      falseLabel="Disabled"
                    />
                  ))}
                </div>
              )}
            </ConfigForm>
          )}

          {activeTab === 'fields' && (
            <ConfigForm
              key={`${selectedTableForFields}-${selectedField}`}
              initialData={editedConfig.fields[selectedTableForFields] || {}}
              onSave={(data) => {
                setEditedConfig(prev => ({
                  ...prev,
                  fields: {
                    ...prev.fields,
                    [selectedTableForFields]: data
                  }
                }));
                setEditMode(false);
                setSelectedField('');
                setShowAddFieldForm(false);
              }}
              onCancel={() => {
                setEditMode(false);
                setSelectedField('');
                setShowAddFieldForm(false);
              }}
              title={`Edit Fields for ${selectedTableForFields}`}
              description={`Select and edit individual field definitions`}
            >
              {(data, updateField, errors) => {
                // Auto-select first field if none selected
                if (!selectedField && Object.keys(data).length > 0 && !showAddFieldForm) {
                  setSelectedField(Object.keys(data)[0]);
                }

                const fieldKeys = Object.keys(data);
                const currentFieldDef = selectedField ? data[selectedField] : null;
                const currentFieldIndex = fieldKeys.indexOf(selectedField);

                return (
                  <div className="space-y-6">
                    {/* Table Selector */}
                    <div className="pb-4 border-b border-gray-200">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Table
                      </label>
                      <select
                        value={selectedTableForFields}
                        onChange={(e) => {
                          setSelectedTableForFields(e.target.value);
                          setSelectedField('');
                          setShowAddFieldForm(false);
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        {Object.keys(editedConfig.fields).map(tableKey => (
                          <option key={tableKey} value={tableKey}>
                            {tableKey}
                          </option>
                        ))}
                      </select>
                      <p className="text-sm text-gray-500 mt-2">
                        {fieldKeys.length} field{fieldKeys.length !== 1 ? 's' : ''} defined for this table
                      </p>
                    </div>

                    {/* Add New Field Form */}
                    {showAddFieldForm ? (
                      <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                        <h4 className="text-md font-semibold mb-3 text-gray-900">Add New Field</h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Field Key
                            </label>
                            <input
                              type="text"
                              value={newFieldKey}
                              onChange={(e) => setNewFieldKey(e.target.value)}
                              placeholder="e.g., customerName"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              autoFocus
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              CamelCase name for the field (e.g., customerName, loanAmount)
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (newFieldKey.trim()) {
                                  const fieldKey = newFieldKey.trim();
                                  const logicalName = `${config.prefix}${fieldKey.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
                                  const newData = {
                                    ...data,
                                    [fieldKey]: {
                                      logicalName: logicalName,
                                      displayName: fieldKey.replace(/([A-Z])/g, ' $1').trim(),
                                      type: 'text'
                                    }
                                  };
                                  updateField('', newData);
                                  setSelectedField(fieldKey);
                                  setNewFieldKey('');
                                  setShowAddFieldForm(false);
                                }
                              }}
                              disabled={!newFieldKey.trim()}
                              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                              Add Field
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddFieldForm(false);
                                setNewFieldKey('');
                              }}
                              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : fieldKeys.length === 0 ? (
                      /* Empty State */
                      <div className="text-center py-12">
                        <div className="text-gray-400 mb-4">
                          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No fields defined</h3>
                        <p className="text-sm text-gray-500 mb-4">
                          This table doesn't have any fields yet. Add your first field to get started.
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowAddFieldForm(true)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          Add First Field
                        </button>
                      </div>
                    ) : (
                      /* Field Selector + Editor */
                      <>
                        {/* Field Selector Dropdown */}
                        <div className="pb-4 border-b border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Select Field to Edit
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowAddFieldForm(true)}
                              className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                              </svg>
                              Add New Field
                            </button>
                          </div>
                          <select
                            value={selectedField}
                            onChange={(e) => setSelectedField(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            {fieldKeys.map(fieldKey => (
                              <option key={fieldKey} value={fieldKey}>
                                {fieldKey}
                              </option>
                            ))}
                          </select>
                          <p className="text-xs text-gray-500 mt-2">
                            Editing field {currentFieldIndex + 1} of {fieldKeys.length}
                          </p>
                        </div>

                        {/* Field Editor */}
                        {currentFieldDef && (
                          <div className="p-6 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="text-lg font-semibold text-gray-900">{selectedField}</h4>
                              <button
                                type="button"
                                onClick={() => {
                                  const confirmed = window.confirm(`Remove field "${selectedField}"?\n\nThis will delete all field properties.`);
                                  if (confirmed) {
                                    const newData = { ...data };
                                    delete newData[selectedField];
                                    updateField('', newData);
                                    setSelectedField(Object.keys(newData)[0] || '');
                                  }
                                }}
                                className="text-sm text-red-600 hover:text-red-700 font-medium"
                              >
                                Remove Field
                              </button>
                            </div>
                            
                            <div className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Logical Name
                                </label>
                                <div className="flex items-center gap-1">
                                  <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    {config.prefix}
                                  </span>
                                  <input
                                    type="text"
                                    value={(currentFieldDef.logicalName || '').replace(new RegExp(`^${config.prefix}`), '')}
                                    onChange={(e) => {
                                      const suffix = e.target.value;
                                      const newValue = `${config.prefix}${suffix}`;
                                      updateField(`${selectedField}.logicalName`, newValue);
                                    }}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., customername"
                                  />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                  Field suffix only - publisher prefix ({config.prefix}) is automatically added
                                </p>
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Display Name
                                </label>
                                <input
                                  type="text"
                                  value={currentFieldDef.displayName || ''}
                                  onChange={(e) => updateField(`${selectedField}.displayName`, e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                  placeholder="e.g., Customer Name"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                  Human-readable name shown in forms and tables
                                </p>
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Field Type
                                </label>
                                <select
                                  value={currentFieldDef.type || 'text'}
                                  onChange={(e) => updateField(`${selectedField}.type`, e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                  <option value="text">Text</option>
                                  <option value="number">Number</option>
                                  <option value="date">Date</option>
                                  <option value="datetime">Date/Time</option>
                                  <option value="boolean">Boolean</option>
                                  <option value="lookup">Lookup</option>
                                  <option value="choice">Choice (Option Set)</option>
                                  <option value="currency">Currency</option>
                                  <option value="email">Email</option>
                                  <option value="phone">Phone</option>
                                  <option value="url">URL</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-1">
                                  Dataverse field type
                                </p>
                              </div>
                              
                              {currentFieldDef.type === 'lookup' && (
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Relationship Name
                                  </label>
                                  <input
                                    type="text"
                                    value={currentFieldDef.relationshipName || ''}
                                    onChange={(e) => updateField(`${selectedField}.relationshipName`, e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., sk_staffId"
                                  />
                                  <p className="text-xs text-gray-500 mt-1">
                                    The Dataverse lookup relationship name
                                  </p>
                                </div>
                              )}
                              
                              {currentFieldDef.type === 'choice' && (
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Choice Field Name
                                  </label>
                                  <input
                                    type="text"
                                    value={currentFieldDef.choiceFieldName || ''}
                                    onChange={(e) => updateField(`${selectedField}.choiceFieldName`, e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., sk_position"
                                  />
                                  <p className="text-xs text-gray-500 mt-1">
                                    The Dataverse choice/option set field name
                                  </p>
                                </div>
                              )}

                              {currentFieldDef.required !== undefined && (
                                <div>
                                  <label className="flex items-center gap-2">
                                    <input
                                      type="checkbox"
                                      checked={currentFieldDef.required || false}
                                      onChange={(e) => updateField(`${selectedField}.required`, e.target.checked)}
                                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700">Required Field</span>
                                  </label>
                                  <p className="text-xs text-gray-500 mt-1 ml-6">
                                    Field must have a value in forms
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              }}
            </ConfigForm>
          )}

          {activeTab === 'relationships' && (
            <div className="space-y-6">
              {/* Header with Actions */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Relationship Manager</h2>
                  <p className="text-sm text-gray-500">Configure parent-child relationships between choice fields</p>
                </div>
                <button
                  onClick={() => {
                    setShowCreateRelationshipForm(!showCreateRelationshipForm);
                    if (!showCreateRelationshipForm) {
                      setSelectedParentField('');
                      setSelectedChildField('');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  {showCreateRelationshipForm ? 'Hide Form' : 'Create New Relationship'}
                </button>
              </div>

              {/* Create Relationship Form */}
              {showCreateRelationshipForm && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Create New Relationship</h3>
                    <p className="text-sm text-gray-500">Select parent and child fields to create a cascading relationship</p>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Parent Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Parent Field (Single Select)
                        </label>
                        <select
                          value={selectedParentField}
                          onChange={(e) => setSelectedParentField(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Select parent field...</option>
                          {Object.keys(editedConfig.choices).map(fieldName => (
                            <option key={fieldName} value={fieldName}>{fieldName}</option>
                          ))}
                        </select>
                      </div>

                      {/* Child Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Child Field (Multi-Select)
                        </label>
                        <select
                          value={selectedChildField}
                          onChange={(e) => setSelectedChildField(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Select child field...</option>
                          {Object.keys(editedConfig.choices)
                            .filter(field => field !== selectedParentField)
                            .map(fieldName => (
                              <option key={fieldName} value={fieldName}>{fieldName}</option>
                            ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                      <button
                        onClick={() => {
                          setShowCreateRelationshipForm(false);
                          setSelectedParentField('');
                          setSelectedChildField('');
                        }}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (!selectedParentField || !selectedChildField) {
                            alert('Please select both parent and child fields');
                            return;
                          }
                          if (selectedParentField === selectedChildField) {
                            alert('Parent and child fields must be different');
                            return;
                          }

                          const newRelationship = {
                            id: Date.now(),
                            parentField: selectedParentField,
                            childField: selectedChildField,
                            mappings: {},
                            createdAt: new Date().toISOString()
                          };

                          setEditedConfig(prev => ({
                            ...prev,
                            relationships: {
                              ...prev.relationships,
                              [`${selectedParentField}_to_${selectedChildField}`]: newRelationship
                            }
                          }));

                          // Auto-expand new relationship
                          setTimeout(() => {
                            setExpandedRelationships(prev => ({
                              ...prev,
                              [newRelationship.id]: true
                            }));
                          }, 100);

                          setSelectedParentField('');
                          setSelectedChildField('');
                          setShowCreateRelationshipForm(false);
                        }}
                        disabled={!selectedParentField || !selectedChildField}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                      >
                        Create Relationship
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Existing Relationships */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Existing Relationships</h3>
                  <p className="text-sm text-gray-500">
                    {Object.keys(editedConfig.relationships || {}).length} relationship{Object.keys(editedConfig.relationships || {}).length !== 1 ? 's' : ''} configured
                  </p>
                </div>

                {Object.keys(editedConfig.relationships || {}).length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <svg className="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <p className="text-sm">No relationships configured yet</p>
                    <p className="text-xs text-gray-400 mt-1">Click "Create New Relationship" to get started</p>
                  </div>
                ) : (
                  <div className="p-6 space-y-3">
                    {Object.entries(editedConfig.relationships || {}).map(([key, relationship], index) => {
                      // Handle both formats: sourceField/targetField OR parentField/childField
                      const sourceField = relationship.sourceField || relationship.parentField;
                      const targetField = relationship.targetField || relationship.childField;
                      const sourceFieldName = sourceField?.replace(/^sk_/, '') || 'unknown';
                      const targetFieldName = targetField?.replace(/^sk_/, '') || 'unknown';
                      
                      return (
                        <div key={key} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <div 
                            className="flex items-center justify-between cursor-pointer hover:bg-gray-100 p-2 -m-2 rounded-lg transition-colors"
                            onClick={() => {
                              setExpandedRelationships(prev => ({
                                ...prev,
                                [key]: !prev[key]
                              }));
                            }}
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold text-sm">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="px-3 py-1 bg-blue-500 text-white rounded-md font-medium text-sm">
                                    {sourceFieldName}
                                  </span>
                                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                  </svg>
                                  <span className="px-3 py-1 bg-purple-500 text-white rounded-md font-medium text-sm">
                                    {targetFieldName}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    ({Object.keys(relationship.mappings || {}).length} mappings)
                                  </span>
                                </div>
                                {relationship.description && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    {relationship.description}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (window.confirm(`Remove relationship "${sourceFieldName} → ${targetFieldName}"?`)) {
                                    const newRelationships = { ...editedConfig.relationships };
                                    delete newRelationships[key];
                                    setEditedConfig(prev => ({
                                      ...prev,
                                      relationships: newRelationships
                                    }));
                                  }
                                }}
                                className="text-red-600 hover:text-red-900 text-sm px-2 py-1 rounded hover:bg-red-50 transition-colors"
                              >
                                Delete
                              </button>
                              <svg 
                                className={`w-5 h-5 text-gray-400 transition-transform ${expandedRelationships[key] ? 'rotate-180' : ''}`} 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </div>

                          {/* Expanded Mapping Configuration */}
                          {expandedRelationships[key] && (
                            <div className="mt-4 bg-white rounded-lg p-4 border border-gray-200">
                              <h4 className="text-sm font-medium text-gray-700 mb-3">
                                Configure Mappings: When {sourceFieldName} value is selected, show these {targetFieldName} options
                              </h4>
                              
                              <div className="space-y-3">
                                {/* Get source field choices - try with and without sk_ prefix */}
                                {(() => {
                                  const sourceChoices = editedConfig.choices[sourceFieldName] || editedConfig.choices[sourceField] || [];
                                  const targetChoices = editedConfig.choices[targetFieldName] || editedConfig.choices[targetField] || [];
                                  
                                  if (sourceChoices.length === 0) {
                                    return (
                                      <div className="text-center py-8 text-gray-500">
                                        <p className="text-sm">No choice options found for <strong>{sourceFieldName}</strong></p>
                                        <p className="text-xs mt-1">Make sure the field is defined in the Choices tab</p>
                                      </div>
                                    );
                                  }
                                  
                                  return sourceChoices.map((parentOption) => {
                                    // Get the mapped values for this parent
                                    const mappedValues = relationship.mappings?.[parentOption.value] || [];
                                    const mappedCount = Array.isArray(mappedValues) ? mappedValues.length : 0;
                                    
                                    return (
                                      <div key={parentOption.value} className="border border-gray-200 rounded-lg p-3">
                                        <div className="flex items-center justify-between mb-2">
                                          <span className="font-medium text-gray-900">
                                            {parentOption.label}
                                          </span>
                                          <span className="text-xs text-gray-500">
                                            {mappedCount} child option{mappedCount !== 1 ? 's' : ''} selected
                                          </span>
                                        </div>
                                        
                                        {targetChoices.length === 0 ? (
                                          <div className="text-sm text-gray-500 py-2">
                                            No choice options found for <strong>{targetFieldName}</strong>
                                          </div>
                                        ) : (
                                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                                            {targetChoices.map((childOption) => {
                                              const isChecked = Array.isArray(mappedValues) 
                                                && mappedValues.includes(childOption.value);
                                              
                                              return (
                                                <label key={childOption.value} className="flex items-center gap-2">
                                                  <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={(e) => {
                                                      const checked = e.target.checked;
                                                      setEditedConfig(prev => {
                                                        const newRelationships = { ...prev.relationships };
                                                        const rel = newRelationships[key];
                                                        if (!rel.mappings) rel.mappings = {};
                                                        
                                                        // Ensure mappings[parentOption.value] is an array
                                                        if (!Array.isArray(rel.mappings[parentOption.value])) {
                                                          rel.mappings[parentOption.value] = [];
                                                        }
                                                        
                                                        if (checked) {
                                                          if (!rel.mappings[parentOption.value].includes(childOption.value)) {
                                                            rel.mappings[parentOption.value] = [...rel.mappings[parentOption.value], childOption.value];
                                                          }
                                                        } else {
                                                          rel.mappings[parentOption.value] = rel.mappings[parentOption.value].filter(v => v !== childOption.value);
                                                        }
                                                        
                                                        return {
                                                          ...prev,
                                                          relationships: newRelationships
                                                        };
                                                      });
                                                    }}
                                                    className="rounded border-gray-300 text-blue-500 focus:ring-blue-500"
                                                  />
                                                  <span className="text-sm text-gray-700">
                                                    {childOption.label}
                                                  </span>
                                                </label>
                                              );
                                            })}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  });
                                })()}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        /* View-Only Display */
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold capitalize">{activeTab} Configuration</h3>
            <Button
              size="sm"
              onClick={() => setEditMode(true)}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              }
            >
              Edit {activeTab}
            </Button>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <pre className="text-xs text-gray-800 overflow-auto max-h-96">
              {JSON.stringify(editedConfig[activeTab], null, 2)}
            </pre>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            <p><strong>Original:</strong> Loaded from <code>configs/{activeTab}.js</code></p>
            <p><strong>Status:</strong> {changes.length > 0 ? `${changes.length} changes tracked` : 'No changes'}</p>
          </div>
        </Card>
      )}

      {/* Success Message */}
      {!editMode && changes.length > 0 && (
        <Card className="mt-6 bg-green-50 border-green-200">
          <div className="flex items-start gap-3">
            <svg className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h4 className="font-semibold text-green-900 mb-1">Changes Detected</h4>
              <p className="text-sm text-green-700 mb-2">
                You have <strong>{changes.length} change{changes.length !== 1 ? 's' : ''}</strong> ready to export.
              </p>
              <p className="text-sm text-green-700">
                Click <strong>"Generate AI Instructions"</strong> above to download the JSON file.
              </p>
            </div>
          </div>
        </Card>
      )}
      </div>
    </PageWrapper>
  );
};

export default ConfigEditor;

