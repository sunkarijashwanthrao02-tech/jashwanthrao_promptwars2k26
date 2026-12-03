import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

/** Applies security headers, a CORS allowlist and a request size limit. */
export function applySecurity(app: Express, allowedOrigins: readonly string[]): void {
  const isDev = process.env.NODE_ENV === 'development';
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(
    helmet({
      xFrameOptions: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: isDev ? ["'self'", "'unsafe-inline'"] : ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          frameAncestors: [
            "'self'",
            'https://aistudio.google.com',
            'https://*.google.com',
            'https://*.googleusercontent.com',
          ],
        },
      },
    }),
  );

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      if (!origin) {
        callback(null, { origin: true });
        return;
      }
      const host = req.header('X-Forwarded-Host') ?? req.header('Host');
      const proto = req.header('X-Forwarded-Proto') ?? req.protocol;
      const sameOrigin = host ? `${proto}://${host}` : null;
      if (allowedOrigins.includes(origin) || (sameOrigin !== null && origin === sameOrigin)) {
        callback(null, { origin: true });
        return;
      }
      callback(new Error('Origin not allowed'));
    }),
  );

  app.use(express.json({ limit: '50kb' }));
}

/** Rate limiter for AI endpoints (cost and abuse protection). */
export const aiRateLimiter = rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});

/** Validates req.body with a Zod schema and replaces it with the parsed value. */
export const validateBody =
  <T extends z.ZodTypeAny>(schema: T) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Invalid request',
        details: result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
      return;
    }
    req.body = result.data;
    next();
  };

/** Central error handler: logs internally, returns a generic message with no stack trace. */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const errorId = randomUUID();
  const isSyntaxError =
    err instanceof SyntaxError &&
    typeof (err as SyntaxError & { status?: number }).status === 'number' &&
    (err as SyntaxError & { status?: number }).status === 400;

  const message = err instanceof Error ? err.message : 'Unknown error';
  process.stderr.write(`${JSON.stringify({ level: 'error', errorId, message })}\n`);

  if (isSyntaxError) {
    res.status(400).json({ error: 'Invalid request payload.', errorId });
    return;
  }

  res.status(500).json({ error: 'Something went wrong. Please try again.', errorId });
}
