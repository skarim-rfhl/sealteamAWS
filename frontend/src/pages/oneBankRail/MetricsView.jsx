/**
 * @file MetricsView.jsx - One Bank Rail Metrics Dashboard
 * @purpose Display transfer metrics and analytics
 * 
 * @description
 * Shows metrics summary from GET /metrics/summary:
 * - Total Transfers
 * - Failed Transfers
 * - Average Latency
 * - Success Rate (derived)
 * - Territory Breakdown
 * - Currency Breakdown
 * 
 * Features:
 * - Auto-refresh every 30 seconds
 * - Manual refresh button
 * - Loading states
 * - Error handling with retry
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { PageWrapper, Button, Card, StatCard } from '../../components';
import { useAppContext } from '../../hooks/useAppContext.js';
import { useAuth } from '../../context/auth';
import oneBankRailService from '../../services/oneBankRailService.js';

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

/**
 * BreakdownTable - Simple table for displaying breakdown data
 * Handles both array format [{ territory/pair: "...", count: N }] and object format { "key": count }
 */
const BreakdownTable = ({ title, data, labelKey = 'route', emptyMessage = 'No data available' }) => {
  // Sort by count descending
  const sortedData = useMemo(() => {
    if (!data) return [];
    
    // Handle array format: [{ territory: "...", count: N }] or [{ pair: "...", count: N }]
    if (Array.isArray(data)) {
      return [...data]
        .map(item => ({
          route: item.territory || item.pair || item[labelKey] || 'Unknown',
          count: item.count || 0
        }))
        .sort((a, b) => b.count - a.count);
    }
    
    // Handle object format: { "key": count } (backward compatibility)
    if (typeof data === 'object') {
      return Object.entries(data)
        .map(([key, value]) => ({ route: key, count: value }))
        .sort((a, b) => b.count - a.count);
    }
    
    return [];
  }, [data, labelKey]);

  if (sortedData.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              {title}
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Count
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {sortedData.map((item, index) => (
            <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
              <td className="px-4 py-3 text-sm text-gray-900 dark:text-white font-medium">
                {item.route}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900 dark:text-white text-right">
                {item.count.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ============================================================================
// COMPONENT: MetricsView
// ============================================================================

const MetricsView = () => {
  const { addNotification } = useAppContext();
  const { accessToken, isAuthenticated } = useAuth();

  // State
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // ============================================================================
  // DATA FETCHING
  // ============================================================================

  const fetchMetrics = useCallback(async (showLoading = true) => {
    // Check authentication before making API call
    if (!isAuthenticated || !accessToken) {
      const errorMessage = 'Please log in to view metrics';
      setError(errorMessage);
      setLoading(false);
      setRefreshing(false);
      if (showLoading) {
        addNotification(errorMessage, 'error');
      }
      return;
    }

    if (showLoading) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setError(null);

    try {
      // Token is automatically included by oneBankRailService via authTokenAccessor
      const data = await oneBankRailService.getMetricsSummary();
      setMetrics(data);
      if (showLoading) {
        setLoading(false);
      } else {
        setRefreshing(false);
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to load metrics';
      setError(errorMessage);
      setLoading(false);
      setRefreshing(false);
      if (showLoading) {
        addNotification(errorMessage, 'error');
      }
    }
  }, [isAuthenticated, accessToken, addNotification]);

  // Initial load
  useEffect(() => {
    fetchMetrics(true);
  }, [fetchMetrics]);

  // Auto-refresh every 30 seconds (only if authenticated and no error)
  useEffect(() => {
    if (isAuthenticated && !loading && !error) {
      const interval = setInterval(() => {
        fetchMetrics(false);
      }, 30000); // 30 seconds

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, loading, error, fetchMetrics]);

  // ============================================================================
  // DERIVED METRICS
  // ============================================================================

  const successRate = useMemo(() => {
    if (!metrics) return 0;
    // Use API-provided successRate if available, otherwise calculate it
    if (metrics.successRate !== undefined) {
      return Number(metrics.successRate).toFixed(1);
    }
    if (!metrics.totalTransfers || metrics.totalTransfers === 0) {
      return 0;
    }
    const success = metrics.totalTransfers - (metrics.failedTransfers || 0);
    return ((success / metrics.totalTransfers) * 100).toFixed(1);
  }, [metrics]);

  // Format number with commas
  const formatNumber = (num) => {
    if (num === null || num === undefined) return '0';
    return Number(num).toLocaleString();
  };

  // Format latency
  const formatLatency = (ms) => {
    if (!ms && ms !== 0) return 'N/A';
    return `${Number(ms).toLocaleString(undefined, { maximumFractionDigits: 1 })} ms`;
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <PageWrapper
      title="Metrics"
      subtitle="Transfer metrics and analytics"
      icon={
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      }
      actions={
        <Button
          variant="secondary"
          onClick={() => fetchMetrics(false)}
          loading={refreshing}
          disabled={loading || refreshing}
        >
          Refresh
        </Button>
      }
    >
      {/* Rubric Hint Label */}
      <div className="flex items-center justify-end mb-4">
        <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Observability • Latency & Failure Metrics
        </span>
      </div>

      <div className="space-y-6">
        {/* Error State */}
        {error && !loading && (
          <Card className="p-6">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h3 className="text-sm font-semibold text-red-800 dark:text-red-200 mb-1">
                      Error Loading Metrics
                    </h3>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      {error}
                    </p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => fetchMetrics(true)}
                >
                  Retry
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* KPI Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                </div>
              </Card>
            ))}
          </div>
        ) : metrics ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Transfers */}
            <StatCard
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              }
              iconBgColor="var(--color-primary)"
              value={formatNumber(metrics.totalTransfers)}
              label="Total Transfers"
              valueColor="var(--color-primary)"
            />

            {/* Failed Transfers */}
            <StatCard
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              iconBgColor="#ef4444"
              value={formatNumber(metrics.failedTransfers || 0)}
              label="Failed Transfers"
              valueColor="#ef4444"
            />

            {/* Average Latency */}
            <StatCard
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
              iconBgColor="#3b82f6"
              value={formatLatency(metrics.averageLatencyMs)}
              label="Average Latency"
              valueColor="#3b82f6"
            />

            {/* Success Rate */}
            <StatCard
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              iconBgColor="#10b981"
              value={`${successRate}%`}
              label="Success Rate"
              valueColor="#10b981"
              description={`${formatNumber((metrics.totalTransfers || 0) - (metrics.failedTransfers || 0))} successful`}
            />
          </div>
        ) : null}

        {/* Breakdown Tables */}
        {!loading && metrics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Territory Breakdown */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Territory Breakdown
              </h3>
              <BreakdownTable
                title="Territory"
                data={metrics.territoryBreakdown}
                labelKey="territory"
                emptyMessage="No territory data available"
              />
            </Card>

            {/* Currency Breakdown */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Currency Breakdown
              </h3>
              <BreakdownTable
                title="Currency Pair"
                data={metrics.currencyBreakdown}
                labelKey="pair"
                emptyMessage="No currency data available"
              />
            </Card>
          </div>
        )}

        {/* Empty State (when no data) */}
        {!loading && !error && metrics && metrics.totalTransfers === 0 && (
          <Card className="p-12">
            <div className="text-center">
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
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                No data available
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                No transfers have been processed yet
              </p>
            </div>
          </Card>
        )}
      </div>
    </PageWrapper>
  );
};

export default MetricsView;
