import type { ServerResponse } from 'node:http';
import {
  ADMIN_COOKIE_MAX_AGE_SEC,
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminPasswordConfigured,
  isAdminRequestAuthenticated,
  verifyAdminPassword,
} from './adminAuth.js';
import {
  DANA_WEBHOOK_PATH,
  ORDER_EXPIRY_MS,
  STATIC_QRIS_IMAGE_PATH,
  STATIC_QRIS_MERCHANT_NAME,
  STATIC_QRIS_NMID,
  generateDanaDynamicQris,
  generateUniqueInvoice,
  getDanaEnvConfig,
  getProductById,
  isTimestampWithinWindow,
  mapDanaStatusToPaymentStatus,
  toAdminOrderResponse,
  toPublicOrderResponse,
  verifyDanaWebhookSignature,
} from './danaQris.js';
import type { OrderLegacyStatus, PaymentStatusLabel, ServerOrder } from './danaQris.js';
import {
  appendSetCookie,
  clearCookie,
  getAppUrl,
  getCookieSecurityFlags,
  getQueryParams,
  isAllowedRequestOrigin,
  isVercelProduction,
  parseCookies,
  readJsonBody,
  sendHtml,
  sendJson,
  sendMethodNotAllowed,
} from './httpHelpers.js';
import type { RequestLike } from './httpHelpers.js';
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SEC,
  STATE_COOKIE_NAME,
  STATE_MAX_AGE_SEC,
  createPkcePair,
  createSignedOAuthState,
  createSignedSessionToken,
  getRedirectUri,
  isValidHttpsUrl,
  renderOAuthCallbackHtml,
  verifySignedOAuthState,
  verifySignedSessionToken,
} from './oauthHelpers.js';
import type { OAuthProvider, OAuthUserProfile } from './oauthHelpers.js';
import {
  PersistenceNotConfiguredError,
  claimWebhookEvent,
  deleteOrderByInvoice,
  getOrderByInvoice,
  getPersistenceBackend,
  listOrders,
  saveOrder,
} from './orderStore.js';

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

function parseProvider(value: string | null): OAuthProvider | null {
  if (value === 'google' || value === 'discord') return value;
  return null;
}

function handleStoreError(res: ServerResponse, err: unknown, fallbackMessage: string): void {
  if (err instanceof PersistenceNotConfiguredError) {
    sendJson(res, 503, { error: err.message, persistenceConfigured: false });
    return;
  }
  console.error(fallbackMessage, err);
  sendJson(res, 500, { error: fallbackMessage });
}

export function extractInvoiceParam(req: RequestLike, explicitInvoice?: string): string {
  if (typeof explicitInvoice === 'string' && explicitInvoice.trim()) {
    return decodeURIComponent(explicitInvoice.trim());
  }
  const params = getQueryParams(req);
  const queryInvoice = params.get('invoice');
  if (queryInvoice && queryInvoice.trim()) {
    return queryInvoice.trim();
  }
  const urlPath = (req.url || '').split('?')[0];
  const segments = urlPath.split('/').filter(Boolean);
  const last = segments[segments.length - 1];
  return last ? decodeURIComponent(last.trim()) : '';
}

