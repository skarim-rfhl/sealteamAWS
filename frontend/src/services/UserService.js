/**
 * User Service - XRM Web API Integration
 * 
 * Handles current user information retrieval using XRM Web API
 * Compatible with Dataverse model-driven apps
 * 
 * @version 1.0.0
 * @author RFHL Development Team
 * @created January 2025
 */

import config from '../../configs/index.js';

export class UserService {
  constructor() {
    this.currentUser = null;
    this.isLoading = false;
    this.lastFetchTime = null;
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes cache
    this.xrmMaxRetries = 20; // Max polling attempts (20 * 500ms = 10 seconds)
    this.xrmRetryInterval = 500; // Poll every 500ms
  }

  /**
   * Wait for Xrm to be available with polling
   * @returns {Promise<boolean>} True if Xrm is available, false after timeout
   */
  async waitForXrm() {
    let attempts = 0;
    
    while (attempts < this.xrmMaxRetries) {
      // Check current window
      if (typeof window.Xrm !== 'undefined' && window.Xrm?.WebApi) {
        console.log(`[SUCCESS] Xrm.WebApi available in current window (attempt ${attempts + 1})`);
        return true;
      }
      
      // Check parent window (for web resources)
      if (window.parent && window.parent !== window) {
        try {
          if (typeof window.parent.Xrm !== 'undefined' && window.parent.Xrm?.WebApi) {
            console.log(`[SUCCESS] Xrm.WebApi available in parent window (attempt ${attempts + 1})`);
            // Copy reference to current window for easier access
            if (!window.Xrm) {
              window.Xrm = window.parent.Xrm;
            }
            return true;
          }
        } catch (e) {
          // Cross-origin access denied, skip parent check
        }
      }
      
      attempts++;
      console.log(`[REFRESH] Waiting for Xrm.WebApi... (attempt ${attempts}/${this.xrmMaxRetries})`);
      
      // Wait before next attempt
      await new Promise(resolve => setTimeout(resolve, this.xrmRetryInterval));
    }
    
    console.warn('[WARNING] Xrm.WebApi not available after max retries');
    return false;
  }

  /**
   * Get current logged-in user information
   * Uses XRM Web API to fetch user details from systemuser entity
   * 
   * @returns {Promise<Object>} User object with id, fullname, email, etc.
   */
  async getCurrentUser() {
    // Return cached user if still valid
    if (this.currentUser && this.lastFetchTime && 
        (Date.now() - this.lastFetchTime) < this.cacheTimeout) {
      return this.currentUser;
    }

    if (this.isLoading) {
      // Wait for ongoing request
      return new Promise((resolve) => {
        const checkLoading = () => {
          if (!this.isLoading) {
            resolve(this.currentUser);
          } else {
            setTimeout(checkLoading, 100);
          }
        };
        checkLoading();
      });
    }

    this.isLoading = true;

    try {
      // Wait for Xrm to be available (with polling for up to 10 seconds)
      const xrmAvailable = await this.waitForXrm();
      
      if (!xrmAvailable) {
        throw new Error('XRM context not available after waiting. Must run in Dataverse environment.');
      }

      // Get user ID from XRM context
      const context = Xrm.Utility.getGlobalContext();
      const userId = context.getUserId();
      
      if (!userId) {
        throw new Error('User ID not available from XRM context');
      }

      // Clean up GUID format (remove curly braces)
      const cleanUserId = userId.replace(/{/g, '').replace(/}/g, '');

      // Get client URL for API calls
      const clientUrl = context.getClientUrl();
      const apiUrl = `${clientUrl}/api/data/v9.2/systemusers(${cleanUserId})`;

      // Fetch user details using XRM Web API
      const userRecord = await Xrm.WebApi.retrieveRecord(
        'systemuser',
        cleanUserId,
        '?$select=systemuserid,fullname,internalemailaddress,firstname,lastname,jobtitle,domainname&$expand=systemuserroles_association($select=roleid,name)'
      );

      // Extract roles from the expanded data
      const roles = userRecord.systemuserroles_association ? 
        userRecord.systemuserroles_association.map(role => ({
          id: role.roleid,
          name: role.name
        })) : [];

      // Transform user data
      this.currentUser = {
        id: userRecord.systemuserid,
        fullName: userRecord.fullname || 'Unknown User',
        email: userRecord.internalemailaddress || '',
        firstName: userRecord.firstname || '',
        lastName: userRecord.lastname || '',
        jobTitle: userRecord.jobtitle || '',
        domainName: userRecord.domainname || '',
        displayName: this.formatDisplayName(userRecord),
        department: this.extractDepartmentFromJobTitle(userRecord.jobtitle),
        roles: roles
      };

      this.lastFetchTime = Date.now();
      this.isLoading = false;

      console.log('[SUCCESS] Current user loaded:', this.currentUser);
      return this.currentUser;

    } catch (error) {
      this.isLoading = false;
      console.error('[ERROR] Error loading current user:', error);
      
      // Return fallback user object
      this.currentUser = {
        id: 'unknown',
        fullName: 'Current User',
        email: '',
        firstName: '',
        lastName: '',
        jobTitle: '',
        domainName: '',
        displayName: 'Current User',
        department: config.appName
      };

      return this.currentUser;
    }
  }

