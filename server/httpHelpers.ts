import type { IncomingMessage, ServerResponse } from 'node:http';

export interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'lax' | 'none' | 'strict';
  path?: string;
  maxAgeSec?: number;
}

export interface RequestLike extends IncomingMessage {
  query?: Record<string, unknown>;
  body?: unknown;
  rawBody?: string;
  cookies?: Record<string, string | undefined>;
}

export function isVercelProduction(): boolean {
  return process.env['VERCEL'] === '1' || Boolean(process.env['VERCEL_ENV'] === 'production');
}

export function getAppUrl(): string {
  const configured = (process.env['APP_URL'] || '').trim();
  if (configured && configured !== 'MY_APP_URL') {
    return configured.replace(/\/+$/, '');
  }
  if (process.env['VERCEL']) {
    return 'https://skyblox.my.id';
  }
  return 'http://localhost:3000';
}

export function getExpectedOrigin(): string {
  return new URL(getAppUrl()).origin;
}

export function getRequestOriginFromHeaders(req: IncomingMessage): string | null {
  const rawHost = req.headers['x-forwarded-host'] || req.headers.host;
  const host = (Array.isArray(rawHost) ? rawHost[0] : rawHost)?.split(',')[0]?.trim();
  if (!host) return null;
  const rawProto = req.headers['x-forwarded-proto'];
  const protoHeader = (Array.isArray(rawProto) ? rawProto[0] : rawProto)?.split(',')[0]?.trim();
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  const proto = protoHeader || (isLocal ? 'http' : 'https');
  try {
    return new URL(`${proto}://${host}`).origin;
  } catch {
    return null;
  }
}

export function isHttpsRequest(req: IncomingMessage): boolean {
  const rawProto = req.headers['x-forwarded-proto'];
  const proto = (Array.isArray(rawProto) ? rawProto[0] : rawProto)?.split(',')[0]?.trim();
  if (proto === 'https') return true;
  if (proto === 'http') return false;
  return getAppUrl().startsWith('https://');
}

export function getCookieSecurityFlags(req: IncomingMessage): {
  secure: boolean;
  sameSite: 'lax' | 'none';
} {
  const secure = isHttpsRequest(req);
  if (!secure) {
    return { secure: false, sameSite: 'lax' };
  }
  const appUrl = getAppUrl();
  const isCrossOriginPreviewHost =
    appUrl.includes('.run.app') || appUrl.includes('.ai.studio');
  const secFetchSite = req.headers['sec-fetch-site'];
  if (isCrossOriginPreviewHost || secFetchSite === 'cross-site') {
    return { secure: true, sameSite: 'none' };
  }
  return { secure: true, sameSite: 'lax' };
}

export function isAllowedRequestOrigin(req: IncomingMessage): boolean {
  const originHeader = req.headers.origin;
  if (!originHeader || typeof originHeader !== 'string') return false;

  const allowed = new Set<string>();
  allowed.add(getExpectedOrigin());

  const headerOrigin = getRequestOriginFromHeaders(req);
  if (headerOrigin) allowed.add(headerOrigin);

  if (process.env['VERCEL']) {
    allowed.add('https://skyblox.my.id');
    allowed.add('https://www.skyblox.my.id');
    const vercelUrl = process.env['VERCEL_URL']?.trim();
    if (vercelUrl) {
      allowed.add(`https://${vercelUrl.replace(/^https?:\/\//, '')}`);
    }
    const vercelProd = process.env['VERCEL_PROJECT_PRODUCTION_URL']?.trim();
    if (vercelProd) {
      allowed.add(`https://${vercelProd.replace(/^https?:\/\//, '')}`);
    }
  }

  return allowed.has(originHeader);
}

export function parseCookies(req: RequestLike): Record<string, string> {
  const result: Record<string, string> = {};
  if (req.cookies && typeof req.cookies === 'object') {
    for (const [k, v] of Object.entries(req.cookies)) {
      if (typeof v === 'string') result[k] = v;
    }
    return result;
  }
  const header = req.headers.cookie;
  if (!header) return result;
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const rawVal = part.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function appendSetCookie(
  res: ServerResponse,
  name: string,
  value: string,
  options: CookieOptions,
): void {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  parts.push(`Path=${options.path || '/'}`);
  if (typeof options.maxAgeSec === 'number') {
    parts.push(`Max-Age=${Math.max(0, Math.floor(options.maxAgeSec))}`);
  }
  if (options.httpOnly !== false) {
    parts.push('HttpOnly');
  }
  if (options.secure) {
    parts.push('Secure');
  }
  if (options.sameSite) {
    const formatted =
      options.sameSite === 'none'
        ? 'None'
        : options.sameSite === 'strict'
          ? 'Strict'
          : 'Lax';
    parts.push(`SameSite=${formatted}`);
  }
  const cookieStr = parts.join('; ');
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', cookieStr);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieStr]);
  }
}

export function clearCookie(
  res: ServerResponse,
  name: string,
  req: IncomingMessage,
  path = '/',
): void {
  const { secure, sameSite } = getCookieSecurityFlags(req);
  appendSetCookie(res, name, '', {
    path,
    maxAgeSec: 0,
    httpOnly: true,
    secure,
    sameSite,
  });
}

export function getQueryParams(req: RequestLike): URLSearchParams {
  if (req.url) {
    const qIdx = req.url.indexOf('?');
    if (qIdx !== -1) {
      return new URLSearchParams(req.url.slice(qIdx + 1));
    }
  }
  const params = new URLSearchParams();
  if (req.query && typeof req.query === 'object') {
    for (const [k, v] of Object.entries(req.query)) {
      if (typeof v === 'string') {
        params.set(k, v);
      } else if (Array.isArray(v) && typeof v[0] === 'string') {
        params.set(k, v[0]);
      }
    }
  }
  return params;
}

export async function readRawBody(req: RequestLike, maxBytes = 256 * 1024): Promise<string> {
  if (typeof req.rawBody === 'string') {
    return req.rawBody;
  }
  if (typeof req.body === 'string') {
    return req.body;
  }
  if (Buffer.isBuffer(req.body)) {
    return req.body.toString('utf8');
  }
  if (req.body && typeof req.body === 'object') {
    return JSON.stringify(req.body);
  }
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export async function readJsonBody(req: RequestLike): Promise<{
  parsed: Record<string, unknown>;
  rawBody: string;
}> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    const rawBody = typeof req.rawBody === 'string' ? req.rawBody : JSON.stringify(req.body);
    return { parsed: req.body as Record<string, unknown>, rawBody };
  }
  const rawBody = await readRawBody(req);
  if (!rawBody.trim()) {
    return { parsed: {}, rawBody: '' };
  }
  const parsed = JSON.parse(rawBody) as unknown;
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    return { parsed: parsed as Record<string, unknown>, rawBody };
  }
  return { parsed: {}, rawBody };
}

export function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export function sendHtml(res: ServerResponse, statusCode: number, html: string): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(html);
}

export function sendMethodNotAllowed(res: ServerResponse, allowed: string[]): void {
  res.setHeader('Allow', allowed.join(', '));
  sendJson(res, 405, { error: 'Metode HTTP tidak diizinkan.' });
}