export function handleAuthProviders(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  sendJson(res, 200, {
    google: Boolean(process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET']),
    discord: Boolean(process.env['DISCORD_CLIENT_ID'] && process.env['DISCORD_CLIENT_SECRET']),
  });
}

export function handleAuthUrl(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  const paramsQuery = getQueryParams(req);
  const provider = parseProvider(paramsQuery.get('provider'));
  if (!provider) {
    sendJson(res, 400, { error: 'Provider login tidak valid.' });
    return;
  }

  const config = PROVIDERS[provider];
  const clientId = (process.env[config.clientIdEnv] || '').trim();
  const clientSecret = (process.env[config.clientSecretEnv] || '').trim();
  if (!clientId || !clientSecret) {
    sendJson(res, 400, {
      error: `Login ${config.label} belum dikonfigurasi. Tambahkan ${config.clientIdEnv} dan ${config.clientSecretEnv} pada Environment Variables server.`,
    });
    return;
  }

  const pkce = provider === 'google' ? createPkcePair() : undefined;
  const { state, stateCookieToken } = createSignedOAuthState(provider, pkce?.codeVerifier);
  const { secure, sameSite } = getCookieSecurityFlags(req);

  appendSetCookie(res, STATE_COOKIE_NAME, stateCookieToken, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    maxAgeSec: STATE_MAX_AGE_SEC,
  });

  const authParams = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri('/auth/callback'),
    response_type: 'code',
    scope: config.scope,
    state,
  });

  if (provider === 'google' && pkce) {
    authParams.set('code_challenge', pkce.codeChallenge);
    authParams.set('code_challenge_method', 'S256');
    authParams.set('access_type', 'online');
    authParams.set('prompt', 'select_account');
  } else if (provider === 'discord') {
    authParams.set('prompt', 'consent');
  }

  sendJson(res, 200, { url: `${config.authorizeUrl}?${authParams.toString()}` });
}

async function fetchUserProfile(
  provider: OAuthProvider,
  accessToken: string,
): Promise<OAuthUserProfile> {
  if (provider === 'google') {
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(8000),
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
    signal: AbortSignal.timeout(8000),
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

export async function handleAuthCallback(req: RequestLike, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }

  const params = getQueryParams(req);
  const error = params.get('error') || undefined;
  const code = params.get('code') || undefined;
  const state = params.get('state') || undefined;
  const cookies = parseCookies(req);
  const stateCookieToken = cookies[STATE_COOKIE_NAME];

  clearCookie(res, STATE_COOKIE_NAME, req, '/');

  const verifiedState = verifySignedOAuthState(state, stateCookieToken);
  if (error || !code || !verifiedState) {
    sendHtml(
      res,
      400,
      renderOAuthCallbackHtml(
        false,
        verifiedState?.provider,
        error || 'Sesi login tidak valid atau kedaluwarsa.',
      ),
    );
    return;
  }

  const { provider, codeVerifier } = verifiedState;
  const config = PROVIDERS[provider];
  const clientId = (process.env[config.clientIdEnv] || '').trim();
  const clientSecret = (process.env[config.clientSecretEnv] || '').trim();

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
      signal: AbortSignal.timeout(10000),
    });

    const tokenData = (await tokenResp.json()) as { access_token?: string; error?: string };
    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error || 'Token exchange failed');
    }

    const userProfile = await fetchUserProfile(provider, tokenData.access_token);
    const sessionToken = createSignedSessionToken(provider, userProfile);
    const { secure, sameSite } = getCookieSecurityFlags(req);

    appendSetCookie(res, SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure,
      sameSite,
      path: '/',
      maxAgeSec: SESSION_MAX_AGE_SEC,
    });

    sendHtml(res, 200, renderOAuthCallbackHtml(true, provider));
  } catch (err) {
    console.error(`OAuth ${provider} callback error:`, err);
    sendHtml(
      res,
      500,
      renderOAuthCallbackHtml(false, provider, `Gagal menyelesaikan login ${config.label}.`),
    );
  }
}

export function handleAuthStatus(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  const cookies = parseCookies(req);
  const session = verifySignedSessionToken(cookies[SESSION_COOKIE_NAME]);
  sendJson(res, 200, {
    connected: Boolean(session),
    provider: session?.provider ?? null,
  });
}

export function handleAuthMe(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  const cookies = parseCookies(req);
  const session = verifySignedSessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!session) {
    sendJson(res, 200, { user: null });
    return;
  }
  sendJson(res, 200, { user: session.user });
}

