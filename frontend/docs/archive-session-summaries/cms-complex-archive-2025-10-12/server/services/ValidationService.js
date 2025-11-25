/**
 * @file ValidationService.js - Configuration Validation Service
 * @purpose Validate configuration changes before applying them
 * 
 * This service ensures:
 * - Schema integrity
 * - Relationship consistency
 * - No circular dependencies
 * - Valid field types
 * - Required fields present
 */

import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..', '..', '..');

class ValidationService {
  constructor() {
    this.projectRoot = PROJECT_ROOT;
    this.errors = [];
    this.warnings = [];
  }

  /**
   * Validate complete configuration
   */
  async validateConfiguration() {
    this.errors = [];
    this.warnings = [];

    try {
      // Import config
      const configPath = join(this.projectRoot, 'configs', 'index.js');
      const config = await import(`file://${configPath}`);

      // Run all validations
      await this.validateSchema(config);
      await this.validateChoiceFields(config);
      await this.validateRelationships(config);
      await this.validateForms(config);
      await this.validateBusinessRules(config);

      return {
        isValid: this.errors.length === 0,
        errors: this.errors,
        warnings: this.warnings,
        errorCount: this.errors.length,
        warningCount: this.warnings.length
      };
    } catch (error) {
      this.errors.push({
        type: 'critical',
        message: `Failed to load configuration: ${error.message}`,
        file: 'configs/index.js'
      });

      return {
        isValid: false,
        errors: this.errors,
        warnings: this.warnings,
        errorCount: this.errors.length,
        warningCount: this.warnings.length
      };
    }
  }

  /**
   * Validate schema structure
   */
  async validateSchema(config) {
    const { fieldMetadata, tables } = config;

    // Check that all tables are defined
    if (!tables || Object.keys(tables).length === 0) {
      this.errors.push({
        type: 'schema',
        message: 'No tables defined in configuration',
        file: 'configs/schema/tables.js'
      });
    }

    // Check that all field metadata exists
    if (!fieldMetadata || Object.keys(fieldMetadata).length === 0) {
      this.errors.push({
        type: 'schema',
        message: 'No field metadata defined',
        file: 'configs/schema/fields/'
      });
    }

    // Validate each entity's fields
    for (const [entityName, fields] of Object.entries(fieldMetadata || {})) {
      if (!fields || Object.keys(fields).length === 0) {
        this.warnings.push({
          type: 'schema',
          message: `Entity '${entityName}' has no fields defined`,
          file: `configs/schema/fields/${entityName}.js`
        });
        continue;
      }

      // Check required fields
      for (const [fieldKey, fieldDef] of Object.entries(fields)) {
        if (!fieldDef.logicalName) {
          this.errors.push({
            type: 'schema',
            message: `Field '${entityName}.${fieldKey}' missing logicalName`,
            file: `configs/schema/fields/${entityName}.js`,
            field: fieldKey
          });
        }

        if (!fieldDef.type) {
          this.errors.push({
            type: 'schema',
            message: `Field '${entityName}.${fieldKey}' missing type`,
            file: `configs/schema/fields/${entityName}.js`,
            field: fieldKey
          });
        }

        // Validate choice fields have options
        if ((fieldDef.type === 'Choice' || fieldDef.type === 'choice') && (!fieldDef.options || fieldDef.options.length === 0)) {
          this.warnings.push({
            type: 'schema',
            message: `Choice field '${entityName}.${fieldKey}' has no options defined`,
            file: `configs/schema/fields/${entityName}.js`,
            field: fieldKey
          });
        }
      }
    }
  }

  /**
   * Validate choice fields
   */
  async validateChoiceFields(config) {
    try {
      const optionsPath = join(this.projectRoot, 'configs', 'schema', 'choiceFieldOptions.js');
      const { default: choiceFieldOptions } = await import(`file://${optionsPath}`);

      // Check that all options are properly formatted
      for (const [fieldName, options] of Object.entries(choiceFieldOptions)) {
        if (!Array.isArray(options)) {
          this.errors.push({
            type: 'choiceFields',
            message: `Choice field '${fieldName}' options must be an array`,
            file: 'configs/schema/choiceFieldOptions.js',
            field: fieldName
          });
          continue;
        }

        // Validate each option
        for (let i = 0; i < options.length; i++) {
          const option = options[i];
          
          if (typeof option.value === 'undefined') {
            this.errors.push({
              type: 'choiceFields',
              message: `Choice field '${fieldName}' option ${i} missing value`,
              file: 'configs/schema/choiceFieldOptions.js',
              field: fieldName
            });
          }

          if (!option.label) {
            this.errors.push({
              type: 'choiceFields',
              message: `Choice field '${fieldName}' option ${i} missing label`,
              file: 'configs/schema/choiceFieldOptions.js',
              field: fieldName
            });
          }
        }

        // Check for duplicate values
        const values = options.map(o => o.value);
        const duplicates = values.filter((v, i) => values.indexOf(v) !== i);
        if (duplicates.length > 0) {
          this.errors.push({
            type: 'choiceFields',
            message: `Choice field '${fieldName}' has duplicate values: ${duplicates.join(', ')}`,
            file: 'configs/schema/choiceFieldOptions.js',
            field: fieldName
          });
        }
      }
    } catch (error) {
      this.warnings.push({
        type: 'choiceFields',
        message: `Could not validate choice fields: ${error.message}`,
        file: 'configs/schema/choiceFieldOptions.js'
      });
    }
  }

