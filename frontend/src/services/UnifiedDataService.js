/**
 * @file UnifiedDataService.js - Unified Data Access Layer
 * @purpose Single API for both mock data and Dataverse
 * 
 * This service automatically detects the environment and routes
 * data operations to either the MockDataService or DataverseService.
 * 
 * Usage:
 * const dataService = new UnifiedDataService();
 * const entries = await dataService.getAll('staffEntry');
 * 
 * The service works identically regardless of environment!
 */

import config from '../../configs/index.js';
import DataService from './dataService.js';
import MockDataService from './MockDataService.js';

class UnifiedDataService {
  constructor() {
    // Detect environment
    this.useMock = import.meta.env.VITE_USE_MOCK === 'true' || !this.isDataverseAvailable();
    
    // Initialize appropriate service
    if (this.useMock) {
      console.log('[MASK] UnifiedDataService: Using MOCK data (local development)');
      this.service = new MockDataService();
    } else {
      console.log('[WEB] UnifiedDataService: Using DATAVERSE (production)');
      this.service = new DataService();
    }
    
    this.mode = this.useMock ? 'mock' : 'dataverse';
  }

  /**
   * Check if Dataverse is available
   */
  isDataverseAvailable() {
    try {
      return typeof window !== 'undefined' && 
             window.parent?.Xrm?.WebApi !== undefined;
    } catch {
      return false;
    }
  }

  /**
   * Get all records for an entity
   */
  async getAll(entityName, options = {}) {
    return await this.service.getAll(entityName, options);
  }

  /**
   * Get a single record by ID
   */
  async getById(entityName, id, options = {}) {
    return await this.service.getById(entityName, id, options);
  }

  /**
   * Create a new record
   */
  async create(entityName, data) {
    return await this.service.create(entityName, data);
  }

  /**
   * Update an existing record
   */
  async update(entityName, id, data) {
    return await this.service.update(entityName, id, data);
  }

  /**
   * Delete a record
   */
  async delete(entityName, id) {
    return await this.service.delete(entityName, id);
  }

  /**
   * Query with filters
   */
  async query(entityName, options = {}) {
    return await this.service.query(entityName, options);
  }

  /**
   * Get filtered options for related choice fields
   */
  async getFilteredChoices(sourceField, sourceValue, targetField) {
    return await this.service.getFilteredChoices(sourceField, sourceValue, targetField);
  }

  /**
   * Get current mode
   */
  getMode() {
    return this.mode;
  }

  /**
   * Check if using mock data
   */
  isUsingMock() {
    return this.useMock;
  }

  /**
   * Get service info
   */
  getInfo() {
    return {
      mode: this.mode,
      useMock: this.useMock,
      dataverseAvailable: this.isDataverseAvailable(),
      service: this.useMock ? 'MockDataService' : 'DataService'
    };
  }
}

export default UnifiedDataService;




