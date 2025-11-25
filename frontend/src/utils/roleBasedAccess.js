/**
 * Role-Based Access Control Utility
 * 
 * Handles permission checking based on user roles from staff management data
 * 
 * @version 1.0.0
 * @author RFHL Development Team
 * @created September 2025
 */

/**
 * Check if current user has access to a specific page/feature
 * @param {Object} currentUser - Current user object from UserService
 * @param {Array} staffManagementData - Staff management data array
 * @param {string} requiredRole - Required role (e.g., 'Manager', 'Supervisor')
 * @returns {Object} Access control result
 */
export const checkUserAccess = (currentUser, staffManagementData, requiredRole) => {
  // [DEBUG] DEBUG: Log all inputs
  console.log('[DEBUG] Role-Based Access Debug:', {
    currentUser: currentUser,
    currentUserFullName: currentUser?.fullName,
    staffManagementDataLength: staffManagementData?.length || 0,
    requiredRole: requiredRole,
    staffManagementDataSample: staffManagementData?.slice(0, 3)
  });

  // Default result for no access
  const noAccessResult = {
    hasAccess: false,
    userRole: null,
    reason: 'User not found in staff management data',
    allowedRoles: ['Manager', 'Supervisor', 'Developer']
  };

  // If no current user, deny access
  if (!currentUser || !currentUser.fullName) {
    console.log('[ERROR] No current user information available');
    return {
      ...noAccessResult,
      reason: 'No current user information available'
    };
  }

  // If no staff management data, deny access
  if (!staffManagementData || staffManagementData.length === 0) {
    console.log('[ERROR] Staff management data not available');
    return {
      ...noAccessResult,
      reason: 'Staff management data not available'
    };
  }

  // Find current user in staff management data
  console.log('[DEBUG] Searching for user in staff management data...');
  console.log('[DEBUG] Current user name:', currentUser.fullName);
  console.log('[DEBUG] Available staff names:', staffManagementData.map(s => s.sk_name).slice(0, 10));
  
  const userStaffRecord = staffManagementData.find(staff => {
    // Try different name matching strategies
    const staffName = staff.sk_name || '';
    const currentUserName = currentUser.fullName || '';
    
    console.log(`[DEBUG] Comparing: "${staffName}" vs "${currentUserName}"`);
    
    // Exact match
    if (staffName.toLowerCase() === currentUserName.toLowerCase()) {
      console.log('[SUCCESS] Exact match found!');
      return true;
    }
    
    // Partial match (first name + last name)
    const staffNameParts = staffName.toLowerCase().split(' ');
    const userNameParts = currentUserName.toLowerCase().split(' ');
    
    if (staffNameParts.length >= 2 && userNameParts.length >= 2) {
      const staffFirstLast = `${staffNameParts[0]} ${staffNameParts[staffNameParts.length - 1]}`;
      const userFirstLast = `${userNameParts[0]} ${userNameParts[userNameParts.length - 1]}`;
      
      console.log(`[DEBUG] Partial match: "${staffFirstLast}" vs "${userFirstLast}"`);
      
      if (staffFirstLast === userFirstLast) {
        console.log('[SUCCESS] Partial match found!');
        return true;
      }
    }
    
    return false;
  });

  // If user not found in staff management data
  if (!userStaffRecord) {
    console.log('[ERROR] User not found in staff management data');
    console.log('[DEBUG] Searched through:', staffManagementData.length, 'staff records');
    return {
      ...noAccessResult,
      reason: `User "${currentUser.fullName}" not found in staff management records`
    };
  }

  // Get user's position/role (convert to string for safety)
  const userPosition = String(userStaffRecord.sk_position || userStaffRecord.position || '');
  const userDepartment = String(userStaffRecord.sk_department || userStaffRecord.department || '');

  console.log('[DEBUG] User staff record found:', userStaffRecord);
  console.log('[DEBUG] User position:', userPosition);
  console.log('[DEBUG] User department:', userDepartment);

  // Check if user has required role
  const hasRequiredRole = userPosition.toLowerCase().includes(requiredRole.toLowerCase()) ||
                         userDepartment.toLowerCase().includes(requiredRole.toLowerCase());

  // Define allowed roles for this feature
  const allowedRoles = ['Manager', 'Supervisor', 'Developer'];
  const hasAnyAllowedRole = allowedRoles.some(role => 
    userPosition.toLowerCase().includes(role.toLowerCase()) ||
    userDepartment.toLowerCase().includes(role.toLowerCase())
  );

  console.log('[DEBUG] Role check results:', {
    hasRequiredRole,
    hasAnyAllowedRole,
    requiredRole,
    userPosition,
    userDepartment,
    allowedRoles
  });

  const hasAccess = hasRequiredRole || hasAnyAllowedRole;
  console.log('[DEBUG] Final access decision:', hasAccess);

  return {
    hasAccess: hasAccess,
    userRole: userPosition || userDepartment || 'Unknown',
    userDepartment: userDepartment,
    userPosition: userPosition,
    reason: hasAccess ? 'Access granted' : `Access denied. Required role: ${requiredRole}. Your role: ${userPosition || userDepartment}`,
    allowedRoles: allowedRoles,
    staffRecord: userStaffRecord
  };
};

/**
 * Check if user can access staff management pages
 * BLOCKS ONLY Clerical users - ALL OTHER ROLES have access
 * @param {Object} currentUser - Current user object
 * @param {Array} staffManagementData - Staff management data
 * @returns {Object} Access control result
 */
