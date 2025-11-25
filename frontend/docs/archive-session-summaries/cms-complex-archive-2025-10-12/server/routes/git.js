/**
 * @file git.js - Git Integration API Routes
 * @purpose REST API for Git operations and version control
 */

import express from 'express';
import GitService from '../services/GitService.js';

const router = express.Router();
const gitService = new GitService();

/**
 * GET /api/git/status
 * Get repository status
 */
router.get('/status', async (req, res, next) => {
  try {
    const status = await gitService.getStatus();
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/git/info
 * Get comprehensive repository information
 */
router.get('/info', async (req, res, next) => {
  try {
    const info = await gitService.getRepositoryInfo();
    res.json({
      success: true,
      data: info
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/git/history
 * Get commit history
 */
router.get('/history', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const history = await gitService.getCommitHistory(limit);
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/git/branches
 * Get all branches
 */
router.get('/branches', async (req, res, next) => {
  try {
    const branches = await gitService.getBranches();
    res.json({
      success: true,
      data: branches
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/git/branch/current
 * Get current branch
 */
router.get('/branch/current', async (req, res, next) => {
  try {
    const branch = await gitService.getCurrentBranch();
    res.json({
      success: true,
      data: branch
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/git/branch
 * Create a new branch
 */
router.post('/branch', async (req, res, next) => {
  try {
    const { branchName } = req.body;
    
    if (!branchName) {
      return res.status(400).json({
        success: false,
        error: 'Branch name is required'
      });
    }

    const result = await gitService.createBranch(branchName);
    
    res.json({
      success: result.success,
      message: result.success ? `Branch '${branchName}' created successfully` : result.error,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/git/branch/switch
 * Switch to a branch
 */
router.put('/branch/switch', async (req, res, next) => {
  try {
    const { branchName } = req.body;
    
    if (!branchName) {
      return res.status(400).json({
        success: false,
        error: 'Branch name is required'
      });
    }

    const result = await gitService.switchBranch(branchName);
    
    res.json({
      success: result.success,
      message: result.success ? `Switched to branch '${branchName}'` : result.error,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/git/stage
 * Stage changes
 */
router.post('/stage', async (req, res, next) => {
  try {
    const { files } = req.body;
    const result = await gitService.stageChanges(files);
    
    res.json({
      success: result.success,
      message: result.success ? 'Changes staged successfully' : result.error,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/git/commit
 * Commit changes
 */
router.post('/commit', async (req, res, next) => {
  try {
    const { message, files } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Commit message is required'
      });
    }

    const result = await gitService.commitChanges(message, files);
    
    res.json({
      success: result.success,
      message: result.success ? 'Changes committed successfully' : result.error,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/git/diff/:filePath
 * Get diff for a specific file
 */
router.get('/diff/*', async (req, res, next) => {
  try {
    const filePath = req.params[0]; // Use [0] to capture the full path including slashes
    const diff = await gitService.getDiff(filePath);
    
    res.json({
      success: true,
      data: {
        filePath,
        diff: diff.output
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/git/diff/staged
 * Get staged diff
 */
router.get('/diff/staged', async (req, res, next) => {
  try {
    const diff = await gitService.getStagedDiff();
    
    res.json({
      success: true,
      data: {
        diff: diff.output
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/git/reset
 * Reset changes
 */
router.post('/reset', async (req, res, next) => {
  try {
    const { files } = req.body;
    const result = await gitService.resetChanges(files);
    
    res.json({
      success: result.success,
      message: result.success ? 'Changes reset successfully' : result.error,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/git/discard
 * Discard changes
 */
router.post('/discard', async (req, res, next) => {
  try {
    const { files } = req.body;
    const result = await gitService.discardChanges(files);
    
    res.json({
      success: result.success,
      message: result.success ? 'Changes discarded successfully' : result.error,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/git/backup
 * Create a backup branch
 */
router.post('/backup', async (req, res, next) => {
  try {
    const { backupName } = req.body;
    const result = await gitService.createBackupBranch(backupName);
    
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
 * GET /api/git/file-history/:filePath
 * Get history for a specific file
 */
router.get('/file-history/*', async (req, res, next) => {
  try {
    const filePath = req.params[0];
    const limit = parseInt(req.query.limit) || 10;
    const history = await gitService.getFileHistory(filePath, limit);
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/git/clean
 * Check if repository is clean
 */
router.get('/clean', async (req, res, next) => {
  try {
    const isClean = await gitService.isRepositoryClean();
    
    res.json({
      success: true,
      data: {
        isClean,
        message: isClean ? 'Repository is clean' : 'Repository has uncommitted changes'
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;



