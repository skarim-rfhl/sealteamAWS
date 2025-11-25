/**
 * @file MockDataProvider.js - Mock data provider for development and testing
 * @purpose Provide sample data when Dataverse is unavailable or for testing
 *
 * @description
 * This module provides mock/demo data for local development and testing scenarios.
 * It allows the application to function without a live Dataverse connection.
 *
 * **Features:**
 * - Static sample data for staff members and entries
 * - Filtering support (date range, branch, staff name, status)
 * - Deep cloning to prevent mutation
 * - Consistent data structure matching Dataverse schema
 *
 * **Use Cases:**
 * - Local development without Dataverse access
 * - UI testing and prototyping
 * - Demo/presentation mode
 * - Automated testing
 *
 * @see src/services/DataService.js - Main consumer
 * @see src/services/mockData.js - Full mock data definition
 */

// ============================================================================
// MOCK DATA SOURCES
// ============================================================================

/**
 * Mock staff members array
 * @type {Array}
 * @description Currently empty - real mock data should be imported from mockData.js
 */
const staffMembers = [];

/**
 * Mock staff entries array
 * @type {Array}
 * @description Currently empty - real mock data should be imported from mockData.js
 */
const csvEntries = [];

// ============================================================================
// CLASS: MockDataProvider
// ============================================================================

export class MockDataProvider {
  constructor() {
    this.staffMembers = staffMembers;
    this.csvEntries = csvEntries;
  }

  /**
   * Get all mock staff members
   * @returns {Promise<Array>} Deep copy of staff members
   */
  async getStaffMembers() {
    // Return deep copy to prevent mutation
    return JSON.parse(JSON.stringify(this.staffMembers));
  }

  /**
   * Get mock staff entries with optional filtering
   * @param {Object} filters - Optional filters
   * @param {string} filters.startDate - Filter by start date (ISO string)
   * @param {string} filters.endDate - Filter by end date (ISO string)
   * @param {string} filters.branch - Filter by branch
   * @param {string} filters.staffName - Filter by staff name
   * @param {string} filters.status - Filter by status
   * @returns {Promise<Array>} Filtered entries
   */
  async getStaffEntries(filters = {}) {
    // Start with deep copy to prevent mutation
    let entries = JSON.parse(JSON.stringify(this.csvEntries));
    
    // Apply date range filters
    if (filters.startDate) {
      entries = entries.filter(entry => new Date(entry.date) >= new Date(filters.startDate));
    }
    
    if (filters.endDate) {
      entries = entries.filter(entry => new Date(entry.date) <= new Date(filters.endDate));
    }
    
    // Apply exact match filters
    if (filters.branch) {
      entries = entries.filter(entry => entry.branch === filters.branch);
    }
    
    if (filters.staffName) {
      entries = entries.filter(entry => entry.staffName === filters.staffName);
    }
    
    if (filters.status) {
      entries = entries.filter(entry => entry.status === filters.status);
    }

    return entries;
  }

  /**
   * Get mock data statistics
   * @returns {Object} Mock data stats
   */
  getStatistics() {
    return {
      totalStaffMembers: this.staffMembers.length,
      totalEntries: this.csvEntries.length,
      dataSource: 'Mock/Demo Data',
      lastUpdated: 'Static',
      isRealTime: false
    };
  }

  /**
   * Check if mock data is available
   * @returns {boolean} True if mock data exists
   */
  isAvailable() {
    return this.staffMembers.length > 0 || this.csvEntries.length > 0;
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const mockDataProvider = new MockDataProvider();
export default MockDataProvider;

