#!/usr/bin/env node

/**
 * @file generate-test-schema.js - Generate complete test schema JSON
 * @purpose Create a comprehensive test schema file for DataverseSchemaInspector
 * 
 * This script generates a complete schema JSON file that can be used to test
 * the DataverseSchemaInspector import functionality.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import configs
import config from '../configs/index.js';
import { choiceFieldOptions } from '../configs/schema/choiceFieldOptions.js';

// Generate the complete schema
const schema = {
  metadata: {
    version: '1.0',
    timestamp: new Date().toISOString(),
    source: 'Test Schema Generator',
    environment: 'dev',
    solution: 'LDC_Rejected',
    projectName: 'LDC Portal Test'
  },
  
  choiceFields: [
    {
      logicalName: 'sk_branch',
      displayName: 'Branch',
      description: 'RFHL branch locations across territories',
      options: choiceFieldOptions.branch
    },
    {
      logicalName: 'sk_status',
      displayName: 'Status',
      description: 'Entry status options',
      options: [
        { value: 126480000, label: 'Active' },
        { value: 126480001, label: 'Inactive' },
        { value: 126480002, label: 'Pending' },
        { value: 126480003, label: 'Completed' }
      ]
    },
    {
      logicalName: 'sk_priority',
      displayName: 'Priority',
      description: 'Priority levels for entries',
      options: [
        { value: 126480000, label: 'Low' },
        { value: 126480001, label: 'Medium' },
        { value: 126480002, label: 'High' },
        { value: 126480003, label: 'Critical' }
      ]
    }
  ],
  
  tables: [
    {
      logicalName: 'sk_test_staff_entries',
      displayName: 'Test Staff Entries',
      description: 'Test entity for staff entry management',
      ownershipType: 'UserOwned',
      primaryNameField: 'sk_name',
      solutionUniqueName: 'LDC_Rejected'
    },
    {
      logicalName: 'sk_test_customers',
      displayName: 'Test Customers',
      description: 'Test entity for customer management',
      ownershipType: 'UserOwned',
      primaryNameField: 'sk_customername',
      solutionUniqueName: 'LDC_Rejected'
    }
  ],
  
  fields: [
    // Staff Entry fields
    {
      tableLogicalName: 'sk_test_staff_entries',
      logicalName: 'sk_name',
      displayName: 'Name',
      description: 'Staff member name',
      type: 'String',
      required: true,
      searchable: true,
      typeSpecificData: {
        maxLength: 100,
        minValue: null,
        maxValue: null,
        precision: null,
        format: null
      }
    },
    {
      tableLogicalName: 'sk_test_staff_entries',
      logicalName: 'sk_status',
      displayName: 'Status',
      description: 'Current status of the entry',
      type: 'Picklist',
      required: true,
      searchable: true,
      typeSpecificData: {
        choiceFieldLogicalName: 'sk_status'
      }
    },
    {
      tableLogicalName: 'sk_test_staff_entries',
      logicalName: 'sk_priority',
      displayName: 'Priority',
      description: 'Priority level',
      type: 'Picklist',
      required: false,
      searchable: true,
      typeSpecificData: {
        choiceFieldLogicalName: 'sk_priority'
      }
    },
    {
      tableLogicalName: 'sk_test_staff_entries',
      logicalName: 'sk_amount',
      displayName: 'Amount',
      description: 'Monetary amount',
      type: 'Decimal',
      required: false,
      searchable: false,
      typeSpecificData: {
        maxLength: null,
        minValue: 0,
        maxValue: 999999.99,
        precision: 2,
        format: null
      }
    },
    {
      tableLogicalName: 'sk_test_staff_entries',
      logicalName: 'sk_date',
      displayName: 'Date',
      description: 'Entry date',
      type: 'DateTime',
      required: true,
      searchable: true,
      typeSpecificData: {
        maxLength: null,
        minValue: null,
        maxValue: null,
        precision: null,
        format: 'DateOnly'
      }
    },
    {
      tableLogicalName: 'sk_test_staff_entries',
      logicalName: 'sk_notes',
      displayName: 'Notes',
      description: 'Additional notes',
      type: 'String',
      required: false,
      searchable: true,
      typeSpecificData: {
        maxLength: 1000,
        minValue: null,
        maxValue: null,
        precision: null,
        format: null
      }
    },
    {
      tableLogicalName: 'sk_test_staff_entries',
      logicalName: 'sk_isactive',
      displayName: 'Is Active',
      description: 'Whether the entry is active',
      type: 'Boolean',
      required: false,
      searchable: true,
      typeSpecificData: {
        maxLength: null,
        minValue: null,
        maxValue: null,
        precision: null,
        format: null,
        trueLabel: 'Yes',
        falseLabel: 'No'
      }
    },
    
    // Customer fields
    {
      tableLogicalName: 'sk_test_customers',
      logicalName: 'sk_customername',
      displayName: 'Customer Name',
      description: 'Customer name',
      type: 'String',
      required: true,
      searchable: true,
      typeSpecificData: {
        maxLength: 200,
        minValue: null,
        maxValue: null,
        precision: null,
        format: null
      }
    },
    {
      tableLogicalName: 'sk_test_customers',
      logicalName: 'sk_email',
      displayName: 'Email',
      description: 'Customer email address',
      type: 'String',
      required: false,
      searchable: true,
      typeSpecificData: {
        maxLength: 100,
        minValue: null,
        maxValue: null,
        precision: null,
        format: 'Email'
      }
    }
  ],
  
  relationships: [
    {
      fromTable: 'sk_test_staff_entries',
      toTable: 'sk_test_customers',
      type: 'ManyToOne',
      lookupFieldName: 'sk_customer',
      displayName: 'Customer',
      cascadeBehavior: 'NoCascade'
    }
  ]
};

// Write to file
const outputPath = path.join(__dirname, '..', 'test-dataverse-schema.json');
fs.writeFileSync(outputPath, JSON.stringify(schema, null, 2));

console.log('✅ Test schema generated successfully!');
console.log(`📁 File: ${outputPath}`);
console.log(`📊 Contains:`);
console.log(`   - ${schema.choiceFields.length} choice fields`);
console.log(`   - ${schema.tables.length} tables`);
console.log(`   - ${schema.fields.length} fields`);
console.log(`   - ${schema.relationships.length} relationships`);
console.log('');
console.log('🎯 You can now test the DataverseSchemaInspector by:');
console.log('   1. Go to Bulk Operations tab');
console.log('   2. Click "Import from Project"');
console.log('   3. Select the generated test-dataverse-schema.json file');
console.log('');






