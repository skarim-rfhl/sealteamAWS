/**
 * @file choiceFields.js - Choice Fields API Routes
 * @purpose REST API for managing choice field configurations
 */

import express from 'express';
import ConfigService from '../services/ConfigService.js';

const router = express.Router();
const configService = new ConfigService();

/**
 * GET /api/choice-fields
 * Get all choice fields
 */
router.get('/', async (req, res, next) => {
  try {
    const choiceFields = await configService.getAllChoiceFields();
    res.json({
      success: true,
      data: choiceFields,
      count: Object.keys(choiceFields).length
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/choice-fields/:fieldName
 * Get a specific choice field
 */
router.get('/:fieldName', async (req, res, next) => {
  try {
    const { fieldName } = req.params;
    const data = await configService.readConfig(`src/database/choiceFields/${fieldName}.json`);
    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/choice-fields/:fieldName
 * Update a choice field
 */
router.put('/:fieldName', async (req, res, next) => {
  try {
    const { fieldName } = req.params;
    const data = req.body;
    
    // Validate data structure
    if (!data.fieldName || !data.displayName || !Array.isArray(data.options)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid data structure. Required: fieldName, displayName, options[]'
      });
    }

    const result = await configService.updateChoiceField(fieldName, data);
    
    res.json({
      success: true,
      message: `Choice field '${fieldName}' updated successfully`,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/choice-fields/:fieldName/options
 * Add a new option to a choice field
 */
router.post('/:fieldName/options', async (req, res, next) => {
  try {
    const { fieldName } = req.params;
    const newOption = req.body;
    
    // Validate option structure
    if (!newOption.value || !newOption.label) {
      return res.status(400).json({
        success: false,
        error: 'Invalid option structure. Required: value, label'
      });
    }

    // Read current data
    const data = await configService.readConfig(`src/database/choiceFields/${fieldName}.json`);
    
    // Check for duplicate value
    if (data.options.some(opt => opt.value === newOption.value)) {
      return res.status(400).json({
        success: false,
        error: `Option with value ${newOption.value} already exists`
      });
    }

    // Add new option
    data.options.push(newOption);
    
    // Save
    await configService.updateChoiceField(fieldName, data);
    
    res.json({
      success: true,
      message: 'Option added successfully',
      data: newOption
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/choice-fields/:fieldName/options/:value
 * Delete an option from a choice field
 */
router.delete('/:fieldName/options/:value', async (req, res, next) => {
  try {
    const { fieldName, value } = req.params;
    
    // Read current data
    const data = await configService.readConfig(`src/database/choiceFields/${fieldName}.json`);
    
    // Find and remove option
    const initialLength = data.options.length;
    data.options = data.options.filter(opt => opt.value.toString() !== value);
    
    if (data.options.length === initialLength) {
      return res.status(404).json({
        success: false,
        error: `Option with value ${value} not found`
      });
    }

    // Save
    await configService.updateChoiceField(fieldName, data);
    
    res.json({
      success: true,
      message: 'Option deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;

