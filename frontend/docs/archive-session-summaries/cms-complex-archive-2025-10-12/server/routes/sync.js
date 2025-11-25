/**
 * @file sync.js - Synchronization API Routes
 * @purpose REST API for config synchronization operations
 */

import express from 'express';
import SyncEngine from '../services/SyncEngine.js';

const router = express.Router();
const syncEngine = new SyncEngine();

// Start watching on server startup
syncEngine.startWatching();

/**
 * GET /api/sync/status
 * Get sync engine status
 */
router.get('/status', async (req, res, next) => {
  try {
    const status = syncEngine.getStatus();
    
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/sync/force
 * Force immediate synchronization
 */
router.post('/force', async (req, res, next) => {
  try {
    await syncEngine.forceSync();
    
    res.json({
      success: true,
      message: 'Mock data regenerated successfully'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/sync/history
 * Get change history
 */
router.get('/history', async (req, res, next) => {
  try {
    const history = syncEngine.getChangeHistory();
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/sync/start
 * Start watching for changes
 */
router.post('/start', async (req, res, next) => {
  try {
    syncEngine.startWatching();
    
    res.json({
      success: true,
      message: 'Sync engine started'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/sync/stop
 * Stop watching for changes
 */
router.post('/stop', async (req, res, next) => {
  try {
    await syncEngine.stopWatching();
    
    res.json({
      success: true,
      message: 'Sync engine stopped'
    });
  } catch (error) {
    next(error);
  }
});

export default router;



