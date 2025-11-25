import express from 'express';
import ConfigService from '../services/ConfigService.js';

const router = express.Router();
const configService = new ConfigService();

// Get all business configurations
router.get('/', async (req, res) => {
  try {
    const businessConfigs = {
      rbac: await configService.readConfigFile('configs/business/rbac.js'),
      audit: await configService.readConfigFile('configs/business/audit.js'),
      autoPopulate: await configService.readConfigFile('configs/business/autoPopulate.js'),
      dateFiltering: await configService.readConfigFile('configs/business/dateFiltering.js'),
      features: await configService.readConfigFile('configs/business/features.js')
    };
    res.json(businessConfigs);
  } catch (error) {
    console.error('Error fetching business configurations:', error);
    res.status(500).json({ message: 'Failed to fetch business configurations', error: error.message });
  }
});

// Get specific business configuration
router.get('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    let config;
    
    switch (type) {
      case 'rbac':
        config = await configService.readConfigFile('configs/business/rbac.js');
        break;
      case 'audit':
        config = await configService.readConfigFile('configs/business/audit.js');
        break;
      case 'autoPopulate':
        config = await configService.readConfigFile('configs/business/autoPopulate.js');
        break;
      case 'dateFiltering':
        config = await configService.readConfigFile('configs/business/dateFiltering.js');
        break;
      case 'features':
        config = await configService.readConfigFile('configs/business/features.js');
        break;
      default:
        return res.status(400).json({ message: 'Invalid business configuration type' });
    }
    
    res.json(config);
  } catch (error) {
    console.error(`Error fetching ${req.params.type} configuration:`, error);
    res.status(500).json({ message: `Failed to fetch ${req.params.type} configuration`, error: error.message });
  }
});

// Update specific business configuration
router.put('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const data = req.body;
    
    switch (type) {
      case 'rbac':
        await configService.writeConfigFile('configs/business/rbac.js', data);
        break;
      case 'audit':
        await configService.writeConfigFile('configs/business/audit.js', data);
        break;
      case 'autoPopulate':
        await configService.writeConfigFile('configs/business/autoPopulate.js', data);
        break;
      case 'dateFiltering':
        await configService.writeConfigFile('configs/business/dateFiltering.js', data);
        break;
      case 'features':
        await configService.writeConfigFile('configs/business/features.js', data);
        break;
      default:
        return res.status(400).json({ message: 'Invalid business configuration type' });
    }
    
    res.json({ message: `${type} configuration updated successfully` });
  } catch (error) {
    console.error(`Error updating ${req.params.type} configuration:`, error);
    res.status(500).json({ message: `Failed to update ${req.params.type} configuration`, error: error.message });
  }
});

export default router;



