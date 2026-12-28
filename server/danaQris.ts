import crypto from 'node:crypto';

export type PaymentStatusLabel =
  | 'MENUNGGU_PEMBAYARAN'
  | 'PEMBAYARAN_BERHASIL'
  | 'KEDALUWARSA'
  | 'GAGAL';

export type OrderLegacyStatus = 'PENDING' | 'PROSES' | 'SUKSES' | 'EXPIRED' | 'FAILED';

export type DanaMode = 'production' | 'sandbox' | 'unconfigured';

export interface ServerOrder {
  invoice: string;
  createdAt: string;
  createdAtMs: number;
  expiresAt: number;
  productId: string;
  productName: string;
  amountUnits: number;
  category: 'via_username' | 'gift_card';
  paymentMethodId: 'qris' | 'gopay' | 'dana';
  username: string;
  whatsapp: string;
  subtotal: number;
  fee: number;
  total: number;
  currency: 'IDR';
  status: OrderLegacyStatus;
  paymentStatus: PaymentStatusLabel;
  danaMode: DanaMode;
  danaReferenceNo?: string;
  qrContent?: string | null;
  paidAt?: string;
  ageGroup?: '18_plus' | 'under_18';
  adminNote?: string;
  twoFactorConfirmed?: boolean;
}

export interface CatalogPriceEntry {
  id: string;
  name: string;
  amount: number;
  basePrice: number;
  category: 'via_username' | 'gift_card';
}

// Authoritative server-side price table (synced with src/data/robuxData.ts)
// Client-submitted prices are NEVER trusted when creating a payment order.
export const AUTHORITATIVE_PRODUCTS: readonly CatalogPriceEntry[] = [
  { id: 'rbx-100', name: '100 Robux', amount: 100, basePrice: 11213, category: 'via_username' },
  { id: 'rbx-300', name: '300 Robux', amount: 300, basePrice: 35000, category: 'via_username' },
  { id: 'rbx-400', name: '400 Robux', amount: 400, basePrice: 43000, category: 'via_username' },
  { id: 'rbx-500', name: '500 Robux', amount: 500, basePrice: 55000, category: 'via_username' },
  { id: 'rbx-600', name: '600 Robux', amount: 600, basePrice: 77000, category: 'via_username' },
  { id: 'rbx-700', name: '700 Robux', amount: 700, basePrice: 70000, category: 'via_username' },
  { id: 'rbx-800', name: '800 Robux', amount: 800, basePrice: 80000, category: 'via_username' },
  { id: 'rbx-900', name: '900 Robux', amount: 900, basePrice: 95000, category: 'via_username' },
  { id: 'rbx-1000', name: '1000 Robux', amount: 1000, basePrice: 110000, category: 'via_username' },
  { id: 'rbx-1500', name: '1500 Robux', amount: 1500, basePrice: 165000, category: 'via_username' },
  { id: 'rbx-2000', name: '2000 Robux', amount: 2000, basePrice: 220000, category: 'via_username' },
  { id: 'rbx-2500', name: '2500 Robux', amount: 2500, basePrice: 275000, category: 'via_username' },
  { id: 'rbx-3000', name: '3000 Robux', amount: 3000, basePrice: 330000, category: 'via_username' },
  { id: 'rbx-3500', name: '3500 Robux', amount: 3500, basePrice: 385000, category: 'via_username' },
  { id: 'rbx-4000', name: '4000 Robux', amount: 4000, basePrice: 440000, category: 'via_username' },
  { id: 'rbx-5000', name: '5000 Robux', amount: 5000, basePrice: 550000, category: 'via_username' },
  { id: 'rbx-10000', name: '10000 Robux', amount: 10000, basePrice: 1100000, category: 'via_username' },
  { id: 'gc-10', name: 'Roblox $10 USD (800 Robux)', amount: 800, basePrice: 168000, category: 'gift_card' },
  { id: 'gc-15', name: 'Roblox $15 USD (1200 Robux)', amount: 1200, basePrice: 252000, category: 'gift_card' },
  { id: 'gc-20', name: 'Roblox $20 USD (1700 Robux)', amount: 1700, basePrice: 335000, category: 'gift_card' },
  { id: 'gc-25', name: 'Roblox $25 USD (2000 Robux)', amount: 2000, basePrice: 419000, category: 'gift_card' },
  { id: 'gc-50', name: 'Roblox $50 USD (4500 Robux)', amount: 4500, basePrice: 838000, category: 'gift_card' },
  { id: 'gc-100', name: 'Roblox $100 USD (10000 Robux)', amount: 10000, basePrice: 1675000, category: 'gift_card' },
];

