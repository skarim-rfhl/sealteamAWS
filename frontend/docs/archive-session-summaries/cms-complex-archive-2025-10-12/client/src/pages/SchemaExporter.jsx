import React, { useState, useEffect } from 'react';

export default function SchemaExporter() {
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exportFormat, setExportFormat] = useState('dataverse');
  const [includeMetadata, setIncludeMetadata] = useState(true);

  const generateSchema = async () => {
    setLoading(true);
    try {
      // Fetch all data
      const [choiceResponse, relResponse] = await Promise.all([
        fetch('http://localhost:3001/api/choice-fields'),
        fetch('http://localhost:3001/api/relationships')
      ]);

      const choiceFields = await choiceResponse.json();
      const relationships = await relResponse.json();

      // Generate schema based on format
      let generatedSchema;
      
      if (exportFormat === 'dataverse') {
        generatedSchema = generateDataverseSchema(choiceFields, relationships);
      } else if (exportFormat === 'json') {
        generatedSchema = generateJSONSchema(choiceFields, relationships);
      } else {
        generatedSchema = generateCompleteSchema(choiceFields, relationships);
      }

      setSchema(generatedSchema);
    } catch (error) {
      console.error('Failed to generate schema:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateDataverseSchema = (choiceFields, relationships) => {
    const schema = {
      metadata: {
        generatedAt: new Date().toISOString(),
        version: '1.0.0',
        format: 'dataverse-web-api',
        description: 'RFHL Portal Configuration Schema for Dataverse'
      },
      entities: {
        choiceFields: {},
        relationships: relationships
      }
    };

    // Convert choice fields to Dataverse format
    Object.entries(choiceFields).forEach(([fieldName, fieldData]) => {
      schema.entities.choiceFields[fieldName] = {
        name: fieldName,
        displayName: fieldName.replace(/([A-Z])/g, ' $1').trim(),
        options: fieldData.options?.map((option, index) => ({
          value: index + 1,
          label: option
        })) || []
      };
    });

    return schema;
  };

  const generateJSONSchema = (choiceFields, relationships) => {
    return {
      metadata: {
        generatedAt: new Date().toISOString(),
        version: '1.0.0',
        format: 'json-schema'
      },
      choiceFields,
      relationships
    };
  };

  const generateCompleteSchema = (choiceFields, relationships) => {
    return {
      metadata: {
        generatedAt: new Date().toISOString(),
        version: '1.0.0',
        format: 'complete-configuration',
        description: 'Complete RFHL Portal configuration including all settings'
      },
      configuration: {
        choiceFields,
        relationships,
        branding: {
          primaryColor: '#1E40AF',
          secondaryColor: '#059669',
          accentColor: '#C93593'
        },
        features: {
          auditTrail: true,
          autoPopulation: true,
          dateFiltering: true,
          rbac: true
        }
      }
    };
  };

  const downloadSchema = () => {
    if (!schema) return;

    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rfhl-portal-schema-${exportFormat}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    if (!schema) return;
    
    try {
      await navigator.clipboard.writeText(JSON.stringify(schema, null, 2));
      alert('Schema copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const getFormatDescription = () => {
    switch (exportFormat) {
      case 'dataverse':
        return 'Optimized for Dataverse Web API operations. Includes entity definitions and choice field mappings.';
      case 'json':
        return 'Simple JSON format with choice fields and relationships. Easy to import into other systems.';
      case 'complete':
        return 'Complete configuration including branding, features, and all settings. Full portal configuration.';
      default:
        return '';
    }
  };

  const getFormatIcon = () => {
    switch (exportFormat) {
      case 'dataverse':
        return (
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        );
      case 'json':
        return (
          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'complete':
        return (
          <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cms-card p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-purple-600">Schema Exporter</h1>
            <p className="text-gray-600">Generate and export configuration schemas for deployment</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Export Configuration */}
        <div className="lg:col-span-1">
          <div className="cms-card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Settings</h3>
            
            {/* Format Selection */}
            <div className="space-y-4">
              <div>
                <label className="cms-label">Export Format</label>
                <div className="space-y-2">
                  {[
                    { value: 'dataverse', label: 'Dataverse Schema', color: 'blue' },
                    { value: 'json', label: 'JSON Schema', color: 'green' },
                    { value: 'complete', label: 'Complete Config', color: 'purple' }
                  ].map((format) => (
                    <label key={format.value} className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="format"
                        value={format.value}
                        checked={exportFormat === format.value}
                        onChange={(e) => setExportFormat(e.target.value)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <div className={`flex items-center space-x-2 p-2 rounded-lg border ${
                        exportFormat === format.value 
                          ? `border-${format.color}-300 bg-${format.color}-50` 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}>
                        <div className={`w-5 h-5 text-${format.color}-600`}>
                          {format.value === 'dataverse' && (
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                          )}
                          {format.value === 'json' && (
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          )}
                          {format.value === 'complete' && (
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                          )}
                        </div>
                        <span className="text-sm font-medium">{format.label}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Options */}
              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={includeMetadata}
                    onChange={(e) => setIncludeMetadata(e.target.checked)}
                    className="text-blue-600 focus:ring-blue-500 rounded"
                  />
                  <span className="text-sm text-gray-700">Include metadata</span>
                </label>
              </div>

              {/* Generate Button */}
              <button
                onClick={generateSchema}
                disabled={loading}
                className="w-full cms-button-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Generating...</span>
                  </div>
                ) : (
                  'Generate Schema'
                )}
              </button>
            </div>
          </div>

          {/* Format Description */}
          <div className="cms-card p-4 mt-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Format Description</h4>
            <p className="text-sm text-gray-600">{getFormatDescription()}</p>
          </div>
        </div>

        {/* Schema Preview & Actions */}
        <div className="lg:col-span-2">
          {schema ? (
            <div className="space-y-6">
              {/* Schema Header */}
              <div className="cms-card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getFormatIcon()}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Generated Schema</h3>
                      <p className="text-sm text-gray-600">
                        {exportFormat.charAt(0).toUpperCase() + exportFormat.slice(1)} format • 
                        Generated at {new Date(schema.metadata?.generatedAt || Date.now()).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={copyToClipboard}
                      className="cms-button-secondary text-sm"
                    >
                      Copy to Clipboard
                    </button>
                    <button
                      onClick={downloadSchema}
                      className="cms-button-primary text-sm"
                    >
                      Download JSON
                    </button>
                  </div>
                </div>
              </div>

              {/* Schema Preview */}
              <div className="cms-card p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Schema Preview</h4>
                <div className="bg-gray-50 rounded-lg p-4 overflow-auto max-h-96">
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                    {JSON.stringify(schema, null, 2).substring(0, 2000)}
                    {JSON.stringify(schema, null, 2).length > 2000 && '\n... (truncated)'}
                  </pre>
                </div>
              </div>

              {/* Schema Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="cms-card p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {schema.entities?.choiceFields ? Object.keys(schema.entities.choiceFields).length : 
                       schema.choiceFields ? Object.keys(schema.choiceFields).length : 0}
                    </p>
                    <p className="text-sm text-gray-600">Choice Fields</p>
                  </div>
                </div>
                <div className="cms-card p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {schema.entities?.relationships ? Object.keys(schema.entities.relationships).length :
                       schema.relationships ? Object.keys(schema.relationships).length : 0}
                    </p>
                    <p className="text-sm text-gray-600">Relationships</p>
                  </div>
                </div>
                <div className="cms-card p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      {JSON.stringify(schema).length > 1000 
                        ? `${Math.round(JSON.stringify(schema).length / 1000)}KB` 
                        : `${JSON.stringify(schema).length}B`}
                    </p>
                    <p className="text-sm text-gray-600">File Size</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="cms-card p-8 text-center">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Schema Generated</h3>
              <p className="text-gray-600 mb-4">Configure your export settings and click "Generate Schema" to create a configuration file</p>
              <button
                onClick={generateSchema}
                disabled={loading}
                className="cms-button-primary"
              >
                Generate Your First Schema
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}