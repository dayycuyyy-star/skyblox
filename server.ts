import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  createPkcePair,
  deleteSession,
  getRedirectUri,
  getSession,
  isAllowedRequestOrigin,
  isValidHttpsUrl,
  renderOAuthCallbackHtml,
  saveSession,
} from './server/oauthHelpers.ts';
import type { OAuthProvider, OAuthUserProfile } from './server/oauthHelpers.ts';
import {
  DANA_WEBHOOK_PATH,
  ORDER_EXPIRY_MS,
  generateDanaDynamicQris,
  generateUniqueInvoice,
  getDanaEnvConfig,
  getProductById,
  getServerOrder,
  isTimestampWithinWindow,
  mapDanaStatusToPaymentStatus,
  markWebhookEventProcessed,
  saveServerOrder,
  toPublicOrderResponse,
  verifyDanaWebhookSignature,
} from './server/danaQris.ts';
import type { ServerOrder } from './server/danaQris.ts';

interface ProviderConfig {
  authorizeUrl: string;
  tokenUrl: string;
  scope: string;
  clientIdEnv: string;
  clientSecretEnv: string;
  label: string;
}

const PROVIDERS: Record<OAuthProvider, ProviderConfig> = {
  google: {
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    clientIdEnv: 'GOOGLE_CLIENT_ID',
    clientSecretEnv: 'GOOGLE_CLIENT_SECRET',
    label: 'Google',
  },
  discord: {
    authorizeUrl: 'https://discord.com/oauth2/authorize',
    tokenUrl: 'https://discord.com/api/oauth2/token',
    scope: 'identify email',
    clientIdEnv: 'DISCORD_CLIENT_ID',
    clientSecretEnv: 'DISCORD_CLIENT_SECRET',
    label: 'Discord',
  },
};

function parseProvider(value: unknown): OAuthProvider | null {
  if (value === 'google' || value === 'discord') return value;
  return null;
}

const app = express();
// Trust Nginx reverse proxy so Express sets Secure cookies when X-Forwarded-Proto: https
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

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

// Check which OAuth providers have credentials configured (booleans only, never expose keys)
app.get('/api/auth/providers', (_req, res) => {
  res.json({
    google: Boolean(process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET']),
    discord: Boolean(process.env['DISCORD_CLIENT_ID'] && process.env['DISCORD_CLIENT_SECRET']),
  });
});

// 1. Return provider authorization URL directly & set browser-bound CSRF state cookie
app.get('/api/auth/url', (req, res) => {
  const provider = parseProvider(req.query['provider']);
  if (!provider) {
    res.status(400).json({ error: 'Provider login tidak valid.' });
    return;
  }

  const config = PROVIDERS[provider];
  const clientId = process.env[config.clientIdEnv];
  const clientSecret = process.env[config.clientSecretEnv];
  if (!clientId || !clientSecret) {
    res.status(400).json({
      error: `Login ${config.label} belum dikonfigurasi. Tambahkan ${config.clientIdEnv} dan ${config.clientSecretEnv} di Settings > Secrets.`,
    });
    return;
  }

  const pkce = provider === 'google' ? createPkcePair() : undefined;
  const { state, nonce } = createOAuthState(provider, pkce?.codeVerifier);

  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri('/auth/callback'),
    response_type: 'code',
    scope: config.scope,
    state,
  });

  if (provider === 'google' && pkce) {
    params.set('code_challenge', pkce.codeChallenge);
    params.set('code_challenge_method', 'S256');
    params.set('access_type', 'online');
    params.set('prompt', 'select_account');
  } else if (provider === 'discord') {
    params.set('prompt', 'consent');
  }

  res.json({ url: `${config.authorizeUrl}?${params.toString()}` });
});

