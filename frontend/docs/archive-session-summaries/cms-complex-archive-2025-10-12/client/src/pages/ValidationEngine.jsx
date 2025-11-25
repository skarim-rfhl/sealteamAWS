import React, { useState, useEffect } from 'react';

export default function ValidationEngine() {
  const [validationResults, setValidationResults] = useState({
    schema: [],
    dependencies: [],
    consistency: [],
    errors: [],
    warnings: []
  });
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const runValidation = async () => {
    setLoading(true);
    try {
      // Simulate validation process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock validation results
      const results = {
        schema: [
          {
            id: 'schema-1',
            type: 'error',
            message: 'Choice field "branch" has duplicate option "Main Office"',
            file: 'configs/schema/choiceFields/branch.js',
            line: 15,
            severity: 'error'
          },
          {
            id: 'schema-2',
            type: 'warning',
            message: 'Field "customerName" is marked as required but has no validation rules',
            file: 'configs/schema/fields/staffEntry.js',
            line: 23,
            severity: 'warning'
          }
        ],
        dependencies: [
          {
            id: 'dep-1',
            type: 'error',
            message: 'Relationship "branchToRegion" references non-existent choice field "territory"',
            file: 'configs/schema/relationships.js',
            line: 8,
            severity: 'error'
          },
          {
            id: 'dep-2',
            type: 'warning',
            message: 'Circular dependency detected in auto-population rules',
            file: 'configs/business/autoPopulate.js',
            line: 12,
            severity: 'warning'
          }
        ],
        consistency: [
          {
            id: 'cons-1',
            type: 'warning',
            message: 'Color "#ff0000" is used but not defined in color palette',
            file: 'configs/visual/branding.js',
            line: 45,
            severity: 'warning'
          }
        ],
        errors: [
          {
            id: 'error-1',
            type: 'error',
            message: 'Invalid JSON syntax in configuration file',
            file: 'configs/business/rbac.js',
            line: 12,
            severity: 'error'
          }
        ],
        warnings: [
          {
            id: 'warn-1',
            type: 'warning',
            message: 'Unused choice field "oldField" detected',
            file: 'configs/schema/choiceFields/oldField.js',
            line: 1,
            severity: 'warning'
          }
        ]
      };
      
      setValidationResults(results);
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'error': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'info': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'error': 
        return (
          <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'warning':
        return (
          <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case 'info':
        return (
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const ValidationResultCard = ({ result }) => (
    <div className={`cms-card p-4 border-l-4 ${getSeverityColor(result.severity)}`}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          {getSeverityIcon(result.severity)}
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-gray-900">{result.message}</h4>
          <div className="mt-2 text-sm text-gray-600">
            <span className="font-medium">File:</span> {result.file}
            {result.line && <span className="ml-4"><span className="font-medium">Line:</span> {result.line}</span>}
          </div>
          <div className="mt-2 flex items-center space-x-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              result.severity === 'error' ? 'bg-red-100 text-red-800' :
              result.severity === 'warning' ? 'bg-yellow-100 text-yellow-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {result.severity}
            </span>
            <span className="text-xs text-gray-500">
              ID: {result.id}
            </span>
          </div>
        </div>
        <div className="flex-shrink-0">
          <button className="text-gray-400 hover:text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );

  const categories = [
    { id: 'all', label: 'All Issues', count: Object.values(validationResults).flat().length },
    { id: 'schema', label: 'Schema', count: validationResults.schema.length },
    { id: 'dependencies', label: 'Dependencies', count: validationResults.dependencies.length },
    { id: 'consistency', label: 'Consistency', count: validationResults.consistency.length },
    { id: 'errors', label: 'Errors', count: validationResults.errors.length },
    { id: 'warnings', label: 'Warnings', count: validationResults.warnings.length }
  ];

  const getFilteredResults = () => {
    if (selectedCategory === 'all') {
      return Object.values(validationResults).flat();
    }
    return validationResults[selectedCategory] || [];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cms-card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>Configuration Validation Engine</h1>
              <p className="text-gray-600">Validate schemas, dependencies, and configuration consistency</p>
            </div>
          </div>
          <button
            onClick={runValidation}
            disabled={loading}
            className="cms-button-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Validating...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Run Validation</span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Validation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="cms-stat-card">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Errors</p>
              <p className="text-xl font-bold text-red-600">
                {Object.values(validationResults).flat().filter(r => r.severity === 'error').length}
              </p>
            </div>
          </div>
        </div>
        <div className="cms-stat-card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Warnings</p>
              <p className="text-xl font-bold text-yellow-600">
                {Object.values(validationResults).flat().filter(r => r.severity === 'warning').length}
              </p>
            </div>
          </div>
        </div>
        <div className="cms-stat-card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Info</p>
              <p className="text-xl font-bold text-blue-600">
                {Object.values(validationResults).flat().filter(r => r.severity === 'info').length}
              </p>
            </div>
          </div>
        </div>
        <div className="cms-stat-card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-xl font-bold text-green-600">
                {Object.values(validationResults).flat().length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="cms-card p-4">
        <div className="flex space-x-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                selectedCategory === category.id
                  ? 'bg-blue-100 text-blue-700 border border-blue-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category.label} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* Validation Results */}
      <div className="space-y-4">
        {getFilteredResults().length > 0 ? (
          getFilteredResults().map(result => (
            <ValidationResultCard key={result.id} result={result} />
          ))
        ) : (
          <div className="cms-card p-8 text-center">
            <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Issues Found</h3>
            <p className="text-gray-600">Your configuration appears to be valid and consistent</p>
            <p className="text-sm text-gray-500 mt-2">Run validation to check for any issues</p>
          </div>
        )}
      </div>

      {/* Validation Rules Info */}
      <div className="cms-card p-6 bg-blue-50 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Validation Rules</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-semibold mb-2">Schema Validation:</h4>
            <ul className="space-y-1">
              <li>• Field type consistency</li>
              <li>• Required field validation</li>
              <li>• Choice field option uniqueness</li>
              <li>• JSON syntax validation</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Dependency Validation:</h4>
            <ul className="space-y-1">
              <li>• Reference integrity</li>
              <li>• Circular dependency detection</li>
              <li>• Missing relationship targets</li>
              <li>• Orphaned configurations</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}



