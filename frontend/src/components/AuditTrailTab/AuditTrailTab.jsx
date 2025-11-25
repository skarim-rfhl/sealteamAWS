/**
 * Audit Trail Tab Component
 * Displays comprehensive audit trail for a specific entry
 * 
 * Features:
 * - Chronological display of all changes
 * - Field-by-field change tracking
 * - User and timestamp information
 * - Readable format for field changes
 * 
 * @version 1.0.0
 * @author RFHL Development Team
 * @created January 2025
 */

import React, { useState, useEffect } from 'react';
import { auditTrailService } from '../../services/AuditTrailService.js';

const AuditTrailTab = ({ entryId, refreshTrigger = 0 }) => {
  const [auditEntries, setAuditEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Debug logging for modal state changes
  useEffect(() => {
    console.log('[DEBUG] AUDIT TRAIL: Modal state changed:', { showDetailsModal, selectedEntry: selectedEntry?.id });
  }, [showDetailsModal, selectedEntry]);

  useEffect(() => {
    loadAuditTrail();
  }, [entryId, refreshTrigger]);

  // Live refresh when an audit log is written
  useEffect(() => {
    const handleAuditLogged = (e) => {
      console.log('[NOTIFY] AUDIT TRAIL TAB: Received auditTrailLogged event:', {
        eventEntryId: e?.detail?.entryId,
        currentEntryId: entryId,
        matches: e?.detail?.entryId === entryId
      });
      if (!e?.detail?.entryId || e.detail.entryId !== entryId) {
        console.log('[DEBUG] AUDIT TRAIL: Event entryId does not match, ignoring');
        return;
      }
      console.log('[DEBUG] AUDIT TRAIL: Live event received, refreshing list');
      loadAuditTrail();
    };
    const handleStaffUpdated = (e) => {
      if (!e?.detail?.entryId || e.detail.entryId !== entryId) return;
      console.log('[NOTIFY] AUDIT TRAIL TAB: staffEntryUpdated received, refreshing list');
      loadAuditTrail();
    };
    window.addEventListener('auditTrailLogged', handleAuditLogged);
    window.addEventListener('staffEntryUpdated', handleStaffUpdated);
    return () => {
      window.removeEventListener('auditTrailLogged', handleAuditLogged);
      window.removeEventListener('staffEntryUpdated', handleStaffUpdated);
    };
  }, [entryId]);

  const loadAuditTrail = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[DEBUG] AUDIT TRAIL: Loading audit trail for entry:', entryId);
      const entries = await auditTrailService.getAuditTrailForEntry(entryId);
      console.log('[DEBUG] AUDIT TRAIL: Loaded entries:', entries.length);
      setAuditEntries(entries);
    } catch (err) {
      console.error('Failed to load audit trail:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Expose refresh function for external use
  const refreshAuditTrail = () => {
    console.log('[DEBUG] AUDIT TRAIL: Manual refresh triggered');
    loadAuditTrail();
  };

  const formatFieldName = (fieldName) => {
    // Convert camelCase to readable format
    return fieldName
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  };

  const formatFieldValue = (value) => {
    if (value === null || value === undefined) {
      return <span className="text-gray-400 italic">(empty)</span>;
    }
    if (value === '') {
      return <span className="text-gray-400 italic">(blank)</span>;
    }
    return <span className="font-medium">{String(value)}</span>;
  };

  const getFieldChangesSummary = (fieldChanges) => {
    // Only count fields that actually changed (old value !== new value)
    const changedFields = Object.entries(fieldChanges).filter(([fieldName, change]) => {
      return change.oldValue !== change.newValue;
    });
    
    if (changedFields.length === 0) return "No changes";
    if (changedFields.length === 1) return `1 field changed: ${formatFieldName(changedFields[0][0])}`;
    return `${changedFields.length} fields changed: ${changedFields.map(([fieldName]) => formatFieldName(fieldName)).join(', ')}`;
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'Created':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'Updated':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'Deleted':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'Created':
        return '[ADD]';
      case 'Updated':
        return '[EDIT]';
      case 'Deleted':
        return '[DELETE]';
      default:
        return '[NOTE]';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading audit trail...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-red-600 text-xl mr-3">[WARNING]</div>
            <div>
              <h3 className="text-red-800 font-medium">Failed to load audit trail</h3>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (auditEntries.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-4">[CLIPBOARD]</div>
          <h3 className="text-gray-600 font-medium mb-2">No audit trail found</h3>
          <p className="text-gray-500 text-sm">
            This entry doesn't have any recorded changes yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Audit Trail</h3>
        <p className="text-sm text-gray-600">
          Complete history of all changes made to this entry
        </p>
      </div>

      <div className="space-y-3">
        {auditEntries.map((entry, index) => (
          <div key={entry.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow duration-200">
            {/* Compact Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${
                  entry.action === 'Created' ? 'bg-green-500' :
                  entry.action === 'Updated' ? 'bg-blue-500' :
                  'bg-red-500'
                }`}></div>
                <div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                    entry.action === 'Created' ? 'bg-green-100 text-green-800' :
                    entry.action === 'Updated' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {entry.action}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  by <span className="font-medium text-gray-900">{entry.user}</span>
                  {entry.userRole && (
                    <span className="text-gray-500"> ({entry.userRole})</span>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-500">
                {entry.formattedTimestamp}
              </div>
            </div>

            {/* Compact Changes Summary */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                <span className="font-medium">Changes: </span>
                <span className="text-gray-600">
                  {getFieldChangesSummary(entry.fieldChanges)}
                </span>
              </div>
              {Object.keys(entry.fieldChanges).length > 0 && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('[DEBUG] AUDIT TRAIL: View Details clicked for entry:', entry.id);
                    setSelectedEntry(entry);
                    setShowDetailsModal(true);
                  }}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline transition-colors duration-200"
                >
                  View Details
                </button>
              )}
            </div>

            {/* No changes message for updates with no field changes */}
            {Object.keys(entry.fieldChanges).length === 0 && entry.action === 'Updated' && (
              <div className="mt-2">
                <div className="text-sm text-gray-500 italic">
                  No field changes detected in this update
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          <span className="font-medium">{auditEntries.length}</span> audit entries found
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedEntry && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              console.log('[DEBUG] AUDIT TRAIL: Modal backdrop clicked, closing modal');
              setShowDetailsModal(false);
            }
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[85vh] overflow-hidden border border-gray-100">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <span className="text-blue-600 text-lg">[NOTE]</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedEntry.action} Details
                  </h3>
                  <p className="text-sm text-gray-600 mt-0.5">
                    {selectedEntry.user}
                    {selectedEntry.userRole && ` (${selectedEntry.userRole})`}
                    • {selectedEntry.formattedTimestamp}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  console.log('[DEBUG] AUDIT TRAIL: Close button clicked');
                  setShowDetailsModal(false);
                }}
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-700 transition-all duration-200"
              >
                <span className="text-lg">×</span>
              </button>
            </div>

            {/* Modal Content - Sleek Grid Table */}
            <div className="p-6 overflow-y-auto max-h-[calc(85vh-140px)]">
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/* Table Header */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <div className="grid grid-cols-3 gap-4 px-4 py-3">
                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Field</div>
                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Before</div>
                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">After</div>
                  </div>
                </div>
                
                {/* Table Body */}
                <div className="divide-y divide-gray-100">
                  {Object.entries(selectedEntry.fieldChanges).map(([fieldName, change]) => {
                    const hasChanged = change.oldValue !== change.newValue;
                    return (
                      <div 
                        key={fieldName} 
                        className={`grid grid-cols-3 gap-4 px-4 py-3 transition-colors duration-150 ${
                          hasChanged 
                            ? 'bg-yellow-50 hover:bg-yellow-100' 
                            : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900">
                            {formatFieldName(fieldName)}
                          </span>
                          {hasChanged && (
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                        <div className={`px-2 py-1 rounded text-sm font-medium ${
                          hasChanged 
                            ? 'bg-red-100 text-red-800' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {formatFieldValue(change.oldValue)}
                        </div>
                        <div className={`px-2 py-1 rounded text-sm font-medium ${
                          hasChanged 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {formatFieldValue(change.newValue)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end p-6 bg-gray-50 border-t border-gray-200">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-6 py-2.5 bg-gray-800 text-white rounded-xl hover:bg-gray-900 transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditTrailTab;
