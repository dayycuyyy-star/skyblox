import crypto from 'node:crypto';
import { getAppUrl } from './httpHelpers.js';

export type OAuthProvider = 'google' | 'discord';

export interface OAuthUserProfile {
  provider: OAuthProvider;
  id: string;
  name: string;
  email?: string;
  avatar?: string;
}

interface SignedOAuthStatePayload {
  provider: OAuthProvider;
  state: string;
  codeVerifier?: string;
  exp: number;
}

interface SignedSessionPayload {
  provider: OAuthProvider;
  user: OAuthUserProfile;
  exp: number;
}

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const STATE_COOKIE_NAME = 'oauth_state_nonce';
export const SESSION_COOKIE_NAME = 'oauth_session';
export const SESSION_MAX_AGE_SEC = Math.floor(SESSION_TTL_MS / 1000);
export const STATE_MAX_AGE_SEC = Math.floor(STATE_TTL_MS / 1000);

const globalSigning = globalThis as typeof globalThis & {
  __skybloxEphemeralSigningSecret?: string;
};

export function getSigningSecret(): string {
  const fromEnv = (process.env['SESSION_SECRET'] || '').trim();
  if (fromEnv.length >= 16) return fromEnv;
  if (!globalSigning.__skybloxEphemeralSigningSecret) {
    globalSigning.__skybloxEphemeralSigningSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalSigning.__skybloxEphemeralSigningSecret;
}

export function signPayloadToken<T extends { exp: number }>(payload: T, purpose: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${purpose}.${encoded}`, 'utf8')
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyPayloadToken<T extends { exp: number }>(
  token: string | undefined,
  purpose: string,
): T | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const encoded = token.slice(0, dotIdx);
  const incomingSig = token.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${purpose}.${encoded}`, 'utf8')
    .digest('base64url');

  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  const actualBuf = Buffer.from(incomingSig, 'utf8');
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getRedirectUri(callbackPath = '/auth/callback'): string {
  return `${getAppUrl()}${callbackPath}`;
}

export function isValidHttpsUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function createPkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier, 'ascii')
    .digest('base64url');
  return { codeVerifier, codeChallenge };
}

export function createSignedOAuthState(
  provider: OAuthProvider,
  codeVerifier?: string,
): { state: string; stateCookieToken: string } {
  const state = crypto.randomBytes(24).toString('hex');
  const payload: SignedOAuthStatePayload = {
    provider,
    state,
    codeVerifier,
    exp: Date.now() + STATE_TTL_MS,
  };
  return {
    state,
    stateCookieToken: signPayloadToken(payload, 'oauth_state'),
  };
}

export function verifySignedOAuthState(
  incomingState: string | undefined,
  stateCookieToken: string | undefined,
): { provider: OAuthProvider; codeVerifier?: string } | null {
  if (!incomingState || !stateCookieToken) return null;
  const payload = verifyPayloadToken<SignedOAuthStatePayload>(stateCookieToken, 'oauth_state');
  if (!payload) return null;

  const expectedBuf = Buffer.from(payload.state, 'utf8');
  const actualBuf = Buffer.from(incomingState, 'utf8');
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return null;
  }
  return { provider: payload.provider, codeVerifier: payload.codeVerifier };
}

export function createSignedSessionToken(
  provider: OAuthProvider,
  user: OAuthUserProfile,
): string {
  const payload: SignedSessionPayload = {
    provider,
    user,
    exp: Date.now() + SESSION_TTL_MS,
  };
  return signPayloadToken(payload, 'oauth_session');
}

export function verifySignedSessionToken(
  token: string | undefined,
): { provider: OAuthProvider; user: OAuthUserProfile } | null {
  const payload = verifyPayloadToken<SignedSessionPayload>(token, 'oauth_session');
  if (!payload || !payload.user?.id || !payload.provider) return null;
  return { provider: payload.provider, user: payload.user };
}

export function renderOAuthCallbackHtml(
  success: boolean,
  provider?: OAuthProvider,
  errorMessage?: string,
): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS', provider }
    : {
        type: 'OAUTH_AUTH_ERROR',
        provider,
        error: errorMessage || 'Autentikasi gagal. Silakan coba lagi.',
      };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'Login berhasil! Jendela ini akan tertutup otomatis.'
    : 'Login gagal. Kamu bisa menutup jendela ini dan mencoba lagi.';

  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Skyblox Login</title>
  </head>
  <body style="font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #eff6ff; color: #0f172a; text-align: center; padding: 24px;">
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}
