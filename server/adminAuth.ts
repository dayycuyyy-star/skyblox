import crypto from 'node:crypto';
import type { RequestLike } from './httpHelpers.js';
import { parseCookies } from './httpHelpers.js';
import { signPayloadToken, verifyPayloadToken } from './oauthHelpers.js';

export const ADMIN_COOKIE_NAME = 'skyblox_admin_session';
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const ADMIN_COOKIE_MAX_AGE_SEC = Math.floor(ADMIN_SESSION_TTL_MS / 1000);

interface AdminSessionPayload {
  role: 'admin';
  exp: number;
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean((process.env['ADMIN_PASSWORD'] || '').trim());
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = (process.env['ADMIN_PASSWORD'] || '').trim();
  if (!configured || !candidate) return false;

  const expectedHash = crypto.createHash('sha256').update(configured, 'utf8').digest();
  const actualHash = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  return crypto.timingSafeEqual(expectedHash, actualHash);
}

export function createAdminSessionToken(): string {
  const payload: AdminSessionPayload = {
    role: 'admin',
    exp: Date.now() + ADMIN_SESSION_TTL_MS,
  };
  return signPayloadToken(payload, 'admin_session');
}

export function isAdminRequestAuthenticated(req: RequestLike): boolean {
  const cookies = parseCookies(req);
  const token = cookies[ADMIN_COOKIE_NAME];
  const payload = verifyPayloadToken<AdminSessionPayload>(token, 'admin_session');
  return Boolean(payload && payload.role === 'admin');
}
