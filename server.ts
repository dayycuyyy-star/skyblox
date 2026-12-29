import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  handleAdminListOrders,
  handleAdminLogin,
  handleAdminLogout,
  handleAdminOrderItem,
  handleAdminSession,
  handleAuthCallback,
  handleAuthLogout,
  handleAuthMe,
  handleAuthProviders,
  handleAuthStatus,
  handleAuthUrl,
  handleCreateOrder,
  handleDanaConfig,
  handleDanaWebhook,
  handleGetOrderByInvoice,
  handleHealth,
  handleRobloxAvatar,
} from './server/routeHandlers.js';

const app = express();
app.set('trust proxy', 1);
app.use(
  express.json({
    limit: '256kb',
    verify: (req, _res, buf) => {
      (req as express.Request & { rawBody?: string }).rawBody = buf.toString('utf8');
    },
  }),
);
app.use(cookieParser());

// Health & diagnostics (non-secret status booleans only)
app.get('/api/health', (req, res) => {
  handleHealth(req, res);
});

// OAuth routes
app.get('/api/auth/providers', (req, res) => {
  handleAuthProviders(req, res);
});
app.get('/api/auth/url', (req, res) => {
  handleAuthUrl(req, res);
});
app.get(['/auth/callback', '/auth/callback/', '/api/auth/callback', '/api/auth/callback/'], async (req, res) => {
  await handleAuthCallback(req, res);
});
app.get('/api/auth/status', (req, res) => {
  handleAuthStatus(req, res);
});
app.get('/api/auth/me', (req, res) => {
  handleAuthMe(req, res);
});
app.post('/api/auth/logout', (req, res) => {
  handleAuthLogout(req, res);
});

// Roblox avatar proxy
app.get('/api/roblox/avatar', async (req, res) => {
  await handleRobloxAvatar(req, res);
});

// Payments & Orders
app.get('/api/payments/dana/config', (req, res) => {
  handleDanaConfig(req, res);
});
app.post('/api/orders', async (req, res) => {
  await handleCreateOrder(req, res);
});
app.get('/api/orders/:invoice', async (req, res) => {
  await handleGetOrderByInvoice(req, res, req.params['invoice']);
});
app.post(['/api/webhooks/dana/qris', '/api/webhooks/dana/qris/'], async (req, res) => {
  await handleDanaWebhook(req, res);
});

// Admin authentication & order management
app.get('/api/admin/session', (req, res) => {
  handleAdminSession(req, res);
});
app.post('/api/admin/login', async (req, res) => {
  await handleAdminLogin(req, res);
});
app.post('/api/admin/logout', (req, res) => {
  handleAdminLogout(req, res);
});
app.get('/api/admin/orders', async (req, res) => {
  await handleAdminListOrders(req, res);
});
app.patch('/api/admin/orders/:invoice', async (req, res) => {
  await handleAdminOrderItem(req, res, req.params['invoice']);
});
app.delete('/api/admin/orders/:invoice', async (req, res) => {
  await handleAdminOrderItem(req, res, req.params['invoice']);
});

// Local dev server (AI Studio preview / local npm run dev). Vercel deploys /api/* Serverless Functions instead.
async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
