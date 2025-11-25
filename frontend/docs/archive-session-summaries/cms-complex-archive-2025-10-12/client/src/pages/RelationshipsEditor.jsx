import React, { useState, useEffect } from 'react';

export default function RelationshipsEditor() {
  const [relationships, setRelationships] = useState({});
  const [choiceFields, setChoiceFields] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedRelationship, setSelectedRelationship] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [relResponse, choiceResponse] = await Promise.all([
        fetch('http://localhost:3001/api/relationships'),
        fetch('http://localhost:3001/api/choice-fields')
      ]);

      const relData = await relResponse.json();
      const choiceData = await choiceResponse.json();

      setRelationships(relData);
      setChoiceFields(choiceData);
      setSelectedRelationship(Object.keys(relData)[0]); // Select first relationship
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading relationships...</p>
        </div>
      </div>
    );
  }

  const selectedRelData = selectedRelationship ? relationships[selectedRelationship] : null;

  const getChoiceFieldOptions = (fieldName) => {
    return choiceFields[fieldName]?.options || [];
  };

  const getMappingPreview = (mappings) => {
    const preview = {};
    Object.entries(mappings).slice(0, 5).forEach(([key, value]) => {
      preview[key] = value;
    });
    const totalCount = Object.keys(mappings).length;
    return { preview, totalCount };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cms-card p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-green-600">Relationships Editor</h1>
            <p className="text-gray-600">View and manage field relationship mappings</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Relationship Selection Sidebar */}
        <div className="lg:col-span-1">
          <div className="cms-card p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Relationships</h3>
            <div className="space-y-2">
              {Object.entries(relationships).map(([relName, relData]) => {
                const mappingCount = Object.keys(relData.mappings || {}).length;
                return (
                  <button
                    key={relName}
                    onClick={() => setSelectedRelationship(relName)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors duration-200 ${
                      selectedRelationship === relName
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium capitalize">
                      {relName.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-sm text-gray-500">
                      {mappingCount} mappings
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Relationship Details */}
        <div className="lg:col-span-3">
          {selectedRelationship && selectedRelData ? (
            <div className="space-y-6">
              {/* Relationship Header */}
              <div className="cms-card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 capitalize">
                      {selectedRelationship.replace(/([A-Z])/g, ' $1').trim()}
                    </h2>
                    <p className="text-gray-600">
                      {Object.keys(selectedRelData.mappings || {}).length} relationship mappings
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-500">Active</span>
                  </div>
                </div>
              </div>

              {/* Relationship Description */}
              <div className="cms-card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Relationship Overview</h3>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <svg className="w-5 h-5 text-green-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-green-800 font-medium">Field Relationship Mapping</p>
                      <p className="text-green-700 text-sm mt-1">
                        This relationship defines how choice field values map to each other. 
                        These mappings are used by the portal to filter and validate related fields.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mappings Table */}
              <div className="cms-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Mappings</h3>
                  <span className="text-sm text-gray-500">
                    {Object.keys(selectedRelData.mappings || {}).length} total mappings
                  </span>
                </div>

                {selectedRelData.mappings && Object.keys(selectedRelData.mappings).length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Source Value</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Target Value</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(selectedRelData.mappings).map(([source, target], index) => (
                          <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <span className="text-gray-900">{source}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-gray-900">{target}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Valid
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <p>No mappings available for this relationship</p>
                    <p className="text-sm">Mappings are defined in the configuration files</p>
                  </div>
                )}
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="cms-card p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Mappings</p>
                      <p className="text-xl font-bold text-blue-600">
                        {Object.keys(selectedRelData.mappings || {}).length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="cms-card p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Valid Mappings</p>
                      <p className="text-xl font-bold text-green-600">
                        {Object.keys(selectedRelData.mappings || {}).length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="cms-card p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Last Updated</p>
                      <p className="text-xl font-bold text-purple-600">Active</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="cms-card p-8 text-center">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Relationship</h3>
              <p className="text-gray-600">Choose a relationship from the sidebar to view its mappings</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}