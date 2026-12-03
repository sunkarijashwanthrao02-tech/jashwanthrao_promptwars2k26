import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySecurity, errorHandler } from './server/middleware/security.ts';
import { buildAllowedOrigins } from './server/app.ts';
import { agentRouter } from './server/routes/agent.ts';
import { discoverRouter } from './server/routes/discover.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  const app = express();
  applySecurity(app, buildAllowedOrigins());

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
    );
    res.json({
      status: 'ok',
      aiMode: hasKey ? 'gemini' : 'fallback',
      persistenceMode: process.env.PERSISTENCE_MODE === 'firestore' ? 'firestore' : 'demo',
    });
  });

  app.use('/api/discover', discoverRouter);
  app.use('/api/agent', agentRouter);
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const useDevVite = process.env.NODE_ENV === 'development' || !fs.existsSync(distIndex);

  if (!useDevVite) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndex);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.use(errorHandler);

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    process.stdout.write(`CareerOS server listening on http://0.0.0.0:${port}\n`);
  });
}

startServer().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : 'Failed to start server';
  process.stderr.write(`${JSON.stringify({ level: 'fatal', message })}\n`);
  process.exit(1);
});