async function fetchUserProfile(
  provider: OAuthProvider,
  accessToken: string,
): Promise<OAuthUserProfile> {
  if (provider === 'google') {
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!profileRes.ok) {
      throw new Error('Gagal mengambil profil Google');
    }
    const data = (await profileRes.json()) as {
      sub?: string;
      name?: string;
      email?: string;
      picture?: string;
    };
    if (!data.sub) throw new Error('Data profil Google tidak lengkap');
    return {
      provider: 'google',
      id: data.sub,
      name: (data.name || data.email?.split('@')[0] || 'Pengguna Google').slice(0, 80),
      email: typeof data.email === 'string' ? data.email : undefined,
      avatar: isValidHttpsUrl(data.picture),
    };
  }

  const profileRes = await fetch('https://discord.com/api/users/@me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!profileRes.ok) {
    throw new Error('Gagal mengambil profil Discord');
  }
  const data = (await profileRes.json()) as {
    id?: string;
    username?: string;
    global_name?: string | null;
    email?: string | null;
    avatar?: string | null;
  };
  if (!data.id) throw new Error('Data profil Discord tidak lengkap');

  const avatarUrl =
    data.avatar && /^[a-zA-Z0-9_]+$/.test(data.avatar) && /^[0-9]+$/.test(data.id)
      ? `https://cdn.discordapp.com/avatars/${encodeURIComponent(data.id)}/${encodeURIComponent(data.avatar)}.png?size=128`
      : undefined;

  return {
    provider: 'discord',
    id: data.id,
    name: (data.global_name || data.username || 'Pengguna Discord').slice(0, 80),
    email: typeof data.email === 'string' ? data.email : undefined,
    avatar: isValidHttpsUrl(avatarUrl),
  };
}

// 2. OAuth callback handler (with and without trailing slash)
app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  const consumed = consumeOAuthState(state, stateNonce);
  if (error || !code || !consumed) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, consumed?.provider, error || 'Sesi login tidak valid atau kedaluwarsa.'));
    return;
  }

  const { provider, codeVerifier } = consumed;
  const config = PROVIDERS[provider];
  const clientId = process.env[config.clientIdEnv] || '';
  const clientSecret = process.env[config.clientSecretEnv] || '';

  try {
    const tokenBody = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: getRedirectUri('/auth/callback'),
    });
    if (codeVerifier) {
      tokenBody.set('code_verifier', codeVerifier);
    }

    const tokenResp = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: tokenBody,
    });

    const tokenData = (await tokenResp.json()) as { access_token?: string; error?: string };
    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error || 'Token exchange failed');
    }

    const userProfile = await fetchUserProfile(provider, tokenData.access_token);
    const sessionId = crypto.randomBytes(32).toString('hex');
    saveSession(sessionId, provider, tokenData.access_token, userProfile);

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true, provider));
  } catch (err) {
    console.error(`OAuth ${provider} callback error:`, err);
    // Avoid 502/503/504 so AI Studio Nginx proxy does not intercept with warmup.html
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, provider, `Gagal menyelesaikan login ${config.label}.`));
  }
});

// 3. Session status & safe user profile (never returns accessToken)
app.get('/api/auth/status', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSession(sid);
  res.json({ connected: Boolean(session), provider: session?.provider ?? null });
});

app.get('/api/auth/me', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSession(sid);
  if (!session) {
    res.json({ user: null });
    return;
  }
  res.json({ user: session.user });
});

// 4. Logout with strict Origin CSRF check
app.post('/api/auth/logout', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  deleteSession(sid);
  res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
  res.json({ ok: true });
});

// 5. Real Roblox profile & avatar headshot lookup (proxied server-side to avoid CORS)
const ROBLOX_USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
const ROBLOX_CACHE_MAX = 500;
const ROBLOX_FOUND_TTL_MS = 5 * 60 * 1000;
const ROBLOX_NOT_FOUND_TTL_MS = 60 * 1000;

interface RobloxAvatarResult {
  found: boolean;
  userId?: number;
  username?: string;
  displayName?: string;
  avatarUrl?: string | null;
  message?: string;
}

interface RobloxCacheEntry {
  status: number;
  payload: RobloxAvatarResult;
  expiresAt: number;
}

