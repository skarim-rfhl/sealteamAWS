/**
 * @file TransferDetailsCard.jsx - Detailed transfer information card
 * @purpose Display comprehensive transfer details in a clean, organized layout
 * 
 * @description
 * Shows all transfer details including:
 * - Transfer ID, client reference
 * - Territory and currency pairs
 * - Amounts and FX rate
 * - Route code, compliance status
 * - Trace ID, timestamps
 */

import React from 'react';
import { Card } from '../index.js';
import TransferStatusBadge from '../TransferStatusBadge/TransferStatusBadge.jsx';

/**
 * TransferDetailsCard - Detailed transfer information display
 * @param {Object} props
 * @param {Object} props.transfer - Transfer object from API
 * @param {Array} [props.ledgerEntries] - Optional ledger entries array
 */
const TransferDetailsCard = ({ transfer, ledgerEntries = [] }) => {
  if (!transfer) return null;

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  // Format currency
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

  // Extract workflow stage (could be workflowStage, stage, or status)
  // Common workflow stages: CREATED → ROUTING → FX → SETTLED/FAILED
  const workflowStage = transfer.workflowStage || transfer.stage || transfer.status || 'UNKNOWN';
  
  // Extract error/routing messages from various possible fields
  const errorMessage = transfer.errorMessage || transfer.message || transfer.error || transfer.reason || null;
  const routeInfo = transfer.routeInfo || null;
  
  // Check if there's a routing/compliance error message
  // This handles messages like "No route found for RBLTT -> RBLSX TTD 1000.0"
  const hasRoutingError = errorMessage && (
    errorMessage.toLowerCase().includes('route') ||
    errorMessage.toLowerCase().includes('routing') ||
    errorMessage.toLowerCase().includes('compliance') ||
    errorMessage.toLowerCase().includes('blocked') ||
    errorMessage.toLowerCase().includes('no route found') ||
    errorMessage.toLowerCase().includes('routing rule')
  );
  
  // Check if transfer is in a failed/blocked state
  const isFailedOrBlocked = transfer.status === 'FAILED' || 
                            transfer.status === 'BLOCKED' || 
                            transfer.complianceStatus === 'BLOCKED' ||
                            (transfer.blockedRules && transfer.blockedRules.length > 0);

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Transfer Details
        </h3>
        {transfer.status && (
          <TransferStatusBadge status={transfer.status} />
        )}
      </div>

      {/* Status & Workflow Stage - Prominent display */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <label className="text-xs font-medium text-blue-700 dark:text-blue-300 uppercase tracking-wide">
              Status
            </label>
            <div className="mt-1">
              {transfer.status && (
                <TransferStatusBadge status={transfer.status} />
              )}
            </div>
          </div>
          <div className="flex-1">
            <label className="text-xs font-medium text-blue-700 dark:text-blue-300 uppercase tracking-wide">
              Workflow Stage
            </label>
            <div className="mt-1">
              <span className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                {workflowStage}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
            Basic Information
          </h4>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Transfer ID
              </label>
              <p className="text-sm font-mono text-gray-900 dark:text-white mt-1">
                {transfer.id || 'N/A'}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Client Reference
              </label>
              <p className="text-sm text-gray-900 dark:text-white mt-1">
                {transfer.clientReference || 'N/A'}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Idempotency Key
              </label>
              <p className="text-sm font-mono text-gray-900 dark:text-white mt-1 break-all">
                {transfer.idempotencyKey || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Route Information */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
            Route Information
          </h4>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Territory
              </label>
              <p className="text-sm text-gray-900 dark:text-white mt-1">
                {transfer.fromTerritory || 'N/A'} → {transfer.toTerritory || 'N/A'}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Currency Pair
              </label>
              <p className="text-sm text-gray-900 dark:text-white mt-1">
                {transfer.sourceCurrency || 'N/A'} → {transfer.targetCurrency || 'N/A'}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Route Code
              </label>
              <p className="text-sm text-gray-900 dark:text-white mt-1">
                {transfer.routeCode || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Amount Information */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
            Amount Information
          </h4>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Source Amount
              </label>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                {formatCurrency(transfer.sourceAmount, transfer.sourceCurrency)}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Target Amount
              </label>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                {formatCurrency(transfer.targetAmount, transfer.targetCurrency)}
              </p>
            </div>

            {transfer.fxRate && (
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  FX Rate
                </label>
                <p className="text-sm text-gray-900 dark:text-white mt-1">
                  {transfer.fxRate}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Status & Compliance */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
            Status & Compliance
          </h4>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Status
              </label>
              <div className="mt-1">
                {transfer.status ? (
                  <TransferStatusBadge status={transfer.status} />
                ) : (
                  <p className="text-sm text-gray-900 dark:text-white">N/A</p>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Compliance Status
              </label>
              <p className="text-sm text-gray-900 dark:text-white mt-1">
                {transfer.complianceStatus || 'N/A'}
              </p>
            </div>

            {transfer.blockedRules && transfer.blockedRules.length > 0 && (
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Blocked Rules
                </label>
                <div className="mt-1 space-y-1">
                  {transfer.blockedRules.map((rule, index) => (
                    <span
                      key={index}
                      className="inline-block bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-xs px-2 py-1 rounded mr-1 mb-1"
                    >
                      {rule}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {routeInfo && (
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Route Information
                </label>
                <div className="mt-1">
                  {typeof routeInfo === 'string' ? (
                    <p className="text-sm text-gray-900 dark:text-white">{routeInfo}</p>
                  ) : (
                    <pre className="text-xs text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      {JSON.stringify(routeInfo, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compliance / Routing Reason Box - Red alert for errors */}
      {(hasRoutingError || isFailedOrBlocked || (transfer.blockedRules && transfer.blockedRules.length > 0)) && (
        <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-red-800 dark:text-red-200 mb-2">
                Compliance / Routing Reason
              </h4>
              <div className="space-y-2">
                {hasRoutingError && (
                  <p className="text-sm text-red-700 dark:text-red-300 whitespace-pre-wrap">
                    {errorMessage}
                  </p>
                )}
                {transfer.blockedRules && transfer.blockedRules.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-red-600 dark:text-red-400 uppercase mb-1">
                      Blocked Rules:
                    </p>
                    <ul className="list-disc list-inside space-y-1">
                      {transfer.blockedRules.map((rule, index) => (
                        <li key={index} className="text-sm text-red-700 dark:text-red-300">
                          {typeof rule === 'string' ? rule : JSON.stringify(rule)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {routeInfo && (
                  <div className="mt-2">
                    <p className="text-xs font-medium text-red-600 dark:text-red-400 uppercase mb-1">
                      Route Information:
                    </p>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      {typeof routeInfo === 'string' ? routeInfo : JSON.stringify(routeInfo, null, 2)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timestamps */}
      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
              Created At
            </label>
            <p className="text-sm text-gray-900 dark:text-white mt-1">
              {formatDate(transfer.createdAt)}
            </p>
          </div>
          {transfer.updatedAt && (
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Updated At
              </label>
              <p className="text-sm text-gray-900 dark:text-white mt-1">
                {formatDate(transfer.updatedAt)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Trace ID */}
      {transfer.traceId && (
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
            Trace ID
          </label>
          <p className="text-sm font-mono text-gray-900 dark:text-white mt-1 break-all">
            {transfer.traceId}
          </p>
        </div>
      )}

      {/* Ledger Entries */}
      {ledgerEntries && ledgerEntries.length > 0 && (
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-3">
            Ledger Entries
          </h4>
          <div className="space-y-2">
            {ledgerEntries.map((entry, index) => (
              <div
                key={entry.id || index}
                className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {entry.entryType} - {entry.territory}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatCurrency(entry.amount, entry.currency)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {entry.accountId || 'N/A'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(entry.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};

export default TransferDetailsCard;

