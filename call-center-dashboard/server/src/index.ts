import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { config, connectToDatabase, closeDatabase } from './config/index.js';
import { ensureIndexes } from './services/calls.service.js';
import webhookRoutes from './routes/webhook.routes.js';
import callsRoutes from './routes/calls.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware: Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Health check endpoint (outside /crm path for k8s probes)
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// ====================================================
// CRM API Routes (all under /crm/api)
// ====================================================

// Webhook endpoint: POST /crm/api/webhook/call
app.use('/crm/api/webhook', webhookRoutes);

// Read APIs: GET /crm/api/dashboard/metrics, /crm/api/calls, /crm/api/calls/:id
app.use('/crm/api', callsRoutes);

// ====================================================
// Static Frontend (serve built React app under /crm)
// ====================================================

const frontendBuildPath = path.join(__dirname, '../../dist');

// Serve static files from /crm path
app.use('/crm', express.static(frontendBuildPath));

// SPA fallback: serve index.html for all /crm/* routes not matched by API
app.get('/crm/*', (_req, res) => {
  res.sendFile(path.join(frontendBuildPath, 'index.html'));
});

// Root redirect to /crm
app.get('/', (_req, res) => {
  res.redirect('/crm');
});

// ====================================================
// Server Startup
// ====================================================

async function start(): Promise<void> {
  try {
    // Connect to MongoDB
    await connectToDatabase();

    // Create indexes for optimal query performance
    await ensureIndexes();

    // Start Express server
    app.listen(config.port, () => {
      console.log(`[Server] Running on port ${config.port}`);
      console.log(`[Server] Frontend: http://localhost:${config.port}/crm`);
      console.log(`[Server] Webhook:  POST /crm/api/webhook/call`);
      console.log(`[Server] Metrics:  GET  /crm/api/dashboard/metrics`);
      console.log(`[Server] Calls:    GET  /crm/api/calls`);
      console.log(`[Server] Call:     GET  /crm/api/calls/:id`);
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[Server] SIGTERM received, shutting down...');
  await closeDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Server] SIGINT received, shutting down...');
  await closeDatabase();
  process.exit(0);
});

start();
