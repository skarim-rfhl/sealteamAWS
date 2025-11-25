/**
 * @file LoadGenerator.jsx - Load testing component for One Bank Rail
 * @purpose Generate high-volume transfer requests to test API performance
 * 
 * @description
 * This component allows users to generate multiple transfer requests concurrently
 * to test the API's performance under load. It automatically uses the user's
 * authentication token via oneBankRailService.
 */

import React, { useState } from 'react';
import { Button, Card } from '../index';
import oneBankRailService from '../../services/oneBankRailService';
import { useTransfers } from '../../context/oneBankRail';

/**
 * LoadGenerator - Component for generating load tests
 * Automatically uses authenticated API calls via oneBankRailService
 */
export default function LoadGenerator() {
  const { addTransfer } = useTransfers();
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    success: 0,
    failures: 0,
    avgLatency: 0
  });
  const [totalTransfers, setTotalTransfers] = useState(100);
  const [concurrency, setConcurrency] = useState(10);

  const runLoadTest = async () => {
    setIsRunning(true);
    setStats({
      total: totalTransfers,
      completed: 0,
      success: 0,
      failures: 0,
      avgLatency: 0
    });

    const latencies = [];
    let success = 0;
    let failures = 0;

    const createTransfer = async (i) => {
      const start = Date.now();
      try {
        const payload = {
          clientReference: `LOADGEN-${i.toString().padStart(6, '0')}`,
          idempotencyKey: `lg-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 9)}`,
          fromTerritory: 'RBLUS', // US territory
          toTerritory: 'RBLGB',   // GB territory
          sourceCurrency: 'USD',
          targetCurrency: 'GBP',
          sourceAmount: Math.round(Math.random() * 99900 + 100) // Random amount between 100 and 100000
        };

        const result = await oneBankRailService.createTransfer(payload, {
          retryOn500: true,
        });
        const latency = Date.now() - start;
        latencies.push(latency);

        // Add successful transfer to session transfers
        if (result) {
          success++;
          console.log(`[LoadGenerator] Transfer ${i} OK:`, result.transferId || result.id);
          // Normalize API response to session transfer shape
          const sessionTransfer = {
            id: result.transferId || result.id,
            transferId: result.transferId || result.id,
            status: result.status || 'PENDING',
            clientReference: payload.clientReference,
            idempotencyKey: result.idempotencyKey || payload.idempotencyKey,
            fromTerritory: payload.fromTerritory,
            toTerritory: payload.toTerritory,
            sourceCurrency: payload.sourceCurrency,
            targetCurrency: payload.targetCurrency,
            sourceAmount: payload.sourceAmount,
            createdAt: result.createdAt,
            traceId: result.traceId,
          };
          addTransfer(sessionTransfer);
        } else {
          failures++;
        }
      } catch (error) {
        failures++;
        const latency = Date.now() - start;
        latencies.push(latency);
        console.error(`[LoadGenerator] Transfer ${i} FINAL FAIL after retry:`, error);
      }
    };

    // Process in batches for concurrency control
    for (let i = 0; i < totalTransfers; i += concurrency) {
      const batch = [];
      for (let j = 0; j < concurrency && i + j < totalTransfers; j++) {
        batch.push(createTransfer(i + j + 1));
      }

      await Promise.all(batch);

      const completed = Math.min(i + concurrency, totalTransfers);
      const avgLatency =
        latencies.length > 0
          ? latencies.reduce((a, b) => a + b, 0) / latencies.length
          : 0;

      setStats({
        total: totalTransfers,
        completed,
        success,
        failures,
        avgLatency
      });
    }

    setIsRunning(false);
  };

  return (
    <Card className="p-6">
      <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
        Load Generator
      </h2>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Total Transfers
          </label>
          <input
            type="number"
            value={totalTransfers}
            onChange={(e) => setTotalTransfers(Number(e.target.value))}
            className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isRunning}
            min="1"
            max="10000"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Concurrency
          </label>
          <input
            type="number"
            value={concurrency}
            onChange={(e) => setConcurrency(Number(e.target.value))}
            className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isRunning}
            min="1"
            max="100"
          />
        </div>
      </div>

      <Button
        onClick={runLoadTest}
        disabled={isRunning}
        loading={isRunning}
        className="w-full"
      >
        {isRunning ? 'Running...' : 'Start Load Test'}
      </Button>

      {stats.total > 0 && (
        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.completed}/{stats.total}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Progress
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {stats.success}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Success
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {stats.failures}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Failures
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {Math.round(stats.avgLatency)}ms
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Avg Latency
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

