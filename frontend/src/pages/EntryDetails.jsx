/**
 * @file EntryDetails.jsx - Detailed view of a single loan application entry (REDESIGNED)
 * @purpose Display comprehensive information for an individual entry with read-only data presentation
 * 
 * **REDESIGN:** Now uses PageWrapper + Section components for consistent layout
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext.js';
import AuditTrailTab from '../components/AuditTrailTab';
import { PageWrapper, Badge, Section, Button } from '../components';
import { isUserClerical } from '../utils/roleBasedAccess.js';
import { formatDateTimeForDisplay } from '../utils/formatters.js';

const EntryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { staffEntries, staffData, updateStaffEntry, deleteStaffEntry, addNotification, currentUser, staffManagementData } = useAppContext();
  const location = useLocation();
  
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');
  const [auditTrailRefreshTrigger, setAuditTrailRefreshTrigger] = useState(0);

  // Check if current user is clerical (hide supervisor fields for clerical users)
  const isClerical = isUserClerical(currentUser, staffManagementData);

  // Handle tab change - refresh audit trail whenever it's clicked
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'audit') {
      console.log('[DEBUG] EntryDetails - Audit Trail tab clicked, refreshing...');
      setAuditTrailRefreshTrigger(Date.now()); // Force refresh with new timestamp
    }
  };

  // Load entry data
  useEffect(() => {
    const loadEntry = () => {
      setLoading(true);
      try {
        // Find entry by ID
        const foundEntry = staffEntries.find(entry => 
          String(entry.id) === String(id) || 
          String(entry.sk_primary_id) === String(id) ||
          entry.sk_name === id
        );

        if (foundEntry) {
          setEntry(foundEntry);
        } else {
          addNotification('Entry not found', 'error');
          navigate('/entries');
        }
      } catch (error) {
        console.error('[ERROR] Error loading entry:', error);
        addNotification('Error loading entry details', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (staffEntries && staffEntries.length > 0) {
      loadEntry();
    }
  }, [id, staffEntries, navigate, addNotification]);

  // Delete handler
  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this entry? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteStaffEntry(entry.id);
      addNotification('Entry deleted successfully', 'success');
      navigate('/entries');
    } catch (error) {
      console.error('[ERROR] Error deleting entry:', error);
      addNotification('Error deleting entry', 'error');
    }
  };

  // Edit handler
  const handleEdit = () => {
    navigate(`/edit-entry/${id}`, { state: { from: location } });
  };

  // Format date helper
  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  };

  // Format amount helper
  const formatAmount = (amount) => {
    if (!amount) return '$0.00';
    const cleanValue = amount.toString().replace(/,/g, '');
    const parsed = parseFloat(cleanValue);
    if (isNaN(parsed)) return '$0.00';
    return `$${parsed.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Get working time with fallback calculation
  const getWorkingTime = (entry) => {
    let workingMinutes = entry.officerWorkingMinutes || 0;
    
    // If no working minutes in database, calculate from start/completion times
    if (workingMinutes === 0 && entry.officerStartTime && entry.timeCompletedSubmitted) {
      try {
        const startTime = new Date(entry.officerStartTime);
        const endTime = new Date(entry.timeCompletedSubmitted);
        if (!isNaN(startTime.getTime()) && !isNaN(endTime.getTime())) {
          workingMinutes = Math.round((endTime.getTime() - startTime.getTime()) / 60000); // Convert to minutes
        }
      } catch (error) {
        console.warn('[EntryDetails] Error calculating working minutes:', error);
      }
    }
    
    return workingMinutes;
  };

  // Format working time helper
  const formatWorkingTime = (minutes) => {
    if (!minutes) return 'N/A';
    const cleanValue = minutes.toString().replace(/,/g, '');
    const parsed = parseFloat(cleanValue);
    if (isNaN(parsed) || parsed === 0) return 'N/A';
    
    const hours = Math.floor(parsed / 60);
    const mins = parsed % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins.toFixed(0)}m`;
    } else {
      return `${mins.toFixed(1)}m`;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading entry details...</p>
        </div>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Entry Not Found</h1>
          <p className="text-gray-600 mb-6">The requested entry could not be found.</p>
          <Button onClick={() => navigate('/entries')} variant="primary">
            Back to Entries
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PageWrapper
      title="Entry Details"
      subtitle={`Reference ID: ${entry.sk_name || 'N/A'}`}
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      }
      actions={
        <div className="flex gap-3">
          <Button onClick={() => navigate('/entries')} variant="secondary">
            Back to Entries
          </Button>
          <Button onClick={handleEdit} variant="primary">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Entry
          </Button>
          <Button onClick={handleDelete} variant="danger">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete Entry
          </Button>
        </div>
      }
      maxWidth={false}
      contentPadding={false}
      className="bg-gray-50"
    >
      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 lg:px-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => handleTabChange('details')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'details'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Entry Details
            </button>
            <button
              onClick={() => handleTabChange('audit')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'audit'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Audit Trail
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'details' && (
        <div className="px-6 lg:px-8 py-6 space-y-4">
          {/* Section 1: Entry Details - Everything in 2 rows */}
          <Section title="Entry Details" variant="card">
            <div className="space-y-3">
              {/* Row 1: Basic Info */}
              <div className="grid grid-cols-6 gap-4 pb-3 border-b border-gray-200">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Staff</label>
                  <div className="text-sm font-medium text-gray-900">{entry.staffName || 'N/A'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Date</label>
                  <div className="text-sm font-medium text-gray-900">{formatDate(entry.date)}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Function</label>
                  <div className="text-sm font-medium text-gray-900">{entry.function || 'Not Set'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Report Type</label>
                  <div className="text-sm font-medium text-gray-900">{entry.reportFacilityType || 'N/A'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Status</label>
                  <Badge 
                    variant={
                      entry.reportFacilityStatus === 'Completed' ? 'success' :
                      entry.reportFacilityStatus === 'Rejected' ? 'danger' :
                      entry.reportFacilityStatus === 'In Progress' ? 'primary' :
                      'warning'
                    }
                    size="sm"
                  >
                    {entry.reportFacilityStatus || 'Pending'}
                  </Badge>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">First Time</label>
                  <div className="text-sm font-medium text-gray-900">{entry.firstTimeSubmissionLoan || 'N/A'}</div>
                </div>
              </div>
              
              {/* Row 2: Location & Customer */}
              <div className="grid grid-cols-6 gap-4 pb-3 border-b border-gray-200">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Territory</label>
                  <div className="text-sm font-medium text-gray-900">{entry.territory || 'Not Set'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Branch</label>
                  <div className="text-sm font-medium text-gray-900">{entry.branch || 'Not Set'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Region</label>
                  <div className="text-sm font-medium text-gray-900">{entry.region || 'Not Set'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Customer</label>
                  <div className="text-sm font-medium text-gray-900">{entry.customerName || 'N/A'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">RIM</label>
                  <div className="text-sm font-mono font-medium text-gray-900">{entry.customerRim ? String(entry.customerRim).replace(/,/g, '') : 'N/A'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Ticket #</label>
                  <div className="text-sm font-mono font-medium text-gray-900">{entry.ticketNumberAccount ? `#${entry.ticketNumberAccount}` : 'N/A'}</div>
                </div>
              </div>
              
              {/* Row 3: Times */}
              <div className="grid grid-cols-6 gap-4 pb-3 border-b border-gray-200">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Inbox</label>
                  <div className="text-xs text-gray-900">{entry.inboxTime ? formatDateTimeForDisplay(entry.inboxTime) : 'Not set'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Start</label>
                  <div className="text-xs text-gray-900">{entry.officerStartTime ? formatDateTimeForDisplay(entry.officerStartTime) : 'Not set'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Complete</label>
                  <div className="text-xs text-gray-900">{entry.timeCompletedSubmitted ? formatDateTimeForDisplay(entry.timeCompletedSubmitted) : 'Not set'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Working Time</label>
                  <div className="text-sm font-bold text-blue-600">{formatWorkingTime(getWorkingTime(entry))}</div>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Loan Amount</label>
                  <div className="text-base font-bold text-green-600">{formatAmount(entry.amount)} {entry.currencyType && entry.currencyType !== '--' ? entry.currencyType : ''}</div>
                </div>
              </div>
              
              {/* Row 4: Metadata & Comments */}
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Created</label>
                  <div className="text-xs text-gray-900">{formatDateTimeForDisplay(entry.createdOn)}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Modified</label>
                  <div className="text-xs text-gray-900">{formatDateTimeForDisplay(entry.modifiedOn)}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Modified By</label>
                  <div className="text-xs font-medium text-gray-900">{entry.modifiedBy || 'Unknown'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-0.5">Comments</label>
                  <div className="text-xs text-gray-900 line-clamp-2" title={entry.actionTakenComments}>{entry.actionTakenComments || 'None'}</div>
                </div>
              </div>
            </div>
          </Section>

          {/* Supervisor Sections - Hidden for clerical users */}
          {!isClerical && (
            <Section title="Supervisor Review" variant="card">
              <div className="grid grid-cols-2 gap-6">
                {/* Supervisor 1 */}
                <div className="space-y-2 pr-6 border-r border-gray-200">
                  <div className="text-xs font-semibold text-gray-700 mb-2">SUPERVISOR 1</div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="block font-medium text-gray-500 mb-0.5">Inbox</label>
                      <div className="text-gray-900">{entry.supervisor1InboxTime ? formatDateTimeForDisplay(entry.supervisor1InboxTime) : 'Not set'}</div>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-500 mb-0.5">Start</label>
                      <div className="text-gray-900">{entry.supervisor1StartTime ? formatDateTimeForDisplay(entry.supervisor1StartTime) : 'Not set'}</div>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-500 mb-0.5">End</label>
                      <div className="text-gray-900">{entry.supervisor1EndTime ? formatDateTimeForDisplay(entry.supervisor1EndTime) : 'Not set'}</div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Comments</label>
                    <div className="text-xs text-gray-900 line-clamp-3">{entry.supervisor1Comments || 'No comments'}</div>
                  </div>
                </div>

                {/* Supervisor 2 */}
                <div className="space-y-2 pl-6">
                  <div className="text-xs font-semibold text-gray-700 mb-2">SUPERVISOR 2</div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="block font-medium text-gray-500 mb-0.5">Inbox</label>
                      <div className="text-gray-900">{entry.supervisor2InboxTime ? formatDateTimeForDisplay(entry.supervisor2InboxTime) : 'Not set'}</div>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-500 mb-0.5">Start</label>
                      <div className="text-gray-900">{entry.supervisor2StartTime ? formatDateTimeForDisplay(entry.supervisor2StartTime) : 'Not set'}</div>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-500 mb-0.5">End</label>
                      <div className="text-gray-900">{entry.supervisor2EndTime ? formatDateTimeForDisplay(entry.supervisor2EndTime) : 'Not set'}</div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <label className="block text-xs font-medium text-gray-500 mb-0.5">Comments</label>
                    <div className="text-xs text-gray-900 line-clamp-3">{entry.supervisor2Comments || 'No comments'}</div>
                  </div>
                </div>
              </div>
            </Section>
          )}
        </div>
      )}

      {/* Audit Trail Tab */}
      {activeTab === 'audit' && (
        <div className="px-6 lg:px-8 py-8">
          <AuditTrailTab entryId={id} refreshTrigger={auditTrailRefreshTrigger} />
        </div>
      )}
    </PageWrapper>
  );
};

export default EntryDetails;

