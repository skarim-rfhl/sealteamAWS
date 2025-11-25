/**
 * @file TransferStatusBadge.jsx - Status badge component for transfers
 * @purpose Display transfer status with color-coded badges
 * 
 * @description
 * Shows transfer status with appropriate colors:
 * - PENDING: Yellow
 * - COMPLETED: Green
 * - FAILED: Red
 * - PROCESSING: Blue
 * - BLOCKED: Red
 */

import React from 'react';

/**
 * TransferStatusBadge - Status badge component
 * @param {Object} props
 * @param {string} props.status - Transfer status (PENDING, COMPLETED, FAILED, PROCESSING, BLOCKED)
 * @param {string} [props.className] - Additional CSS classes
 */
const TransferStatusBadge = ({ status, className = '' }) => {
  if (!status) return null;

  const statusUpper = String(status).toUpperCase();

  // Status color mapping
  const statusStyles = {
    PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    COMPLETED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800',
    FAILED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800',
    PROCESSING: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    BLOCKED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800'
  };

  const style = statusStyles[statusUpper] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700';

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {statusUpper}
    </span>
  );
};

export default TransferStatusBadge;

