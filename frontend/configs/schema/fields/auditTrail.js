/**
 * @file auditTrail.js - Audit Trail table field definitions
 */

import { field } from '../../core/identity.js';

export default {
  actionType: {
    logicalName: field("actiontype"),
    displayName: "Action Type",
    type: "Choice",
    required: true,
    dataverseType: "PicklistAttributeMetadata",
    isCustomField: true,
  },
  
  user: {
    logicalName: field("user"),
    displayName: "User",
    type: "Text",
    maxLength: 200,
    required: true,
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  userRole: {
    logicalName: field("userrole"),
    displayName: "User Role",
    type: "Text",
    maxLength: 100,
    required: false,
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  fieldChanges: {
    logicalName: field("fieldchanges"),
    displayName: "Field Changes",
    type: "TextMulti",
    maxLength: 100000,
    required: false,
    dataverseType: "MemoAttributeMetadata",
    isCustomField: true,
  },
  
  entryLookup: {
    logicalName: field("entry_id"),
    displayName: "Entry Reference",
    type: "Lookup",
    required: false,
    targetEntity: "staff_entry",
    dataverseType: "LookupAttributeMetadata",
    isCustomField: true,
  },
  
  name: {
    logicalName: field("name"),
    displayName: "Audit Record Name",
    type: "Text",
    maxLength: 200,
    required: false,
    dataverseType: "StringAttributeMetadata",
    isCustomField: true,
  },
  
  // System fields
  id: {
    logicalName: field("audittrailid"),
    displayName: "Audit Trail ID",
    type: "UniqueIdentifier",
    isSystemField: true,
    isReadOnly: true,
    isCustomField: false,
  },
  
  timestamp: {
    logicalName: "createdon",
    displayName: "Timestamp",
    type: "DateTime",
    isSystemField: true,
    isReadOnly: true,
    isCustomField: false,
  },
};

