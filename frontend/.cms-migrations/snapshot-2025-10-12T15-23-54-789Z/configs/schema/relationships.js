/**
 * Staff Management Table Schema Configuration
 * 
 * Table Details:
 * - Set Name: sk_staff_managements
 * - Schema Name: sk_Staff_Management  
 * - Logical Name: sk_staff_management
 * 
 * Relationship:
 * - sk_staff_entry.Staff_Name → sk_staff_management.Staff_Name
 * - One-to-many relationship (one staff member, many entries)
 * 
 * @version 1.0.0
 * @created September 2025
 */

// Staff Management table configuration
import config from '../index.js';

export const STAFF_MANAGEMENT_CONFIG = {
  tableName: 'sk_staff_managements',  // Set name (for API calls)
  entityLogicalName: config.tables.staffManagement,  // Logical name
  schemaName: 'sk_Staff_Management',  // Schema name
  
  webApiEndpoint: 'https://org77ff7b6e.crm.dynamics.com',
  
  // Connection settings (same as staff entries)
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
  batchSize: 100,
  maxRecordsPerQuery: 5000,
  
  // Field mappings for staff management table
  fieldMappings: {
    // Primary fields (to be confirmed via entity inspector)
    id: 'sk_staff_managementid',  // Primary key (assumed)
    staffName: 'sk_staff_name',   // Staff name field (to be confirmed)
    
    // Additional fields (to be discovered)
    // Will need entity inspection to determine actual field names
    position: 'sk_position',      // Assumed field name
    department: 'sk_department',  // Assumed field name
    status: 'sk_status',         // Assumed field name
    joinDate: 'sk_joindate',     // Assumed field name
    email: 'sk_email',           // Assumed field name
    
    // System fields (standard for all Dataverse entities)
    modifiedOn: 'modifiedon',
    createdOn: 'createdon', 
    stateCode: 'statecode',
    statusCode: 'statuscode'
  },
  
  // Relationship configuration
  relationships: {
    // Relationship to staff entries
    staffEntries: {
      relationshipName: 'sk_staff_entry_Staff_Name_sk_staff_management',
      targetEntity: config.tables.staffEntry,
      relationshipType: 'one-to-many',
      foreignKeyField: 'sk_staff_name'  // Field that links to sk_staff_entry
    }
  }
};

// Export for use in centralized data manager
export default STAFF_MANAGEMENT_CONFIG;