export function handleAuthLogout(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'POST') {
    sendMethodNotAllowed(res, ['POST']);
    return;
  }
  if (!isAllowedRequestOrigin(req)) {
    sendJson(res, 403, { error: 'Forbidden origin' });
    return;
  }
  clearCookie(res, SESSION_COOKIE_NAME, req, '/');
  sendJson(res, 200, { ok: true });
}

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

const globalRobloxCache = globalThis as typeof globalThis & {
  __skybloxRobloxAvatarCache?: Map<string, RobloxCacheEntry>;
};
const robloxAvatarCache = (globalRobloxCache.__skybloxRobloxAvatarCache ??= new Map());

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

export async function handleRobloxAvatar(req: RequestLike, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  const params = getQueryParams(req);
  const rawUsername = (params.get('username') || '').trim();
  if (!ROBLOX_USERNAME_REGEX.test(rawUsername)) {
    sendJson(res, 400, {
      found: false,
      message: 'Username Roblox hanya boleh huruf, angka, dan underscore (3–20 karakter).',
    });
    return;
  }

  const cacheKey = rawUsername.toLowerCase();
  const cached = robloxAvatarCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    sendJson(res, cached.status, cached.payload);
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
      sendJson(res, 404, notFoundPayload);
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
    sendJson(res, 200, foundPayload);
  } catch (err) {
    console.error('Roblox avatar lookup error:', err);
    sendJson(res, 500, {
      found: false,
      message: 'Gagal menghubungi server Roblox. Silakan coba lagi.',
    });
  }
}

export function handleDanaConfig(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  const cfg = getDanaEnvConfig();
  sendJson(res, 200, {
    configured: cfg.configured,
    mode: cfg.mode,
    qrisMode: cfg.configured ? 'dynamic' : 'static',
    staticQris: {
      merchantName: STATIC_QRIS_MERCHANT_NAME,
      nmid: STATIC_QRIS_NMID,
      imageUrl: STATIC_QRIS_IMAGE_PATH,
    },
    webhookPath: DANA_WEBHOOK_PATH,
  });
}

export function handleHealth(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  const backend = getPersistenceBackend();
  sendJson(res, 200, {
    ok: true,
    runtime: process.env['VERCEL'] ? 'vercel-serverless' : 'node-express',
    appUrl: getAppUrl(),
    persistence: backend,
    adminConfigured: isAdminPasswordConfigured(),
    oauthConfigured: {
      google: Boolean(process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET']),
      discord: Boolean(process.env['DISCORD_CLIENT_ID'] && process.env['DISCORD_CLIENT_SECRET']),
    },
    qrisMode: getDanaEnvConfig().configured ? 'dynamic' : 'static',
  });
}

export async function handleCreateOrder(req: RequestLike, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendMethodNotAllowed(res, ['POST']);
    return;
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await readJsonBody(req);
    body = parsed.parsed;
  } catch {
    sendJson(res, 400, { error: 'Format body JSON tidak valid.' });
    return;
  }

  const productId = typeof body['productId'] === 'string' ? body['productId'].trim() : '';
  const product = getProductById(productId);
  if (!product) {
    sendJson(res, 400, { error: 'Produk tidak ditemukan atau tidak valid.' });
    return;
  }

  const paymentMethodId: ServerOrder['paymentMethodId'] =
    body['paymentMethodId'] === 'gopay'
      ? 'gopay'
      : body['paymentMethodId'] === 'dana'
        ? 'dana'
        : 'qris';
  const username =
    typeof body['username'] === 'string' ? body['username'].trim().slice(0, 40) : '';
  const whatsapp =
    typeof body['whatsapp'] === 'string'
      ? body['whatsapp'].replace(/[^0-9+]/g, '').slice(0, 20)
      : '';

  if (whatsapp.length < 8) {
    sendJson(res, 400, { error: 'Nomor WhatsApp aktif minimal 8 digit.' });
    return;
  }
  if (product.category === 'via_username' && username.length < 3) {
    sendJson(res, 400, { error: 'Username Roblox minimal 3 karakter.' });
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
    qrisMode: 'static',
    qrisImageUrl: STATIC_QRIS_IMAGE_PATH,
    qrContent: null,
    ageGroup:
      body['ageGroup'] === '18_plus' || body['ageGroup'] === 'under_18'
        ? body['ageGroup']
        : undefined,
    adminNote:
      typeof body['adminNote'] === 'string' ? body['adminNote'].trim().slice(0, 200) : undefined,
    twoFactorConfirmed: Boolean(body['twoFactorConfirmed']),
  };

  let qrisMessage: string | null = null;

  // Dynamic DANA QRIS is OPTIONAL; static QRIS DANA Bisnis works directly without API keys.
  if (paymentMethodId === 'qris' && danaCfg.configured) {
    try {
      const qrResult = await generateDanaDynamicQris(serverOrder);
      serverOrder.qrContent = qrResult.qrContent;
      serverOrder.danaReferenceNo = qrResult.referenceNo;
      serverOrder.qrisMode = 'dynamic';
    } catch (err) {
      console.error('DANA dynamic QRIS fallback to static QRIS:', err);
      serverOrder.qrContent = null;
      serverOrder.qrisMode = 'static';
      qrisMessage =
        'QRIS dinamis sedang tidak tersedia, otomatis menggunakan QRIS statis resmi Skystore, Sembako.';
    }
  }

  try {
    await saveOrder(serverOrder);
    sendJson(res, 201, {
      order: toPublicOrderResponse(serverOrder),
      qrisMessage,
      storageMode: getPersistenceBackend(),
    });
  } catch (err) {
    handleStoreError(res, err, 'Gagal menyimpan pesanan ke database.');
  }
}

