/**
 * @file withDeveloperAccess.jsx - Higher-Order Component for Developer-Only Access Control
 * @purpose Wrap components to enforce strict Developer-only access (no other roles allowed)
 * 
 * @description
 * This HOC provides strict role-based access control specifically for Developer-only features like:
 * - Config Editor
 * - Schema Inspector
 * - Other dev tools
 * 
 * Unlike withRoleAccess (which blocks ONLY Clerical), this HOC allows ONLY Developer role.
 * 
 * @usage
 * // In main.jsx:
 * const ProtectedConfigEditor = withDeveloperAccess(ConfigEditor, {
 *   pageName: 'Config Editor'
 * });
 * 
 * // In routing:
 * <Route path="/config-editor" element={<ProtectedConfigEditor />} />
 * 
 * @hoc
 * @param {React.Component} WrappedComponent - Component to protect
 * @param {Object} options - Access control options
 * @param {string} options.pageName - Name of the page for error messages
 * @returns {React.Component} Protected component with Developer-only access control
 * 
 * @see src/components/withRoleAccess/withRoleAccess.jsx - General RBAC HOC
 * @see src/components/AccessDenied.jsx - Access denied page
 * @see src/main.jsx - Usage examples
 */

import React from 'react';
import { useAppContext } from '../../hooks/useAppContext.js';
import AccessDenied from '../AccessDenied';

// ============================================================================
// UTILITY: Check if user is Developer
// ============================================================================
const isDeveloper = (currentUser, staffData) => {
  if (!currentUser || !staffData || staffData.length === 0) {
    return false;
  }

  // Find user's staff record
  const userStaffRecord = staffData.find(staff => {
    const staffName = staff.sk_name || '';
    const currentUserName = currentUser.fullName || '';
    return staffName.toLowerCase() === currentUserName.toLowerCase();
  });

  if (!userStaffRecord) {
    return false;
  }

  // Get position value (could be numeric choice value or text string)
  const positionNumeric = userStaffRecord.sk_position; // e.g., 126480004
  const positionText = userStaffRecord['sk_position@OData.Community.Display.V1.FormattedValue'] || 
                       userStaffRecord.position || 
                       '';

  // Check if position is EXACTLY "Developer" (case-insensitive)
  // Developer choice value is 126480004 in Dataverse
  const isDeveloperByValue = positionNumeric === 126480004;
  const isDeveloperByText = String(positionText).toLowerCase() === 'developer';

  return isDeveloperByValue || isDeveloperByText;
};

// ============================================================================
// HOC: withDeveloperAccess
// ============================================================================
const withDeveloperAccess = (WrappedComponent, options = {}) => {
  const {
    pageName = 'this developer tool'
  } = options;

  return function DeveloperProtectedComponent(props) {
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

    // Check if user is Developer
    const hasAccess = isDeveloper(currentUser, staffData);

    console.log('[DEBUG] Developer Access Check:', {
      hasAccess,
      userName: currentUser.fullName,
      pageName,
      staffDataLength: staffData.length
    });

    // If not a Developer, show access denied page
    if (!hasAccess) {
      return (
        <AccessDenied 
          requiredRole="Developer" 
          pageName={pageName}
        />
      );
    }

    // If access granted, render the wrapped component
    return <WrappedComponent {...props} />;
  };
};

export default withDeveloperAccess;