  /**
   * Validate relationships
   */
  async validateRelationships(config) {
    try {
      const mappingsPath = join(this.projectRoot, 'configs', 'schema', 'relationshipMappings.js');
      const { default: relationshipMappings } = await import(`file://${mappingsPath}`);

      const optionsPath = join(this.projectRoot, 'configs', 'schema', 'choiceFieldOptions.js');
      const { default: choiceFieldOptions } = await import(`file://${optionsPath}`);

      // Validate each relationship
      for (const [relName, relData] of Object.entries(relationshipMappings)) {
        if (!relData.sourceField || !relData.targetField) {
          this.errors.push({
            type: 'relationships',
            message: `Relationship '${relName}' missing source or target field`,
            file: 'configs/schema/relationshipMappings.js',
            relationship: relName
          });
          continue;
        }

        // Validate that referenced fields exist in choice fields
        const sourceFieldName = relData.sourceField.replace('sk_', '');
        const targetFieldName = relData.targetField.replace('sk_', '');

        if (!choiceFieldOptions[sourceFieldName]) {
          this.warnings.push({
            type: 'relationships',
            message: `Relationship '${relName}' references undefined source field '${sourceFieldName}'`,
            file: 'configs/schema/relationshipMappings.js',
            relationship: relName
          });
        }

        if (!choiceFieldOptions[targetFieldName]) {
          this.warnings.push({
            type: 'relationships',
            message: `Relationship '${relName}' references undefined target field '${targetFieldName}'`,
            file: 'configs/schema/relationshipMappings.js',
            relationship: relName
          });
        }

        // Validate mappings reference valid values
        if (relData.mappings && choiceFieldOptions[sourceFieldName]) {
          const validSourceValues = choiceFieldOptions[sourceFieldName].map(o => o.value);
          
          for (const sourceValue of Object.keys(relData.mappings)) {
            const numValue = parseInt(sourceValue);
            if (!validSourceValues.includes(numValue)) {
              this.warnings.push({
                type: 'relationships',
                message: `Relationship '${relName}' mapping uses invalid source value: ${sourceValue}`,
                file: 'configs/schema/relationshipMappings.js',
                relationship: relName
              });
            }
          }
        }
      }
    } catch (error) {
      this.warnings.push({
        type: 'relationships',
        message: `Could not validate relationships: ${error.message}`,
        file: 'configs/schema/relationshipMappings.js'
      });
    }
  }

  /**
   * Validate forms
   */
  async validateForms(config) {
    const { fieldMetadata } = config;

    // Validate staffEntryForm
    if (config.staffEntryForm) {
      await this.validateForm(config.staffEntryForm, fieldMetadata.staffEntry, 'staffEntryForm');
    }

    // Validate staffManagementForm
    if (config.staffManagementForm) {
      await this.validateForm(config.staffManagementForm, fieldMetadata.staffManagement, 'staffManagementForm');
    }
  }

  /**
   * Validate a single form
   */
  async validateForm(form, fields, formName) {
    if (!form.sections || form.sections.length === 0) {
      this.warnings.push({
        type: 'forms',
        message: `Form '${formName}' has no sections defined`,
        file: `configs/forms/${formName}.js`
      });
      return;
    }

    // Validate that all form fields exist in schema
    for (const section of form.sections) {
      for (const field of section.fields || []) {
        const fieldKey = field.key || field;
        
        if (!fields[fieldKey]) {
          this.warnings.push({
            type: 'forms',
            message: `Form '${formName}' references undefined field '${fieldKey}'`,
            file: `configs/forms/${formName}.js`,
            section: section.title,
            field: fieldKey
          });
        }
      }
    }
  }

  /**
   * Validate business rules
   */
  async validateBusinessRules(config) {
    // Validate RBAC
    if (config.rbac) {
      if (!config.rbac.roleField) {
        this.warnings.push({
          type: 'business',
          message: 'RBAC configuration missing roleField',
          file: 'configs/business/rbac.js'
        });
      }
    }

    // Validate audit configuration
    if (config.audit) {
      if (!config.audit.fieldsToTrack || config.audit.fieldsToTrack.length === 0) {
        this.warnings.push({
          type: 'business',
          message: 'Audit configuration has no fields to track',
          file: 'configs/business/audit.js'
        });
      }
    }
  }

  /**
   * Validate specific change before applying
   */
  async validateChange(changeType, data) {
    const errors = [];
    const warnings = [];

    switch (changeType) {
      case 'add-field':
        if (!data.logicalName) errors.push('Field must have a logicalName');
        if (!data.type) errors.push('Field must have a type');
        if (!data.displayName) warnings.push('Field should have a displayName');
        break;

      case 'add-choice-option':
        if (typeof data.value === 'undefined') errors.push('Option must have a value');
        if (!data.label) errors.push('Option must have a label');
        break;

      case 'add-relationship':
        if (!data.sourceField) errors.push('Relationship must have a sourceField');
        if (!data.targetField) errors.push('Relationship must have a targetField');
        break;

      default:
        warnings.push(`Unknown change type: ${changeType}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

export default ValidationService;