export async function handleGetOrderByInvoice(
  req: RequestLike,
  res: ServerResponse,
  explicitInvoice?: string,
): Promise<void> {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  const invoice = extractInvoiceParam(req, explicitInvoice);
  if (!/^SKY-[A-Z0-9-]{4,32}$/.test(invoice)) {
    sendJson(res, 400, { error: 'Format nomor invoice tidak valid.' });
    return;
  }

  try {
    const order = await getOrderByInvoice(invoice);
    if (!order) {
      sendJson(res, 404, { error: 'Pesanan tidak ditemukan di server.' });
      return;
    }
    sendJson(res, 200, { order: toPublicOrderResponse(order) });
  } catch (err) {
    handleStoreError(res, err, 'Gagal membaca status pesanan dari database.');
  }
}

export async function handleDanaWebhook(req: RequestLike, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendMethodNotAllowed(res, ['POST']);
    return;
  }

  const danaCfg = getDanaEnvConfig();
  if (!danaCfg.publicKey) {
    sendJson(res, 503, {
      responseCode: '5035600',
      responseMessage: 'DANA webhook public key is not configured on server',
    });
    return;
  }

  let parsedBody: Record<string, unknown>;
  let rawBody: string;
  try {
    const read = await readJsonBody(req);
    parsedBody = read.parsed;
    rawBody = read.rawBody;
  } catch {
    sendJson(res, 400, {
      responseCode: '4005600',
      responseMessage: 'Invalid JSON payload',
    });
    return;
  }

  const signature =
    typeof req.headers['x-signature'] === 'string' ? req.headers['x-signature'] : undefined;
  const timestamp =
    typeof req.headers['x-timestamp'] === 'string' ? req.headers['x-timestamp'] : undefined;

  if (!isTimestampWithinWindow(timestamp)) {
    sendJson(res, 401, {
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
    sendJson(res, 401, {
      responseCode: '4015600',
      responseMessage: 'Invalid webhook signature',
    });
    return;
  }

  const payload = parsedBody as {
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
    sendJson(res, 400, {
      responseCode: '4005600',
      responseMessage: 'Missing or invalid payment notification fields',
    });
    return;
  }

  try {
    const order = await getOrderByInvoice(invoice);
    if (!order) {
      sendJson(res, 404, {
        responseCode: '4045601',
        responseMessage: 'Order not found',
      });
      return;
    }

    if (Math.round(paidAmount) !== order.total) {
      sendJson(res, 400, {
        responseCode: '4005602',
        responseMessage: 'Amount mismatch',
      });
      return;
    }

    const eventKey = `${invoice}:${payload.originalReferenceNo || payload.trxId || ''}:${rawStatus}`;
    const claimed = await claimWebhookEvent(eventKey);
    if (!claimed) {
      sendJson(res, 200, {
        responseCode: '2005600',
        responseMessage: 'Successful',
      });
      return;
    }

    const mapped = mapDanaStatusToPaymentStatus(rawStatus);
    if (!mapped) {
      sendJson(res, 400, {
        responseCode: '4005603',
        responseMessage: 'Unknown transaction status',
      });
      return;
    }

    if (order.paymentStatus !== 'PEMBAYARAN_BERHASIL') {
      const updatedOrder: ServerOrder = {
        ...order,
        paymentStatus: mapped.paymentStatus,
        status: mapped.status,
        danaReferenceNo: payload.originalReferenceNo || order.danaReferenceNo,
        paidAt:
          mapped.paymentStatus === 'PEMBAYARAN_BERHASIL'
            ? typeof payload.paidTime === 'string'
              ? payload.paidTime
              : new Date().toISOString()
            : order.paidAt,
      };
      await saveOrder(updatedOrder);
    }

    sendJson(res, 200, {
      responseCode: '2005600',
      responseMessage: 'Successful',
    });
  } catch (err) {
    handleStoreError(res, err, 'Gagal memproses webhook DANA.');
  }
}

export async function handleAdminLogin(req: RequestLike, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendMethodNotAllowed(res, ['POST']);
    return;
  }
  if (!isAllowedRequestOrigin(req)) {
    sendJson(res, 403, { error: 'Forbidden origin' });
    return;
  }

  if (!isAdminPasswordConfigured()) {
    const hint = isVercelProduction()
      ? 'ADMIN_PASSWORD belum diatur di Environment Variables Vercel.'
      : 'ADMIN_PASSWORD belum diatur di environment server (.env / Settings > Secrets).';
    sendJson(res, 503, { error: hint });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = (await readJsonBody(req)).parsed;
  } catch {
    sendJson(res, 400, { error: 'Format body JSON tidak valid.' });
    return;
  }

  const password = typeof body['password'] === 'string' ? body['password'] : '';
  if (!verifyAdminPassword(password)) {
    sendJson(res, 401, { error: 'Kata sandi salah! Akses ditolak.' });
    return;
  }

  const token = createAdminSessionToken();
  const { secure, sameSite } = getCookieSecurityFlags(req);
  appendSetCookie(res, ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    maxAgeSec: ADMIN_COOKIE_MAX_AGE_SEC,
  });

  sendJson(res, 200, { authenticated: true });
}

