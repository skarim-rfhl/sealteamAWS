import express from 'express';
import ConfigService from '../services/ConfigService.js';

const router = express.Router();
const configService = new ConfigService();

// Get all visual configurations
router.get('/', async (req, res) => {
  try {
    const visualConfigs = {
      colors: await configService.readConfigFile('configs/visual/colors.js'),
      branding: await configService.readConfigFile('configs/visual/branding.js'),
      kpi: await configService.readConfigFile('configs/visual/kpi.js'),
      chartDefaults: await configService.readConfigFile('configs/visual/chartDefaults.js'),
      messages: await configService.readConfigFile('configs/visual/messages.js'),
      pagination: await configService.readConfigFile('configs/visual/pagination.js')
    };
    res.json(visualConfigs);
  } catch (error) {
    console.error('Error fetching visual configurations:', error);
    res.status(500).json({ message: 'Failed to fetch visual configurations', error: error.message });
  }
});

// Get specific visual configuration
router.get('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    let config;
    
    switch (type) {
      case 'colors':
        config = await configService.readConfigFile('configs/visual/colors.js');
        break;
      case 'branding':
        config = await configService.readConfigFile('configs/visual/branding.js');
        break;
      case 'kpi':
        config = await configService.readConfigFile('configs/visual/kpi.js');
        break;
      case 'chartDefaults':
        config = await configService.readConfigFile('configs/visual/chartDefaults.js');
        break;
      case 'messages':
        config = await configService.readConfigFile('configs/visual/messages.js');
        break;
      case 'pagination':
        config = await configService.readConfigFile('configs/visual/pagination.js');
        break;
      default:
        return res.status(400).json({ message: 'Invalid visual configuration type' });
    }
    
    res.json(config);
  } catch (error) {
    console.error(`Error fetching ${req.params.type} configuration:`, error);
    res.status(500).json({ message: `Failed to fetch ${req.params.type} configuration`, error: error.message });
  }
});

// Update specific visual configuration
router.put('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const data = req.body;
    
    switch (type) {
      case 'colors':
        await configService.writeConfigFile('configs/visual/colors.js', data);
        break;
      case 'branding':
        await configService.writeConfigFile('configs/visual/branding.js', data);
        break;
      case 'kpi':
        await configService.writeConfigFile('configs/visual/kpi.js', data);
        break;
      case 'chartDefaults':
        await configService.writeConfigFile('configs/visual/chartDefaults.js', data);
        break;
      case 'messages':
        await configService.writeConfigFile('configs/visual/messages.js', data);
        break;
      case 'pagination':
        await configService.writeConfigFile('configs/visual/pagination.js', data);
        break;
      default:
        return res.status(400).json({ message: 'Invalid visual configuration type' });
    }
    
    res.json({ message: `${type} configuration updated successfully` });
  } catch (error) {
    console.error(`Error updating ${req.params.type} configuration:`, error);
    res.status(500).json({ message: `Failed to update ${req.params.type} configuration`, error: error.message });
  }
});

export default router;



