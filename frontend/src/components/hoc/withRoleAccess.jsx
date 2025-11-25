/**
 * @file withRoleAccess.jsx - Higher-Order Component for Role-Based Access Control (RBAC)
 * @purpose Wrap components to enforce role-based permissions and show access denied for unauthorized users
 * 
 * @description
 * This HOC (Higher-Order Component) provides declarative role-based access control for pages.
 * It checks user permissions from AppContext and staffData, then either:
 * - Shows a loading screen while permissions are being checked
 * - Shows an AccessDenied page if user lacks required permissions
 * - Renders the wrapped component if user has access
 * 
 * Used extensively in main.jsx to protect management pages from Clerical users.
 * 
 * @usage
 * // In main.jsx:
 * const ProtectedStaffManagement = withRoleAccess(StaffManagement, {
 *   requiredRole: 'Any role except Clerical',
 *   pageName: 'Staff Management',
 *   requireStaffManagement: true
 * });
 * 
 * // In routing:
 * <Route path="/staff" element={<ProtectedStaffManagement />} />
 * 
 * @hoc
 * @param {React.Component} WrappedComponent - Component to protect
 * @param {Object} options - Access control options
 * @param {string} options.requiredRole - Required role ('Manager', 'Supervisor', etc.)
 * @param {string} options.pageName - Name of the page for error messages
 * @param {boolean} options.requireStaffManagement - Whether to require staff management access
 * @param {boolean} options.requireAdminAccess - Whether to require admin access
 * @returns {React.Component} Protected component with access control
 * 
 * @see src/utils/roleBasedAccess.js - Permission checking logic
 * @see src/components/AccessDenied.jsx - Access denied page
 * @see src/main.jsx - Usage examples
 * @see docs/guides/technical/config-driven.md - RBAC configuration
 */

import React from 'react';
import { useAppContext } from '../../hooks/useAppContext.js';
import { canAccessStaffManagement, canAccessAdminPages } from '../../utils/roleBasedAccess.js';
import AccessDenied from '../feedback/AccessDenied';

// ============================================================================
// HOC: withRoleAccess
// ============================================================================
const withRoleAccess = (WrappedComponent, options = {}) => {
  const {
    requiredRole = 'Manager or Supervisor',
    pageName = 'this page',
    requireStaffManagement = false,
    requireAdminAccess = false
  } = options;

  return function RoleProtectedComponent(props) {
    const { currentUser, staffData } = useAppContext();

    // Wait for data to load
    if (!currentUser || !staffData || staffData.length === 0) {
      return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading access permissions...</p>
          </div>
        </div>
      );
    }

    // Check access based on requirements
    let accessResult = null;
    
    if (requireStaffManagement) {
      accessResult = canAccessStaffManagement(currentUser, staffData);
    } else if (requireAdminAccess) {
      accessResult = canAccessAdminPages(currentUser, staffData);
    } else {
      // Default: require Manager or Supervisor access
      accessResult = canAccessStaffManagement(currentUser, staffData);
    }

    console.log('[DEBUG] Access Check Debug:', {
      hasAccess: accessResult.hasAccess,
      userRole: accessResult.userRole,
      reason: accessResult.reason,
      requiredRole,
      pageName
    });

    // If no access, show access denied page
    if (!accessResult.hasAccess) {
      return (
        <AccessDenied 
          requiredRole={requiredRole} 
          pageName={pageName}
        />
      );
    }

    // If access granted, render the wrapped component
    return <WrappedComponent {...props} />;
  };
};

export default withRoleAccess;

