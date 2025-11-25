/**
 * Simple Config API - Read and Write JSON configs
 * Much simpler than the complex ConfigWriter
 */

import express from 'express';
import { readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '../../..');

const router = express.Router();

// Get a config file
router.get('/:category/:name', async (req, res) => {
  try {
    const { category, name } = req.params;
    const filePath = join(PROJECT_ROOT, 'configs', category, `${name}.json`);
    
    const content = await readFile(filePath, 'utf-8');
    const data = JSON.parse(content);
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error reading config:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update a config file
router.put('/:category/:name', async (req, res) => {
  try {
    const { category, name } = req.params;
    const filePath = join(PROJECT_ROOT, 'configs', category, `${name}.json`);
    
    // Write the new config
    await writeFile(filePath, JSON.stringify(req.body, null, 2), 'utf-8');
    
    res.json({ success: true, message: 'Config updated successfully' });
  } catch (error) {
    console.error('Error writing config:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;



