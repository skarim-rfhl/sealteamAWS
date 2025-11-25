/**
 * Schema Editor - Full CRUD operations for entities and fields
 * Advanced interface for managing the entire project schema
 */

import React, { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  EyeIcon,
  DocumentTextIcon,
  TableCellsIcon,
  LinkIcon,
  CogIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

export default function SchemaEditor() {
  const [activeTab, setActiveTab] = useState('entities');
  const [entities, setEntities] = useState([]);
  const [fields, setFields] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal states
  const [showEntityModal, setShowEntityModal] = useState(false);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [showRelationshipModal, setShowRelationshipModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedEntity, setSelectedEntity] = useState('');

  // Form states
  const [entityForm, setEntityForm] = useState({
    name: '',
    displayName: '',
    description: '',
    primaryField: '',
    ownership: 'User',
    isActivity: false
  });

  const [fieldForm, setFieldForm] = useState({
    name: '',
    displayName: '',
    type: 'SingleLine.Text',
    required: false,
    maxLength: 100,
    options: [],
    validation: {}
  });

  const [relationshipForm, setRelationshipForm] = useState({
    name: '',
    from: '',
    to: '',
    type: 'Many-to-Many'
  });

  useEffect(() => {
    loadSchemaData();
  }, []);

  const loadSchemaData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load entities, fields, and relationships in parallel
      const [entitiesRes, fieldsRes, relationshipsRes] = await Promise.all([
        fetch('/api/config/entities'),
        fetch('/api/config/fields'),
        fetch('/api/config/relationships')
      ]);

      const [entitiesData, fieldsData, relationshipsData] = await Promise.all([
        entitiesRes.json(),
        fieldsRes.json(),
        relationshipsRes.json()
      ]);

      setEntities(entitiesData.data || entitiesData);
      setFields(fieldsData.data || fieldsData);
      setRelationships(relationshipsData.data || relationshipsData);
    } catch (err) {
      console.error('❌ Error loading schema data:', err);
      setError('Failed to load schema data');
    } finally {
      setLoading(false);
    }
  };

  const handleEntitySubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingItem ? `/api/config/entities/${editingItem.name}` : '/api/config/entities';
      const method = editingItem ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entityForm)
      });

      const result = await response.json();
      
      if (result.success) {
        await loadSchemaData();
        setShowEntityModal(false);
        setEditingItem(null);
        setEntityForm({ name: '', displayName: '', description: '', primaryField: '', ownership: 'User', isActivity: false });
      } else {
        setError(result.error || 'Failed to save entity');
      }
    } catch (err) {
      console.error('❌ Error saving entity:', err);
      setError('Failed to save entity');
    }
  };

  const handleFieldSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingItem ? 
        `/api/config-writer/fields/${selectedEntity}/${editingItem.name}` : 
        `/api/config-writer/fields/${selectedEntity}`;
      const method = editingItem ? 'PUT' : 'POST';
      
      const body = editingItem ? 
        { fieldConfig: fieldForm } : 
        { fieldName: fieldForm.name, fieldConfig: fieldForm };
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const result = await response.json();
      
      if (result.success) {
        await loadSchemaData();
        setShowFieldModal(false);
        setEditingItem(null);
        setFieldForm({ name: '', displayName: '', type: 'SingleLine.Text', required: false, maxLength: 100, options: [], validation: {} });
      } else {
        setError(result.error || 'Failed to save field');
      }
    } catch (err) {
      console.error('❌ Error saving field:', err);
      setError('Failed to save field');
    }
  };

  const handleRelationshipSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/config-writer/relationships', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ relationships: [...relationships, relationshipForm] })
      });

      const result = await response.json();
      
      if (result.success) {
        await loadSchemaData();
        setShowRelationshipModal(false);
        setRelationshipForm({ name: '', from: '', to: '', type: 'Many-to-Many' });
      } else {
        setError(result.error || 'Failed to save relationship');
      }
    } catch (err) {
      console.error('❌ Error saving relationship:', err);
      setError('Failed to save relationship');
    }
  };

  const handleEdit = (item, type) => {
    setEditingItem(item);
    
    if (type === 'entity') {
      setEntityForm(item);
      setShowEntityModal(true);
    } else if (type === 'field') {
      setFieldForm(item);
      setSelectedEntity(item.entity || '');
      setShowFieldModal(true);
    } else if (type === 'relationship') {
      setRelationshipForm(item);
      setShowRelationshipModal(true);
    }
  };

  const handleDelete = async (item, type) => {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;
    
    try {
      let url;
      if (type === 'entity') {
        url = `/api/config/entities/${item.name}`;
      } else if (type === 'field') {
        url = `/api/config-writer/fields/${item.entity}/${item.name}`;
      } else if (type === 'relationship') {
        url = `/api/config/relationships/${item.name}`;
      }
      
      const response = await fetch(url, { method: 'DELETE' });
      const result = await response.json();
      
      if (result.success) {
        await loadSchemaData();
      } else {
        setError(result.error || `Failed to delete ${type}`);
      }
    } catch (err) {
      console.error(`❌ Error deleting ${type}:`, err);
      setError(`Failed to delete ${type}`);
    }
  };

  const addOption = () => {
    setFieldForm(prev => ({
      ...prev,
      options: [...prev.options, { value: '', label: '' }]
    }));
  };

  const removeOption = (index) => {
    setFieldForm(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index)
    }));
  };

  const updateOption = (index, key, value) => {
    setFieldForm(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => 
        i === index ? { ...opt, [key]: value } : opt
      )
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Schema Editor</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowEntityModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <PlusIcon className="h-4 w-4" />
            <span>New Entity</span>
          </button>
          <button
            onClick={() => setShowFieldModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
          >
            <PlusIcon className="h-4 w-4" />
            <span>New Field</span>
          </button>
          <button
            onClick={() => setShowRelationshipModal(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2"
          >
            <PlusIcon className="h-4 w-4" />
            <span>New Relationship</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'entities', label: 'Entities', icon: TableCellsIcon, count: entities.length },
            { id: 'fields', label: 'Fields', icon: DocumentTextIcon, count: fields.length },
            { id: 'relationships', label: 'Relationships', icon: LinkIcon, count: relationships.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span className="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Entities Tab */}
      {activeTab === 'entities' && (
        <div className="space-y-4">
          {entities.length === 0 ? (
            <div className="text-center py-12">
              <TableCellsIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No entities</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating a new entity.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {entities.map((entity) => (
                <div key={entity.name} className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{entity.displayName}</h3>
                      <p className="text-sm text-gray-500">{entity.name}</p>
                      {entity.description && (
                        <p className="text-sm text-gray-600 mt-2">{entity.description}</p>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(entity, 'entity')}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(entity, 'entity')}
                        className="text-red-600 hover:text-red-800"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fields Tab */}
      {activeTab === 'fields' && (
        <div className="space-y-4">
          {fields.length === 0 ? (
            <div className="text-center py-12">
              <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No fields</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating a new field.</p>
            </div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {fields.map((field) => (
                  <li key={`${field.entity}-${field.name}`} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-sm font-medium text-gray-900">{field.displayName}</h3>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {field.entity}
                          </span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {field.type}
                          </span>
                          {field.required && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Required
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{field.name}</p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(field, 'field')}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(field, 'field')}
                          className="text-red-600 hover:text-red-800"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Relationships Tab */}
      {activeTab === 'relationships' && (
        <div className="space-y-4">
          {relationships.length === 0 ? (
            <div className="text-center py-12">
              <LinkIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No relationships</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating a new relationship.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relationships.map((rel) => (
                <div key={rel.name} className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{rel.name}</h3>
                      <div className="mt-2 flex items-center space-x-2">
                        <span className="text-sm text-gray-600">{rel.from}</span>
                        <span className="text-gray-400">→</span>
                        <span className="text-sm text-gray-600">{rel.to}</span>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mt-2">
                        {rel.type}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(rel, 'relationship')}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(rel, 'relationship')}
                        className="text-red-600 hover:text-red-800"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Entity Modal */}
      {showEntityModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingItem ? 'Edit Entity' : 'Create Entity'}
              </h3>
              <form onSubmit={handleEntitySubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={entityForm.name}
                    onChange={(e) => setEntityForm(prev => ({ ...prev, name: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Display Name</label>
                  <input
                    type="text"
                    value={entityForm.displayName}
                    onChange={(e) => setEntityForm(prev => ({ ...prev, displayName: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={entityForm.description}
                    onChange={(e) => setEntityForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEntityModal(false);
                      setEditingItem(null);
                      setEntityForm({ name: '', displayName: '', description: '', primaryField: '', ownership: 'User', isActivity: false });
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                  >
                    {editingItem ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Field Modal */}
      {showFieldModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingItem ? 'Edit Field' : 'Create Field'}
              </h3>
              <form onSubmit={handleFieldSubmit} className="space-y-4">
                {!editingItem && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Entity</label>
                    <select
                      value={selectedEntity}
                      onChange={(e) => setSelectedEntity(e.target.value)}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select Entity</option>
                      {entities.map(entity => (
                        <option key={entity.name} value={entity.name}>{entity.displayName}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Field Name</label>
                  <input
                    type="text"
                    value={fieldForm.name}
                    onChange={(e) => setFieldForm(prev => ({ ...prev, name: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Display Name</label>
                  <input
                    type="text"
                    value={fieldForm.displayName}
                    onChange={(e) => setFieldForm(prev => ({ ...prev, displayName: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type</label>
                  <select
                    value={fieldForm.type}
                    onChange={(e) => setFieldForm(prev => ({ ...prev, type: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="SingleLine.Text">Single Line Text</option>
                    <option value="MultipleLines.Text">Multiple Lines Text</option>
                    <option value="Whole.None">Whole Number</option>
                    <option value="Decimal">Decimal</option>
                    <option value="Currency">Currency</option>
                    <option value="DateAndTime.DateAndTime">Date and Time</option>
                    <option value="DateAndTime.DateOnly">Date Only</option>
                    <option value="TwoOptions">Two Options</option>
                    <option value="Choice">Choice</option>
                    <option value="MultiSelectPicklist">Multi Select Picklist</option>
                    <option value="Lookup.Simple">Lookup</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="required"
                    checked={fieldForm.required}
                    onChange={(e) => setFieldForm(prev => ({ ...prev, required: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="required" className="ml-2 block text-sm text-gray-900">
                    Required
                  </label>
                </div>
                
                {(fieldForm.type === 'Choice' || fieldForm.type === 'MultiSelectPicklist') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Options</label>
                    <div className="mt-2 space-y-2">
                      {fieldForm.options.map((option, index) => (
                        <div key={index} className="flex space-x-2">
                          <input
                            type="text"
                            placeholder="Value"
                            value={option.value}
                            onChange={(e) => updateOption(index, 'value', e.target.value)}
                            className="flex-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                          />
                          <input
                            type="text"
                            placeholder="Label"
                            value={option.label}
                            onChange={(e) => updateOption(index, 'label', e.target.value)}
                            className="flex-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addOption}
                        className="text-blue-600 hover:text-blue-800 text-sm flex items-center space-x-1"
                      >
                        <PlusIcon className="h-4 w-4" />
                        <span>Add Option</span>
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowFieldModal(false);
                      setEditingItem(null);
                      setFieldForm({ name: '', displayName: '', type: 'SingleLine.Text', required: false, maxLength: 100, options: [], validation: {} });
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                  >
                    {editingItem ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Relationship Modal */}
      {showRelationshipModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingItem ? 'Edit Relationship' : 'Create Relationship'}
              </h3>
              <form onSubmit={handleRelationshipSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={relationshipForm.name}
                    onChange={(e) => setRelationshipForm(prev => ({ ...prev, name: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">From Entity</label>
                  <select
                    value={relationshipForm.from}
                    onChange={(e) => setRelationshipForm(prev => ({ ...prev, from: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select Entity</option>
                    {entities.map(entity => (
                      <option key={entity.name} value={entity.name}>{entity.displayName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">To Entity</label>
                  <select
                    value={relationshipForm.to}
                    onChange={(e) => setRelationshipForm(prev => ({ ...prev, to: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select Entity</option>
                    {entities.map(entity => (
                      <option key={entity.name} value={entity.name}>{entity.displayName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type</label>
                  <select
                    value={relationshipForm.type}
                    onChange={(e) => setRelationshipForm(prev => ({ ...prev, type: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="One-to-Many">One-to-Many</option>
                    <option value="Many-to-One">Many-to-One</option>
                    <option value="Many-to-Many">Many-to-Many</option>
                    <option value="One-to-One">One-to-One</option>
                  </select>
                </div>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRelationshipModal(false);
                      setEditingItem(null);
                      setRelationshipForm({ name: '', from: '', to: '', type: 'Many-to-Many' });
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                  >
                    {editingItem ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}