const robloxAvatarCache = new Map<string, RobloxCacheEntry>();

function isValidRobloxCdnUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string' || !rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'rbxcdn.com' || parsed.hostname.endsWith('.rbxcdn.com'))
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function setRobloxCache(key: string, status: number, payload: RobloxAvatarResult, ttlMs: number) {
  const now = Date.now();
  for (const [k, entry] of robloxAvatarCache.entries()) {
    if (entry.expiresAt <= now) robloxAvatarCache.delete(k);
  }
  while (robloxAvatarCache.size >= ROBLOX_CACHE_MAX) {
    const oldestKey = robloxAvatarCache.keys().next().value;
    if (!oldestKey) break;
    robloxAvatarCache.delete(oldestKey);
  }
  robloxAvatarCache.set(key, { status, payload, expiresAt: now + ttlMs });
}

app.get('/api/roblox/avatar', async (req, res) => {
  const rawUsername = typeof req.query['username'] === 'string' ? req.query['username'].trim() : '';
  if (!ROBLOX_USERNAME_REGEX.test(rawUsername)) {
    res.status(400).json({
      found: false,
      message: 'Username Roblox hanya boleh huruf, angka, dan underscore (3–20 karakter).',
    });
    return;
  }

  const cacheKey = rawUsername.toLowerCase();
  const cached = robloxAvatarCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.status(cached.status).json(cached.payload);
    return;
  }

  try {
    const userResp = await fetch('https://users.roblox.com/v1/usernames/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        usernames: [rawUsername],
        excludeBannedUsers: false,
      }),
      signal: AbortSignal.timeout(7000),
    });

    if (!userResp.ok) {
      throw new Error(`Roblox users API status ${userResp.status}`);
    }

    const userData = (await userResp.json()) as {
      data?: Array<{ id?: number; name?: string; displayName?: string }>;
    };
    const matched = userData.data?.[0];

    if (!matched || typeof matched.id !== 'number' || !Number.isInteger(matched.id) || matched.id <= 0) {
      const notFoundPayload: RobloxAvatarResult = { found: false, message: 'not found' };
      setRobloxCache(cacheKey, 404, notFoundPayload, ROBLOX_NOT_FOUND_TTL_MS);
      res.status(404).json(notFoundPayload);
      return;
    }

    let avatarUrl: string | null = null;
    try {
      const thumbUrl = `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(String(matched.id))}&size=150x150&format=Png&isCircular=false`;
      const thumbResp = await fetch(thumbUrl, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(7000),
      });
      if (thumbResp.ok) {
        const thumbData = (await thumbResp.json()) as {
          data?: Array<{ state?: string; imageUrl?: string }>;
        };
        const thumb = thumbData.data?.[0];
        if (thumb?.state === 'Completed') {
          avatarUrl = isValidRobloxCdnUrl(thumb.imageUrl);
        }
      }
    } catch {
      avatarUrl = null;
    }

    const foundPayload: RobloxAvatarResult = {
      found: true,
      userId: matched.id,
      username: typeof matched.name === 'string' ? matched.name : rawUsername,
      displayName: typeof matched.displayName === 'string' ? matched.displayName : rawUsername,
      avatarUrl,
    };
    setRobloxCache(cacheKey, 200, foundPayload, ROBLOX_FOUND_TTL_MS);
    res.json(foundPayload);
  } catch (err) {
    console.error('Roblox avatar lookup error:', err);
    res.status(500).json({
      found: false,
      message: 'Gagal menghubungi server Roblox. Silakan coba lagi.',
    });
  }
});

// 6. DANA QRIS Payment Integration & Verified Webhook Routes
// Reports configuration status only (never exposes API keys or secrets)
app.get('/api/payments/dana/config', (_req, res) => {
  const cfg = getDanaEnvConfig();
  res.json({
    configured: cfg.configured,
    mode: cfg.mode,
    webhookPath: DANA_WEBHOOK_PATH,
  });
});

