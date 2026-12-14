import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { logEvent } from './src/lib/log.ts';
import { createFatalErrorHandler, installFatalErrorHandlers } from './src/lib/process-safety.ts';
import { executeResearchBrief } from './src/lib/research-service.ts';
import { isKnownAppRoute, isStaticAssetRequest } from './src/lib/routing.ts';
import {
  createApiCorsMiddleware,
  createRateLimiter,
  createSameOriginApiGuard,
  createSecurityHeadersMiddleware,
  jsonBodySecurityGuard,
  malformedJsonErrorHandler,
} from './src/lib/server-security.ts';
import { createAdminRouter } from './src/server/admin-routes.ts';
import {
  assertEmulatorIsolation,
  getPrincipal,
  isProduction,
  isFirebaseReady,
  requireRole,
} from './src/server/firebase-admin.ts';
import { createInquiryRouter } from './src/server/inquiry-routes.ts';
import { ALL_PUBLIC_ROUTES, createSeoRouter } from './src/server/sitemap-routes.ts';

assertEmulatorIsolation();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const app = express();
  app.set('trust proxy', process.env.TRUST_PROXY_HOPS === '1' ? 1 : false);
  app.disable('x-powered-by');
  app.use(createSecurityHeadersMiddleware(isProduction));
  app.use('/api', createApiCorsMiddleware(isProduction));
  app.use('/api', createSameOriginApiGuard(isProduction));
  app.use(express.json({ limit: '16kb' }));
  app.use('/api', jsonBodySecurityGuard);
  app.use(malformedJsonErrorHandler);

  // Liveness does not depend on Firebase.
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'exponential-marketing-agency' });
  });

  // Readiness reports whether Firebase-backed API routes can currently be served.
  app.get('/api/ready', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const ready = await isFirebaseReady();
    return res.status(ready ? 200 : 503).json({
      status: ready ? 'ready' : 'unavailable',
    });
  });

  app.get(
    '/api/auth/session',
    createRateLimiter(5 * 60 * 1000, 60),
    requireRole('public', 'editor', 'admin'),
    (req, res) => {
      const principal = getPrincipal(req);
      res.setHeader('Cache-Control', 'no-store');
      return res.json({ uid: principal.uid, role: principal.role });
    }
  );

  app.use('/api/admin', createAdminRouter());

  app.get('/api/maps/config', createRateLimiter(5 * 60 * 1000, 60), (_req, res) => {
    const apiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
    res.setHeader('Cache-Control', 'no-store');
    res.json({ apiKey });
  });

  app.post(
    '/api/insights/research',
    createRateLimiter(5 * 60 * 1000, 12),
    async (req, res) => {
      const result = await executeResearchBrief(req.body);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(result.status).json(result.body);
    }
  );

  app.use('/api', createInquiryRouter());
  app.use(createSeoRouter());

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProduction) {
    app.use('/assets', (_req, res, next) => {
      res.setHeader('Cache-Control', 'public, max-age=3600');
      next();
    });
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const validSpaRoutes = new Set([...ALL_PUBLIC_ROUTES, '/team', '/admin']);
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        maxAge: '7d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      if (isStaticAssetRequest(req.path)) {
        return res.status(404).end();
      }
      if (!isKnownAppRoute(req.path, validSpaRoutes)) {
        return res.status(404).sendFile(path.join(distPath, 'index.html'));
      }
      return res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Exponential Marketing Agency server listening on port ${PORT}`);
    // Check credentials at startup, not only after a visitor makes a Firebase-backed request.
    if (!process.env.FIREBASE_EMULATOR_MODE && !process.env.FIREBASE_AUTH_EMULATOR_HOST &&
        !process.env.FIRESTORE_EMULATOR_HOST && process.env.VITE_FIREBASE_USE_EMULATORS !== 'true') {
      void isFirebaseReady();
    }
  });

  installFatalErrorHandlers(
    process,
    createFatalErrorHandler({
      closeServer: (done) => {
        server.close(() => done());
        server.closeIdleConnections?.();
      },
      log: logEvent,
      exit: (code) => process.exit(code),
    }),
  );
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
