import express, { type Express } from 'express';
import { applySecurity, errorHandler } from './middleware/security.ts';
import { agentRouter } from './routes/agent.ts';
import { discoverRouter } from './routes/discover.ts';

export function buildAllowedOrigins(): string[] {
  const configured = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const defaults = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    ...(process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL' ? [process.env.APP_URL] : []),
  ];

  return Array.from(new Set([...defaults, ...configured]));
}

export function createApiApp(): Express {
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

  app.use(errorHandler);
  return app;
}

export const app = createApiApp();
