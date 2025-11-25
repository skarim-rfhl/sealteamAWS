/**
 * Migration API Routes
 * Handles safe schema migrations with backup and rollback
 */

import express from 'express';
import MigrationManager from '../services/MigrationManager.js';

const router = express.Router();
const migrationManager = new MigrationManager();

// Initialize migration system
router.post('/initialize', async (req, res) => {
  try {
    const result = await migrationManager.initialize();
    res.json(result);
  } catch (error) {
    console.error('❌ Error initializing migration system:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create snapshot
router.post('/snapshots', async (req, res) => {
  try {
    const { description } = req.body;
    const result = await migrationManager.createSnapshot(description);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error creating snapshot:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// List snapshots
router.get('/snapshots', async (req, res) => {
  try {
    const result = await migrationManager.listSnapshots();
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error listing snapshots:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Rollback to snapshot
router.post('/snapshots/:snapshotId/rollback', async (req, res) => {
  try {
    const { snapshotId } = req.params;
    const result = await migrationManager.rollbackToSnapshot(snapshotId);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error rolling back:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Compare snapshots
router.get('/snapshots/:snapshotId1/compare/:snapshotId2', async (req, res) => {
  try {
    const { snapshotId1, snapshotId2 } = req.params;
    const result = await migrationManager.compareSnapshots(snapshotId1, snapshotId2);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error comparing snapshots:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Validate schema change
router.post('/validate', async (req, res) => {
  try {
    const { changeType, data } = req.body;
    
    if (!changeType || !data) {
      return res.status(400).json({ 
        success: false, 
        error: 'changeType and data are required' 
      });
    }
    
    const result = await migrationManager.validateSchemaChange(changeType, data);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error validating schema change:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Cleanup old snapshots
router.post('/snapshots/cleanup', async (req, res) => {
  try {
    const { keepCount = 10 } = req.body;
    const result = await migrationManager.cleanupOldSnapshots(keepCount);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error cleaning up snapshots:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;