export const DANA_WEBHOOK_PATH = '/api/webhooks/dana/qris';
export const ORDER_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ORDERS_IN_MEMORY = 5000;
const MAX_PROCESSED_WEBHOOKS = 10000;
const MAX_WEBHOOK_SKEW_MS = 5 * 60 * 1000; // 5 minutes

// Global-anchored repository structure.
// NOTE: Replace this Map with PostgreSQL / Firestore persistence before going live in production
// so orders survive server restarts and scale across multiple container instances.
const globalStore = globalThis as typeof globalThis & {
  __skybloxServerOrders?: Map<string, ServerOrder>;
  __skybloxProcessedDanaWebhooks?: Set<string>;
};

const orderStore = (globalStore.__skybloxServerOrders ??= new Map());
const processedWebhooks = (globalStore.__skybloxProcessedDanaWebhooks ??= new Set());

export function getProductById(productId: string): CatalogPriceEntry | null {
  return AUTHORITATIVE_PRODUCTS.find((p) => p.id === productId) ?? null;
}

export function generateUniqueInvoice(): string {
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  const timePart = Date.now().toString(36).toUpperCase().slice(-5);
  return `SKY-${timePart}-${randomPart}`;
}

export function saveServerOrder(order: ServerOrder): void {
  while (orderStore.size >= MAX_ORDERS_IN_MEMORY) {
    const oldestKey = orderStore.keys().next().value;
    if (!oldestKey) break;
    orderStore.delete(oldestKey);
  }
  orderStore.set(order.invoice, order);
}

export function getServerOrder(invoice: string): ServerOrder | null {
  const order = orderStore.get(invoice);
  if (!order) return null;

  // Automatically transition unpaid expired orders
  if (order.paymentStatus === 'MENUNGGU_PEMBAYARAN' && Date.now() >= order.expiresAt) {
    order.paymentStatus = 'KEDALUWARSA';
    order.status = 'EXPIRED';
  }
  return order;
}

export function markWebhookEventProcessed(eventKey: string): boolean {
  if (processedWebhooks.has(eventKey)) return false;
  if (processedWebhooks.size >= MAX_PROCESSED_WEBHOOKS) {
    const oldest = processedWebhooks.values().next().value;
    if (oldest) processedWebhooks.delete(oldest);
  }
  processedWebhooks.add(eventKey);
  return true;
}

function getEnvPem(name: string): string {
  const raw = process.env[name] || '';
  return raw.replace(/\\n/g, '\n').trim();
}

export function getDanaEnvConfig() {
  const clientId = (process.env['DANA_CLIENT_ID'] || '').trim();
  const clientSecret = (process.env['DANA_CLIENT_SECRET'] || '').trim();
  const merchantId = (process.env['DANA_MERCHANT_ID'] || '').trim();
  const privateKey = getEnvPem('DANA_PRIVATE_KEY');
  const publicKey = getEnvPem('DANA_PUBLIC_KEY');
  const channelId = (process.env['DANA_CHANNEL_ID'] || '95221').trim();
  const envName = (process.env['DANA_ENV'] || 'sandbox').trim().toLowerCase();

  const configured = Boolean(clientId && clientSecret && merchantId && privateKey && publicKey);
  const mode: DanaMode = !configured
    ? 'unconfigured'
    : envName === 'production'
      ? 'production'
      : 'sandbox';
  const baseUrl =
    mode === 'production' ? 'https://api.dana.id' : 'https://api.sandbox.dana.id';

  return {
    configured,
    mode,
    baseUrl,
    clientId,
    clientSecret,
    merchantId,
    privateKey,
    publicKey,
    channelId,
  };
}

