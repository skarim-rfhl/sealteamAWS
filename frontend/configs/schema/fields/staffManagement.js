/**
 * @file staffManagement.js - Staff Management table field definitions
 */

import { field } from '../../core/identity.js';
import { choiceFieldOptions } from '../choiceFieldOptions.js';

export default {
  name: {
    logicalName: field("name"),
    displayName: "Full Name",
    type: "Text",
    maxLength: 200,
    required: true,
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  position: {
    logicalName: field("position"),
    displayName: "Position/Role",
    type: "Choice",
    required: false,
    options: choiceFieldOptions.position,
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  department: {
    logicalName: field("department"),
    displayName: "Department",
    type: "Text",
    maxLength: 100,
    required: false,
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  email: {
    logicalName: field("email"),
    displayName: "Email Address",
    type: "Text",
    maxLength: 100,
    required: false,
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  phone: {
    logicalName: field("phone"),
    displayName: "Phone Number",
    type: "Text",
    maxLength: 20,
    required: false,
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  active: {
    logicalName: field("active"),
    displayName: "Active",
    type: "Boolean",
    required: false,
    dataverseType: "BooleanAttributeMetadata",
    isCustomField: true,
  },
  
  tasks: {
    logicalName: field("tasks"),
    displayName: "Active Tasks",
    type: "Text",
    maxLength: 1048576, // 1MB for JSON storage
    required: false,
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
    description: "JSON storage for active task sessions (Staff Workspace feature)",
  },
  
  // System fields
  id: {
    logicalName: field("staff_managementid"),
    displayName: "Staff Management ID",
    type: "UniqueIdentifier",
    isSystemField: true,
    isReadOnly: true,
    isCustomField: false,
  },
  
  createdOn: {
    logicalName: "createdon",
    displayName: "Created On",
    type: "DateTime",
    isSystemField: true,
    isReadOnly: true,
    isCustomField: false,
  },
};

