import path from 'path';
import fs from 'fs';
import express, { type Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './config/logger';
import { registry, httpRequests } from './config/metrics';
import { errorHandler } from './middleware/error';
import { notFound } from './middleware/notFound';
import apiRouter from './routes';

export function createApp(): Application {
  const app = express();

  app.set('trust proxy', 1);
  // CSP disabled so the single-service build can serve the SPA (inline theme
  // script); all other helmet protections (HSTS, nosniff, frameguard…) stay on.
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: env.corsOrigins.length ? env.corsOrigins : true,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger, autoLogging: !env.isTest }));

  // Count requests for Prometheus.
  app.use((req, res, next) => {
    res.on('finish', () => {
      httpRequests.inc({
        method: req.method,
        route: req.route?.path ?? req.path,
        status: res.statusCode,
      });
    });
    next();
  });

  // Platform health check (used by Render/K8s).
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // Prometheus metrics endpoint.
  app.get('/metrics', async (_req, res) => {
    res.set('Content-Type', registry.contentType);
    res.end(await registry.metrics());
  });

  app.use('/api', apiRouter);

  // ── Single-service deploy: serve the built frontend when present ──
  // (Two-service deploys ship the server without client/dist → skipped.)
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (env.isProd && fs.existsSync(path.join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
    logger.info('🖥️  Serving frontend from client/dist (single-service mode).');
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
