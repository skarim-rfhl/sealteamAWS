/**
 * @file exportImport.js - Export/Import API Routes
 * @purpose REST API for advanced export/import operations
 */

import express from 'express';
import multer from 'multer';
import { join } from 'path';
import ExportImportService from '../services/ExportImportService.js';

const router = express.Router();
const exportImportService = new ExportImportService();

// Configure multer for file uploads
const upload = multer({
  dest: join(process.cwd(), 'uploads'),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.json', '.yaml', '.yml', '.csv'];
    const ext = require('path').extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${ext} not allowed`), false);
    }
  }
});

/**
 * GET /api/export-import/formats
 * Get available export/import formats
 */
router.get('/formats', async (req, res, next) => {
  try {
    const formats = exportImportService.getAvailableFormats();
    res.json({
      success: true,
      data: formats
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/export-import/export
 * Export configurations
 */
router.get('/export', async (req, res, next) => {
  try {
    const { format = 'json', categories, fileName } = req.query;
    
    let result;
    if (categories) {
      const categoryList = categories.split(',');
      result = await exportImportService.exportSelective(categoryList, format, {
        fileName,
        saveToFile: true
      });
    } else {
      result = await exportImportService.exportAll(format, {
        fileName,
        saveToFile: true
      });
    }

    if (result.success && result.filePath) {
      res.download(result.filePath, fileName || `export-${Date.now()}.${format === 'json' ? 'json' : format}`);
    } else {
      res.json({
        success: true,
        data: result.content
      });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/export-import/import
 * Import configurations from file
 */
router.post('/import', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const { format = 'json', options } = req.body;
    const filePath = req.file.path;
    
    const result = await exportImportService.importConfiguration(filePath, format, {
      ...JSON.parse(options || '{}'),
      overwrite: true
    });

    res.json({
      success: true,
      message: result.message,
      data: result.results
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/export-import/backup
 * Create a backup
 */
router.post('/backup', async (req, res, next) => {
  try {
    const { name } = req.body;
    const result = await exportImportService.createBackup(name);
    
    res.json({
      success: true,
      message: `Backup '${result.backupName}' created successfully`,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/export-import/backups
 * List all backups
 */
router.get('/backups', async (req, res, next) => {
  try {
    const backups = await exportImportService.listBackups();
    
    res.json({
      success: true,
      data: backups
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/export-import/restore/:backupName
 * Restore from backup
 */
router.post('/restore/:backupName', async (req, res, next) => {
  try {
    const { backupName } = req.params;
    const { confirm } = req.body;
    
    if (!confirm) {
      return res.status(400).json({
        success: false,
        error: 'Restore operation requires confirmation'
      });
    }

    const result = await exportImportService.restoreFromBackup(backupName, {
      overwrite: true
    });
    
    res.json({
      success: true,
      message: `Successfully restored from backup '${backupName}'`,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/export-import/backup/:backupName
 * Get backup details
 */
router.get('/backup/:backupName', async (req, res, next) => {
  try {
    const { backupName } = req.params;
    const backups = await exportImportService.listBackups();
    const backup = backups.find(b => b.name === backupName);
    
    if (!backup) {
      return res.status(404).json({
        success: false,
        error: 'Backup not found'
      });
    }

    res.json({
      success: true,
      data: backup
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/export-import/backup/:backupName
 * Delete a backup
 */
router.delete('/backup/:backupName', async (req, res, next) => {
  try {
    const { backupName } = req.params;
    const fs = require('fs').promises;
    const path = require('path');
    
    const backupPath = path.join(process.cwd(), 'backups', backupName);
    
    try {
      await fs.rmdir(backupPath, { recursive: true });
      res.json({
        success: true,
        message: `Backup '${backupName}' deleted successfully`
      });
    } catch (error) {
      if (error.code === 'ENOENT') {
        return res.status(404).json({
          success: false,
          error: 'Backup not found'
        });
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/export-import/export/dataverse
 * Export as Dataverse schema
 */
router.get('/export/dataverse', async (req, res, next) => {
  try {
    const { fileName } = req.query;
    const result = await exportImportService.exportAsDataverse({}, {
      fileName,
      saveToFile: true
    });

    if (result.success && result.filePath) {
      res.download(result.filePath, fileName || `dataverse-schema-${Date.now()}.json`);
    } else {
      res.json({
        success: true,
        data: result.content
      });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/export-import/validate
 * Validate import file
 */
router.post('/validate', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const { format = 'json' } = req.body;
    const filePath = req.file.path;
    
    // Try to parse the file to validate its structure
    let isValid = false;
    let errors = [];
    let data = null;

    try {
      data = await exportImportService.importFromJSON(filePath);
      isValid = true;
    } catch (error) {
      errors.push(error.message);
    }

    // Clean up uploaded file
    const fs = require('fs').promises;
    await fs.unlink(filePath);

    res.json({
      success: true,
      data: {
        isValid,
        errors,
        fileSize: req.file.size,
        fileName: req.file.originalname,
        format
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/export-import/preview
 * Preview export data without saving
 */
router.get('/preview', async (req, res, next) => {
  try {
    const { format = 'json', categories } = req.query;
    
    let data;
    if (categories) {
      const categoryList = categories.split(',');
      data = await exportImportService.collectSelectiveConfigurations(categoryList);
    } else {
      data = await exportImportService.collectAllConfigurations();
    }

    let preview;
    switch (format) {
      case 'json':
        preview = JSON.stringify(data, null, 2);
        break;
      case 'dataverse':
        const result = await exportImportService.exportAsDataverse(data);
        preview = result.content;
        break;
      default:
        preview = JSON.stringify(data, null, 2);
    }

    res.json({
      success: true,
      data: {
        preview,
        format,
        size: preview.length,
        categories: Object.keys(data)
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;