// Create a server-authoritative order with unique invoice & optional dynamic QRIS
app.post('/api/orders', async (req, res) => {
  const body = (req.body || {}) as {
    productId?: unknown;
    paymentMethodId?: unknown;
    username?: unknown;
    whatsapp?: unknown;
    ageGroup?: unknown;
    adminNote?: unknown;
    twoFactorConfirmed?: unknown;
  };

  const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
  const product = getProductById(productId);
  if (!product) {
    res.status(400).json({ error: 'Produk tidak ditemukan atau tidak valid.' });
    return;
  }

  const paymentMethodId =
    body.paymentMethodId === 'gopay'
      ? 'gopay'
      : body.paymentMethodId === 'dana'
        ? 'dana'
        : 'qris';
  const username = typeof body.username === 'string' ? body.username.trim().slice(0, 40) : '';
  const whatsapp =
    typeof body.whatsapp === 'string' ? body.whatsapp.replace(/[^0-9+]/g, '').slice(0, 20) : '';

  if (whatsapp.length < 8) {
    res.status(400).json({ error: 'Nomor WhatsApp aktif minimal 8 digit.' });
    return;
  }
  if (product.category === 'via_username' && username.length < 3) {
    res.status(400).json({ error: 'Username Roblox minimal 3 karakter.' });
    return;
  }

  const nowMs = Date.now();
  const invoice = generateUniqueInvoice();
  const subtotal = product.basePrice; // Always computed from server catalog
  const fee = 0;
  const total = subtotal + fee;
  const danaCfg = getDanaEnvConfig();

  const serverOrder: ServerOrder = {
    invoice,
    createdAt: new Date(nowMs).toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
    createdAtMs: nowMs,
    expiresAt: nowMs + ORDER_EXPIRY_MS,
    productId: product.id,
    productName: product.name,
    amountUnits: product.amount,
    category: product.category,
    paymentMethodId,
    username: username || 'GiftCard-Buyer',
    whatsapp,
    subtotal,
    fee,
    total,
    currency: 'IDR',
    status: 'PENDING',
    paymentStatus: 'MENUNGGU_PEMBAYARAN',
    danaMode: paymentMethodId === 'qris' ? danaCfg.mode : 'unconfigured',
    ageGroup:
      body.ageGroup === '18_plus' || body.ageGroup === 'under_18' ? body.ageGroup : undefined,
    adminNote: typeof body.adminNote === 'string' ? body.adminNote.trim().slice(0, 200) : undefined,
    twoFactorConfirmed: Boolean(body.twoFactorConfirmed),
  };

  let qrisMessage: string | null = null;

  if (paymentMethodId === 'qris') {
    if (!danaCfg.configured) {
      qrisMessage =
        'Integrasi DANA QRIS API belum aktif karena kredensial merchant belum dikonfigurasi di backend (Settings > Secrets).';
    } else {
      try {
        const qrResult = await generateDanaDynamicQris(serverOrder);
        serverOrder.qrContent = qrResult.qrContent;
        serverOrder.danaReferenceNo = qrResult.referenceNo;
      } catch (err) {
        console.error('DANA QRIS generate error:', err);
        serverOrder.danaMode = danaCfg.mode;
        serverOrder.qrContent = null;
        qrisMessage =
          'Gagal membuat QRIS dinamis dari server DANA saat ini. Silakan periksa kredensial atau coba beberapa saat lagi.';
      }
    }
  }

  saveServerOrder(serverOrder);
  res.status(201).json({
    order: toPublicOrderResponse(serverOrder),
    qrisMessage,
  });
});

// Read-only order status lookup (NEVER marks an order as paid)
app.get('/api/orders/:invoice', (req, res) => {
  const invoice = typeof req.params['invoice'] === 'string' ? req.params['invoice'].trim() : '';
  if (!/^SKY-[A-Z0-9-]{4,32}$/.test(invoice)) {
    res.status(400).json({ error: 'Format nomor invoice tidak valid.' });
    return;
  }

  const order = getServerOrder(invoice);
  if (!order) {
    res.status(404).json({ error: 'Pesanan tidak ditemukan di server.' });
    return;
  }

  res.json({ order: toPublicOrderResponse(order) });
});

