/**
 * @file mockData.js - Enhanced Mock Data Service
 * @purpose Provide realistic data using local database structure
 * 
 * @description
 * This file now uses the enhanced local database that mirrors Dataverse structure.
 * All data uses real choice values and relationships from the actual portal.
 * 
 * @example
 * import { mockStaffEntries, mockStaffData, mockChoiceFields } from './mockData';
 * 
 * @see src/database/ - Local database structure
 * @see src/context/AppContext.jsx
 * 
 * @package ldc-portal
 * @version 1.0.307
 */

// Import from local database
import { db } from '../database/index.js';

// Get data from the enhanced local database
const staffEntryData = db.getEntityData('staffEntry');
const staffManagementData = db.getEntityData('staffManagement');
const auditTrailData = db.getEntityData('auditTrail');

/**
 * Enhanced Mock Staff Entries - Using REAL Dataverse Values
 * These entries now use actual choice field values from the portal
 */
export const mockStaffEntries = staffEntryData.map(entry => ({
  // Add computed fields for backward compatibility
  id: entry.sk_staff_entryid,
  staffName: entry.sk_Staff_Name, // This will be resolved to actual name via lookup
  date: entry.sk_date,
  createdon: entry.sk_createdon,
  modifiedon: entry.sk_modifiedon,
  
  // Choice fields with integer values (real Dataverse values)
  territory: entry.sk_territory,
  region: entry.sk_region,
  branch: entry.sk_branch,
  function: entry.sk_reportfacilitytype,
  reportFacilityType: entry.sk_reportfacilitytype,
  reportFacilityStatus: entry.sk_reportfacilitystatus,
  firstTimeSubmission: entry.sk_firsttimesubmissionloanfundingonly,
  currencyType: entry.sk_currency,
  department: entry.sk_department,
  
  // Business data
  amount: entry.sk_amount,
    
    // Status
  status: 'Completed', // Will be derived from reportFacilityStatus
    statecode: 0,
    statuscode: 1,
  
  // Include all original fields
  ...entry
}));

/**
 * Enhanced Mock Staff Management Data - Using REAL Dataverse Values
 */
export const mockStaffData = staffManagementData.map(staff => ({
  // Add computed fields for backward compatibility
  fullname: staff.sk_name,
  
  // Choice fields with integer values (real Dataverse values)
  position: staff.sk_position,
  department: staff.sk_department,
  
  // Include all original fields
  ...staff
}));

/**
 * Enhanced Mock Choice Fields - Using REAL Dataverse Values
 * These now use the actual choice field values from the portal
 */
export const mockChoiceFields = {
  // Get choice fields from the database
  sk_territory: db.getChoiceField('territory').options || [],
  sk_region: db.getChoiceField('region').options || [],
  sk_branch: db.getChoiceField('branch').options || [],
  sk_reportfacilitytype: db.getChoiceField('reportFacilityType').options || [],
  sk_reportfacilitystatus: db.getChoiceField('reportFacilityStatus').options || [],
  sk_firsttimesubmissionloanfundingonly: db.getChoiceField('firstTimeSubmissionLoanFundingOnly').options || [],
  sk_currency: db.getChoiceField('currency').options || [],
  sk_department: db.getChoiceField('department').options || [],
  sk_position: db.getChoiceField('position').options || [],
  // Function choices (alias for reportFacilityType)
  sk_function: db.getChoiceField('function').options || [],
};

/**
 * Enhanced Mock Current User
 */
export const mockCurrentUser = {
  id: 'mock-user-1',
  name: 'John Smith',
  fullName: 'John Smith',
  email: 'john.smith@rfhl.com',
  role: 'Senior Loan Officer',
  department: 'LDC',
};

/**
 * Enhanced Mock Audit Trail Data - Using REAL Dataverse Values
 */
export const mockChoiceFieldAuditTrail = auditTrailData.map(audit => ({
  // Add computed fields for backward compatibility
  sk_audittrailid: audit.sk_ldcaudittrailid,
  sk_Entry_ID: audit.sk_entrylookup,
  sk_actiontype: audit.sk_actiontype,
  sk_user: audit.sk_user,
  sk_userrole: audit.sk_userrole,
  sk_fieldchanges: audit.sk_fieldchanges,
  createdon: audit.sk_createdon,
  
  // Include all original fields
  ...audit
}));

