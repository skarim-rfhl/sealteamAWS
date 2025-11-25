/**
 * @file FieldRelationships.jsx - Configure hierarchical relationships between choice fields
 * @purpose Admin interface for defining parent-child relationships between Dataverse choice fields
 * 
 * @description
 * The FieldRelationships page provides an administrative interface for configuring
 * cascading dropdown relationships between choice fields. This allows administrators
 * to define hierarchical dependencies (e.g., Territory → Region → Branch) that enable
 * context-aware filtering in forms throughout the application.
 * 
 * This is an advanced admin feature that directly impacts form behavior and data
 * relationships across the entire application.
 * 
 * @component FieldRelationships
 * @dependencies
 * - React (hooks: useState, useEffect)
 * - useAppContext (centralized data and state management)
 * - relationshipConfigService (service for managing relationship configurations)
 * - withRoleAccess (HOC for role-based access control)
 * - AccessDenied (component for unauthorized access)
 * 
 * @features
 * - Define parent-child relationships between choice fields
 * - Visual relationship mapping (parent → child)
 * - Configure relationship options (which parent values map to which child values)
 * - Collapsible relationship sections
 * - Create/Edit/Delete relationship configurations
 * - Real-time validation of relationship definitions
 * - Loading states for async operations
 * - Admin-only access (role-based restriction)
 * 
 * @state
 * - relationships: Array of configured parent-child relationships
 * - selectedParent: Currently selected parent field for new relationship
 * - selectedChild: Currently selected child field for new relationship
 * - relationshipOptions: Mapping of parent values to child values
 * - loading: Global loading state
 * - loadingOptions: Per-relationship loading states
 * - expandedRelationships: Collapsible section states
 * - showCreateForm: Create form visibility
 * 
 * @relationshipTypes
 * Common relationships configured:
 * - Territory → Region (territories contain multiple regions)
 * - Region → Branch (regions contain multiple branches)
 * - Territory → Branch (direct territory-to-branch mapping)
 * - Function → Department (functions belong to departments)
 * 
 * @accessControl
 * This page requires admin privileges:
 * - Wrapped with withRoleAccess HOC
 * - Only users with "Administrator" role can access
 * - Shows AccessDenied component for unauthorized users
 * 
 * @see docs/guides/technical/dataverse.md
 * @see src/services/RelationshipConfigService.js
 * @see src/components/RelationshipFilteredDropdown.jsx
 */

import React, { useState, useEffect } from 'react';
import { useAppContext } from '../hooks/useAppContext.js';
import { relationshipConfigService } from '../services/RelationshipConfigService.js';
import { auditTrailService } from '../services/AuditTrailService.js';
import withRoleAccess from '../components/withRoleAccess';
import AccessDenied from '../components/AccessDenied';
import { PageWrapper, Button, DetailModal, Badge } from '../components';
import config from '../../configs/index.js';

// ============================================================================
// COMPONENT: FieldRelationships
// ============================================================================

