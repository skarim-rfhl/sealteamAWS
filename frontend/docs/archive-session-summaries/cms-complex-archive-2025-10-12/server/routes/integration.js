import express from 'express';
import ConfigService from '../services/ConfigService.js';

const router = express.Router();
const configService = new ConfigService();

// Get all integration configurations
router.get('/', async (req, res) => {
  try {
    const integrations = {
      powerApps: await configService.readConfigFile('configs/integration/powerApps.js'),
      routes: await configService.readConfigFile('configs/integration/routes.js'),
      environment: await configService.readConfigFile('configs/core/environment.js')
    };
    res.json(integrations);
  } catch (error) {
    console.error('Error fetching integration configurations:', error);
    res.status(500).json({ message: 'Failed to fetch integration configurations', error: error.message });
  }
});

// Get specific integration configuration
router.get('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    let config;
    
    switch (type) {
      case 'powerApps':
        config = await configService.readConfigFile('configs/integration/powerApps.js');
        break;
      case 'routes':
        config = await configService.readConfigFile('configs/integration/routes.js');
        break;
      case 'environment':
        config = await configService.readConfigFile('configs/core/environment.js');
        break;
      default:
        return res.status(400).json({ message: 'Invalid integration configuration type' });
    }
    
    res.json(config);
  } catch (error) {
    console.error(`Error fetching ${req.params.type} configuration:`, error);
    res.status(500).json({ message: `Failed to fetch ${req.params.type} configuration`, error: error.message });
  }
});

// Update specific integration configuration
router.put('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const data = req.body;
    
    switch (type) {
      case 'powerApps':
        await configService.writeConfigFile('configs/integration/powerApps.js', data);
        break;
      case 'routes':
        await configService.writeConfigFile('configs/integration/routes.js', data);
        break;
      case 'environment':
        await configService.writeConfigFile('configs/core/environment.js', data);
        break;
      default:
        return res.status(400).json({ message: 'Invalid integration configuration type' });
    }
    
    res.json({ message: `${type} configuration updated successfully` });
  } catch (error) {
    console.error(`Error updating ${req.params.type} configuration:`, error);
    res.status(500).json({ message: `Failed to update ${req.params.type} configuration`, error: error.message });
  }
});

// Test connection endpoint
router.post('/test/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { endpoint, credentials } = req.body;
    
    // Simulate connection test
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock test result (in real implementation, you would test actual connections)
    const success = Math.random() > 0.3; // 70% success rate for demo
    
    res.json({
      success,
      message: success ? 'Connection successful' : 'Connection failed: Invalid credentials or endpoint',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error(`Error testing ${req.params.type} connection:`, error);
    res.status(500).json({ 
      success: false,
      message: 'Connection test failed',
      error: error.message 
    });
  }
});

export default router;



