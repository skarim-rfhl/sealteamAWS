/**
 * @file dataverseSchema.js - Dataverse Schema API Routes
 * @purpose REST API for Dataverse schema operations
 */

import express from 'express';
import { join } from 'path';
import DataverseSchemaService from '../services/DataverseSchemaService.js';

const router = express.Router();
const schemaService = new DataverseSchemaService();

/**
 * GET /api/dataverse-schema/generate
 * Generate complete Dataverse schema
 */
router.get('/generate', async (req, res, next) => {
  try {
    const result = await schemaService.generateCompleteSchema();
    
    res.json({
      success: result.success,
      data: result.schema,
      stats: result.stats
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/dataverse-schema/export
 * Export schema to downloadable file
 */
router.get('/export', async (req, res, next) => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `rfhl-portal-schema-${timestamp}.json`;
    const filePath = join(process.cwd(), 'exports', fileName);
    
    const result = await schemaService.exportToFile(filePath);
    
    res.download(filePath, fileName);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/dataverse-schema/import
 * Import schema from Dataverse
 */
router.post('/import', async (req, res, next) => {
  try {
    const { connectionConfig } = req.body;
    
    const result = await schemaService.importFromDataverse(connectionConfig);
    
    res.json({
      success: result.success,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/dataverse-schema/compare
 * Compare local schema with Dataverse
 */
router.post('/compare', async (req, res, next) => {
  try {
    const { dataverseSchema } = req.body;
    
    const result = await schemaService.compareSchemas(dataverseSchema);
    
    res.json({
      success: result.success,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

export default router;