const FieldRelationships = () => {
  const { 
    choiceFields = [], 
    choiceFieldsLoaded, 
    getChoiceOptions, 
    addNotification 
  } = useAppContext();
  
  // State for relationship configuration
  const [relationships, setRelationships] = useState([]);
  const [selectedParent, setSelectedParent] = useState('');
  const [selectedChild, setSelectedChild] = useState('');
  const [relationshipOptions, setRelationshipOptions] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState({}); // Track loading state per relationship
  
  // UI state for collapsible sections
  const [expandedRelationships, setExpandedRelationships] = useState({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // Save state management
  const [pendingChanges, setPendingChanges] = useState({});
  const [originalMappings, setOriginalMappings] = useState({}); // Track original mappings for comparison
  const [isSaving, setIsSaving] = useState(false);
  
  // Tab and audit trail state
  const [activeTab, setActiveTab] = useState('manage');
  const [auditTrailData, setAuditTrailData] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [expandedAuditEntries, setExpandedAuditEntries] = useState({});
  const [selectedAuditEntry, setSelectedAuditEntry] = useState(null);
  const [showAuditModal, setShowAuditModal] = useState(false);

  // Load existing relationships on component mount
  useEffect(() => {
    console.log('[DEBUG] FieldRelationships - choiceFieldsLoaded:', choiceFieldsLoaded);
    console.log('[DEBUG] FieldRelationships - choiceFields:', choiceFields);
    if (choiceFieldsLoaded) {
      loadRelationships();
      loadAuditTrail();
    }
  }, [choiceFieldsLoaded, choiceFields]);

  // Live refresh when audit trail is updated
  useEffect(() => {
    const handleAuditLogged = (e) => {
      if (e?.detail?.entryId?.startsWith('field-relationships-audit-')) {
        console.log('[NOTIFY] Field Relationships: Received auditTrailLogged event, refreshing audit trail');
        loadAuditTrail();
      }
    };

    const handleRelationshipDataUpdated = (e) => {
      console.log('[NOTIFY] Field Relationships: Received relationshipDataUpdated event, refreshing data');
      loadRelationships();
      loadAuditTrail();
    };
    
    window.addEventListener('auditTrailLogged', handleAuditLogged);
    window.addEventListener('relationshipDataUpdated', handleRelationshipDataUpdated);
    return () => {
      window.removeEventListener('auditTrailLogged', handleAuditLogged);
      window.removeEventListener('relationshipDataUpdated', handleRelationshipDataUpdated);
    };
  }, []);

  const loadAuditTrail = async () => {
    try {
      setAuditLoading(true);
      const auditData = await auditTrailService.getFieldRelationshipsAuditTrail();
      setAuditTrailData(auditData);
    } catch (error) {
      console.error('Failed to load audit trail:', error);
    } finally {
      setAuditLoading(false);
    }
  };


  const loadRelationships = async () => {
    try {
      setLoading(true);
      console.log('[REFRESH] Loading relationships from web resource...');
      
      // Load from web resource first
      const config = await relationshipConfigService.loadConfiguration();
      const relationships = config.relationships || [];
      
      setRelationships(relationships);
      
      // Store original mappings for change tracking
      const originalMappingsData = {};
      relationships.forEach(rel => {
        originalMappingsData[rel.id] = JSON.parse(JSON.stringify(rel.mappings || {}));
      });
      setOriginalMappings(originalMappingsData);
      
      console.log('[SUCCESS] Relationships loaded from web resource:', relationships);
      
      // Fallback to localStorage if web resource is empty
      if (relationships.length === 0) {
        const stored = localStorage.getItem('fieldRelationships');
        if (stored) {
          const parsed = JSON.parse(stored);
          setRelationships(parsed);
          console.log('[REFRESH] Fallback: Relationships loaded from browser storage:', parsed);
        }
      }
    } catch (error) {
      console.error('Error loading relationships:', error);
      addNotification('Error loading relationships from web resource', 'error');
      
      // Fallback to localStorage
      const stored = localStorage.getItem('fieldRelationships');
      if (stored) {
        const parsed = JSON.parse(stored);
        setRelationships(parsed);
        console.log('[REFRESH] Fallback: Relationships loaded from browser storage:', parsed);
      } else {
        setRelationships([]);
      }
    } finally {
      setLoading(false);
    }
  };


  const handleCreateRelationship = async () => {
    if (!selectedParent || !selectedChild) {
      addNotification('Please select both parent and child fields', 'warning');
      return;
    }

    if (selectedParent === selectedChild) {
      addNotification('Parent and child fields must be different', 'warning');
      return;
    }

    // Check if relationship already exists
    const existingRelationship = relationships.find(
      r => r.parentField === selectedParent && r.childField === selectedChild
    );
    
    if (existingRelationship) {
      addNotification('This relationship already exists', 'warning');
      return;
    }

    const parentField = choiceFields.find(f => f.name === selectedParent);
    const childField = choiceFields.find(f => f.name === selectedChild);

    const newRelationship = {
      id: Date.now(),
      parentField: selectedParent,
      childField: selectedChild,
      parentLabel: parentField?.displayName || selectedParent,
      childLabel: childField?.displayName || selectedChild,
      mappings: {},
      createdAt: new Date().toISOString()
    };

    const updatedRelationships = [...relationships, newRelationship];
    setRelationships(updatedRelationships);
    
    // Save to web resource and browser storage
    await saveRelationshipsToStorage(updatedRelationships);
    
    // Log to audit trail
    await auditTrailService.logFieldRelationshipOperation(
      'Created',
      parentField?.displayName || selectedParent,
      childField?.displayName || selectedChild,
      0,
      { operation: 'Create Relationship' }
    );
    
    setSelectedParent('');
    setSelectedChild('');
    setShowCreateForm(false);
    addNotification(`Relationship "${parentField?.displayName} → ${childField?.displayName}" created successfully`, 'success');
    
    // Auto-expand the new relationship
    setTimeout(() => {
      setExpandedRelationships(prev => ({
        ...prev,
        [newRelationship.id]: true
      }));
    }, 100);
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      console.log('[REFRESH] Manual refresh requested...');
      
      // Clear cache and reload relationships
      await relationshipConfigService.refresh();
      await loadRelationships();
      
      addNotification('Data refreshed successfully', 'success');
    } catch (error) {
      console.error('[ERROR] Error refreshing data:', error);
      addNotification('Failed to refresh data: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRelationship = async (relationshipId) => {
    if (window.confirm('Are you sure you want to delete this relationship?')) {
      try {
        setLoading(true);
        
        // Find the relationship to get its field information
        const relationshipToDelete = relationships.find(r => r.id === relationshipId);
        if (!relationshipToDelete) {
          addNotification('Relationship not found', 'error');
          return;
        }

        // Delete from Dataverse table
        await relationshipConfigService.deleteRelationship(
          relationshipToDelete.parentField, 
          relationshipToDelete.childField
        );

        // Update local state
        const updatedRelationships = relationships.filter(r => r.id !== relationshipId);
        setRelationships(updatedRelationships);
        
        // Also save to localStorage as backup
        await saveRelationshipsToStorage(updatedRelationships);
        
        // Log to audit trail
        await auditTrailService.logFieldRelationshipOperation(
          'Deleted',
          relationshipToDelete.parentLabel || relationshipToDelete.parentField,
          relationshipToDelete.childLabel || relationshipToDelete.childField,
          Object.keys(relationshipToDelete.mappings || {}).length,
          { operation: 'Delete Relationship' }
        );
        
        addNotification('Relationship deleted successfully', 'success');
      } catch (error) {
        console.error('[ERROR] Error deleting relationship:', error);
        addNotification('Failed to delete relationship: ' + error.message, 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleMappingChange = (parentValue, childValue, checked, relationshipId) => {
    console.log('[DEBUG] Checkbox clicked:', { parentValue, childValue, checked, relationshipId });
    
    // Update local state immediately for UI responsiveness
    setRelationships(prev => {
      const updated = prev.map(rel => {
        if (rel.id === relationshipId) {
          const updatedMappings = { ...rel.mappings };
          if (!updatedMappings[parentValue]) {
            updatedMappings[parentValue] = [];
          }
          
          if (checked) {
            if (!updatedMappings[parentValue].includes(childValue)) {
              updatedMappings[parentValue].push(childValue);
            }
          } else {
            updatedMappings[parentValue] = updatedMappings[parentValue].filter(v => v !== childValue);
          }
          
          console.log('[DEBUG] Updated relationship mappings locally:', updatedMappings);
          return { ...rel, mappings: updatedMappings };
        }
        return rel;
      });
      return updated;
    });

    // Track pending changes for save button
    setPendingChanges(prev => ({
      ...prev,
      [relationshipId]: true
    }));
  };

  const handleSaveAllChanges = async () => {
    const changedRelationshipIds = Object.keys(pendingChanges).filter(id => pendingChanges[id]);
    
    if (changedRelationshipIds.length === 0) {
      addNotification('No changes to save', 'info');
      return;
    }

    try {
      setIsSaving(true);
      console.log('[SAVE] Saving changes for relationships:', changedRelationshipIds);
      
      // Save all relationships to storage
      await saveRelationshipsToStorage(relationships);
      
      // Collect all changes from all relationships for a single grouped audit entry
      const allChanges = [];
      const relationshipChanges = {};
      let totalAddedMappings = 0;
      let totalRemovedMappings = 0;
      let totalMappings = 0;
      
      for (const relationshipId of changedRelationshipIds) {
        const relationship = relationships.find(r => r.id === parseInt(relationshipId));
        if (relationship) {
          // Generate detailed change information
          const changes = generateMappingChangeDetails(
            parseInt(relationshipId), 
            relationship.mappings, 
            originalMappings
          );
          
          // Get options for formatting - use choice fields data as fallback
          const relOptions = relationshipOptions[relationshipId];
          let parentOptions = relOptions?.parentOptions || [];
          let childOptions = relOptions?.childOptions || [];
          
          // Fallback to choice fields data if relationship options not available
          if (parentOptions.length === 0 || childOptions.length === 0) {
            console.log('[REFRESH] Relationship options empty, trying choice fields fallback...');
            console.log('[REFRESH] Available choice fields:', choiceFields?.map(f => ({ name: f.name, hasOptions: !!f.options })));
            
            const parentField = choiceFields?.find(f => f.name === relationship.parentField);
            const childField = choiceFields?.find(f => f.name === relationship.childField);
            
            console.log('[REFRESH] Parent field found:', parentField?.name, 'with options:', parentField?.options?.length);
            console.log('[REFRESH] Child field found:', childField?.name, 'with options:', childField?.options?.length);
            
            if (parentField?.options) {
              parentOptions = parentField.options;
              console.log('[REFRESH] Using parent options from choice fields:', parentOptions);
            }
            if (childField?.options) {
              childOptions = childField.options;
              console.log('[REFRESH] Using child options from choice fields:', childOptions);
            }
          }
          
          
          // Format change descriptions
          const changeDescriptions = formatMappingChangesForAudit(changes, parentOptions, childOptions);
          
          // Count mappings for summary
          const addedCount = Object.values(changes.added).flat().length;
          const removedCount = Object.values(changes.removed).flat().length;
          totalAddedMappings += addedCount;
          totalRemovedMappings += removedCount;
          totalMappings += Object.keys(relationship.mappings || {}).length;
          
          // Store relationship-specific changes
          if (changeDescriptions.length > 0) {
            relationshipChanges[`${relationship.parentLabel || relationship.parentField} → ${relationship.childLabel || relationship.childField}`] = {
              changes: changes,
              descriptions: changeDescriptions,
              mappingCount: Object.keys(relationship.mappings || {}).length
            };
          }
        }
      }
      
      // Create a single grouped audit entry if there are any changes
      if (Object.keys(relationshipChanges).length > 0) {
        const relationshipNames = Object.keys(relationshipChanges);
        const relationshipCount = relationshipNames.length;
        
        // Create summary
        const summaryParts = [];
        if (totalAddedMappings > 0) summaryParts.push(`Added ${totalAddedMappings} mapping${totalAddedMappings !== 1 ? 's' : ''}`);
        if (totalRemovedMappings > 0) summaryParts.push(`Removed ${totalRemovedMappings} mapping${totalRemovedMappings !== 1 ? 's' : ''}`);
        
        const summary = `${relationshipCount} relationship${relationshipCount !== 1 ? 's' : ''}: ${summaryParts.join(', ')}`;
        
        // Create detailed audit data
        const auditDetails = {
          operation: 'Save Mappings',
          relationshipChanges: relationshipChanges,
          summary: summary,
          totalAddedMappings: totalAddedMappings,
          totalRemovedMappings: totalRemovedMappings,
          relationshipCount: relationshipCount,
          totalMappings: totalMappings
        };
        
        // Log single grouped audit entry
        await auditTrailService.logFieldRelationshipOperation(
          'Updated',
          relationshipCount === 1 ? relationshipNames[0] : `${relationshipCount} relationships`,
          'Field Mappings',
          totalMappings,
          auditDetails
        );
      }
      
      // Clear pending changes and update original mappings
      setPendingChanges({});
      
      // Update original mappings to current state
      const updatedOriginalMappings = { ...originalMappings };
      relationships.forEach(rel => {
        updatedOriginalMappings[rel.id] = JSON.parse(JSON.stringify(rel.mappings || {}));
      });
      setOriginalMappings(updatedOriginalMappings);
      
      // Smart refresh: reload relationships and audit trail
      await Promise.all([
        loadRelationships(),
        loadAuditTrail()
      ]);
      
      addNotification(`Successfully saved changes for ${changedRelationshipIds.length} relationship${changedRelationshipIds.length !== 1 ? 's' : ''}`, 'success');
      
      // Trigger a smart app refresh to make changes available
      console.log('[REFRESH] Triggering smart app refresh...');
      window.dispatchEvent(new CustomEvent('relationshipDataUpdated', {
        detail: { relationshipIds: changedRelationshipIds }
      }));
      
    } catch (error) {
      console.error('[ERROR] Error saving changes:', error);
      addNotification('Failed to save changes: ' + error.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const hasPendingChanges = Object.values(pendingChanges).some(hasChanges => hasChanges);

  // Function to toggle expanded audit entry details
  const toggleAuditEntryExpansion = (entryId) => {
    setExpandedAuditEntries(prev => ({
      ...prev,
      [entryId]: !prev[entryId]
    }));
  };

  // Function to open audit details modal
  const openAuditModal = (entry) => {
    setSelectedAuditEntry(entry);
    setShowAuditModal(true);
  };

  // Function to close audit details modal
  const closeAuditModal = () => {
    setSelectedAuditEntry(null);
    setShowAuditModal(false);
  };

  // Function to compare mappings and generate change details
  const generateMappingChangeDetails = (relationshipId, currentMappings, originalMappings) => {
    const original = originalMappings[relationshipId] || {};
    const current = currentMappings || {};
    
    const changes = {
      added: {},
      removed: {},
      unchanged: {}
    };
    
    // Get all parent values (union of original and current)
    const allParentValues = new Set([
      ...Object.keys(original),
      ...Object.keys(current)
    ]);
    
    allParentValues.forEach(parentValue => {
      const originalChildren = new Set(original[parentValue] || []);
      const currentChildren = new Set(current[parentValue] || []);
      
      // Find added children
      const addedChildren = [...currentChildren].filter(child => !originalChildren.has(child));
      if (addedChildren.length > 0) {
        changes.added[parentValue] = addedChildren;
      }
      
      // Find removed children
      const removedChildren = [...originalChildren].filter(child => !currentChildren.has(child));
      if (removedChildren.length > 0) {
        changes.removed[parentValue] = removedChildren;
      }
      
      // Find unchanged children
      const unchangedChildren = [...originalChildren].filter(child => currentChildren.has(child));
      if (unchangedChildren.length > 0) {
        changes.unchanged[parentValue] = unchangedChildren;
      }
    });
    
    return changes;
  };

  // Function to format mapping changes for display
  const formatMappingChangesForAudit = (changes, parentOptions, childOptions) => {
    const descriptions = [];
    
    // Format added mappings with clean labels
    Object.entries(changes.added).forEach(([parentValue, childValues]) => {
      const parentLabel = getOptionLabel(parentValue, parentOptions) || parentValue;
      const childLabels = childValues.map(childValue => getOptionLabel(childValue, childOptions) || childValue);
      descriptions.push({
        type: 'added',
        parent: parentLabel,
        children: childLabels,
        text: `Added ${parentLabel} → ${childLabels.join(', ')}`
      });
    });
    
    // Format removed mappings with clean labels
    Object.entries(changes.removed).forEach(([parentValue, childValues]) => {
      const parentLabel = getOptionLabel(parentValue, parentOptions) || parentValue;
      const childLabels = childValues.map(childValue => getOptionLabel(childValue, childOptions) || childValue);
      descriptions.push({
        type: 'removed',
        parent: parentLabel,
        children: childLabels,
        text: `Removed ${parentLabel} → ${childLabels.join(', ')}`
      });
    });
    
    return descriptions;
  };


  const getFieldDisplayName = (fieldName) => {
    const field = Array.isArray(choiceFields) ? choiceFields.find(f => f.name === fieldName) : null;
    return field?.displayName || fieldName;
  };

  const getOptionLabel = (value, options) => {
    console.log('[DEBUG] GETTING LABEL FOR VALUE:', value, 'type:', typeof value, 'with options:', options);
    
    // First try the provided options - handle both string and number comparison
    const option = options.find(o => o.value === value || o.value === Number(value) || o.value === String(value));
    if (option?.label) {
      console.log('[SUCCESS] Found in provided options:', option.label);
      return option.label;
    }
    
    // AGGRESSIVE FALLBACK: Search ALL choice fields for this value - handle type conversion
    console.log('[DEBUG] AGGRESSIVE FALLBACK - searching ALL choice fields...');
    for (const field of choiceFields || []) {
      if (field.options) {
        const foundOption = field.options.find(opt => 
          opt.value === value || 
          opt.value === Number(value) || 
          opt.value === String(value)
        );
        if (foundOption?.label) {
          console.log('[SUCCESS] Found in aggressive search:', field.name, '->', foundOption.label);
          return foundOption.label;
        }
      }
    }
    
    console.log('[ERROR] NO LABEL FOUND for value:', value, 'type:', typeof value);
    return value; // Return original value if no label found
  };

  const saveRelationshipsToStorage = async (relationshipsToSave) => {
    try {
      // Save to web resource first
      const config = {
        relationships: relationshipsToSave,
        lastUpdated: new Date().toISOString(),
        version: '1.0'
      };
      
      await relationshipConfigService.saveConfiguration(config);
      console.log('[SUCCESS] Relationships saved to web resource:', relationshipsToSave);
      
      // Also save to localStorage as backup
      localStorage.setItem('fieldRelationships', JSON.stringify(relationshipsToSave));
      console.log('[SAVE] Relationships also saved to browser storage as backup');
      
    } catch (error) {
      console.error('[ERROR] Error saving to web resource, falling back to localStorage:', error);
      addNotification('Warning: Could not save to web resource, using local storage', 'warning');
      
      // Fallback to localStorage
      localStorage.setItem('fieldRelationships', JSON.stringify(relationshipsToSave));
      console.log('[SAVE] Relationships saved to browser storage as fallback:', relationshipsToSave);
    }
  };

  // Load dynamic choice field options from Dataverse
  const loadChoiceFieldOptions = async (fieldName, entity = config.tables.staffEntry) => {
    try {
      console.log(`[DEBUG] Loading dynamic options for field: ${fieldName} (entity: ${entity})`);
      const options = await getChoiceOptions(fieldName, entity);
      
      // Sort options alphabetically by label
      const sortedOptions = (options || []).sort((a, b) => {
        const labelA = (a.label || '').toLowerCase();
        const labelB = (b.label || '').toLowerCase();
        return labelA.localeCompare(labelB);
      });
      
      console.log(`[SUCCESS] Loaded and sorted ${sortedOptions.length} options for ${fieldName}:`, sortedOptions);
      return sortedOptions;
    } catch (error) {
      console.error(`[ERROR] Error loading options for ${fieldName}:`, error);
      addNotification(`Error loading options for ${fieldName}: ${error.message}`, 'error');
      return [];
    }
  };

  const toggleRelationshipExpansion = async (relationshipId) => {
    const isExpanding = !expandedRelationships[relationshipId];
    
    setExpandedRelationships(prev => ({
      ...prev,
      [relationshipId]: !prev[relationshipId]
    }));

    // If expanding, load the options for this specific relationship
    if (isExpanding) {
      const relationship = relationships.find(r => r.id === relationshipId);
      if (relationship) {
        try {
          // Set loading state for this relationship
          setLoadingOptions(prev => ({
            ...prev,
            [relationshipId]: true
          }));
          
          console.log('[DEBUG] Loading dynamic options for relationship:', relationship);
          
          // Determine the correct entity for each field
          const getEntityForField = (fieldName) => {
            // Staff management fields
            if (['sk_department', 'sk_position'].includes(fieldName)) {
              return config.tables.staffManagement;
            }
            // Default to staff entry
            return config.tables.staffEntry;
          };
          
          // Load dynamic options for both parent and child fields
          const [parentOpts, childOpts] = await Promise.all([
            loadChoiceFieldOptions(relationship.parentField, getEntityForField(relationship.parentField)),
            loadChoiceFieldOptions(relationship.childField, getEntityForField(relationship.childField))
          ]);
          
          // Store options per relationship
          setRelationshipOptions(prev => ({
            ...prev,
            [relationshipId]: {
              parentOptions: parentOpts,
              childOptions: childOpts
            }
          }));
          
          console.log('[SUCCESS] Dynamic parent options loaded for', relationship.parentField, ':', parentOpts);
          console.log('[SUCCESS] Dynamic child options loaded for', relationship.childField, ':', childOpts);
          
          // Load existing mappings for this relationship - use the actual relationship mappings
          console.log('[DEBUG] Loading existing mappings for relationship:', relationship.mappings);
        } catch (error) {
          console.error('Error loading dynamic relationship options:', error);
          addNotification('Error loading relationship options', 'error');
        } finally {
          // Clear loading state for this relationship
          setLoadingOptions(prev => ({
            ...prev,
            [relationshipId]: false
          }));
        }
      }
    }
  };

  const toggleCreateForm = () => {
    setShowCreateForm(!showCreateForm);
    if (!showCreateForm) {
      setSelectedParent('');
      setSelectedChild('');
    }
  };

  return (
    <PageWrapper
      title="Field Relationships"
      subtitle="Configure parent-child relationships between choice fields for cascading dropdowns"
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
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
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span>Manage Relationships</span>
                  {relationships.length > 0 && (
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                      {relationships.length}
                    </span>
                  )}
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
          <>

        {/* Action Buttons */}
        <div className="mb-6 flex justify-between items-center">
          <Button
            onClick={toggleCreateForm}
            variant="primary"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            {showCreateForm ? 'Hide Form' : 'Create New Relationship'}
          </Button>
          
          {hasPendingChanges && (
            <Button
              onClick={handleSaveAllChanges}
              disabled={isSaving}
              variant="secondary"
              icon={
                isSaving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                )
              }
            >
              {isSaving ? 'Saving...' : 'Save All Changes'}
            </Button>
          )}
        </div>

        {/* Create New Relationship Form */}
        {showCreateForm && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Create New Relationship</h2>
              <p className="text-sm text-gray-500">
                Select a parent field and child field to create a cascading relationship
              </p>
            </div>
            <div className="p-6">
              {!choiceFieldsLoaded ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)] mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading choice fields...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Parent Field Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Parent Field (Single Select)
                      </label>
                      <select
                        value={selectedParent}
                        onChange={(e) => setSelectedParent(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        disabled={!choiceFieldsLoaded}
                      >
                        <option value="">Select parent field...</option>
                        {Array.isArray(choiceFields) && choiceFields.map(field => (
                          <option key={field.name} value={field.name}>
                            {field.displayName} ({field.name})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Child Field Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Child Field (Multi-Select)
                      </label>
                      <select
                        value={selectedChild}
                        onChange={(e) => setSelectedChild(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        disabled={!choiceFieldsLoaded}
                      >
                        <option value="">Select child field...</option>
                        {Array.isArray(choiceFields) && choiceFields
                          .filter(field => field.name !== selectedParent)
                          .map(field => (
                            <option key={field.name} value={field.name}>
                              {field.displayName} ({field.name})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-between">
                    <div className="text-sm text-gray-500">
                      {relationships.length} relationship{relationships.length !== 1 ? 's' : ''} configured
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={toggleCreateForm}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          handleCreateRelationship();
                          // Keep form open for creating another
                        }}
                        disabled={!selectedParent || !selectedChild || loading}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create Relationship
                      </button>
                      <button
                        onClick={() => {
                          handleCreateRelationship();
                          toggleCreateForm(); // Close form after creating
                        }}
                        disabled={!selectedParent || !selectedChild || loading}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create & Close
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Existing Relationships */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Existing Relationships</h2>
            <p className="text-sm text-gray-500">
              {relationships.length} relationship{relationships.length !== 1 ? 's' : ''} configured
            </p>
          </div>

          {loading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)] mx-auto"></div>
              <p className="mt-2 text-gray-500">Loading relationships...</p>
            </div>
          ) : relationships.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="mt-2">No relationships configured yet</p>
              <p className="text-sm">Click "Create New Relationship" above to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {relationships.map((relationship, index) => (
                <div key={relationship.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                  <div 
                    className="flex items-center justify-between cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 p-2 -m-2 rounded-lg transition-colors"
                    onClick={() => toggleRelationshipExpansion(relationship.id)}
                  >
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-300 font-semibold text-sm">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="px-3 py-1 bg-blue-500 text-white rounded-md font-medium text-sm">
                            {relationship.parentLabel}
                          </span>
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                          </svg>
                          <span className="px-3 py-1 bg-purple-500 text-white rounded-md font-medium text-sm">
                            {relationship.childLabel}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            ({Object.keys(relationship.mappings || {}).length} mappings)
                          </span>
                        </div>
                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                          {relationship.parentField} → {relationship.childField}
                        </div>
                        {relationship.createdAt && (
                          <div className="text-xs text-gray-400 mt-1">
                            Created: {new Date(relationship.createdAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRelationship(relationship.id);
                        }}
                        className="text-red-600 hover:text-red-900 text-sm px-2 py-1 rounded hover:bg-red-50 transition-colors"
                      >
                        Delete
                      </button>
                      <svg 
                        className={`w-5 h-5 text-gray-400 transition-transform ${expandedRelationships[relationship.id] ? 'rotate-180' : ''}`} 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Collapsible Mapping Configuration */}
                  {expandedRelationships[relationship.id] && (
                    <div className="mt-4 bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">
                        Configure Mappings: When parent value is selected, show these child options
                      </h4>
                      
                      {loadingOptions[relationship.id] ? (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)] mx-auto"></div>
                          <p className="mt-2 text-gray-500">Loading choice field options...</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {relationshipOptions[relationship.id]?.parentOptions?.length > 0 ? relationshipOptions[relationship.id].parentOptions.map((parentOption) => (
                          <div key={parentOption.value} className="border border-gray-200 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-gray-900">
                                {parentOption.label}
                              </span>
                              <span className="text-xs text-gray-500">
                                {relationship.mappings[parentOption.value]?.length || 0} child option{(relationship.mappings[parentOption.value]?.length || 0) !== 1 ? 's' : ''} selected
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                              {relationshipOptions[relationship.id]?.childOptions?.length > 0 ? relationshipOptions[relationship.id].childOptions.map((childOption) => (
                                <label key={childOption.value} className="flex items-center space-x-2">
                                  <input
                                    type="checkbox"
                                    checked={relationship.mappings[parentOption.value]?.includes(childOption.value) || false}
                                    onChange={(e) => handleMappingChange(parentOption.value, childOption.value, e.target.checked, relationship.id)}
                                    className="rounded border-gray-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                                  />
                                  <span className="text-sm text-gray-700">
                                    {childOption.label}
                                  </span>
                                </label>
                              )) : (
                                <p className="text-sm text-gray-500 col-span-full">
                                  No child options available. Select a child field first.
                                </p>
                              )}
                            </div>
                          </div>
                        )) : (
                          <div className="text-center py-4">
                            <p className="text-sm text-gray-500">
                              Select a parent field to configure mappings
                            </p>
                          </div>
                        )}
                        </div>
                      )}

                      <div className="mt-4 flex justify-between items-center">
                        {pendingChanges[relationship.id] && (
                          <div className="flex items-center space-x-2 text-amber-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                            <span className="text-sm font-medium">Unsaved changes</span>
                          </div>
                        )}
                        <div className="text-sm text-gray-500">
                          Click "Save All Changes" to apply your mapping updates
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
          </>
        )}

        {/* Audit Trail Tab */}
        {activeTab === 'audit' && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Field Relationships Audit Trail</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Complete history of all relationship operations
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
                  No relationship operations have been recorded yet.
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
                          <span className="font-medium text-gray-900 dark:text-white">{entry.parentField}</span>
                          {' → '}
                          <span className="font-medium text-gray-900 dark:text-white">{entry.childField}</span>
                          {entry.mappingCount > 0 && (
                            <span className="text-gray-500 dark:text-gray-400"> ({entry.mappingCount} mappings)</span>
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
                    
                    {/* Show summary for Updated operations */}
                    {entry.action === 'Updated' && entry.fieldChanges?.summary && (
                      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {entry.fieldChanges.summary}
                          </div>
                          <button
                            onClick={() => openAuditModal(entry)}
                            className="flex items-center space-x-1 text-xs bg-[var(--color-primary)] text-white px-3 py-1 rounded-md hover:bg-[var(--color-primary-dark)] transition-colors"
                          >
                            <span>View Details</span>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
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

        {/* Audit Details Modal - Using NEW DetailModal Component */}
        <DetailModal
          isOpen={showAuditModal && selectedAuditEntry}
          onClose={closeAuditModal}
          title="Audit Trail Details"
          size="xl"
        >
          {selectedAuditEntry && (
            <div>
                {/* Operation Summary */}
                <div className="mb-6">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge 
                        variant={
                          selectedAuditEntry.action === 'Created' ? 'success' :
                          selectedAuditEntry.action === 'Updated' ? 'primary' :
                          'danger'
                        }
                        size="sm"
                      >
                        {selectedAuditEntry.action}
                      </Badge>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {selectedAuditEntry.formattedTimestamp}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900 dark:text-white">{selectedAuditEntry.parentField}</span>
                        <span>→</span>
                        <span className="font-medium text-gray-900 dark:text-white">{selectedAuditEntry.childField}</span>
                      </div>
                      <div className="mt-1">
                        by <span className="font-medium">{selectedAuditEntry.user}</span>
                        {selectedAuditEntry.userRole && (
                          <span className="text-gray-500 dark:text-gray-400"> ({selectedAuditEntry.userRole})</span>
                        )}
                      </div>
                      {selectedAuditEntry.fieldChanges?.summary && (
                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                          {selectedAuditEntry.fieldChanges.summary}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Detailed Changes */}
                {selectedAuditEntry.fieldChanges?.relationshipChanges && (
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4">
                      Detailed Changes
                    </h4>
                    <div className="space-y-4">
                      {Object.entries(selectedAuditEntry.fieldChanges.relationshipChanges).map(([relationshipName, relationshipData]) => (
                        <div key={relationshipName} className="bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden">
                          <div className="bg-gray-50 dark:bg-gray-800 px-4 py-3 border-b border-gray-200 dark:border-gray-600">
                            <h5 className="font-medium text-gray-900 dark:text-white">
                              {relationshipName}
                            </h5>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {relationshipData.mappingCount} total mappings
                            </p>
                          </div>
                          <div className="p-4">
                            <div className="space-y-3">
                              {relationshipData.descriptions.map((change, index) => (
                                <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                                  {change.type === 'added' ? (
                                    <div className="flex-shrink-0 w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                                      <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                      </svg>
                                    </div>
                                  ) : (
                                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                                      <svg className="w-4 h-4 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="flex-1">
                                    <div className={`font-medium ${
                                      change.type === 'added' 
                                        ? 'text-green-700 dark:text-green-300' 
                                        : 'text-red-700 dark:text-red-300'
                                    }`}>
                                      {change.type === 'added' ? 'Added Mapping' : 'Removed Mapping'}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                      {change.parent} → {change.children.join(', ')}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}
        </DetailModal>

      </div>
    </PageWrapper>
  );
};

// Wrap with role-based access control (same as Staff Management)
// BLOCKS ONLY Clerical users - ALL OTHER ROLES have access
const ProtectedFieldRelationships = withRoleAccess(FieldRelationships, {
  requiredRole: 'Any role except Clerical',
  pageName: 'Field Relationships',
  requireStaffManagement: true
});

export default ProtectedFieldRelationships;