export function handleAdminSession(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  sendJson(res, 200, {
    authenticated: isAdminRequestAuthenticated(req),
    configured: isAdminPasswordConfigured(),
    persistence: getPersistenceBackend(),
  });
}

export function handleAdminLogout(req: RequestLike, res: ServerResponse): void {
  if (req.method !== 'POST') {
    sendMethodNotAllowed(res, ['POST']);
    return;
  }
  if (!isAllowedRequestOrigin(req)) {
    sendJson(res, 403, { error: 'Forbidden origin' });
    return;
  }
  clearCookie(res, ADMIN_COOKIE_NAME, req, '/');
  sendJson(res, 200, { ok: true });
}

export async function handleAdminListOrders(req: RequestLike, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendMethodNotAllowed(res, ['GET']);
    return;
  }
  if (!isAdminRequestAuthenticated(req)) {
    sendJson(res, 401, { error: 'Sesi admin tidak valid atau sudah berakhir. Silakan login ulang.' });
    return;
  }

  try {
    const orders = await listOrders(500);
    sendJson(res, 200, {
      orders: orders.map(toAdminOrderResponse),
      storageMode: getPersistenceBackend(),
    });
  } catch (err) {
    handleStoreError(res, err, 'Gagal memuat daftar pesanan dari database.');
  }
}

