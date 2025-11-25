import React, { useState, useEffect } from 'react';

export default function FormBuilder() {
  const [forms, setForms] = useState({});
  const [selectedForm, setSelectedForm] = useState(null);
  const [formFields, setFormFields] = useState([]);
  const [draggedField, setDraggedField] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/forms');
      const data = await response.json();
      setForms(data);
      setSelectedForm(Object.keys(data)[0]);
      setFormFields(data[Object.keys(data)[0]]?.fields || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch forms:', error);
      setLoading(false);
    }
  };

  const fieldTypes = [
    { type: 'text', label: 'Text Input', icon: '📝', description: 'Single line text input' },
    { type: 'textarea', label: 'Textarea', icon: '📄', description: 'Multi-line text input' },
    { type: 'select', label: 'Dropdown', icon: '📋', description: 'Single selection dropdown' },
    { type: 'radio', label: 'Radio Buttons', icon: '🔘', description: 'Single selection from options' },
    { type: 'checkbox', label: 'Checkboxes', icon: '☑️', description: 'Multiple selection checkboxes' },
    { type: 'date', label: 'Date Picker', icon: '📅', description: 'Date selection input' },
    { type: 'number', label: 'Number Input', icon: '🔢', description: 'Numeric input field' },
    { type: 'email', label: 'Email Input', icon: '📧', description: 'Email address input' },
    { type: 'phone', label: 'Phone Input', icon: '📞', description: 'Phone number input' },
    { type: 'file', label: 'File Upload', icon: '📁', description: 'File upload field' }
  ];

  const handleDragStart = (e, fieldType) => {
    setDraggedField(fieldType);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (!draggedField) return;

    const newField = {
      id: `field_${Date.now()}`,
      type: draggedField,
      label: `${draggedField} Field`,
      required: false,
      placeholder: '',
      options: draggedField === 'select' || draggedField === 'radio' || draggedField === 'checkbox' ? ['Option 1', 'Option 2'] : []
    };

    setFormFields(prev => [...prev, newField]);
    setDraggedField(null);
  };

  const updateField = (fieldId, updates) => {
    setFormFields(prev => prev.map(field => 
      field.id === fieldId ? { ...field, ...updates } : field
    ));
  };

  const deleteField = (fieldId) => {
    setFormFields(prev => prev.filter(field => field.id !== fieldId));
  };

  const moveField = (fieldId, direction) => {
    setFormFields(prev => {
      const index = prev.findIndex(field => field.id === fieldId);
      if (index === -1) return prev;
      
      const newFields = [...prev];
      if (direction === 'up' && index > 0) {
        [newFields[index - 1], newFields[index]] = [newFields[index], newFields[index - 1]];
      } else if (direction === 'down' && index < newFields.length - 1) {
        [newFields[index], newFields[index + 1]] = [newFields[index + 1], newFields[index]];
      }
      
      return newFields;
    });
  };

  const saveForm = async () => {
    try {
      const formData = {
        ...forms[selectedForm],
        fields: formFields,
        lastModified: new Date().toISOString()
      };

      const response = await fetch('http://localhost:3001/api/forms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [selectedForm]: formData })
      });

      if (response.ok) {
        setForms(prev => ({ ...prev, [selectedForm]: formData }));
        alert('Form saved successfully!');
      }
    } catch (error) {
      console.error('Failed to save form:', error);
      alert('Failed to save form.');
    }
  };

  const FieldEditor = ({ field }) => (
    <div className="cms-card p-4 border-l-4 border-blue-500">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-lg">{fieldTypes.find(ft => ft.type === field.type)?.icon}</span>
          <h4 className="font-semibold text-gray-900">{field.label}</h4>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => moveField(field.id, 'up')}
            className="p-1 text-gray-400 hover:text-gray-600"
            title="Move up"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <button
            onClick={() => moveField(field.id, 'down')}
            className="p-1 text-gray-400 hover:text-gray-600"
            title="Move down"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <button
            onClick={() => deleteField(field.id)}
            className="p-1 text-red-400 hover:text-red-600"
            title="Delete field"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="cms-label text-sm">Field Label</label>
          <input
            type="text"
            value={field.label}
            onChange={(e) => updateField(field.id, { label: e.target.value })}
            className="cms-input text-sm"
          />
        </div>
        <div>
          <label className="cms-label text-sm">Placeholder</label>
          <input
            type="text"
            value={field.placeholder}
            onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
            className="cms-input text-sm"
          />
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={field.required}
            onChange={(e) => updateField(field.id, { required: e.target.checked })}
            className="mr-2"
          />
          <label className="text-sm text-gray-700">Required field</label>
        </div>
      </div>

      {(field.type === 'select' || field.type === 'radio' || field.type === 'checkbox') && (
        <div className="mt-4">
          <label className="cms-label text-sm">Options</label>
          <div className="space-y-2">
            {field.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...field.options];
                    newOptions[index] = e.target.value;
                    updateField(field.id, { options: newOptions });
                  }}
                  className="cms-input text-sm flex-1"
                />
                <button
                  onClick={() => {
                    const newOptions = field.options.filter((_, i) => i !== index);
                    updateField(field.id, { options: newOptions });
                  }}
                  className="p-1 text-red-400 hover:text-red-600"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const newOptions = [...field.options, `Option ${field.options.length + 1}`];
                updateField(field.id, { options: newOptions });
              }}
              className="cms-button-secondary text-sm"
            >
              Add Option
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const FormPreview = () => (
    <div className="cms-card p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Form Preview</h3>
      <div className="space-y-4">
        {formFields.map(field => (
          <div key={field.id} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            
            {field.type === 'text' && (
              <input
                type="text"
                placeholder={field.placeholder}
                className="cms-input"
                disabled
              />
            )}
            
            {field.type === 'textarea' && (
              <textarea
                placeholder={field.placeholder}
                className="cms-input"
                rows={3}
                disabled
              />
            )}
            
            {field.type === 'select' && (
              <select className="cms-input" disabled>
                <option value="">Select an option</option>
                {field.options.map((option, index) => (
                  <option key={index} value={option}>{option}</option>
                ))}
              </select>
            )}
            
            {field.type === 'radio' && (
              <div className="space-y-2">
                {field.options.map((option, index) => (
                  <label key={index} className="flex items-center">
                    <input type="radio" name={field.id} className="mr-2" disabled />
                    <span className="text-sm text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            )}
            
            {field.type === 'checkbox' && (
              <div className="space-y-2">
                {field.options.map((option, index) => (
                  <label key={index} className="flex items-center">
                    <input type="checkbox" className="mr-2" disabled />
                    <span className="text-sm text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            )}
            
            {field.type === 'date' && (
              <input
                type="date"
                className="cms-input"
                disabled
              />
            )}
            
            {field.type === 'number' && (
              <input
                type="number"
                placeholder={field.placeholder}
                className="cms-input"
                disabled
              />
            )}
            
            {field.type === 'email' && (
              <input
                type="email"
                placeholder={field.placeholder}
                className="cms-input"
                disabled
              />
            )}
            
            {field.type === 'phone' && (
              <input
                type="tel"
                placeholder={field.placeholder}
                className="cms-input"
                disabled
              />
            )}
            
            {field.type === 'file' && (
              <input
                type="file"
                className="cms-input"
                disabled
              />
            )}
          </div>
        ))}
        
        {formFields.length > 0 && (
          <button className="cms-button-primary w-full">
            Submit Form
          </button>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading forms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cms-card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>Form Builder</h1>
              <p className="text-gray-600">Drag & drop form designer with field layouts and validation rules</p>
            </div>
          </div>
          <button
            onClick={saveForm}
            className="cms-button-primary"
          >
            Save Form
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Field Types Palette */}
        <div className="lg:col-span-1">
          <div className="cms-card p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Field Types</h3>
            <div className="space-y-2">
              {fieldTypes.map(fieldType => (
                <div
                  key={fieldType.type}
                  draggable
                  onDragStart={(e) => handleDragStart(e, fieldType.type)}
                  className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg cursor-move hover:bg-gray-100 transition-colors duration-200"
                >
                  <span className="text-lg">{fieldType.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">{fieldType.label}</div>
                    <div className="text-xs text-gray-500">{fieldType.description}</div>
                  </div>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form Builder Area */}
        <div className="lg:col-span-2">
          <div className="cms-card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Form Builder</h3>
            
            <div
              className="min-h-[400px] border-2 border-dashed border-gray-300 rounded-lg p-4"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              {formFields.length === 0 ? (
                <div className="flex items-center justify-center h-64 text-center">
                  <div>
                    <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Build Your Form</h3>
                    <p className="text-gray-600">Drag field types from the left panel to start building your form</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {formFields.map(field => (
                    <FieldEditor key={field.id} field={field} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Form Preview */}
        <div className="lg:col-span-1">
          <FormPreview />
        </div>
      </div>

      {/* Instructions */}
      <div className="cms-card p-6 bg-blue-50 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Form Builder Instructions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-semibold mb-2">Building Forms:</h4>
            <ul className="space-y-1">
              <li>• Drag field types from the left panel</li>
              <li>• Configure field properties in the editor</li>
              <li>• Reorder fields using up/down arrows</li>
              <li>• Preview your form in real-time</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Field Configuration:</h4>
            <ul className="space-y-1">
              <li>• Set field labels and placeholders</li>
              <li>• Mark fields as required</li>
              <li>• Configure options for select/radio/checkbox</li>
              <li>• Save forms for later editing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}



