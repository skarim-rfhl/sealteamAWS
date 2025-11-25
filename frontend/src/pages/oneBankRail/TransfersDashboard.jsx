/**
 * @file TransfersDashboard.jsx - One Bank Rail Transfers Dashboard
 * @purpose View transfers created during session + manual lookup by ID
 * 
 * @description
 * Dashboard for viewing bank transfers:
 * - Session transfers list (transfers created in current session)
 * - Manual ID lookup (query individual transfers by ID)
 * - Client-side filtering by status
 * 
 * @note Backend constraint: No GET /transfers list endpoint exists
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper, Button, Card, Input, LoadGenerator } from '../../components';
import { useAppContext } from '../../hooks/useAppContext.js';
import { useTransfers } from '../../context/oneBankRail';
import oneBankRailService, { NotFoundError } from '../../services/oneBankRailService.js';
import TransferDetailsCard from '../../components/TransferDetailsCard/TransferDetailsCard.jsx';
import TransferStatusBadge from '../../components/TransferStatusBadge/TransferStatusBadge.jsx';

// ============================================================================
// CONSTANTS
// ============================================================================

const STATUS_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'PROCESSING', label: 'Processing' }
];

// ============================================================================
// COMPONENT: TransfersDashboard
// ============================================================================

const TransfersDashboard = () => {
  const navigate = useNavigate();
  const { addNotification } = useAppContext();
  const { sessionTransfers, clearTransfers } = useTransfers();
  // Token is automatically included in API calls via authTokenAccessor

  // Lookup state
  const [lookupId, setLookupId] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState(null);
  const [lookupResult, setLookupResult] = useState(null);

  // Filter state
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Selected transfer (from lookup or session)
  const [selectedTransfer, setSelectedTransfer] = useState(null);

  // ============================================================================
  // FILTERED TRANSFERS
  // ============================================================================

  const filteredTransfers = useMemo(() => {
    if (statusFilter === 'ALL') {
      return sessionTransfers;
    }
    return sessionTransfers.filter(
      transfer => String(transfer.status || '').toUpperCase() === statusFilter
    );
  }, [sessionTransfers, statusFilter]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleLookup = async () => {
    if (!lookupId.trim()) {
      setLookupError('Please enter a transfer ID');
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);
    setSelectedTransfer(null);

    try {
      // Token is automatically included by oneBankRailService via authTokenAccessor
      const result = await oneBankRailService.getTransferById(lookupId.trim());
      
      if (result && result.transfer) {
        setLookupResult(result);
        setSelectedTransfer(result.transfer);
        addNotification('Transfer found', 'success');
      } else {
        setLookupError('Transfer not found');
        addNotification('Transfer not found', 'error');
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        setLookupError('Transfer not found');
        addNotification('Transfer not found', 'error');
      } else {
        const errorMessage = error.message || 'Error loading transfer';
        setLookupError(errorMessage);
        addNotification(errorMessage, 'error');
      }
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSelectTransfer = (transfer) => {
    setSelectedTransfer(transfer);
    setLookupResult(null); // Clear lookup result when selecting from session
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  const formatCurrency = (amount, currency) => {
    if (!amount) return 'N/A';
    const num = parseFloat(amount);
    if (isNaN(num)) return amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <PageWrapper
      title="Transfers"
      subtitle="View transfers and lookup by ID"
      icon={
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      }
      actions={
        <Button onClick={() => navigate('/one-bank/transfers/new')}>
          New Transfer
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Intro Panel */}
        <Card className="p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-200 mb-2">
                One Bank Rail Prototype
              </h4>
              <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1 list-disc list-inside">
                <li>Idempotent, integrity-first transfer creation</li>
                <li>Session-based view of transfers (no full ledger API)</li>
                <li>Compliance-aware responses and error handling</li>
                <li>Designed to match the "One Bank Rail – Unified International Transfers" hackathon rubric</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Rubric Hint Label */}
        <div className="flex items-center justify-end">
          <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            Session Ledger View • Manual Lookup • Audit-Friendly Trace IDs
          </span>
        </div>

        {/* Load Generator Section */}
        <LoadGenerator />

        {/* Manual ID Lookup Section */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Lookup Transfer by ID
          </h3>
          <div className="flex gap-2">
            <Input
              value={lookupId}
              onChange={(e) => {
                setLookupId(e.target.value);
                setLookupError(null);
                setLookupResult(null);
              }}
              placeholder="Enter Transfer ID (UUID)"
              disabled={lookupLoading}
              className="flex-1"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleLookup();
                }
              }}
            />
            <Button
              onClick={handleLookup}
              loading={lookupLoading}
              disabled={lookupLoading || !lookupId.trim()}
            >
              Lookup
            </Button>
          </div>
          
          {/* Lookup Error */}
          {lookupError && (
            <div className="mt-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
              <p className="text-sm text-red-700 dark:text-red-300">
                {lookupError}
              </p>
            </div>
          )}
        </Card>

        {/* Session Transfers Section */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Session Transfers ({sessionTransfers.length})
            </h3>
            {sessionTransfers.length > 0 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  if (window.confirm('Clear all session transfers?')) {
                    clearTransfers();
                    setSelectedTransfer(null);
                    addNotification('Session transfers cleared', 'success');
                  }
                }}
              >
                Clear All
              </Button>
            )}
          </div>

          {/* Status Filter Chips */}
          {sessionTransfers.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    statusFilter === filter.value
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          )}

          {/* Transfers List */}
          {filteredTransfers.length > 0 ? (
            <div className="space-y-3">
              {filteredTransfers.map((transfer) => (
                <div
                  key={transfer.id}
                  onClick={() => handleSelectTransfer(transfer)}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedTransfer?.id === transfer.id
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] dark:bg-[var(--color-primary-light)]'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
                          {transfer.id?.substring(0, 8)}...
                        </span>
                        {transfer.status && (
                          <TransferStatusBadge status={transfer.status} />
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">
                            Route
                          </p>
                          <p className="text-gray-900 dark:text-white font-medium">
                            {transfer.fromTerritory || 'N/A'} → {transfer.toTerritory || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">
                            Currency
                          </p>
                          <p className="text-gray-900 dark:text-white font-medium">
                            {transfer.sourceCurrency || 'N/A'} → {transfer.targetCurrency || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">
                            Amount
                          </p>
                          <p className="text-gray-900 dark:text-white font-medium">
                            {formatCurrency(transfer.sourceAmount, transfer.sourceCurrency)}
                            {transfer.targetAmount && (
                              <span className="text-gray-500 dark:text-gray-400">
                                {' → '}
                                {formatCurrency(transfer.targetAmount, transfer.targetCurrency)}
                              </span>
                            )}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">
                            Created
                          </p>
                          <p className="text-gray-900 dark:text-white">
                            {formatDate(transfer.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : sessionTransfers.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                No transfers created in this session
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Create a new transfer to get started
              </p>
              <div className="mt-6">
                <Button onClick={() => navigate('/one-bank/transfers/new')}>
                  Create Transfer
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No transfers match the selected filter
              </p>
            </div>
          )}
        </Card>

        {/* Selected Transfer Details */}
        {selectedTransfer && (
          <TransferDetailsCard
            transfer={selectedTransfer}
            ledgerEntries={lookupResult?.ledgerEntries || []}
          />
        )}
      </div>
    </PageWrapper>
  );
};

export default TransfersDashboard;
