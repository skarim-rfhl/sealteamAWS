/**
 * Test Generator API Routes
 * Auto-generate tests for schema changes
 */

import express from 'express';
import TestGenerator from '../services/TestGenerator.js';

const router = express.Router();
const testGenerator = new TestGenerator();

// Initialize test generation system
router.post('/initialize', async (req, res) => {
  try {
    const result = await testGenerator.initialize();
    res.json(result);
  } catch (error) {
    console.error('❌ Error initializing test generator:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate tests for an entity
router.post('/entity', async (req, res) => {
  try {
    const entityConfig = req.body;
    
    if (!entityConfig.name) {
      return res.status(400).json({ 
        success: false, 
        error: 'Entity name is required' 
      });
    }
    
    const result = await testGenerator.generateEntityTests(entityConfig);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error generating entity tests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate tests for a field
router.post('/field', async (req, res) => {
  try {
    const { entityName, fieldConfig } = req.body;
    
    if (!entityName || !fieldConfig) {
      return res.status(400).json({ 
        success: false, 
        error: 'entityName and fieldConfig are required' 
      });
    }
    
    const result = await testGenerator.generateFieldTests(entityName, fieldConfig);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error generating field tests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate tests for a relationship
router.post('/relationship', async (req, res) => {
  try {
    const relationshipConfig = req.body;
    
    if (!relationshipConfig.name || !relationshipConfig.from || !relationshipConfig.to) {
      return res.status(400).json({ 
        success: false, 
        error: 'Relationship name, from, and to are required' 
      });
    }
    
    const result = await testGenerator.generateRelationshipTests(relationshipConfig);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error generating relationship tests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate integration tests
router.post('/integration', async (req, res) => {
  try {
    const schemaConfig = req.body;
    const result = await testGenerator.generateIntegrationTests(schemaConfig);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error generating integration tests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// List generated tests
router.get('/list', async (req, res) => {
  try {
    const result = await testGenerator.listGeneratedTests();
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('❌ Error listing tests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;



