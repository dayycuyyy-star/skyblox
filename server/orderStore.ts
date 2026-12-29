import type { ServerOrder } from './danaQris.js';
import { isVercelProduction } from './httpHelpers.js';

const ORDERS_INDEX_KEY = 'skyblox:orders:index';
const ORDER_KEY_PREFIX = 'skyblox:order:';
const WEBHOOK_KEY_PREFIX = 'skyblox:webhook:';
const WEBHOOK_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const MAX_ORDERS_IN_DEV_MEMORY = 5000;
const MAX_WEBHOOKS_IN_DEV_MEMORY = 10000;

export type PersistenceBackend = 'upstash_redis' | 'memory_dev_only' | 'unconfigured_production';

interface UpstashConfig {
  url: string;
  token: string;
}

const globalDevStore = globalThis as typeof globalThis & {
  __skybloxServerOrders?: Map<string, ServerOrder>;
  __skybloxProcessedDanaWebhooks?: Set<string>;
};

const devMemoryOrders = (globalDevStore.__skybloxServerOrders ??= new Map());
const devMemoryWebhooks = (globalDevStore.__skybloxProcessedDanaWebhooks ??= new Set());

function getUpstashConfig(): UpstashConfig | null {
  const url = (
    process.env['UPSTASH_REDIS_REST_URL'] ||
    process.env['KV_REST_API_URL'] ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const token = (
    process.env['UPSTASH_REDIS_REST_TOKEN'] ||
    process.env['KV_REST_API_TOKEN'] ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url, token };
}

export function getPersistenceBackend(): PersistenceBackend {
  if (getUpstashConfig()) return 'upstash_redis';
  if (isVercelProduction()) return 'unconfigured_production';
  return 'memory_dev_only';
}

export class PersistenceNotConfiguredError extends Error {
  constructor() {
    super(
      'Database pesanan persisten belum dikonfigurasi di Vercel. Tambahkan UPSTASH_REDIS_REST_URL dan UPSTASH_REDIS_REST_TOKEN (atau KV_REST_API_URL & KV_REST_API_TOKEN dari integrasi Vercel Upstash/KV) di Environment Variables Vercel.',
    );
    this.name = 'PersistenceNotConfiguredError';
  }
}

async function upstashCommand<T = unknown>(command: Array<string | number>): Promise<T> {
  const cfg = getUpstashConfig();
  if (!cfg) {
    throw new PersistenceNotConfiguredError();
  }
  const resp = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(8000),
  });
  const data = (await resp.json()) as { result?: T; error?: string };
  if (!resp.ok || data.error) {
    throw new Error(data.error || `Upstash REST HTTP ${resp.status}`);
  }
  return data.result as T;
}

function applyExpiryTransition(order: ServerOrder): { order: ServerOrder; changed: boolean } {
  if (order.paymentStatus === 'MENUNGGU_PEMBAYARAN' && Date.now() >= order.expiresAt) {
    return {
      order: {
        ...order,
        paymentStatus: 'KEDALUWARSA',
        status: 'EXPIRED',
      },
      changed: true,
    };
  }
  return { order, changed: false };
}

export async function saveOrder(order: ServerOrder): Promise<void> {
  const backend = getPersistenceBackend();
  if (backend === 'unconfigured_production') {
    throw new PersistenceNotConfiguredError();
  }

  if (backend === 'upstash_redis') {
    const key = `${ORDER_KEY_PREFIX}${order.invoice}`;
    await upstashCommand(['SET', key, JSON.stringify(order)]);
    await upstashCommand(['ZADD', ORDERS_INDEX_KEY, order.createdAtMs, order.invoice]);
    return;
  }

  while (devMemoryOrders.size >= MAX_ORDERS_IN_DEV_MEMORY) {
    const oldestKey = devMemoryOrders.keys().next().value;
    if (!oldestKey) break;
    devMemoryOrders.delete(oldestKey);
  }
  devMemoryOrders.set(order.invoice, order);
}

export async function getOrderByInvoice(invoice: string): Promise<ServerOrder | null> {
  const backend = getPersistenceBackend();
  if (backend === 'unconfigured_production') {
    throw new PersistenceNotConfiguredError();
  }

  let order: ServerOrder | null = null;
  if (backend === 'upstash_redis') {
    const raw = await upstashCommand<string | null>(['GET', `${ORDER_KEY_PREFIX}${invoice}`]);
    if (!raw || typeof raw !== 'string') return null;
    try {
      order = JSON.parse(raw) as ServerOrder;
    } catch {
      return null;
    }
  } else {
    order = devMemoryOrders.get(invoice) ?? null;
  }

  if (!order) return null;
  const transitioned = applyExpiryTransition(order);
  if (transitioned.changed) {
    await saveOrder(transitioned.order);
  }
  return transitioned.order;
}

export async function listOrders(limit = 500): Promise<ServerOrder[]> {
  const backend = getPersistenceBackend();
  if (backend === 'unconfigured_production') {
    throw new PersistenceNotConfiguredError();
  }

  const safeLimit = Math.max(1, Math.min(1000, Math.floor(limit)));
  if (backend === 'upstash_redis') {
    const invoices = await upstashCommand<string[]>([
      'ZREVRANGE',
      ORDERS_INDEX_KEY,
      0,
      safeLimit - 1,
    ]);
    if (!Array.isArray(invoices) || invoices.length === 0) return [];
    const keys = invoices.map((inv) => `${ORDER_KEY_PREFIX}${inv}`);
    const raws = await upstashCommand<Array<string | null>>(['MGET', ...keys]);
    if (!Array.isArray(raws)) return [];
    const orders: ServerOrder[] = [];
    for (const raw of raws) {
      if (!raw || typeof raw !== 'string') continue;
      try {
        const parsed = JSON.parse(raw) as ServerOrder;
        orders.push(applyExpiryTransition(parsed).order);
      } catch {
        // skip corrupted row
      }
    }
    return orders;
  }

  return Array.from(devMemoryOrders.values())
    .sort((a, b) => b.createdAtMs - a.createdAtMs)
    .slice(0, safeLimit)
    .map((o) => applyExpiryTransition(o).order);
}

export async function deleteOrderByInvoice(invoice: string): Promise<boolean> {
  const backend = getPersistenceBackend();
  if (backend === 'unconfigured_production') {
    throw new PersistenceNotConfiguredError();
  }

  if (backend === 'upstash_redis') {
    const deleted = await upstashCommand<number>(['DEL', `${ORDER_KEY_PREFIX}${invoice}`]);
    await upstashCommand(['ZREM', ORDERS_INDEX_KEY, invoice]);
    return Number(deleted) > 0;
  }

  return devMemoryOrders.delete(invoice);
}

export async function claimWebhookEvent(eventKey: string): Promise<boolean> {
  const backend = getPersistenceBackend();
  if (backend === 'unconfigured_production') {
    throw new PersistenceNotConfiguredError();
  }

  if (backend === 'upstash_redis') {
    const res = await upstashCommand<string | null>([
      'SET',
      `${WEBHOOK_KEY_PREFIX}${eventKey}`,
      '1',
      'EX',
      WEBHOOK_TTL_SECONDS,
      'NX',
    ]);
    return res === 'OK';
  }

  if (devMemoryWebhooks.has(eventKey)) return false;
  if (devMemoryWebhooks.size >= MAX_WEBHOOKS_IN_DEV_MEMORY) {
    const oldest = devMemoryWebhooks.values().next().value;
    if (oldest) devMemoryWebhooks.delete(oldest);
  }
  devMemoryWebhooks.add(eventKey);
  return true;
}