function formatIsoTimestampJakarta(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const jakartaMs = date.getTime() + 7 * 60 * 60 * 1000;
  const j = new Date(jakartaMs);
  return (
    `${j.getUTCFullYear()}-${pad(j.getUTCMonth() + 1)}-${pad(j.getUTCDate())}` +
    `T${pad(j.getUTCHours())}:${pad(j.getUTCMinutes())}:${pad(j.getUTCSeconds())}+07:00`
  );
}

function sha256LowerHex(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex').toLowerCase();
}

function minifyJson(rawBody: string): string {
  try {
    return JSON.stringify(JSON.parse(rawBody));
  } catch {
    return rawBody.trim();
  }
}

let cachedAccessToken: { token: string; expiresAt: number } | null = null;

async function getDanaAccessToken(): Promise<string> {
  const cfg = getDanaEnvConfig();
  if (!cfg.configured) {
    throw new Error('Kredensial DANA API belum dikonfigurasi.');
  }

  if (cachedAccessToken && cachedAccessToken.expiresAt > Date.now() + 60_000) {
    return cachedAccessToken.token;
  }

  const timestamp = formatIsoTimestampJakarta();
  const stringToSign = `${cfg.clientId}|${timestamp}`;

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(stringToSign);
  signer.end();
  const signature = signer.sign(cfg.privateKey, 'base64');

  const resp = await fetch(`${cfg.baseUrl}/v1.0/access-token/b2b`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-TIMESTAMP': timestamp,
      'X-CLIENT-KEY': cfg.clientId,
      'X-SIGNATURE': signature,
    },
    body: JSON.stringify({ grantType: 'client_credentials' }),
    signal: AbortSignal.timeout(10000),
  });

  const data = (await resp.json()) as {
    accessToken?: string;
    expiresIn?: string | number;
    responseMessage?: string;
  };
  if (!resp.ok || !data.accessToken) {
    throw new Error(data.responseMessage || 'Gagal mendapatkan access token B2B DANA.');
  }

  const expiresInSec = Number(data.expiresIn || 900);
  cachedAccessToken = {
    token: data.accessToken,
    expiresAt: Date.now() + expiresInSec * 1000,
  };
  return data.accessToken;
}

