import React, { useState, useEffect } from 'react';

export default function IntegrationManager() {
  const [integrations, setIntegrations] = useState({
    powerApps: {},
    routes: {},
    environment: {}
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('powerApps');
  const [testResults, setTestResults] = useState({});

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      const [powerAppsResponse, routesResponse, environmentResponse] = await Promise.all([
        fetch('http://localhost:3001/api/integration/powerApps'),
        fetch('http://localhost:3001/api/integration/routes'),
        fetch('http://localhost:3001/api/integration/environment')
      ]);

      const powerApps = await powerAppsResponse.json();
      const routes = await routesResponse.json();
      const environment = await environmentResponse.json();

      setIntegrations({ powerApps, routes, environment });
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch integrations:', error);
      setLoading(false);
    }
  };

  const handleSaveIntegration = async (type, data) => {
    try {
      const response = await fetch(`http://localhost:3001/api/integration/${type}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        setIntegrations(prev => ({ ...prev, [type]: data }));
        alert(`${type} configuration saved successfully!`);
      }
    } catch (error) {
      console.error(`Failed to save ${type} configuration:`, error);
      alert(`Failed to save ${type} configuration.`);
    }
  };

  const testConnection = async (type, endpoint) => {
    try {
      setTestResults(prev => ({ ...prev, [type]: 'testing' }));
      
      // Simulate API test
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock test result
      const success = Math.random() > 0.3; // 70% success rate for demo
      setTestResults(prev => ({ 
        ...prev, 
        [type]: success ? 'success' : 'error',
        [`${type}_message`]: success 
          ? 'Connection successful' 
          : 'Connection failed: Invalid credentials or endpoint'
      }));
    } catch (error) {
      setTestResults(prev => ({ 
        ...prev, 
        [type]: 'error',
        [`${type}_message`]: 'Connection test failed'
      }));
    }
  };

  const PowerAppsEditor = () => {
    const [config, setConfig] = useState(integrations.powerApps || {});

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">PowerApps Integration</h3>
          <button
            onClick={() => testConnection('powerApps', config.endpoint)}
            disabled={testResults.powerApps === 'testing'}
            className="cms-button-secondary disabled:opacity-50"
          >
            {testResults.powerApps === 'testing' ? 'Testing...' : 'Test Connection'}
          </button>
        </div>

        {testResults.powerApps && testResults.powerApps !== 'testing' && (
          <div className={`p-4 rounded-lg ${
            testResults.powerApps === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              {testResults.powerApps === 'success' ? (
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {testResults.powerApps_message}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="cms-card p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Connection Settings</h4>
            <div className="space-y-4">
              <div>
                <label className="cms-label">Environment URL</label>
                <input
                  type="url"
                  value={config.environmentUrl || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, environmentUrl: e.target.value }))}
                  className="cms-input"
                  placeholder="https://your-environment.crm.dynamics.com"
                />
              </div>
              <div>
                <label className="cms-label">Client ID</label>
                <input
                  type="text"
                  value={config.clientId || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, clientId: e.target.value }))}
                  className="cms-input"
                  placeholder="Application (client) ID"
                />
              </div>
              <div>
                <label className="cms-label">Tenant ID</label>
                <input
                  type="text"
                  value={config.tenantId || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, tenantId: e.target.value }))}
                  className="cms-input"
                  placeholder="Directory (tenant) ID"
                />
              </div>
              <div>
                <label className="cms-label">Scope</label>
                <input
                  type="text"
                  value={config.scope || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, scope: e.target.value }))}
                  className="cms-input"
                  placeholder="https://your-environment.crm.dynamics.com/.default"
                />
              </div>
            </div>
          </div>

          <div className="cms-card p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Authentication</h4>
            <div className="space-y-4">
              <div>
                <label className="cms-label">Authentication Method</label>
                <select
                  value={config.authMethod || 'clientSecret'}
                  onChange={(e) => setConfig(prev => ({ ...prev, authMethod: e.target.value }))}
                  className="cms-input"
                >
                  <option value="clientSecret">Client Secret</option>
                  <option value="certificate">Certificate</option>
                  <option value="managedIdentity">Managed Identity</option>
                </select>
              </div>
              
              {config.authMethod === 'clientSecret' && (
                <div>
                  <label className="cms-label">Client Secret</label>
                  <input
                    type="password"
                    value={config.clientSecret || ''}
                    onChange={(e) => setConfig(prev => ({ ...prev, clientSecret: e.target.value }))}
                    className="cms-input"
                    placeholder="Client secret value"
                  />
                </div>
              )}
              
              <div>
                <label className="cms-label">API Version</label>
                <select
                  value={config.apiVersion || '9.1'}
                  onChange={(e) => setConfig(prev => ({ ...prev, apiVersion: e.target.value }))}
                  className="cms-input"
                >
                  <option value="9.1">9.1</option>
                  <option value="9.0">9.0</option>
                  <option value="8.2">8.2</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => handleSaveIntegration('powerApps', config)}
            className="cms-button-primary"
          >
            Save PowerApps Configuration
          </button>
        </div>
      </div>
    );
  };

  const RoutesEditor = () => {
    const [routes, setRoutes] = useState(integrations.routes || {});

    const addRoute = () => {
      const routeName = prompt('Enter route name:');
      if (routeName) {
        setRoutes(prev => ({
          ...prev,
          [routeName]: {
            name: routeName,
            path: `/${routeName}`,
            method: 'GET',
            enabled: true,
            description: ''
          }
        }));
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">API Routes</h3>
          <button onClick={addRoute} className="cms-button-primary">
            Add Route
          </button>
        </div>

        <div className="space-y-4">
          {Object.entries(routes).map(([routeName, routeData]) => (
            <div key={routeName} className="cms-card p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">{routeName}</h4>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    routeData.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {routeData.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                  <button
                    onClick={() => {
                      if (confirm(`Delete route "${routeName}"?`)) {
                        const updated = { ...routes };
                        delete updated[routeName];
                        setRoutes(updated);
                      }
                    }}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="cms-label text-sm">Route Path</label>
                  <input
                    type="text"
                    value={routeData.path || ''}
                    onChange={(e) => setRoutes(prev => ({
                      ...prev,
                      [routeName]: { ...prev[routeName], path: e.target.value }
                    }))}
                    className="cms-input text-sm"
                  />
                </div>
                <div>
                  <label className="cms-label text-sm">HTTP Method</label>
                  <select
                    value={routeData.method || 'GET'}
                    onChange={(e) => setRoutes(prev => ({
                      ...prev,
                      [routeName]: { ...prev[routeName], method: e.target.value }
                    }))}
                    className="cms-input text-sm"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                    <option value="PATCH">PATCH</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={routeData.enabled}
                    onChange={(e) => setRoutes(prev => ({
                      ...prev,
                      [routeName]: { ...prev[routeName], enabled: e.target.checked }
                    }))}
                    className="mr-2"
                  />
                  <label className="text-sm text-gray-700">Enabled</label>
                </div>
              </div>

              <div className="mt-4">
                <label className="cms-label text-sm">Description</label>
                <textarea
                  value={routeData.description || ''}
                  onChange={(e) => setRoutes(prev => ({
                    ...prev,
                    [routeName]: { ...prev[routeName], description: e.target.value }
                  }))}
                  className="cms-input text-sm"
                  rows={2}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => handleSaveIntegration('routes', routes)}
            className="cms-button-primary"
          >
            Save Routes Configuration
          </button>
        </div>
      </div>
    );
  };

  const EnvironmentEditor = () => {
    const [config, setConfig] = useState(integrations.environment || {});

    return (
      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-gray-900">Environment Settings</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="cms-card p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Environment Configuration</h4>
            <div className="space-y-4">
              <div>
                <label className="cms-label">Environment</label>
                <select
                  value={config.environment || 'development'}
                  onChange={(e) => setConfig(prev => ({ ...prev, environment: e.target.value }))}
                  className="cms-input"
                >
                  <option value="development">Development</option>
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </select>
              </div>
              <div>
                <label className="cms-label">Base URL</label>
                <input
                  type="url"
                  value={config.baseUrl || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, baseUrl: e.target.value }))}
                  className="cms-input"
                  placeholder="https://your-app.com"
                />
              </div>
              <div>
                <label className="cms-label">API Base URL</label>
                <input
                  type="url"
                  value={config.apiBaseUrl || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, apiBaseUrl: e.target.value }))}
                  className="cms-input"
                  placeholder="https://api.your-app.com"
                />
              </div>
            </div>
          </div>

          <div className="cms-card p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Feature Flags</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="font-medium text-gray-700">Debug Mode</label>
                  <p className="text-sm text-gray-500">Enable debug logging and error details</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.debugMode || false}
                  onChange={(e) => setConfig(prev => ({ ...prev, debugMode: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <label className="font-medium text-gray-700">Analytics</label>
                  <p className="text-sm text-gray-500">Enable usage analytics and tracking</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.analytics || false}
                  onChange={(e) => setConfig(prev => ({ ...prev, analytics: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <label className="font-medium text-gray-700">Caching</label>
                  <p className="text-sm text-gray-500">Enable response caching</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.caching || false}
                  onChange={(e) => setConfig(prev => ({ ...prev, caching: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => handleSaveIntegration('environment', config)}
            className="cms-button-primary"
          >
            Save Environment Configuration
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
          <p className="text-gray-500 mt-2">Loading integrations...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'powerApps', label: 'PowerApps', icon: '🔗' },
    { id: 'routes', label: 'API Routes', icon: '🛣️' },
    { id: 'environment', label: 'Environment', icon: '⚙️' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cms-card p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>Integration Manager</h1>
            <p className="text-gray-600">Configure PowerApps, API routes, and environment settings</p>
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
        {activeTab === 'powerApps' && <PowerAppsEditor />}
        {activeTab === 'routes' && <RoutesEditor />}
        {activeTab === 'environment' && <EnvironmentEditor />}
      </div>
    </div>
  );
}



