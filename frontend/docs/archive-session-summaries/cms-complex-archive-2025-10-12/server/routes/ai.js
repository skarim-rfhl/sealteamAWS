/**
 * @file ai.js - AI Integration API Routes
 * @purpose REST API for AI-assisted development
 */

import express from 'express';
import AIIntegrationService from '../services/AIIntegrationService.js';

const router = express.Router();
const aiService = new AIIntegrationService();

/**
 * POST /api/ai/analyze-impact
 * Analyze impact of schema changes
 */
router.post('/analyze-impact', async (req, res, next) => {
  try {
    const { schemaChanges } = req.body;
    
    const result = await aiService.analyzeChangeImpact(schemaChanges);
    
    res.json({
      success: true,
      data: result.impact
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/ai/generate-prompt
 * Generate AI prompt for schema changes
 */
router.post('/generate-prompt', async (req, res, next) => {
  try {
    const { changes } = req.body;
    
    const result = await aiService.generateSchemaChangePrompt(changes);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/ai/generate-migration
 * Generate migration script
 */
router.post('/generate-migration', async (req, res, next) => {
  try {
    const { schemaChanges } = req.body;
    
    const result = await aiService.generateMigrationScript(schemaChanges);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/ai/generate-suggestions
 * Generate component update suggestions
 */
router.post('/generate-suggestions', async (req, res, next) => {
  try {
    const { schemaChanges } = req.body;
    
    const result = await aiService.generateComponentUpdateSuggestions(schemaChanges);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/ai/mock-data-prompt
 * Get prompt for mock data regeneration
 */
router.get('/mock-data-prompt', async (req, res, next) => {
  try {
    const result = aiService.generateMockDataPrompt();
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

export default router;



