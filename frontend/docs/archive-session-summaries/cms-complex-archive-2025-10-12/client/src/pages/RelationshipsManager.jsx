import React, { useState, useEffect } from 'react';

export default function RelationshipsManager() {
  const [relationships, setRelationships] = useState({});
  const [choiceFields, setChoiceFields] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedRelationship, setSelectedRelationship] = useState(null);
  const [draggedItem, setDraggedItem] = useState(null);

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
      setSelectedRelationship(Object.keys(relData)[0]);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setLoading(false);
    }
  };

  const handleDragStart = (e, item) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetValue) => {
    e.preventDefault();
    if (!draggedItem || !selectedRelationship) return;

    const updatedRelationships = { ...relationships };
    const relationship = updatedRelationships[selectedRelationship];
    
    if (relationship && relationship.mappings) {
      // Update the mapping
      relationship.mappings[draggedItem] = targetValue;
      setRelationships(updatedRelationships);
      
      // Save to backend
      saveRelationship(updatedRelationships[selectedRelationship]);
    }
    
    setDraggedItem(null);
  };

  const saveRelationship = async (relationshipData) => {
    try {
      const response = await fetch('http://localhost:3001/api/relationships', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [selectedRelationship]: relationshipData })
      });

      if (!response.ok) {
        console.error('Failed to save relationship');
      }
    } catch (error) {
      console.error('Failed to save relationship:', error);
    }
  };

  const addMapping = () => {
    if (!selectedRelationship) return;
    
    const sourceValue = prompt('Enter source value:');
    const targetValue = prompt('Enter target value:');
    
    if (sourceValue && targetValue) {
      const updatedRelationships = { ...relationships };
      const relationship = updatedRelationships[selectedRelationship];
      
      if (relationship) {
        if (!relationship.mappings) relationship.mappings = {};
        relationship.mappings[sourceValue] = targetValue;
        setRelationships(updatedRelationships);
        saveRelationship(relationship);
      }
    }
  };

  const deleteMapping = (sourceValue) => {
    if (!selectedRelationship) return;
    
    if (confirm(`Delete mapping for "${sourceValue}"?`)) {
      const updatedRelationships = { ...relationships };
      const relationship = updatedRelationships[selectedRelationship];
      
      if (relationship && relationship.mappings) {
        delete relationship.mappings[sourceValue];
        setRelationships(updatedRelationships);
        saveRelationship(relationship);
      }
    }
  };

  const getAvailableSourceOptions = () => {
    // Get options from the first choice field in the relationship
    if (!selectedRelationship || !choiceFields) return [];
    
    // This is a simplified approach - in reality, you'd determine which choice field to use
    const firstChoiceField = Object.values(choiceFields)[0];
    return firstChoiceField?.options || [];
  };

  const getAvailableTargetOptions = () => {
    // Get options from the second choice field in the relationship
    if (!selectedRelationship || !choiceFields) return [];
    
    // This is a simplified approach - in reality, you'd determine which choice field to use
    const secondChoiceField = Object.values(choiceFields)[1];
    return secondChoiceField?.options || [];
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
  const sourceOptions = getAvailableSourceOptions();
  const targetOptions = getAvailableTargetOptions();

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
            <h1 className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>Relationships Manager</h1>
            <p className="text-gray-600">Visual drag & drop relationship mapping</p>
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

        {/* Drag & Drop Interface */}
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
                    <button
                      onClick={addMapping}
                      className="cms-button-primary text-sm"
                    >
                      Add Mapping
                    </button>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-500">Active</span>
                  </div>
                </div>
              </div>

              {/* Drag & Drop Area */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Source Values */}
                <div className="cms-card p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Source Values</h3>
                  <div className="space-y-2">
                    {sourceOptions.map((option, index) => (
                      <div
                        key={index}
                        draggable
                        onDragStart={(e) => handleDragStart(e, option)}
                        className="p-3 bg-blue-50 border border-blue-200 rounded-lg cursor-move hover:bg-blue-100 transition-colors duration-200"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-blue-800 font-medium">{option}</span>
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                          </svg>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Target Values */}
                <div className="cms-card p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Target Values</h3>
                  <div 
                    className="min-h-[200px] border-2 border-dashed border-gray-300 rounded-lg p-4"
                    onDragOver={handleDragOver}
                    onDrop={(e) => e.preventDefault()}
                  >
                    {targetOptions.map((option, index) => (
                      <div
                        key={index}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, option)}
                        className="p-3 bg-green-50 border border-green-200 rounded-lg mb-2 hover:bg-green-100 transition-colors duration-200"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-green-800 font-medium">{option}</span>
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Current Mappings */}
              <div className="cms-card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Mappings</h3>
                {selectedRelData.mappings && Object.keys(selectedRelData.mappings).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(selectedRelData.mappings).map(([source, target], index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <span className="font-medium text-gray-900">{source}</span>
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                          <span className="font-medium text-gray-900">{target}</span>
                        </div>
                        <button
                          onClick={() => deleteMapping(source)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <p>No mappings created yet</p>
                    <p className="text-sm">Drag source values to target values to create mappings</p>
                  </div>
                )}
              </div>

              {/* Instructions */}
              <div className="cms-card p-6 bg-blue-50 border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">How to Use</h3>
                <ul className="text-blue-800 space-y-1 text-sm">
                  <li>• Drag source values (left column) to target values (right column) to create mappings</li>
                  <li>• Click "Add Mapping" to manually add a relationship</li>
                  <li>• Click "Delete" on existing mappings to remove them</li>
                  <li>• Changes are automatically saved</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="cms-card p-8 text-center">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Relationship</h3>
              <p className="text-gray-600">Choose a relationship from the sidebar to start mapping</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



