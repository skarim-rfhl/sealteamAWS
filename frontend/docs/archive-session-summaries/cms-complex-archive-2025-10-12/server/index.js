/**
 * @file index.js - CMS Server Entry Point
 * @purpose Main server for the RFHL Portal Config CMS
 */

import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import choiceFieldsRouter from './routes/choiceFields.js';
import relationshipsRouter from './routes/relationships.js';
import schemaRouter from './routes/schema.js';
import businessRouter from './routes/business.js';
import visualRouter from './routes/visual.js';
import formsRouter from './routes/forms.js';
import integrationRouter from './routes/integration.js';
import gitRouter from './routes/git.js';
import exportImportRouter from './routes/exportImport.js';
import mockDataRouter from './routes/mockData.js';
import syncRouter from './routes/sync.js';
import aiRouter from './routes/ai.js';
import validationRouter from './routes/validation.js';
import dataverseSchemaRouter from './routes/dataverseSchema.js';
import configWriterRouter from './routes/configWriter.js';
import entitiesRouter from './routes/entities.js';
import migrationRouter from './routes/migration.js';
import testGeneratorRouter from './routes/testGenerator.js';
import configSimpleRouter from './routes/configSimple.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'RFHL Portal CMS',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/choice-fields', choiceFieldsRouter);
app.use('/api/relationships', relationshipsRouter);
app.use('/api/schema', schemaRouter);
app.use('/api/business', businessRouter);
app.use('/api/visual', visualRouter);
app.use('/api/forms', formsRouter);
app.use('/api/integration', integrationRouter);
app.use('/api/git', gitRouter);
app.use('/api/export-import', exportImportRouter);
app.use('/api/mock-data', mockDataRouter);
app.use('/api/sync', syncRouter);
app.use('/api/ai', aiRouter);
app.use('/api/validation', validationRouter);
app.use('/api/dataverse-schema', dataverseSchemaRouter);
app.use('/api/config-writer', configWriterRouter);
app.use('/api/config/entities', entitiesRouter);
app.use('/api/config/fields', entitiesRouter); // Reuse for now
app.use('/api/config/relationships', entitiesRouter); // Reuse for now
app.use('/api/migration', migrationRouter);
app.use('/api/test-generator', testGeneratorRouter);
app.use('/api/config-json', configSimpleRouter);

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║                                                           ║');
  console.log('║   🎨 RFHL Portal Config CMS                              ║');
  console.log('║   📊 Visual Configuration Editor                         ║');
  console.log('║                                                           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log('');
  console.log('⚠️  LOCAL USE ONLY - Never expose to internet!');
  console.log('');
  console.log('Press Ctrl+C to stop');
  console.log('');
});

