/**
 * @file validation.js - Validation API Routes
 * @purpose REST API for configuration validation
 */

import express from 'express';
import ValidationService from '../services/ValidationService.js';

const router = express.Router();
const validationService = new ValidationService();

/**
 * GET /api/validation/validate-all
 * Validate complete configuration
 */
router.get('/validate-all', async (req, res, next) => {
  try {
    const result = await validationService.validateConfiguration();
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/validation/validate-change
 * Validate a specific change before applying
 */
router.post('/validate-change', async (req, res, next) => {
  try {
    const { changeType, data } = req.body;
    
    const result = await validationService.validateChange(changeType, data);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

export default router;



