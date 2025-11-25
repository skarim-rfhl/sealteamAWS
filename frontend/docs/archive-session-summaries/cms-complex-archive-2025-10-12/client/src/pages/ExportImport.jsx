import React, { useState, useEffect } from 'react';
import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  DocumentArrowDownIcon,
  DocumentArrowUpIcon,
  ArchiveBoxIcon,
  CloudArrowDownIcon,
  CloudArrowUpIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  EyeIcon,
  TrashIcon,
  PlusIcon
} from "@heroicons/react/24/outline";

export default function ExportImport() {
  const [formats, setFormats] = useState([]);
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFormat, setSelectedFormat] = useState('json');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [availableCategories] = useState([
    { id: 'choiceFields', name: 'Choice Fields', description: 'Choice field definitions and options' },
    { id: 'relationships', name: 'Relationships', description: 'Field relationship mappings' },
    { id: 'schema', name: 'Schema', description: 'Table and field definitions' },
    { id: 'business', name: 'Business Rules', description: 'Business logic and validation rules' },
    { id: 'visual', name: 'Visual Branding', description: 'Colors, themes, and styling' },
    { id: 'forms', name: 'Forms', description: 'Form layouts and configurations' },
    { id: 'integration', name: 'Integration', description: 'API endpoints and routes' }
  ]);
  const [previewData, setPreviewData] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [backupName, setBackupName] = useState('');
  const [operationStatus, setOperationStatus] = useState(null);

  useEffect(() => {
    fetchFormats();
    fetchBackups();
  }, []);

  const fetchFormats = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/export-import/formats');
      const result = await response.json();
      if (result.success) {
        setFormats(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch formats:', error);
    }
  };

  const fetchBackups = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/export-import/backups');
      const result = await response.json();
      if (result.success) {
        setBackups(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch backups:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        format: selectedFormat,
        fileName: `export-${Date.now()}.${selectedFormat === 'json' ? 'json' : selectedFormat}`
      });

      if (selectedCategories.length > 0) {
        params.append('categories', selectedCategories.join(','));
      }

      const response = await fetch(`http://localhost:3001/api/export-import/export?${params}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `export-${Date.now()}.${selectedFormat === 'json' ? 'json' : selectedFormat}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        setOperationStatus({ type: 'success', message: 'Export completed successfully!' });
      } else {
        throw new Error('Export failed');
      }
    } catch (error) {
      setOperationStatus({ type: 'error', message: 'Export failed: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ format: selectedFormat });
      
      if (selectedCategories.length > 0) {
        params.append('categories', selectedCategories.join(','));
      }

      const response = await fetch(`http://localhost:3001/api/export-import/preview?${params}`);
      const result = await response.json();
      
      if (result.success) {
        setPreviewData(result.data);
        setShowPreview(true);
      }
    } catch (error) {
      setOperationStatus({ type: 'error', message: 'Preview failed: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!uploadFile) {
      setOperationStatus({ type: 'error', message: 'Please select a file to import' });
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('format', selectedFormat);
      formData.append('options', JSON.stringify({ overwrite: true }));

      const response = await fetch('http://localhost:3001/api/export-import/import', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (result.success) {
        setOperationStatus({ type: 'success', message: result.message });
        setUploadFile(null);
        // Refresh data
        fetchBackups();
      } else {
        throw new Error(result.error || 'Import failed');
      }
    } catch (error) {
      setOperationStatus({ type: 'error', message: 'Import failed: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    if (!backupName.trim()) {
      setOperationStatus({ type: 'error', message: 'Please enter a backup name' });
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/export-import/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: backupName })
      });

      const result = await response.json();
      
      if (result.success) {
        setOperationStatus({ type: 'success', message: result.message });
        setBackupName('');
        fetchBackups();
      } else {
        throw new Error(result.error || 'Backup creation failed');
      }
    } catch (error) {
      setOperationStatus({ type: 'error', message: 'Backup creation failed: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreBackup = async (backupName) => {
    if (!confirm(`Are you sure you want to restore from backup '${backupName}'? This will overwrite current configurations.`)) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/export-import/restore/${backupName}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true })
      });

      const result = await response.json();
      
      if (result.success) {
        setOperationStatus({ type: 'success', message: result.message });
      } else {
        throw new Error(result.error || 'Restore failed');
      }
    } catch (error) {
      setOperationStatus({ type: 'error', message: 'Restore failed: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBackup = async (backupName) => {
    if (!confirm(`Are you sure you want to delete backup '${backupName}'?`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/export-import/backup/${backupName}`, {
        method: 'DELETE'
      });

      const result = await response.json();
      
      if (result.success) {
        setOperationStatus({ type: 'success', message: result.message });
        fetchBackups();
      } else {
        throw new Error(result.error || 'Delete failed');
      }
    } catch (error) {
      setOperationStatus({ type: 'error', message: 'Delete failed: ' + error.message });
    }
  };

  const handleExportDataverse = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/export-import/export/dataverse');
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dataverse-schema-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        setOperationStatus({ type: 'success', message: 'Dataverse schema exported successfully!' });
      }
    } catch (error) {
      setOperationStatus({ type: 'error', message: 'Dataverse export failed: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryId) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const getStatusIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'error': return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'warning': return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      default: return null;
    }
  };

  const getStatusColor = (type) => {
    switch (type) {
      case 'success': return 'bg-green-100 text-green-800 border-green-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading && !operationStatus) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2 text-gray-600">Loading...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Export & Import</h1>
          <p className="text-gray-600">Advanced configuration management and backup system</p>
        </div>
        <button
          onClick={handleExportDataverse}
          className="cms-button-primary flex items-center"
          disabled={loading}
        >
          <DocumentArrowDownIcon className="w-4 h-4 mr-2" />
          Export Dataverse Schema
        </button>
      </div>

      {/* Status Message */}
      {operationStatus && (
        <div className={`p-4 rounded-lg border ${getStatusColor(operationStatus.type)}`}>
          <div className="flex items-center">
            {getStatusIcon(operationStatus.type)}
            <span className="ml-2 font-medium">{operationStatus.message}</span>
            <button
              onClick={() => setOperationStatus(null)}
              className="ml-auto text-gray-500 hover:text-gray-700"
            >
              <XCircleIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Export Section */}
      <div className="cms-card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center">
          <ArrowDownTrayIcon className="w-5 h-5 mr-2 text-green-500" />
          Export Configurations
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="cms-label">Export Format</label>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="cms-input"
            >
              {formats.map(format => (
                <option key={format.id} value={format.id}>
                  {format.name} - {format.description}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="cms-label">Categories (leave empty for all)</label>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {availableCategories.map(category => (
                <label key={category.id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                    className="mr-2"
                  />
                  <div>
                    <div className="text-sm font-medium">{category.name}</div>
                    <div className="text-xs text-gray-500">{category.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex space-x-3 mt-4">
          <button
            onClick={handlePreview}
            className="cms-button-secondary flex items-center"
            disabled={loading}
          >
            <EyeIcon className="w-4 h-4 mr-2" />
            Preview
          </button>
          <button
            onClick={handleExport}
            className="cms-button-primary flex items-center"
            disabled={loading}
          >
            <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Import Section */}
      <div className="cms-card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center">
          <ArrowUpTrayIcon className="w-5 h-5 mr-2 text-blue-500" />
          Import Configurations
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="cms-label">Select File</label>
            <input
              type="file"
              onChange={(e) => setUploadFile(e.target.files[0])}
              accept=".json,.yaml,.yml,.csv"
              className="cms-input"
            />
            {uploadFile && (
              <p className="text-sm text-gray-600 mt-1">
                Selected: {uploadFile.name} ({(uploadFile.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </div>
          
          <button
            onClick={handleImport}
            className="cms-button-primary flex items-center"
            disabled={loading || !uploadFile}
          >
            <ArrowUpTrayIcon className="w-4 h-4 mr-2" />
            Import
          </button>
        </div>
      </div>

      {/* Backup Section */}
      <div className="cms-card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center">
          <ArchiveBoxIcon className="w-5 h-5 mr-2 text-purple-500" />
          Backup & Restore
        </h2>
        
        {/* Create Backup */}
        <div className="mb-6">
          <h3 className="text-md font-medium mb-3">Create New Backup</h3>
          <div className="flex space-x-3">
            <input
              type="text"
              value={backupName}
              onChange={(e) => setBackupName(e.target.value)}
              placeholder="Enter backup name..."
              className="cms-input flex-1"
            />
            <button
              onClick={handleCreateBackup}
              className="cms-button-primary flex items-center"
              disabled={loading || !backupName.trim()}
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Create Backup
            </button>
          </div>
        </div>

        {/* Backup List */}
        <div>
          <h3 className="text-md font-medium mb-3">Available Backups</h3>
          <div className="space-y-2">
            {backups.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No backups available</p>
            ) : (
              backups.map((backup, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">{backup.name}</div>
                    <div className="text-sm text-gray-500">
                      {backup.timestamp && new Date(backup.timestamp).toLocaleString()}
                      {backup.files && ` • ${backup.files} files`}
                    </div>
                    {backup.description && (
                      <div className="text-xs text-gray-400">{backup.description}</div>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleRestoreBackup(backup.name)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                      disabled={loading}
                    >
                      <CloudArrowDownIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBackup(backup.name)}
                      className="text-red-600 hover:text-red-800 text-sm"
                      disabled={loading}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && previewData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl max-h-96 w-full m-4 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">
                Export Preview ({previewData.format.toUpperCase()})
              </h3>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4">
              <div className="text-sm text-gray-600 mb-2">
                Size: {previewData.size} characters • Categories: {previewData.categories.join(', ')}
              </div>
              <pre className="text-sm bg-gray-100 p-4 rounded overflow-auto max-h-64 whitespace-pre-wrap font-mono">
                {previewData.preview}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



