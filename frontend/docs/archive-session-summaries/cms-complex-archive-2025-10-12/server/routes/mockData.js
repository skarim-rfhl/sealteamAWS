/**
 * @file mockData.js - Mock Data API Routes
 * @purpose REST API for generating and managing mock data
 */

import express from 'express';
import MockDataGenerator from '../services/MockDataGenerator.js';

const router = express.Router();
const mockDataGenerator = new MockDataGenerator();

/**
 * POST /api/mock-data/generate
 * Generate complete mock database
 */
router.post('/generate', async (req, res, next) => {
  try {
    const { recordCount = 50, preserveExisting = false } = req.body;
    
    const result = await mockDataGenerator.generateAll({
      recordCount,
      preserveExisting
    });
    
    res.json({
      success: result.success,
      message: result.message,
      data: result.data || result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/mock-data/regenerate/:entityName
 * Regenerate specific entity
 */
router.post('/regenerate/:entityName', async (req, res, next) => {
  try {
    const { entityName } = req.params;
    const { recordCount = 50 } = req.body;
    
    const result = await mockDataGenerator.regenerateEntity(entityName, recordCount);
    
    res.json({
      success: result.success,
      message: result.message,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/mock-data/validate
 * Validate generated mock data
 */
router.get('/validate', async (req, res, next) => {
  try {
    const result = await mockDataGenerator.validateGeneratedData();
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

export default router;