const ALLOWED_ADMIN_STATUSES: ReadonlySet<OrderLegacyStatus> = new Set([
  'PENDING',
  'PROSES',
  'SUKSES',
  'EXPIRED',
  'FAILED',
]);

function paymentStatusForAdminStatus(status: OrderLegacyStatus): PaymentStatusLabel {
  if (status === 'PROSES' || status === 'SUKSES') return 'PEMBAYARAN_BERHASIL';
  if (status === 'EXPIRED') return 'KEDALUWARSA';
  if (status === 'FAILED') return 'GAGAL';
  return 'MENUNGGU_PEMBAYARAN';
}

export async function handleAdminOrderItem(
  req: RequestLike,
  res: ServerResponse,
  explicitInvoice?: string,
): Promise<void> {
  if (req.method !== 'PATCH' && req.method !== 'DELETE') {
    sendMethodNotAllowed(res, ['PATCH', 'DELETE']);
    return;
  }
  if (!isAllowedRequestOrigin(req)) {
    sendJson(res, 403, { error: 'Forbidden origin' });
    return;
  }
  if (!isAdminRequestAuthenticated(req)) {
    sendJson(res, 401, { error: 'Sesi admin tidak valid atau sudah berakhir. Silakan login ulang.' });
    return;
  }

  const invoice = extractInvoiceParam(req, explicitInvoice);
  if (!/^SKY-[A-Z0-9-]{4,32}$/.test(invoice)) {
    sendJson(res, 400, { error: 'Format nomor invoice tidak valid.' });
    return;
  }

  if (req.method === 'DELETE') {
    try {
      const deleted = await deleteOrderByInvoice(invoice);
      if (!deleted) {
        sendJson(res, 404, { error: 'Pesanan tidak ditemukan.' });
        return;
      }
      sendJson(res, 200, { ok: true, invoice });
    } catch (err) {
      handleStoreError(res, err, 'Gagal menghapus pesanan dari database.');
    }
    return;
  }

  // PATCH status update
  let body: Record<string, unknown>;
  try {
    body = (await readJsonBody(req)).parsed;
  } catch {
    sendJson(res, 400, { error: 'Format body JSON tidak valid.' });
    return;
  }

  const rawStatus = typeof body['status'] === 'string' ? body['status'].toUpperCase() : '';
  if (!ALLOWED_ADMIN_STATUSES.has(rawStatus as OrderLegacyStatus)) {
    sendJson(res, 400, { error: 'Status pesanan tidak valid.' });
    return;
  }
  const nextStatus = rawStatus as OrderLegacyStatus;

  try {
    const order = await getOrderByInvoice(invoice);
    if (!order) {
      sendJson(res, 404, { error: 'Pesanan tidak ditemukan.' });
      return;
    }
    const nextPaymentStatus = paymentStatusForAdminStatus(nextStatus);
    const updatedOrder: ServerOrder = {
      ...order,
      status: nextStatus,
      paymentStatus: nextPaymentStatus,
      paidAt:
        nextPaymentStatus === 'PEMBAYARAN_BERHASIL'
          ? order.paidAt || new Date().toISOString()
          : order.paidAt,
    };
    await saveOrder(updatedOrder);
    sendJson(res, 200, { order: toAdminOrderResponse(updatedOrder) });
  } catch (err) {
    handleStoreError(res, err, 'Gagal memperbarui status pesanan.');
  }
}