export const canAccessStaffManagement = (currentUser, staffManagementData) => {
  console.log('[DEBUG] canAccessStaffManagement Debug:', {
    currentUser: currentUser?.fullName,
    staffDataLength: staffManagementData?.length,
    staffDataSample: staffManagementData?.slice(0, 2)
  });

  // Default result for no access
  const noAccessResult = {
    hasAccess: false,
    userRole: null,
    reason: 'User not found in staff management data',
    allowedRoles: ['Any role except Clerical']
  };

  // If no current user, deny access
  if (!currentUser || !currentUser.fullName) {
    console.log('[ERROR] No current user');
    return {
      ...noAccessResult,
      reason: 'No current user information available'
    };
  }

  // If no staff management data, deny access
  if (!staffManagementData || staffManagementData.length === 0) {
    console.log('[ERROR] No staff management data');
    return {
      ...noAccessResult,
      reason: 'Staff management data not available'
    };
  }

  // Find user in staff management data
  const userRecord = staffManagementData.find(staff => 
    staff.sk_name && staff.sk_name.toLowerCase() === currentUser.fullName.toLowerCase()
  );

  console.log('[DEBUG] User search result:', {
    searchingFor: currentUser.fullName,
    foundUser: userRecord ? 'YES' : 'NO',
    userRecord: userRecord
  });

  if (!userRecord) {
    console.log('[ERROR] User not found in staff data');
    return {
      ...noAccessResult,
      reason: 'User not found in staff management data'
    };
  }

  // Check if user is Clerical - if so, BLOCK access
  // Handle both numeric choice values and text values
  const positionNumeric = userRecord.sk_position; // e.g., 126480001
  const positionText = userRecord['sk_position@OData.Community.Display.V1.FormattedValue'] || 
                       userRecord.position || 
                       String(userRecord.sk_position || '');
  
  // Check if position is EXACTLY "Clerical" (case-insensitive)
  // Clerical choice value is typically 126480001 in Dataverse
  const isClericalByValue = positionNumeric === 126480001;
  const isClericalByText = String(positionText).toLowerCase().includes('clerical');
  
  const isClerical = isClericalByValue || isClericalByText;

  console.log('[DEBUG] User role check:', {
    positionNumeric: positionNumeric,
    positionText: positionText,
    isClerical: isClerical
  });

  if (isClerical) {
    console.log('[ERROR] User is Clerical - BLOCKING access');
    return {
      hasAccess: false,
      userRole: positionText,
      userPosition: positionText,
      userDepartment: userRecord.sk_department || 'Unknown',
      reason: 'Clerical users do not have access to this page',
      allowedRoles: ['Any role except Clerical'],
      staffRecord: userRecord
    };
  }

  // ALL OTHER ROLES have access
  console.log('[SUCCESS] User is NOT Clerical - GRANTING access');
  return {
    hasAccess: true,
    userRole: positionText,
    userPosition: positionText,
    userDepartment: userRecord.sk_department || 'Unknown',
    reason: 'Access granted',
    allowedRoles: ['Any role except Clerical'],
    staffRecord: userRecord
  };
};

/**
 * Check if user can access admin/configuration pages
 * @param {Object} currentUser - Current user object
 * @param {Array} staffManagementData - Staff management data
 * @returns {Object} Access control result
 */
export const canAccessAdminPages = (currentUser, staffManagementData) => {
  return checkUserAccess(currentUser, staffManagementData, 'Supervisor');
};


/**
 * Check if current user is clerical
 * @param {Object} currentUser - Current user object
 * @param {Array} staffManagementData - Staff management data
 * @returns {boolean} True if user is clerical, false otherwise
 */
export const isUserClerical = (currentUser, staffManagementData) => {
  // If no current user or staff data, assume not clerical (safer default)
  if (!currentUser || !currentUser.fullName || !staffManagementData || staffManagementData.length === 0) {
    return false;
  }

  // Find user in staff management data
  const userRecord = staffManagementData.find(staff => 
    staff.sk_name && staff.sk_name.toLowerCase() === currentUser.fullName.toLowerCase()
  );

  if (!userRecord) {
    return false;
  }

  // Check if user position is clerical
  const userRole = String(userRecord.sk_position || '');
  const isClerical = userRole.toLowerCase().includes('clerical');

  console.log('[DEBUG] isUserClerical check:', {
    userName: currentUser.fullName,
    userRole: userRole,
    isClerical: isClerical
  });

  return isClerical;
};

/**
 * Get user's role information for display
 * @param {Object} currentUser - Current user object
 * @param {Array} staffManagementData - Staff management data
 * @returns {Object} User role information
 */
export const getUserRoleInfo = (currentUser, staffManagementData) => {
  // Find user in staff management data
  const userRecord = staffManagementData?.find(staff => 
    staff.sk_name?.toLowerCase() === currentUser?.fullName?.toLowerCase() ||
    staff.sk_name?.toLowerCase() === currentUser?.displayName?.toLowerCase() ||
    staff.sk_name?.toLowerCase() === currentUser?.firstName?.toLowerCase() + ' ' + currentUser?.lastName?.toLowerCase()
  );

  if (!userRecord) {
    return {
      userName: currentUser?.fullName || 'Unknown User',
      role: 'Not Found in Staff Data',
      department: 'Not Found in Staff Data',
      position: 'Not Found in Staff Data',
      hasManagementAccess: false,
      staffRecord: null
    };
  }

  // Get actual role from staff data (convert to string for safety)
  const actualRole = String(userRecord.sk_position || 'Not Set');
  const actualDepartment = String(userRecord.sk_department || 'Not Set');
  
  // Check if user is Clerical (for access control)
  const isClerical = actualRole.toLowerCase().includes('clerical');
  
  return {
    userName: currentUser?.fullName || 'Unknown User',
    role: actualRole,
    department: actualDepartment,
    position: actualRole,
    hasManagementAccess: !isClerical, // All non-Clerical users have access
    staffRecord: userRecord
  };
};
