import React, { useState, useEffect } from 'react';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  ArrowDownTrayIcon,
  ArrowUpTrayIcon
} from "@heroicons/react/24/outline";

export default function ChoiceFieldsEditor() {
  const [choiceFields, setChoiceFields] = useState({});
  const [selectedField, setSelectedField] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newOption, setNewOption] = useState({ value: '', label: '' });
  const [editingOption, setEditingOption] = useState(null);
  const [editValue, setEditValue] = useState({ value: '', label: '' });

  useEffect(() => {
    fetchChoiceFields();
  }, []);

  const fetchChoiceFields = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/choice-fields');
      const result = await response.json();
      const data = result.data || result;
      setChoiceFields(data);
      setSelectedField(Object.keys(data)[0]); // Select first field
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch choice fields:', error);
      setLoading(false);
    }
  };

  const handleAddOption = () => {
    if (!newOption.label.trim() || !newOption.value || !selectedField) return;

    const updatedFields = { ...choiceFields };
    if (!updatedFields[selectedField].options) {
      updatedFields[selectedField].options = [];
    }
    
    updatedFields[selectedField].options.push({
      value: parseInt(newOption.value),
      label: newOption.label.trim()
    });
    
    setChoiceFields(updatedFields);
    setNewOption({ value: '', label: '' });
  };

  const handleDeleteOption = (index) => {
    if (!confirm('Are you sure you want to delete this option?')) return;

    const updatedFields = { ...choiceFields };
    updatedFields[selectedField].options.splice(index, 1);
    setChoiceFields(updatedFields);
  };

  const startEdit = (option, index) => {
    setEditingOption(index);
    setEditValue({ value: option.value, label: option.label });
  };

  const saveEdit = (index) => {
    const updatedFields = { ...choiceFields };
    updatedFields[selectedField].options[index] = {
      value: parseInt(editValue.value),
      label: editValue.label
    };
    setChoiceFields(updatedFields);
    setEditingOption(null);
  };

  const cancelEdit = () => {
    setEditingOption(null);
    setEditValue({ value: '', label: '' });
  };

  const handleBulkExport = () => {
    const dataStr = JSON.stringify(choiceFields, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `choice-fields-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading choice fields...</p>
        </div>
      </div>
    );
  }

  const selectedFieldData = selectedField ? choiceFields[selectedField] : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <img 
            src="/rfhl_logo.svg" 
            alt="RFHL Logo" 
            className="w-10 h-10"
            onError={(e) => e.target.style.display = 'none'}
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Choice Fields Editor</h1>
            <p className="text-gray-600">Manage choice field options and values</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Field List */}
        <div className="cms-card p-6">
          <h3 className="text-lg font-semibold mb-4">Choice Fields</h3>
          <div className="space-y-2">
            {Object.entries(choiceFields).map(([fieldName, fieldData]) => (
              <button
                key={fieldName}
                onClick={() => setSelectedField(fieldName)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  selectedField === fieldName
                    ? 'bg-blue-50 border-2 border-blue-500 text-blue-700'
                    : 'bg-gray-50 border-2 border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-medium">{fieldData.displayName || fieldName}</div>
                <div className="text-sm text-gray-500">{fieldData.options?.length || 0} options</div>
              </button>
            ))}
          </div>
        </div>

        {/* Field Editor */}
        {selectedFieldData && (
          <div className="lg:col-span-2 space-y-6">
            {/* Field Info */}
            <div className="cms-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold">{selectedFieldData.displayName}</h2>
                  <p className="text-sm text-gray-500">{selectedFieldData.fieldName}</p>
                  <p className="text-sm text-gray-600 mt-1">{selectedFieldData.description}</p>
                </div>
                <span className="text-2xl font-bold text-blue-600">
                  {selectedFieldData.options?.length || 0}
                </span>
              </div>

              {/* Add New Option */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-md font-medium mb-3">Add New Option</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="cms-label">Value (Number)</label>
                    <input
                      type="number"
                      value={newOption.value}
                      onChange={(e) => setNewOption({ ...newOption, value: e.target.value })}
                      placeholder="e.g. 126480000"
                      className="cms-input"
                    />
                  </div>
                  <div>
                    <label className="cms-label">Label (Text)</label>
                    <input
                      type="text"
                      value={newOption.label}
                      onChange={(e) => setNewOption({ ...newOption, label: e.target.value })}
                      placeholder="e.g. Trinidad"
                      className="cms-input"
                    />
                  </div>
                </div>
                <button
                  onClick={handleAddOption}
                  disabled={!newOption.label.trim() || !newOption.value}
                  className="cms-button-primary mt-3 flex items-center"
                >
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Add Option
                </button>
              </div>
            </div>

            {/* Options List */}
            <div className="cms-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Options</h3>
                <button onClick={handleBulkExport} className="cms-button-secondary flex items-center text-sm">
                  <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                  Export All
                </button>
              </div>
              
              <div className="space-y-2">
                {selectedFieldData.options && selectedFieldData.options.length > 0 ? (
                  selectedFieldData.options.map((option, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      {editingOption === index ? (
                        <>
                          <div className="flex-1 grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              value={editValue.value}
                              onChange={(e) => setEditValue({ ...editValue, value: e.target.value })}
                              className="cms-input text-sm"
                            />
                            <input
                              type="text"
                              value={editValue.label}
                              onChange={(e) => setEditValue({ ...editValue, label: e.target.value })}
                              className="cms-input text-sm"
                            />
                          </div>
                          <div className="flex space-x-2 ml-3">
                            <button
                              onClick={() => saveEdit(index)}
                              className="text-green-600 hover:text-green-800"
                            >
                              <CheckIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="text-gray-600 hover:text-gray-800"
                            >
                              <XMarkIcon className="w-5 h-5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex-1">
                            <div className="font-medium">{option.label}</div>
                            <div className="text-sm text-gray-500">Value: {option.value}</div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => startEdit(option, index)}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteOption(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <img src="/rfhl_logo.svg" alt="" className="w-16 h-16 mx-auto opacity-20 mb-3" />
                    <p className="text-gray-500">No options available for this choice field</p>
                    <p className="text-gray-400 text-sm">Add an option above to get started</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



