/**
 * @file FormEditor.jsx - Configure field visibility rules based on selections
 * @purpose Admin interface for defining when fields should be hidden/shown in forms
 * 
 * @description
 * The FormEditor page provides an administrative interface for configuring
 * conditional field visibility. This allows administrators to define rules
 * (e.g., "Hide Amount field when Function = Credit Checks") that control
 * form behavior dynamically.
 * 
 * @features
 * - Create/Edit/Delete visibility rules
 * - Select trigger field and trigger value
 * - Select target fields to hide/show
 * - Audit trail for all changes
 * - Admin-only access (role-based restriction)
 */

import React, { useState, useEffect } from 'react';
import { useAppContext } from '../hooks/useAppContext.js';
import { formEditorService } from '../services/FormEditorService.js';
import { auditTrailService } from '../services/AuditTrailService.js';
import withRoleAccess from '../components/withRoleAccess';
import AccessDenied from '../components/AccessDenied';
import { PageWrapper, Button, Modal, Badge } from '../components';
import config from '../../configs/index.js';

const FormEditor = () => {
  const { 
    choiceFields = [], 
    choiceFieldsLoaded, 
    getChoiceOptions, 
    addNotification,
    currentUser
  } = useAppContext();
  
  // State for visibility rules
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedRules, setExpandedRules] = useState({});
  
  // Create/Edit rule state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [ruleForm, setRuleForm] = useState({
    name: '',
    triggerField: '',
    triggerValue: '',
    targetFields: [],
    action: 'hide'
  });
  
  // Trigger field options
  const [triggerFieldOptions, setTriggerFieldOptions] = useState([]);
  const [triggerValueOptions, setTriggerValueOptions] = useState([]);
  
  // Tab state
  const [activeTab, setActiveTab] = useState('manage');
  const [auditTrailData, setAuditTrailData] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  // Load rules on mount
  useEffect(() => {
    loadRules();
  }, []);

  // Load available form fields
  useEffect(() => {
    if (choiceFieldsLoaded && choiceFields) {
      const fields = Object.entries(config.fields.staffEntry)
        .map(([key, field]) => ({
          value: field.logicalName,
          label: field.displayName
        }));
      setTriggerFieldOptions(fields);
    }
  }, [choiceFieldsLoaded, choiceFields]);

  // Load trigger value options when trigger field changes
  useEffect(() => {
    if (ruleForm.triggerField) {
      loadTriggerValueOptions(ruleForm.triggerField);
    } else {
      setTriggerValueOptions([]);
    }
  }, [ruleForm.triggerField]);

  const loadRules = async () => {
    setLoading(true);
    try {
      const config = await formEditorService.loadRules();
      setRules(config.rules || []);
      addNotification('Visibility rules loaded', 'success');
    } catch (error) {
      console.error('[FORM EDITOR] Error loading rules:', error);
      addNotification('Error loading visibility rules', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadTriggerValueOptions = async (fieldName) => {
    try {
      const options = await getChoiceOptions(fieldName);
      setTriggerValueOptions(options || []);
    } catch (error) {
      console.error('[FORM EDITOR] Error loading trigger values:', error);
      setTriggerValueOptions([]);
    }
  };

  const handleCreateRule = () => {
    setEditingRule(null);
    setRuleForm({
      name: '',
      triggerField: '',
      triggerValue: '',
      targetFields: [],
      action: 'hide'
    });
    setShowCreateModal(true);
  };

  const handleEditRule = (rule) => {
    setEditingRule(rule);
    setRuleForm({
      name: rule.name,
      triggerField: rule.triggerField,
      triggerValue: rule.triggerValue,
      targetFields: rule.targetFields,
      action: rule.action
    });
    setShowCreateModal(true);
  };

  const handleSaveRule = async () => {
    try {
      // Validation
      if (!ruleForm.name || !ruleForm.triggerField || !ruleForm.triggerValue || ruleForm.targetFields.length === 0) {
        addNotification('Please fill in all required fields', 'warning');
        return;
      }

      // Get trigger field display name
      const triggerFieldLabel = getFieldDisplayName(ruleForm.triggerField);

      const newRule = {
        ...ruleForm,
        triggerFieldLabel: triggerFieldLabel,
        id: editingRule ? editingRule.id : rules.length + 1
      };

      let updatedRules;
      if (editingRule) {
        updatedRules = rules.map(r => r.id === editingRule.id ? newRule : r);
      } else {
        updatedRules = [...rules, newRule];
      }

      // Save to Dataverse
      await formEditorService.saveRules(updatedRules);
      
      // Log audit trail
      await auditTrailService.logChange(
        'sk_formvisibilityrules',
        'Form Visibility Rules',
        editingRule ? 'update' : 'create',
        currentUser,
        {
          ruleName: newRule.name,
          action: newRule.action,
          triggerField: newRule.triggerField,
          triggerValue: newRule.triggerValue,
          targetFields: newRule.targetFields.join(', ')
        },
        editingRule || {},
        newRule.name
      );

      setRules(updatedRules);
      setShowCreateModal(false);
      addNotification(`Rule ${editingRule ? 'updated' : 'created'} successfully`, 'success');
      
      // Reload audit trail
      if (activeTab === 'audit') {
        loadAuditTrail();
      }
    } catch (error) {
      console.error('[FORM EDITOR] Error saving rule:', error);
      addNotification('Error saving rule', 'error');
    }
  };

  const handleDeleteRule = async (rule) => {
    if (!confirm(`Are you sure you want to delete the rule "${rule.name}"?`)) return;

    try {
      await formEditorService.deleteRule(rule.name);
      
      // Log audit trail
      await auditTrailService.logChange(
        'sk_formvisibilityrules',
        'Form Visibility Rules',
        'delete',
        currentUser,
        rule,
        rule,
        {},
        rule.name
      );

      const updatedRules = rules.filter(r => r.id !== rule.id);
      setRules(updatedRules);
      addNotification('Rule deleted successfully', 'success');
      
      // Reload audit trail
      if (activeTab === 'audit') {
        loadAuditTrail();
      }
    } catch (error) {
      console.error('[FORM EDITOR] Error deleting rule:', error);
      addNotification('Error deleting rule', 'error');
    }
  };

  const toggleRuleExpansion = (ruleId) => {
    setExpandedRules(prev => ({
      ...prev,
      [ruleId]: !prev[ruleId]
    }));
  };

  const handleTargetFieldToggle = (fieldLogicalName) => {
    setRuleForm(prev => ({
      ...prev,
      targetFields: prev.targetFields.includes(fieldLogicalName)
        ? prev.targetFields.filter(f => f !== fieldLogicalName)
        : [...prev.targetFields, fieldLogicalName]
    }));
  };

  const loadAuditTrail = async () => {
    setAuditLoading(true);
    try {
      const data = await auditTrailService.getAuditTrail(
        'sk_formvisibilityrules',
        'Form Visibility Rules'
      );
      setAuditTrailData(data || []);
    } catch (error) {
      console.error('[FORM EDITOR] Error loading audit trail:', error);
      addNotification('Error loading audit trail', 'error');
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'audit') {
      loadAuditTrail();
    }
  }, [activeTab]);

  const getFieldDisplayName = (logicalName) => {
    const fields = config.fields.staffEntry;
    for (const [key, field] of Object.entries(fields)) {
      if (field.logicalName === logicalName) {
        return field.displayName;
      }
    }
    return logicalName;
  };

  const getTriggerValueLabel = (triggerField, triggerValue) => {
    const option = triggerValueOptions.find(opt => opt.value === triggerValue || opt.value === Number(triggerValue));
    return option?.label || triggerValue;
  };

  return (
    <PageWrapper
      title="Form Editor"
      subtitle="Configure field visibility rules based on form selections"
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      }
      badge={
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          <span>{rules.length} {rules.length === 1 ? 'Rule' : 'Rules'}</span>
        </div>
      }
      actions={
        activeTab === 'manage' && (
          <Button onClick={handleCreateRule} variant="primary">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Rule
          </Button>
        )
      }
      maxWidth={false}
      contentPadding={false}
      className="bg-gray-50"
    >
      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 lg:px-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('manage')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'manage'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Manage Rules
          </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'audit'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Audit Trail
            </button>
          </nav>
        </div>
      </div>

      {/* Manage Rules Tab */}
      {activeTab === 'manage' && (
        <div className="px-6 lg:px-8 py-6 space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading visibility rules...</p>
            </div>
          ) : rules.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No visibility rules</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating your first rule.</p>
            </div>
          ) : (
            rules.map(rule => (
              <div key={rule.id} className="bg-white border border-gray-200 rounded-lg shadow-sm">
                {/* Rule Header */}
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <button
                      onClick={() => toggleRuleExpansion(rule.id)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <svg className={`w-5 h-5 transform transition-transform ${expandedRules[rule.id] ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{rule.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        When <strong>{getFieldDisplayName(rule.triggerField)}</strong> = <strong>{getTriggerValueLabel(rule.triggerField, rule.triggerValue)}</strong>
                        {' → '}<Badge variant={rule.action === 'hide' ? 'error' : 'success'}>{rule.action.toUpperCase()}</Badge>
                        {' '}{rule.targetFields.length} {rule.targetFields.length === 1 ? 'field' : 'fields'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button onClick={() => handleEditRule(rule)} variant="secondary" size="sm">
                      Edit
                    </Button>
                    <Button onClick={() => handleDeleteRule(rule)} variant="danger" size="sm">
                      Delete
                    </Button>
                  </div>
                </div>

                {/* Rule Details (Collapsible) */}
                {expandedRules[rule.id] && (
                  <div className="px-4 pb-4 border-t border-gray-200 bg-gray-50">
                    <h4 className="font-medium text-gray-900 mt-3 mb-2">Target Fields ({rule.targetFields.length}):</h4>
                    <div className="flex flex-wrap gap-2">
                      {rule.targetFields.map(fieldName => (
                        <Badge key={fieldName} variant="default">
                          {getFieldDisplayName(fieldName)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Audit Trail Tab */}
      {activeTab === 'audit' && (
        <div className="px-6 lg:px-8 py-6 space-y-4">
          {auditLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading audit trail...</p>
            </div>
          ) : auditTrailData.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-600">No audit trail entries found.</p>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {auditTrailData.map((entry, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(entry.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.user}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={entry.action === 'delete' ? 'error' : entry.action === 'create' ? 'success' : 'warning'}>
                          {entry.action.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{entry.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Rule Modal */}
      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title={editingRule ? 'Edit Visibility Rule' : 'Create Visibility Rule'}
        >
          <div className="space-y-4">
            {/* Rule Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rule Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={ruleForm.name}
                onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Hide amount for Credit Checks"
              />
            </div>

            {/* Trigger Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trigger Field <span className="text-red-500">*</span>
              </label>
              <select
                value={ruleForm.triggerField}
                onChange={(e) => setRuleForm({ ...ruleForm, triggerField: e.target.value, triggerValue: '' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select trigger field...</option>
                {triggerFieldOptions.map(field => (
                  <option key={field.value} value={field.value}>{field.label}</option>
                ))}
              </select>
            </div>

            {/* Trigger Value */}
            {ruleForm.triggerField && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trigger Value <span className="text-red-500">*</span>
                </label>
                <select
                  value={ruleForm.triggerValue}
                  onChange={(e) => setRuleForm({ ...ruleForm, triggerValue: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select trigger value...</option>
                  {triggerValueOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Action */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Action <span className="text-red-500">*</span>
              </label>
              <select
                value={ruleForm.action}
                onChange={(e) => setRuleForm({ ...ruleForm, action: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="hide">Hide</option>
                <option value="show">Show</option>
              </select>
            </div>

            {/* Target Fields */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Fields <span className="text-red-500">*</span> ({ruleForm.targetFields.length} selected)
              </label>
              <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-md p-3 space-y-2">
                {triggerFieldOptions.map(field => (
                  <label key={field.value} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={ruleForm.targetFields.includes(field.value)}
                      onChange={() => handleTargetFieldToggle(field.value)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-900">{field.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <Button onClick={() => setShowCreateModal(false)} variant="secondary">
                Cancel
              </Button>
              <Button onClick={handleSaveRule} variant="primary">
                {editingRule ? 'Update Rule' : 'Create Rule'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </PageWrapper>
  );
};

// Wrap with role access control
export default withRoleAccess(FormEditor, ['Administrator'], () => <AccessDenied />);