  /**
   * Format display name from user record
   * @param {Object} userRecord - Raw user record from Dataverse
   * @returns {string} Formatted display name
   */
  formatDisplayName(userRecord) {
    if (userRecord.fullname) {
      return userRecord.fullname;
    }
    
    if (userRecord.firstname && userRecord.lastname) {
      return `${userRecord.firstname} ${userRecord.lastname}`;
    }
    
    if (userRecord.firstname) {
      return userRecord.firstname;
    }
    
    if (userRecord.lastname) {
      return userRecord.lastname;
    }
    
    return 'Current User';
  }

  /**
   * Extract department from job title
   * @param {string} jobTitle - User's job title
   * @returns {string} Department name
   */
  extractDepartmentFromJobTitle(jobTitle) {
    if (!jobTitle) return config.appName;
    
    // Common department patterns
    const departmentPatterns = {
      'manager': 'Management',
      'director': 'Management', 
      'analyst': 'Analytics',
      'coordinator': 'Operations',
      'specialist': 'Operations',
      'assistant': 'Administration',
      'admin': 'Administration',
      'finance': 'Finance',
      'hr': 'Human Resources',
      'it': 'Information Technology',
      'sales': 'Sales',
      'marketing': 'Marketing'
    };

    const lowerTitle = jobTitle.toLowerCase();
    
    for (const [keyword, department] of Object.entries(departmentPatterns)) {
      if (lowerTitle.includes(keyword)) {
        return department;
      }
    }
    
    return config.appName;
  }

  /**
   * Get user initials for avatar display
   * @returns {string} User initials
   */
  getUserInitials() {
    if (!this.currentUser) return 'CU';
    
    const { firstName, lastName, fullName } = this.currentUser;
    
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }
    
    if (fullName && fullName !== 'Current User') {
      const names = fullName.split(' ');
      if (names.length >= 2) {
        return `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`.toUpperCase();
      }
      return names[0].charAt(0).toUpperCase();
    }
    
    return 'CU';
  }

  /**
   * Clear user cache (useful for testing or user changes)
   */
  clearCache() {
    this.currentUser = null;
    this.lastFetchTime = null;
  }

  /**
   * Check if user data is cached and valid
   * @returns {boolean} True if user data is cached and not expired
   */
  isUserCached() {
    return this.currentUser && this.lastFetchTime && 
           (Date.now() - this.lastFetchTime) < this.cacheTimeout;
  }
}

// Export singleton instance
export const userService = new UserService();




