export async function generateDanaDynamicQris(order: ServerOrder): Promise<{
  qrContent: string;
  referenceNo: string;
}> {
  const cfg = getDanaEnvConfig();
  if (!cfg.configured) {
    throw new Error('Kredensial DANA QRIS API belum dikonfigurasi di server.');
  }

  const endpointPath = '/v1.0/qr/qr-mpm-generate';
  const accessToken = await getDanaAccessToken();
  const timestamp = formatIsoTimestampJakarta();
  const externalId = crypto.randomBytes(12).toString('hex');

  const payload = {
    partnerReferenceNo: order.invoice,
    amount: {
      value: `${order.total.toFixed(2)}`,
      currency: 'IDR',
    },
    merchantId: cfg.merchantId,
    validityPeriod: formatIsoTimestampJakarta(new Date(order.expiresAt)),
  };
  const bodyStr = JSON.stringify(payload);
  const bodyHash = sha256LowerHex(bodyStr);
  const stringToSign = `POST:${endpointPath}:${accessToken}:${bodyHash}:${timestamp}`;

  const hmacSignature = crypto
    .createHmac('sha512', cfg.clientSecret)
    .update(stringToSign)
    .digest('base64');

  const resp = await fetch(`${cfg.baseUrl}${endpointPath}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      'X-TIMESTAMP': timestamp,
      'X-SIGNATURE': hmacSignature,
      'X-PARTNER-ID': cfg.clientId,
      'X-EXTERNAL-ID': externalId,
      'CHANNEL-ID': cfg.channelId,
    },
    body: bodyStr,
    signal: AbortSignal.timeout(10000),
  });

  const data = (await resp.json()) as {
    qrContent?: string;
    referenceNo?: string;
    responseMessage?: string;
  };
  if (!resp.ok || !data.qrContent) {
    throw new Error(data.responseMessage || 'DANA tidak mengembalikan qrContent dinamis.');
  }

  return {
    qrContent: data.qrContent,
    referenceNo: data.referenceNo || order.invoice,
  };
}

export function isTimestampWithinWindow(isoTimestamp: string | undefined): boolean {
  if (!isoTimestamp) return false;
  const ts = Date.parse(isoTimestamp);
  if (Number.isNaN(ts)) return false;
  return Math.abs(Date.now() - ts) <= MAX_WEBHOOK_SKEW_MS;
}

/**
 * Verifies DANA SNAP BI asymmetric webhook signature (RSA-SHA256).
 * Fails closed whenever DANA_PUBLIC_KEY, signature, or timestamp is missing/invalid.
 */
export function verifyDanaWebhookSignature(params: {
  method: string;
  endpointPath: string;
  rawBody: string;
  timestamp: string | undefined;
  signature: string | undefined;
}): boolean {
  const cfg = getDanaEnvConfig();
  if (!cfg.publicKey || !params.signature || !params.timestamp) {
    return false;
  }

  try {
    const bodyHash = sha256LowerHex(minifyJson(params.rawBody));
    // SNAP BI Asymmetric Notify String-to-Sign format:
    // HTTPMethod + ":" + EndpointPath + ":" + Lowercase(HexEncode(SHA-256(minify(RequestBody)))) + ":" + X-TIMESTAMP
    const stringToSign = `${params.method.toUpperCase()}:${params.endpointPath}:${bodyHash}:${params.timestamp}`;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(stringToSign);
    verifier.end();
    return verifier.verify(cfg.publicKey, Buffer.from(params.signature, 'base64'));
  } catch {
    return false;
  }
}

export function mapDanaStatusToPaymentStatus(rawStatus: string | undefined): {
  paymentStatus: PaymentStatusLabel;
  status: OrderLegacyStatus;
} | null {
  switch (rawStatus) {
    case '00':
      return { paymentStatus: 'PEMBAYARAN_BERHASIL', status: 'PROSES' };
    case '01':
    case '02':
    case '03':
      return { paymentStatus: 'MENUNGGU_PEMBAYARAN', status: 'PENDING' };
    case '05':
      return { paymentStatus: 'KEDALUWARSA', status: 'EXPIRED' };
    case '04':
    case '06':
    case '07':
      return { paymentStatus: 'GAGAL', status: 'FAILED' };
    default:
      return null;
  }
}

export function toPublicOrderResponse(order: ServerOrder) {
  return {
    invoice: order.invoice,
    createdAt: order.createdAt,
    expiresAt: order.expiresAt,
    productId: order.productId,
    productName: order.productName,
    amountUnits: order.amountUnits,
    category: order.category,
    paymentMethodId: order.paymentMethodId,
    username: order.username,
    subtotal: order.subtotal,
    fee: order.fee,
    total: order.total,
    currency: order.currency,
    status: order.status,
    paymentStatus: order.paymentStatus,
    danaMode: order.danaMode,
    danaReferenceNo: order.danaReferenceNo,
    qrContent: order.qrContent ?? null,
    paidAt: order.paidAt,
    ageGroup: order.ageGroup,
    adminNote: order.adminNote,
  };
}
