/**
 * @file relationships.js - Relationships API Routes
 * @purpose REST API for managing relationship configurations
 */

import express from 'express';
import ConfigService from '../services/configService.js';

const router = express.Router();
const configService = new ConfigService();

/**
 * GET /api/relationships
 * Get all relationships
 */
router.get('/', async (req, res, next) => {
  try {
    const relationships = await configService.getAllRelationships();
    res.json({
      success: true,
      data: relationships,
      count: Object.keys(relationships).length
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/relationships/:relationshipName
 * Get a specific relationship
 */
router.get('/:relationshipName', async (req, res, next) => {
  try {
    const { relationshipName } = req.params;
    const data = await configService.readConfig(`src/database/relationships/${relationshipName}.json`);
    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/relationships/:relationshipName
 * Update a relationship
 */
router.put('/:relationshipName', async (req, res, next) => {
  try {
    const { relationshipName } = req.params;
    const data = req.body;
    
    // Validate data structure
    if (!data.name || !data.parentField || !data.childField || !data.mappings) {
      return res.status(400).json({
        success: false,
        error: 'Invalid data structure. Required: name, parentField, childField, mappings'
      });
    }

    const result = await configService.updateRelationship(relationshipName, data);
    
    res.json({
      success: true,
      message: `Relationship '${relationshipName}' updated successfully`,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/relationships/:relationshipName/mappings
 * Update mappings for a relationship
 */
router.put('/:relationshipName/mappings', async (req, res, next) => {
  try {
    const { relationshipName } = req.params;
    const { mappings } = req.body;
    
    if (!mappings || typeof mappings !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Invalid mappings structure'
      });
    }

    // Read current data
    const data = await configService.readConfig(`src/database/relationships/${relationshipName}.json`);
    
    // Update mappings
    data.mappings = mappings;
    
    // Save
    await configService.updateRelationship(relationshipName, data);
    
    res.json({
      success: true,
      message: 'Mappings updated successfully',
      data: { mappings }
    });
  } catch (error) {
    next(error);
  }
});

export default router;