/**
 * Enhanced Mock Field Relationships Audit Trail
 */
export const mockFieldRelationshipsAuditTrail = [
  {
    sk_audittrailid: 'audit-relationship-001',
    sk_Entry_ID: 'field-relationships-audit',
    sk_actiontype: 'Created',
    sk_user: 'John Smith',
    sk_userrole: 'Senior Loan Officer',
    sk_fieldchanges: JSON.stringify({
      parentField: { oldValue: null, newValue: 'Territory' },
      childField: { oldValue: null, newValue: 'Region' },
      mappingCount: { oldValue: null, newValue: 3 },
      operation: 'Create Relationship'
    }),
    createdon: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() // 1 hour ago
  }
];

/**
 * Enhanced Mock Data Manager
 * Now uses the local database for realistic data operations
 */
export class MockDataManager {
  constructor(entityName, data = []) {
    this.entityName = entityName;
    this.data = [...data];
    this.nextId = this.data.length + 1;
  }

  async retrieveMultiple() {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return [...this.data];
  }

  async retrieve(id) {
    await new Promise(resolve => setTimeout(resolve, 200));
    return this.data.find(item => item[`${this.entityName}id`] === id);
  }

  async create(record) {
    await new Promise(resolve => setTimeout(resolve, 400));
    const newRecord = {
      ...record,
      [`${this.entityName}id`]: String(this.nextId++),
      createdon: new Date().toISOString(),
      modifiedon: new Date().toISOString(),
    };
    this.data.push(newRecord);
    return newRecord;
  }

  async update(id, record) {
    await new Promise(resolve => setTimeout(resolve, 400));
    const index = this.data.findIndex(item => item[`${this.entityName}id`] === id);
    if (index !== -1) {
      this.data[index] = {
        ...this.data[index],
        ...record,
        modifiedon: new Date().toISOString(),
      };
      return this.data[index];
    }
    throw new Error('Record not found');
  }

  async delete(id) {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = this.data.findIndex(item => item[`${this.entityName}id`] === id);
    if (index !== -1) {
      this.data.splice(index, 1);
      return true;
    }
    throw new Error('Record not found');
  }
}

/**
 * Enhanced Mock Choice Field Service
 * Now uses the local database for realistic choice field data
 */
export class MockChoiceFieldService {
  constructor() {
    this.db = db;
  }

  async getChoiceField(fieldName) {
    await new Promise(resolve => setTimeout(resolve, 200));
    const choiceField = this.db.getChoiceField(fieldName);
    return choiceField.options || [];
  }

  async getAllChoiceFields() {
    await new Promise(resolve => setTimeout(resolve, 300));
    const choiceFields = this.db.getAllChoiceFields();
    return choiceFields;
  }
}

/**
 * Enhanced Mock Audit Service
 */
export class MockAuditService {
  async logCreation(entityId, data) {
    console.log('[NOTE] [ENHANCED MOCK AUDIT] Created:', entityId, data);
    return true;
  }

  async logUpdate(entityId, oldData, newData) {
    console.log('[NOTE] [ENHANCED MOCK AUDIT] Updated:', entityId, { oldData, newData });
    return true;
  }

  async logDeletion(entityId, data) {
    console.log('[NOTE] [ENHANCED MOCK AUDIT] Deleted:', entityId, data);
    return true;
  }
}

/**
 * Enhanced Mock User Service
 */
export class MockUserService {
  constructor(user) {
    this.user = user;
  }

  async getCurrentUser() {
    await new Promise(resolve => setTimeout(resolve, 200));
    return this.user;
  }
}

export default {
  mockStaffEntries,
  mockStaffData,
  mockChoiceFields,
  mockCurrentUser,
  mockChoiceFieldAuditTrail,
  mockFieldRelationshipsAuditTrail,
  MockDataManager,
  MockChoiceFieldService,
  MockAuditService,
  MockUserService,
};