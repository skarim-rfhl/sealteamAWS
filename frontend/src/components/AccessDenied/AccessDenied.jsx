/**
 * @file AccessDenied.jsx - Access denied page component
 * @purpose Display error message when user doesn't have required permissions
 * 
 * @description
 * This component renders a full-page access denied message when a user attempts
 * to access a page they don't have permissions for. It shows:
 * - Clear "Access Denied" message
 * - Required role information
 * - Current user information (name, position, department)
 * - Button to return to dashboard
 * - Contact information for help
 * 
 * Used by withRoleAccess HOC to block unauthorized users from protected pages.
 * 
 * @component AccessDenied
 * @dependencies
 * - React Router (useNavigate)
 * - AppContext (current user data)
 * - roleBasedAccess utility (get user role info)
 * 
 * @props
 * - requiredRole {string} - Description of required role (default: 'Manager or Supervisor')
 * - pageName {string} - Name of the page user tried to access (default: 'this page')
 * 
 * @example
 * // Used automatically by withRoleAccess HOC
 * const ProtectedPage = withRoleAccess(MyPage, {
 *   requiredRole: 'Manager',
 *   pageName: 'Staff Management',
 *   requireStaffManagement: true
 * });
 * 
 * @see src/components/withRoleAccess.jsx - HOC that uses this component
 * @see src/utils/roleBasedAccess.js - Role checking utilities
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext.js';
import { getUserRoleInfo } from '../../utils/roleBasedAccess.js';

// ============================================================================
// COMPONENT: AccessDenied
// ============================================================================
const AccessDenied = ({ requiredRole = 'Manager or Supervisor', pageName = 'this page' }) => {
  const navigate = useNavigate();
  const { currentUser, staffData } = useAppContext();
  
  const roleInfo = getUserRoleInfo(currentUser, staffData);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
        {/* Icon */}
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/20 mb-6">
          <svg
            className="h-8 w-8 text-red-600 dark:text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Access Denied
        </h1>

        {/* Message */}
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          You don't have permission to access <strong>{pageName}</strong>.
        </p>

        {/* Required Role */}
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>Required Role:</strong> {requiredRole}
          </p>
          <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
            Allowed roles: Any role except Clerical
          </p>
        </div>

        {/* Current User Info */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
            Your Current Information:
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <p><strong>Name:</strong> {roleInfo.userName}</p>
            <p><strong>Position:</strong> {roleInfo.position}</p>
            <p><strong>Department:</strong> {roleInfo.department}</p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg transition-colors duration-200 font-medium"
          >
            Go to Dashboard
          </button>
        </div>

        {/* Contact Info */}
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-6">
          If you believe this is an error, please contact your system administrator.
        </p>
      </div>
    </div>
  );
};

export default AccessDenied;
