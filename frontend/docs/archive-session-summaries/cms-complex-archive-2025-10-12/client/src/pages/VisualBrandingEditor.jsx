import React, { useState, useEffect } from 'react';

export default function VisualBrandingEditor() {
  const [branding, setBranding] = useState({
    colors: {},
    branding: {},
    kpi: {},
    chartDefaults: {}
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('colors');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    fetchBranding();
  }, []);

  const fetchBranding = async () => {
    try {
      const [colorsResponse, brandingResponse, kpiResponse, chartResponse] = await Promise.all([
        fetch('http://localhost:3001/api/visual/colors'),
        fetch('http://localhost:3001/api/visual/branding'),
        fetch('http://localhost:3001/api/visual/kpi'),
        fetch('http://localhost:3001/api/visual/chartDefaults')
      ]);

      const colors = await colorsResponse.json();
      const brandingData = await brandingResponse.json();
      const kpi = await kpiResponse.json();
      const chartDefaults = await chartResponse.json();

      setBranding({ colors, branding: brandingData, kpi, chartDefaults });
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch branding:', error);
      setLoading(false);
    }
  };

  const handleSaveBranding = async (type, data) => {
    try {
      const response = await fetch(`http://localhost:3001/api/visual/${type}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        setBranding(prev => ({ ...prev, [type]: data }));
        alert(`${type} configuration saved successfully!`);
      }
    } catch (error) {
      console.error(`Failed to save ${type} configuration:`, error);
      alert(`Failed to save ${type} configuration.`);
    }
  };

  const ColorPicker = ({ label, value, onChange, description }) => (
    <div className="space-y-2">
      <label className="cms-label">{label}</label>
      <div className="flex items-center space-x-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="cms-input flex-1 font-mono text-sm"
          placeholder="#000000"
        />
      </div>
      {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
  );

  const ColorsEditor = () => {
    const [colors, setColors] = useState(branding.colors || {});

    const colorDefinitions = [
      { key: 'primary', label: 'Primary Color', description: 'Main brand color for buttons, links, and accents' },
      { key: 'primaryHover', label: 'Primary Hover', description: 'Darker shade for hover states' },
      { key: 'secondary', label: 'Secondary Color', description: 'Secondary brand color for highlights' },
      { key: 'tertiary', label: 'Tertiary Color', description: 'Third brand color for special elements' },
      { key: 'accent', label: 'Accent Color', description: 'Accent color for call-to-action elements' },
      { key: 'success', label: 'Success Color', description: 'Color for success messages and positive states' },
      { key: 'warning', label: 'Warning Color', description: 'Color for warning messages and caution states' },
      { key: 'error', label: 'Error Color', description: 'Color for error messages and negative states' },
      { key: 'info', label: 'Info Color', description: 'Color for informational messages' }
    ];

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">Color Palette</h3>
          <div className="flex items-center space-x-2">
            <label className="flex items-center text-sm">
              <input
                type="checkbox"
                checked={previewMode}
                onChange={(e) => setPreviewMode(e.target.checked)}
                className="mr-2"
              />
              Live Preview
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {colorDefinitions.map(colorDef => (
            <div key={colorDef.key} className="cms-card p-4">
              <ColorPicker
                label={colorDef.label}
                value={colors[colorDef.key] || '#000000'}
                onChange={(value) => setColors(prev => ({ ...prev, [colorDef.key]: value }))}
                description={colorDef.description}
              />
              {previewMode && (
                <div className="mt-3">
                  <div
                    className="w-full h-8 rounded border"
                    style={{ backgroundColor: colors[colorDef.key] || '#000000' }}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => handleSaveBranding('colors', colors)}
            className="cms-button-primary"
          >
            Save Color Palette
          </button>
        </div>
      </div>
    );
  };

  const BrandingEditor = () => {
    const [brandingData, setBrandingData] = useState(branding.branding || {});

    return (
      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-gray-900">Branding Configuration</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="cms-card p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Company Information</h4>
            <div className="space-y-4">
              <div>
                <label className="cms-label">Company Name</label>
                <input
                  type="text"
                  value={brandingData.companyName || ''}
                  onChange={(e) => setBrandingData(prev => ({ ...prev, companyName: e.target.value }))}
                  className="cms-input"
                  placeholder="RFHL"
                />
              </div>
              <div>
                <label className="cms-label">Portal Title</label>
                <input
                  type="text"
                  value={brandingData.portalTitle || ''}
                  onChange={(e) => setBrandingData(prev => ({ ...prev, portalTitle: e.target.value }))}
                  className="cms-input"
                  placeholder="RFHL Portal"
                />
              </div>
              <div>
                <label className="cms-label">Portal Subtitle</label>
                <input
                  type="text"
                  value={brandingData.portalSubtitle || ''}
                  onChange={(e) => setBrandingData(prev => ({ ...prev, portalSubtitle: e.target.value }))}
                  className="cms-input"
                  placeholder="Configuration Management System"
                />
              </div>
            </div>
          </div>

          <div className="cms-card p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Logo & Assets</h4>
            <div className="space-y-4">
              <div>
                <label className="cms-label">Logo URL</label>
                <input
                  type="text"
                  value={brandingData.logoUrl || ''}
                  onChange={(e) => setBrandingData(prev => ({ ...prev, logoUrl: e.target.value }))}
                  className="cms-input"
                  placeholder="/rfhl_logo.svg"
                />
              </div>
              <div>
                <label className="cms-label">Favicon URL</label>
                <input
                  type="text"
                  value={brandingData.faviconUrl || ''}
                  onChange={(e) => setBrandingData(prev => ({ ...prev, faviconUrl: e.target.value }))}
                  className="cms-input"
                  placeholder="/favicon.ico"
                />
              </div>
              <div>
                <label className="cms-label">Theme Mode</label>
                <select
                  value={brandingData.themeMode || 'light'}
                  onChange={(e) => setBrandingData(prev => ({ ...prev, themeMode: e.target.value }))}
                  className="cms-input"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">Auto</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => handleSaveBranding('branding', brandingData)}
            className="cms-button-primary"
          >
            Save Branding Configuration
          </button>
        </div>
      </div>
    );
  };

  const KPIEditor = () => {
    const [kpi, setKpi] = useState(branding.kpi || {});

    const addKPI = () => {
      const kpiName = prompt('Enter KPI name:');
      if (kpiName) {
        setKpi(prev => ({
          ...prev,
          [kpiName]: {
            name: kpiName,
            label: kpiName,
            type: 'number',
            format: 'number',
            color: '#1e99c6',
            enabled: true
          }
        }));
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">KPI Configuration</h3>
          <button onClick={addKPI} className="cms-button-primary">
            Add KPI
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(kpi).map(([kpiName, kpiData]) => (
            <div key={kpiName} className="cms-card p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-900">{kpiName}</h4>
                <button
                  onClick={() => {
                    if (confirm(`Delete KPI "${kpiName}"?`)) {
                      const updated = { ...kpi };
                      delete updated[kpiName];
                      setKpi(updated);
                    }
                  }}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Delete
                </button>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="cms-label text-sm">Label</label>
                  <input
                    type="text"
                    value={kpiData.label || ''}
                    onChange={(e) => setKpi(prev => ({
                      ...prev,
                      [kpiName]: { ...prev[kpiName], label: e.target.value }
                    }))}
                    className="cms-input text-sm"
                  />
                </div>
                
                <div>
                  <label className="cms-label text-sm">Type</label>
                  <select
                    value={kpiData.type || 'number'}
                    onChange={(e) => setKpi(prev => ({
                      ...prev,
                      [kpiName]: { ...prev[kpiName], type: e.target.value }
                    }))}
                    className="cms-input text-sm"
                  >
                    <option value="number">Number</option>
                    <option value="percentage">Percentage</option>
                    <option value="currency">Currency</option>
                    <option value="text">Text</option>
                  </select>
                </div>

                <div>
                  <label className="cms-label text-sm">Color</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={kpiData.color || '#1e99c6'}
                      onChange={(e) => setKpi(prev => ({
                        ...prev,
                        [kpiName]: { ...prev[kpiName], color: e.target.value }
                      }))}
                      className="w-8 h-6 border border-gray-300 rounded"
                    />
                    <input
                      type="text"
                      value={kpiData.color || '#1e99c6'}
                      onChange={(e) => setKpi(prev => ({
                        ...prev,
                        [kpiName]: { ...prev[kpiName], color: e.target.value }
                      }))}
                      className="cms-input text-sm flex-1 font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={kpiData.enabled !== false}
                    onChange={(e) => setKpi(prev => ({
                      ...prev,
                      [kpiName]: { ...prev[kpiName], enabled: e.target.checked }
                    }))}
                    className="mr-2"
                  />
                  <label className="text-sm text-gray-700">Enabled</label>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => handleSaveBranding('kpi', kpi)}
            className="cms-button-primary"
          >
            Save KPI Configuration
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
          <p className="text-gray-500 mt-2">Loading branding configuration...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'colors', label: 'Colors', icon: '🎨' },
    { id: 'branding', label: 'Branding', icon: '🏢' },
    { id: 'kpi', label: 'KPIs', icon: '📊' },
    { id: 'charts', label: 'Charts', icon: '📈' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cms-card p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>Visual Branding Editor</h1>
            <p className="text-gray-600">Customize colors, branding, KPIs, and chart configurations</p>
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
        {activeTab === 'colors' && <ColorsEditor />}
        {activeTab === 'branding' && <BrandingEditor />}
        {activeTab === 'kpi' && <KPIEditor />}
        {activeTab === 'charts' && (
          <div className="text-center py-8">
            <p className="text-gray-600">Chart defaults configuration editor coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
}



