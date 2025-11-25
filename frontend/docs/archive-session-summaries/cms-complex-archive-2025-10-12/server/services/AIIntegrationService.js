/**
 * @file AIIntegrationService.js - AI Integration & Automation Service
 * @purpose Generate AI prompts and analyze impact of schema changes
 * 
 * This service helps developers by:
 * - Generating prompts for AI to regenerate mock data
 * - Analyzing which files need updates after schema changes
 * - Suggesting code changes needed
 * - Creating migration scripts
 */

import { readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..', '..', '..');

class AIIntegrationService {
  constructor() {
    this.projectRoot = PROJECT_ROOT;
  }

  /**
   * Generate AI prompt for schema changes
   */
  async generateSchemaChangePrompt(changes) {
    const { added = [], modified = [], removed = [] } = changes;
    
    let prompt = "# Schema Change Request\n\n";
    prompt += "I've made the following changes to the Dataverse schema configuration:\n\n";
    
    if (added.length > 0) {
      prompt += "## 🆕 Added Fields:\n";
      for (const field of added) {
        prompt += `- **${field.displayName}** (${field.logicalName})\n`;
        prompt += `  - Type: ${field.type}\n`;
        prompt += `  - Required: ${field.required}\n`;
        if (field.options) {
          prompt += `  - Options: ${field.options.length} choices\n`;
        }
        prompt += "\n";
      }
    }
    
    if (modified.length > 0) {
      prompt += "## ✏️ Modified Fields:\n";
      for (const field of modified) {
        prompt += `- **${field.displayName}** (${field.logicalName})\n`;
        prompt += `  - Changes: ${field.changes.join(', ')}\n`;
        prompt += "\n";
      }
    }
    
    if (removed.length > 0) {
      prompt += "## 🗑️ Removed Fields:\n";
      for (const field of removed) {
        prompt += `- **${field.displayName}** (${field.logicalName})\n`;
        prompt += "\n";
      }
    }
    
    prompt += "## 📋 Required Actions:\n\n";
    prompt += "Please:\n";
    prompt += "1. Regenerate mock data in `src/database/` to match the new schema\n";
    prompt += "2. Update any affected components that use these fields\n";
    prompt += "3. Update forms that include these fields\n";
    prompt += "4. Update validation rules if needed\n";
    prompt += "5. Regenerate TypeScript types if applicable\n\n";
    
    prompt += "Use the following command to regenerate mock data:\n";
    prompt += "```bash\n";
    prompt += "npm run cms\n";
    prompt += "# Then navigate to: http://localhost:3002/mock-data\n";
    prompt += "# Click 'Regenerate All Mock Data'\n";
    prompt += "```\n";
    
    return {
      success: true,
      prompt,
      changeCount: added.length + modified.length + removed.length
    };
  }

  /**
   * Analyze impact of schema changes
   */
  async analyzeChangeImpact(schemaChanges) {
    const impact = {
      affectedFiles: [],
      affectedComponents: [],
      affectedForms: [],
      affectedServices: [],
      severity: 'low',
      recommendations: []
    };

    try {
      // Analyze which files use the changed fields
      const { added = [], modified = [], removed = [] } = schemaChanges;
      
      // Check if any required fields were added
      const requiredAdded = added.filter(f => f.required);
      if (requiredAdded.length > 0) {
        impact.severity = 'high';
        impact.recommendations.push('Required fields added - existing records may fail validation');
        impact.recommendations.push('Run data migration to populate default values');
      }
      
      // Check if any fields were removed
      if (removed.length > 0) {
        impact.severity = 'high';
        impact.recommendations.push('Fields removed - components may reference non-existent fields');
        impact.recommendations.push('Search codebase for removed field names');
        impact.affectedFiles.push('src/components/**/*.jsx');
        impact.affectedFiles.push('src/pages/**/*.jsx');
      }
      
      // Check if choice field options changed
      const choiceFieldsModified = modified.filter(f => f.type === 'Choice' && f.changes.includes('options'));
      if (choiceFieldsModified.length > 0) {
        impact.severity = impact.severity === 'high' ? 'high' : 'medium';
        impact.recommendations.push('Choice field options changed - dropdowns may need updates');
        impact.affectedComponents.push('SearchableDropdown', 'Select', 'AutocompleteInput');
      }
      
      // Identify affected forms
      for (const field of [...added, ...modified, ...removed]) {
        if (field.entity === 'staffEntry') {
          impact.affectedForms.push('staffEntryForm');
          impact.affectedFiles.push('configs/forms/staffEntryForm.js');
        } else if (field.entity === 'staffManagement') {
          impact.affectedForms.push('staffManagementForm');
          impact.affectedFiles.push('configs/forms/staffManagementForm.js');
        }
      }
      
      // Identify affected services
      if ([...added, ...modified, ...removed].some(f => f.entity === 'staffEntry')) {
        impact.affectedServices.push('dataService.js');
        impact.affectedFiles.push('src/services/dataService.js');
      }
      
      // Add general recommendations
      impact.recommendations.push('Regenerate mock data to reflect schema changes');
      impact.recommendations.push('Update field mappings in affected components');
      impact.recommendations.push('Run validation tests');
      
      return {
        success: true,
        impact
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate migration script
   */
  async generateMigrationScript(schemaChanges) {
    const { added = [], modified = [], removed = [] } = schemaChanges;
    
    let script = "/**\n";
    script += " * Auto-generated Migration Script\n";
    script += ` * Generated: ${new Date().toISOString()}\n`;
    script += " * \n";
    script += " * This script migrates data to match the new schema.\n";
    script += " */\n\n";
    
    script += "export async function migrate(records) {\n";
    script += "  const migratedRecords = [];\n\n";
    
    script += "  for (const record of records) {\n";
    script += "    const migrated = { ...record };\n\n";
    
    // Add default values for new required fields
    for (const field of added.filter(f => f.required)) {
      script += `    // Added required field: ${field.displayName}\n`;
      script += `    if (!migrated['${field.logicalName}']) {\n`;
      
      if (field.type === 'Text') {
        script += `      migrated['${field.logicalName}'] = '';\n`;
      } else if (field.type === 'Number') {
        script += `      migrated['${field.logicalName}'] = 0;\n`;
      } else if (field.type === 'Choice') {
        script += `      migrated['${field.logicalName}'] = null; // Choose appropriate default\n`;
      } else if (field.type === 'DateTime') {
        script += `      migrated['${field.logicalName}'] = new Date().toISOString();\n`;
      } else {
        script += `      migrated['${field.logicalName}'] = null;\n`;
      }
      
      script += "    }\n\n";
    }
    
    // Remove obsolete fields
    for (const field of removed) {
      script += `    // Removed field: ${field.displayName}\n`;
      script += `    delete migrated['${field.logicalName}'];\n\n`;
    }
    
    script += "    migratedRecords.push(migrated);\n";
    script += "  }\n\n";
    script += "  return migratedRecords;\n";
    script += "}\n";
    
    return {
      success: true,
      script,
      fileName: `migration-${Date.now()}.js`
    };
  }

  /**
   * Generate component update suggestions
   */
  async generateComponentUpdateSuggestions(schemaChanges) {
    const suggestions = [];
    
    const { added = [], modified = [], removed = [] } = schemaChanges;
    
    // Suggest form updates
    if (added.length > 0) {
      suggestions.push({
        type: 'form-update',
        priority: 'high',
        message: 'Add new fields to forms',
        files: ['configs/forms/staffEntryForm.js', 'configs/forms/staffManagementForm.js'],
        action: 'Add new field definitions to the appropriate form sections'
      });
    }
    
    // Suggest component updates
    if (removed.length > 0) {
      suggestions.push({
        type: 'component-cleanup',
        priority: 'high',
        message: 'Remove references to deleted fields',
        files: ['src/components/**/*.jsx', 'src/pages/**/*.jsx'],
        action: 'Search and remove all references to removed fields'
      });
    }
    
    // Suggest validation updates
    if (modified.some(f => f.changes.includes('required'))) {
      suggestions.push({
        type: 'validation-update',
        priority: 'medium',
        message: 'Update validation rules',
        files: ['src/hooks/useFormValidation.js'],
        action: 'Update required field validation logic'
      });
    }
    
    return {
      success: true,
      suggestions,
      totalSuggestions: suggestions.length
    };
  }

  /**
   * Generate AI prompt for mock data regeneration
   */
  generateMockDataPrompt() {
    return {
      success: true,
      prompt: `
# Regenerate Mock Data from Schema

The schema configuration has been updated. Please regenerate the mock data in \`src/database/\` to match the new schema structure.

## Requirements:
1. Read field definitions from \`configs/schema/fields/*.js\`
2. Read choice field options from \`configs/schema/choiceFieldOptions.js\`
3. Read relationship mappings from \`configs/schema/relationshipMappings.js\`
4. Generate realistic mock records that:
   - Use correct field names (logicalName from configs)
   - Use valid choice field values (from choiceFieldOptions)
   - Respect relationships (from relationshipMappings)
   - Include all required fields
   - Match Dataverse data structure exactly

## Output Files:
- \`src/database/entities/staffEntry.json\` (50 records)
- \`src/database/entities/staffManagement.json\` (20 records)
- \`src/database/entities/auditTrail.json\` (25 records)
- \`src/database/choiceFields/*.json\` (extracted from configs)
- \`src/database/relationships/*.json\` (extracted from configs)

## Validation:
- All required fields must have values
- Choice field values must be in the allowed options
- Lookups must reference existing records
- Dates must be in ISO format
`.trim()
    };
  }
}

export default AIIntegrationService;



