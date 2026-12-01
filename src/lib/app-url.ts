import type { NextRequest } from 'next/server';

/**
 * Absolute base URL for links inside emails.
 *
 * Prefers NEXT_PUBLIC_APP_URL when it points at a real deployment; otherwise
 * derives the origin from the incoming request so localhost (and preview
 * deployments) produce working links.
 */
export function getAppBaseUrl(req?: NextRequest): string {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/+$/, '');
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
  if (configured && !isLocal) return configured;

  if (req) {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    if (host) {
      const proto = req.headers.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https');
      return `${proto}://${host}`.replace(/\/+$/, '');
    }
  }

  return configured || 'http://localhost:3000';
}
