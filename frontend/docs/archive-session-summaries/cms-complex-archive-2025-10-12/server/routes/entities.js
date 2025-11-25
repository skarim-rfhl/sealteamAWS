/**
 * Entities API Routes
 * Handles CRUD operations for entities
 */

import express from 'express';
import ConfigService from '../services/ConfigService.js';

const router = express.Router();
const configService = new ConfigService();

// Get all entities, fields, or relationships based on the route
router.get('/', async (req, res) => {
  try {
    const url = req.originalUrl;
    let data;
    
    if (url.includes('/entities')) {
      data = await configService.getAllEntities();
    } else if (url.includes('/fields')) {
      data = await configService.getAllFields();
    } else if (url.includes('/relationships')) {
      data = await configService.getAllRelationshipsForSchema();
    } else {
      data = await configService.getAllEntities();
    }
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('❌ Error fetching data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single entity
router.get('/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const entity = await configService.getEntity(name);
    
    if (!entity) {
      return res.status(404).json({ success: false, error: 'Entity not found' });
    }
    
    res.json({ success: true, data: entity });
  } catch (error) {
    console.error('❌ Error fetching entity:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new entity
router.post('/', async (req, res) => {
  try {
    const entityData = req.body;
    
    // Validate required fields
    if (!entityData.name || !entityData.displayName) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name and displayName are required' 
      });
    }
    
    // For now, just return success - actual file writing would be implemented
    // This would require extending the JavaScriptConfigWriter to handle entities
    res.json({ 
      success: true, 
      message: 'Entity created successfully',
      data: entityData 
    });
  } catch (error) {
    console.error('❌ Error creating entity:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update entity
router.put('/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const entityData = req.body;
    
    // Validate required fields
    if (!entityData.displayName) {
      return res.status(400).json({ 
        success: false, 
        error: 'displayName is required' 
      });
    }
    
    // For now, just return success - actual file writing would be implemented
    res.json({ 
      success: true, 
      message: 'Entity updated successfully',
      data: { ...entityData, name }
    });
  } catch (error) {
    console.error('❌ Error updating entity:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete entity
router.delete('/:name', async (req, res) => {
  try {
    const { name } = req.params;
    
    // For now, just return success - actual file deletion would be implemented
    res.json({ 
      success: true, 
      message: 'Entity deleted successfully' 
    });
  } catch (error) {
    console.error('❌ Error deleting entity:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
