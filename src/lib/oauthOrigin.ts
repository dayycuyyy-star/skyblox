export function isTrustedOAuthOrigin(origin: string): boolean {
  return origin === window.location.origin;
}

export function getSafeAvatarUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}
