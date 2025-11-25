import express from 'express';
import ConfigService from '../services/ConfigService.js';

const router = express.Router();
const configService = new ConfigService();

// Get all schema types
router.get('/', async (req, res) => {
  try {
    const schemas = {
      tables: await configService.loadConfigFile('configs/schema/tables.js'),
      fields: await configService.loadConfigFile('configs/schema/fields'),
      relationships: await configService.loadConfigFile('configs/schema/relationships.js')
    };
    res.json(schemas);
  } catch (error) {
    console.error('Error fetching schemas:', error);
    res.status(500).json({ message: 'Failed to fetch schemas', error: error.message });
  }
});

// Get specific schema type
router.get('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    let schema;
    
    switch (type) {
      case 'tables':
        schema = await configService.loadConfigFile('configs/schema/tables.js');
        break;
      case 'fields':
        // For fields, we need to read all field files
        const fieldFiles = ['staffEntry', 'staffManagement', 'auditTrail'];
        schema = {};
        for (const file of fieldFiles) {
          try {
            schema[file] = await configService.loadConfigFile(`configs/schema/fields/${file}.js`);
          } catch (error) {
            console.warn(`Could not read ${file} fields:`, error.message);
            schema[file] = {};
          }
        }
        break;
      case 'relationships':
        schema = await configService.loadConfigFile('configs/schema/relationships.js');
        break;
      default:
        return res.status(400).json({ message: 'Invalid schema type' });
    }
    
    res.json(schema);
  } catch (error) {
    console.error(`Error fetching ${req.params.type} schema:`, error);
    res.status(500).json({ message: `Failed to fetch ${req.params.type} schema`, error: error.message });
  }
});

// Update specific schema type
router.put('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const data = req.body;
    
    switch (type) {
      case 'tables':
        await configService.writeConfigFile('configs/schema/tables.js', data);
        break;
      case 'relationships':
        await configService.writeConfigFile('configs/schema/relationships.js', data);
        break;
      case 'fields':
        // For fields, update individual field files
        if (data.staffEntry) {
          await configService.writeConfigFile('configs/schema/fields/staffEntry.js', data.staffEntry);
        }
        if (data.staffManagement) {
          await configService.writeConfigFile('configs/schema/fields/staffManagement.js', data.staffManagement);
        }
        if (data.auditTrail) {
          await configService.writeConfigFile('configs/schema/fields/auditTrail.js', data.auditTrail);
        }
        break;
      default:
        return res.status(400).json({ message: 'Invalid schema type' });
    }
    
    res.json({ message: `${type} schema updated successfully` });
  } catch (error) {
    console.error(`Error updating ${req.params.type} schema:`, error);
    res.status(500).json({ message: `Failed to update ${req.params.type} schema`, error: error.message });
  }
});

// Validate schema
router.post('/validate', async (req, res) => {
  try {
    const { schemaType, data } = req.body;
    
    // Basic validation logic
    const errors = [];
    
    if (!data || typeof data !== 'object') {
      errors.push('Schema data must be an object');
    }
    
    // Add more specific validation based on schema type
    if (schemaType === 'tables') {
      // Validate table structure
      Object.entries(data).forEach(([tableName, tableData]) => {
        if (!tableData.fields || typeof tableData.fields !== 'object') {
          errors.push(`Table ${tableName} must have a fields object`);
        }
      });
    }
    
    if (errors.length > 0) {
      return res.status(400).json({ 
        message: 'Schema validation failed', 
        errors 
      });
    }
    
    res.json({ message: 'Schema is valid' });
  } catch (error) {
    console.error('Error validating schema:', error);
    res.status(500).json({ message: 'Failed to validate schema', error: error.message });
  }
});

export default router;

