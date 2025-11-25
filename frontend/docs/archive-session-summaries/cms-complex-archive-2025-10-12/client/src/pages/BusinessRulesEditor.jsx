import React, { useState, useEffect } from 'react';

export default function BusinessRulesEditor() {
  const [businessRules, setBusinessRules] = useState({
    rbac: {},
    audit: {},
    autoPopulate: {},
    dateFiltering: {},
    features: {}
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('rbac');

  useEffect(() => {
    fetchBusinessRules();
  }, []);

  const fetchBusinessRules = async () => {
    try {
      // Fetch all business rule configurations
      const [rbacResponse, auditResponse, autoPopulateResponse, dateFilteringResponse, featuresResponse] = await Promise.all([
        fetch('http://localhost:3001/api/business/rbac'),
        fetch('http://localhost:3001/api/business/audit'),
        fetch('http://localhost:3001/api/business/autoPopulate'),
        fetch('http://localhost:3001/api/business/dateFiltering'),
        fetch('http://localhost:3001/api/business/features')
      ]);

      const rbac = await rbacResponse.json();
      const audit = await auditResponse.json();
      const autoPopulate = await autoPopulateResponse.json();
      const dateFiltering = await dateFilteringResponse.json();
      const features = await featuresResponse.json();

      setBusinessRules({ rbac, audit, autoPopulate, dateFiltering, features });
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch business rules:', error);
      setLoading(false);
    }
  };

  const handleSaveRules = async (type, data) => {
    try {
      const response = await fetch(`http://localhost:3001/api/business/${type}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        setBusinessRules(prev => ({ ...prev, [type]: data }));
        alert(`${type} rules saved successfully!`);
      }
    } catch (error) {
      console.error(`Failed to save ${type} rules:`, error);
      alert(`Failed to save ${type} rules.`);
    }
  };

  const RBACEditor = () => {
    const [roles, setRoles] = useState(businessRules.rbac.roles || {});
    const [permissions, setPermissions] = useState(businessRules.rbac.permissions || {});

    const addRole = () => {
      const roleName = prompt('Enter role name:');
      if (roleName) {
        setRoles(prev => ({
          ...prev,
          [roleName]: {
            name: roleName,
            permissions: [],
            description: ''
          }
        }));
      }
    };

    const updateRole = (roleName, updates) => {
      setRoles(prev => ({
        ...prev,
        [roleName]: { ...prev[roleName], ...updates }
      }));
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">Role-Based Access Control</h3>
          <button onClick={addRole} className="cms-button-primary">
            Add Role
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Roles */}
          <div className="cms-card p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Roles</h4>
            <div className="space-y-3">
              {Object.entries(roles).map(([roleName, roleData]) => (
                <div key={roleName} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-semibold text-gray-900">{roleName}</h5>
                    <button
                      onClick={() => {
                        if (confirm(`Delete role "${roleName}"?`)) {
                          const updated = { ...roles };
                          delete updated[roleName];
                          setRoles(updated);
                        }
                      }}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  <input
                    type="text"
                    value={roleData.description || ''}
                    onChange={(e) => updateRole(roleName, { description: e.target.value })}
                    placeholder="Role description..."
                    className="cms-input text-sm"
                  />
                  <div className="mt-2">
                    <label className="cms-label text-sm">Permissions</label>
                    <select
                      multiple
                      value={roleData.permissions || []}
                      onChange={(e) => {
                        const selectedPermissions = Array.from(e.target.selectedOptions, option => option.value);
                        updateRole(roleName, { permissions: selectedPermissions });
                      }}
                      className="cms-input text-sm"
                    >
                      {Object.keys(permissions).map(permission => (
                        <option key={permission} value={permission}>{permission}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Permissions */}
          <div className="cms-card p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Permissions</h4>
            <div className="space-y-3">
              {Object.entries(permissions).map(([permissionName, permissionData]) => (
                <div key={permissionName} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-semibold text-gray-900">{permissionName}</h5>
                    <button
                      onClick={() => {
                        if (confirm(`Delete permission "${permissionName}"?`)) {
                          const updated = { ...permissions };
                          delete updated[permissionName];
                          setPermissions(updated);
                        }
                      }}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  <input
                    type="text"
                    value={permissionData.description || ''}
                    onChange={(e) => setPermissions(prev => ({
                      ...prev,
                      [permissionName]: { ...prev[permissionName], description: e.target.value }
                    }))}
                    placeholder="Permission description..."
                    className="cms-input text-sm"
                  />
                </div>
              ))}
              <button
                onClick={() => {
                  const permissionName = prompt('Enter permission name:');
                  if (permissionName) {
                    setPermissions(prev => ({
                      ...prev,
                      [permissionName]: {
                        name: permissionName,
                        description: ''
                      }
                    }));
                  }
                }}
                className="cms-button-secondary w-full text-sm"
              >
                Add Permission
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => handleSaveRules('rbac', { roles, permissions })}
            className="cms-button-primary"
          >
            Save RBAC Configuration
          </button>
        </div>
      </div>
    );
  };

  const FeaturesEditor = () => {
    const [features, setFeatures] = useState(businessRules.features || {});

    const toggleFeature = (featureName) => {
      setFeatures(prev => ({
        ...prev,
        [featureName]: !prev[featureName]
      }));
    };

    const predefinedFeatures = [
      { name: 'auditTrail', label: 'Audit Trail', description: 'Track all changes to records' },
      { name: 'autoPopulation', label: 'Auto Population', description: 'Automatically populate fields based on rules' },
      { name: 'dateFiltering', label: 'Date Filtering', description: 'Filter records by date ranges' },
      { name: 'rbac', label: 'Role-Based Access Control', description: 'Control access based on user roles' },
      { name: 'notifications', label: 'Notifications', description: 'Send notifications for important events' },
      { name: 'export', label: 'Data Export', description: 'Export data to various formats' },
      { name: 'import', label: 'Data Import', description: 'Import data from external sources' },
      { name: 'reporting', label: 'Reporting', description: 'Generate reports and analytics' }
    ];

    return (
      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-gray-900">Feature Toggles</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {predefinedFeatures.map(feature => (
            <div key={feature.name} className="cms-card p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{feature.label}</h4>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={features[feature.name] || false}
                    onChange={() => toggleFeature(feature.name)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    {features[feature.name] ? 'Enabled' : 'Disabled'}
                  </span>
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => handleSaveRules('features', features)}
            className="cms-button-primary"
          >
            Save Feature Configuration
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading business rules...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'rbac', label: 'RBAC', icon: '👥' },
    { id: 'features', label: 'Features', icon: '⚙️' },
    { id: 'audit', label: 'Audit', icon: '📝' },
    { id: 'autoPopulate', label: 'Auto Populate', icon: '🔄' },
    { id: 'dateFiltering', label: 'Date Filtering', icon: '📅' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cms-card p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>Business Rules Editor</h1>
            <p className="text-gray-600">Configure RBAC, audit trails, auto-population, and feature toggles</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="cms-card p-4">
        <div className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 border-b-2 font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="cms-card p-6">
        {activeTab === 'rbac' && <RBACEditor />}
        {activeTab === 'features' && <FeaturesEditor />}
        {activeTab === 'audit' && (
          <div className="text-center py-8">
            <p className="text-gray-600">Audit configuration editor coming soon...</p>
          </div>
        )}
        {activeTab === 'autoPopulate' && (
          <div className="text-center py-8">
            <p className="text-gray-600">Auto-population rules editor coming soon...</p>
          </div>
        )}
        {activeTab === 'dateFiltering' && (
          <div className="text-center py-8">
            <p className="text-gray-600">Date filtering rules editor coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
}