// Official DANA SNAP BI QRIS MPM payment notification webhook
app.post([DANA_WEBHOOK_PATH, `${DANA_WEBHOOK_PATH}/`], (req, res) => {
  const danaCfg = getDanaEnvConfig();
  if (!danaCfg.publicKey) {
    res.status(503).json({
      responseCode: '5035600',
      responseMessage: 'DANA webhook public key is not configured on server',
    });
    return;
  }

  const rawBody = (req as express.Request & { rawBody?: string }).rawBody || '';
  const signature =
    typeof req.headers['x-signature'] === 'string' ? req.headers['x-signature'] : undefined;
  const timestamp =
    typeof req.headers['x-timestamp'] === 'string' ? req.headers['x-timestamp'] : undefined;

  if (!isTimestampWithinWindow(timestamp)) {
    res.status(401).json({
      responseCode: '4015600',
      responseMessage: 'Invalid or expired X-TIMESTAMP',
    });
    return;
  }

  const isSignatureValid = verifyDanaWebhookSignature({
    method: req.method,
    endpointPath: DANA_WEBHOOK_PATH,
    rawBody,
    timestamp,
    signature,
  });

  if (!isSignatureValid) {
    res.status(401).json({
      responseCode: '4015600',
      responseMessage: 'Invalid webhook signature',
    });
    return;
  }

  const payload = (req.body || {}) as {
    originalPartnerReferenceNo?: string;
    originalReferenceNo?: string;
    latestTransactionStatus?: string;
    transactionStatus?: string;
    amount?: { value?: string | number; currency?: string };
    paidTime?: string;
    trxId?: string;
  };

  const invoice =
    typeof payload.originalPartnerReferenceNo === 'string'
      ? payload.originalPartnerReferenceNo.trim()
      : '';
  const rawStatus = payload.latestTransactionStatus || payload.transactionStatus;
  const paidAmount = Number(payload.amount?.value);
  const currency = payload.amount?.currency;

  if (!invoice || !rawStatus || !Number.isFinite(paidAmount) || currency !== 'IDR') {
    res.status(400).json({
      responseCode: '4005600',
      responseMessage: 'Missing or invalid payment notification fields',
    });
    return;
  }

  const order = getServerOrder(invoice);
  if (!order) {
    res.status(404).json({
      responseCode: '4045601',
      responseMessage: 'Order not found',
    });
    return;
  }

  // Exact amount verification (integer IDR)
  if (Math.round(paidAmount) !== order.total) {
    res.status(400).json({
      responseCode: '4005602',
      responseMessage: 'Amount mismatch',
    });
    return;
  }

  const eventKey = `${invoice}:${payload.originalReferenceNo || payload.trxId || ''}:${rawStatus}`;
  if (!markWebhookEventProcessed(eventKey)) {
    res.json({
      responseCode: '2005600',
      responseMessage: 'Successful',
    });
    return;
  }

  const mapped = mapDanaStatusToPaymentStatus(rawStatus);
  if (!mapped) {
    res.status(400).json({
      responseCode: '4005603',
      responseMessage: 'Unknown transaction status',
    });
    return;
  }

  // Never downgrade an already verified successful payment
  if (order.paymentStatus !== 'PEMBAYARAN_BERHASIL') {
    order.paymentStatus = mapped.paymentStatus;
    order.status = mapped.status;
    if (payload.originalReferenceNo) {
      order.danaReferenceNo = payload.originalReferenceNo;
    }
    if (mapped.paymentStatus === 'PEMBAYARAN_BERHASIL') {
      order.paidAt = typeof payload.paidTime === 'string' ? payload.paidTime : new Date().toISOString();
    }
    saveServerOrder(order);
  }

  res.json({
    responseCode: '2005600',
    responseMessage: 'Successful',
  });
});

// Mount Vite middleware in dev or serve dist/ in production on 0.0.0.0:3000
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
