/**
 * Config Writer API Routes
 * Handles writing back to JavaScript config files
 */

import express from 'express';
import JavaScriptConfigWriter from '../services/JavaScriptConfigWriter.js';

const router = express.Router();
const configWriter = new JavaScriptConfigWriter();

// Write choice field options
router.put('/choice-fields/:fieldName', async (req, res) => {
  try {
    const { fieldName } = req.params;
    const { options } = req.body;
    
    if (!options || !Array.isArray(options)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Options array is required' 
      });
    }
    
    const result = await configWriter.writeChoiceFieldOptions(fieldName, options);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error in choice fields PUT:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Write relationship mappings
router.put('/relationships', async (req, res) => {
  try {
    const { relationships } = req.body;
    
    if (!relationships || !Array.isArray(relationships)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Relationships array is required' 
      });
    }
    
    const result = await configWriter.writeRelationshipMappings(relationships);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error in relationships PUT:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Write field configuration
router.put('/fields/:tableName/:fieldName', async (req, res) => {
  try {
    const { tableName, fieldName } = req.params;
    const fieldConfig = req.body;
    
    if (!fieldConfig) {
      return res.status(400).json({ 
        success: false, 
        error: 'Field configuration is required' 
      });
    }
    
    const result = await configWriter.writeFieldConfig(tableName, fieldName, fieldConfig);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error in field config PUT:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Create new field
router.post('/fields/:tableName', async (req, res) => {
  try {
    const { tableName } = req.params;
    const { fieldName, fieldConfig } = req.body;
    
    if (!fieldName || !fieldConfig) {
      return res.status(400).json({ 
        success: false, 
        error: 'Field name and configuration are required' 
      });
    }
    
    const result = await configWriter.writeFieldConfig(tableName, fieldName, fieldConfig);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error in field creation POST:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// List backups for a file
router.get('/backups/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params;
    
    // Reconstruct the full file path
    const filePath = `/configs/schema/fields/${fileName}`;
    const result = await configWriter.listBackups(filePath);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error listing backups:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Restore from backup
router.post('/backups/:fileName/restore', async (req, res) => {
  try {
    const { fileName } = req.params;
    
    // Reconstruct the full file path
    const filePath = `/configs/schema/fields/${fileName}`;
    const result = await configWriter.restoreFromBackup(filePath);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error restoring backup:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;


