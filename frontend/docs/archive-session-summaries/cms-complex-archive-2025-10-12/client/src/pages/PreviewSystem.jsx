import React, { useState, useEffect } from 'react';

export default function PreviewSystem() {
  const [previewMode, setPreviewMode] = useState('desktop');
  const [selectedConfiguration, setSelectedConfiguration] = useState('portal');
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchPreviewData();
  }, [selectedConfiguration]);

  const fetchPreviewData = async () => {
    setLoading(true);
    try {
      // Simulate fetching preview data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData = {
        portal: {
          title: 'RFHL Portal',
          subtitle: 'Configuration Management System',
          logo: '/rfhl_logo.svg',
          colors: {
            primary: '#1e99c6',
            secondary: '#C93593',
            accent: '#F78c2b'
          },
          features: {
            dashboard: true,
            reports: true,
            analytics: false
          }
        },
        cms: {
          title: 'RFHL Portal CMS',
          subtitle: 'Visual Configuration Editor',
          logo: '/rfhl_logo.svg',
          colors: {
            primary: '#1e99c6',
            secondary: '#C93593',
            accent: '#F78c2b'
          },
          features: {
            choiceFields: true,
            relationships: true,
            schemaEditor: true
          }
        }
      };
      
      setPreviewData(mockData[selectedConfiguration]);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch preview data:', error);
    } finally {
      setLoading(false);
    }
  };

  const previewModes = [
    { id: 'desktop', label: 'Desktop', icon: '💻', width: '1024px' },
    { id: 'tablet', label: 'Tablet', icon: '📱', width: '768px' },
    { id: 'mobile', label: 'Mobile', icon: '📱', width: '375px' }
  ];

  const configurations = [
    { id: 'portal', label: 'Main Portal', description: 'User-facing portal interface' },
    { id: 'cms', label: 'CMS Interface', description: 'Configuration management system' }
  ];

  const PreviewFrame = () => {
    if (!previewData) return null;

    const currentMode = previewModes.find(mode => mode.id === previewMode);

    return (
      <div className="bg-gray-100 p-4 rounded-lg">
        <div className="bg-white rounded-lg shadow-lg mx-auto overflow-hidden" style={{ width: currentMode.width, maxWidth: '100%' }}>
          {/* Preview Header */}
          <div className="bg-white border-b border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-lg font-bold" style={{ color: previewData.colors.primary }}>
                    {previewData.title}
                  </h1>
                  <p className="text-sm text-gray-600">{previewData.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-500">Live Preview</span>
              </div>
            </div>
          </div>

          {/* Preview Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Color Palette Preview */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">Color Palette</h3>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(previewData.colors).map(([name, color]) => (
                    <div key={name} className="text-center">
                      <div
                        className="w-full h-12 rounded-lg border"
                        style={{ backgroundColor: color }}
                      ></div>
                      <p className="text-xs text-gray-600 mt-1 capitalize">{name}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Features Preview */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">Features</h3>
                <div className="space-y-2">
                  {Object.entries(previewData.features).map(([feature, enabled]) => (
                    <div key={feature} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm capitalize">{feature}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sample Content */}
            <div className="mt-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Sample Interface Elements</h3>
              
              {/* Buttons */}
              <div className="flex flex-wrap gap-2">
                <button 
                  className="px-4 py-2 rounded-lg text-white font-medium"
                  style={{ backgroundColor: previewData.colors.primary }}
                >
                  Primary Button
                </button>
                <button 
                  className="px-4 py-2 rounded-lg text-white font-medium"
                  style={{ backgroundColor: previewData.colors.secondary }}
                >
                  Secondary Button
                </button>
                <button 
                  className="px-4 py-2 rounded-lg text-white font-medium"
                  style={{ backgroundColor: previewData.colors.accent }}
                >
                  Accent Button
                </button>
              </div>

              {/* Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Sample Card</h4>
                  <p className="text-sm text-gray-600">This is a preview of how cards will look with your configuration.</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Another Card</h4>
                  <p className="text-sm text-gray-600">Consistent styling across all components.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cms-card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>Real-time Preview System</h1>
              <p className="text-gray-600">Live preview of configuration changes across different devices</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-500">
              {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Ready'}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Configuration Selector */}
        <div className="lg:col-span-1">
          <div className="cms-card p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuration</h3>
            <div className="space-y-2">
              {configurations.map(config => (
                <button
                  key={config.id}
                  onClick={() => setSelectedConfiguration(config.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors duration-200 ${
                    selectedConfiguration === config.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="font-medium">{config.label}</div>
                  <div className="text-sm text-gray-500">{config.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Device Selector */}
          <div className="cms-card p-4 mt-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Device Preview</h3>
            <div className="space-y-2">
              {previewModes.map(mode => (
                <button
                  key={mode.id}
                  onClick={() => setPreviewMode(mode.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors duration-200 ${
                    previewMode === mode.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{mode.icon}</span>
                    <span className="font-medium">{mode.label}</span>
                  </div>
                  <span className="text-sm text-gray-500">{mode.width}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview Area */}
        <div className="lg:col-span-3">
          <div className="cms-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {configurations.find(c => c.id === selectedConfiguration)?.label} Preview
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">
                  {previewModes.find(m => m.id === previewMode)?.label}
                </span>
                <span className="text-sm text-gray-400">
                  ({previewModes.find(m => m.id === previewMode)?.width})
                </span>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
                  <p className="text-gray-500 mt-2">Loading preview...</p>
                </div>
              </div>
            ) : (
              <PreviewFrame />
            )}
          </div>
        </div>
      </div>

      {/* Preview Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="cms-card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Real-time Updates</h3>
          </div>
          <p className="text-gray-600 text-sm">
            Changes to configurations are automatically reflected in the preview without page refresh.
          </p>
        </div>

        <div className="cms-card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Responsive Design</h3>
          </div>
          <p className="text-gray-600 text-sm">
            Preview how your configuration looks on desktop, tablet, and mobile devices.
          </p>
        </div>

        <div className="cms-card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Validation</h3>
          </div>
          <p className="text-gray-600 text-sm">
            Preview system validates configurations and shows potential issues before deployment.
          </p>
        </div>
      </div>

      {/* Instructions */}
      <div className="cms-card p-6 bg-blue-50 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">How to Use Preview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-semibold mb-2">Configuration Changes:</h4>
            <ul className="space-y-1">
              <li>• Edit colors, branding, or features in other tabs</li>
              <li>• Changes automatically appear in preview</li>
              <li>• Test different configurations side-by-side</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Device Testing:</h4>
            <ul className="space-y-1">
              <li>• Switch between device preview modes</li>
              <li>• Verify responsive design behavior</li>
              <li>• Ensure consistent experience across devices</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}



