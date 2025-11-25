import express from 'express';
import ConfigService from '../services/ConfigService.js';

const router = express.Router();
const configService = new ConfigService();

// Get all forms
router.get('/', async (req, res) => {
  try {
    const forms = {
      staffEntryForm: await configService.readConfigFile('configs/forms/staffEntryForm.js'),
      staffManagementForm: await configService.readConfigFile('configs/forms/staffManagementForm.js')
    };
    res.json(forms);
  } catch (error) {
    console.error('Error fetching forms:', error);
    res.status(500).json({ message: 'Failed to fetch forms', error: error.message });
  }
});

// Get specific form
router.get('/:formName', async (req, res) => {
  try {
    const { formName } = req.params;
    const form = await configService.readConfigFile(`configs/forms/${formName}.js`);
    res.json(form);
  } catch (error) {
    console.error(`Error fetching form ${req.params.formName}:`, error);
    res.status(500).json({ message: `Failed to fetch form ${req.params.formName}`, error: error.message });
  }
});

// Update specific form
router.put('/:formName', async (req, res) => {
  try {
    const { formName } = req.params;
    const data = req.body;
    
    await configService.writeConfigFile(`configs/forms/${formName}.js`, data);
    res.json({ message: `Form ${formName} updated successfully` });
  } catch (error) {
    console.error(`Error updating form ${req.params.formName}:`, error);
    res.status(500).json({ message: `Failed to update form ${req.params.formName}`, error: error.message });
  }
});

// Update all forms
router.put('/', async (req, res) => {
  try {
    const data = req.body;
    
    for (const [formName, formData] of Object.entries(data)) {
      await configService.writeConfigFile(`configs/forms/${formName}.js`, formData);
    }
    
    res.json({ message: 'All forms updated successfully' });
  } catch (error) {
    console.error('Error updating forms:', error);
    res.status(500).json({ message: 'Failed to update forms', error: error.message });
  }
});

export default router;



