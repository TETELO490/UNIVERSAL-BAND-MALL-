import { Capacitor } from '@capacitor/core';

/**
 * Utility to resolve backend API endpoints across Web, Mobile PWA, and Capacitor Android.
 * In native Capacitor APKs, window.location.origin is 'https://localhost', which serves offline static assets
 * and does not host the backend Express server. This utility routes API calls to the live public backend.
 */

const BACKEND_STORAGE_KEY = 'ub_public_backend_url';

const ENV_BACKEND_ORIGIN = String(
  (import.meta as any).env?.VITE_BACKEND_URL ||
    (import.meta as any).env?.VITE_PUBLIC_APP_URL ||
    ''
)
  .trim()
  .replace(/\/+$/, '');

const FALLBACK_BACKEND_ORIGIN =
  'https://ais-dev-qg6ueutevpurrokkvgbhp2-930625502633.europe-west2.run.app';

export function isValidPublicBackendUrl(url?: string | null): boolean {
  const clean = String(url || '').trim();
  if (!/^https:\/\/.+/i.test(clean)) return false;
  try {
    const parsed = new URL(clean);
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') return false;
    return true;
  } catch {
    return false;
  }
}

export function isSafeHttpsPaymentUrl(url?: string | null): boolean {
  const clean = String(url || '').trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === 'https:') return true;
    if (
      typeof window !== 'undefined' &&
      parsed.protocol === 'http:' &&
      parsed.origin === window.location.origin
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function getCachedBackendUrl(): string {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(BACKEND_STORAGE_KEY);
      if (isValidPublicBackendUrl(saved)) {
        return String(saved).trim().replace(/\/+$/, '');
      }
    }
  } catch {}
  return '';
}

export function setCachedBackendUrl(url?: string | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const clean = String(url || '').trim().replace(/\/+$/, '');
    if (isValidPublicBackendUrl(clean)) {
      localStorage.setItem(BACKEND_STORAGE_KEY, clean);
    } else if (!clean) {
      localStorage.removeItem(BACKEND_STORAGE_KEY);
    }
  } catch {}
}

export function getActiveBackendOrigin(): string {
  if (isValidPublicBackendUrl(ENV_BACKEND_ORIGIN)) return ENV_BACKEND_ORIGIN;
  const cached = getCachedBackendUrl();
  if (cached) return cached;
  return FALLBACK_BACKEND_ORIGIN;
}

function isStaticOnlyHost(origin: string): boolean {
  try {
    const host = new URL(origin).hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.ai.studio') ||
      host.endsWith('.web.app') ||
      host.endsWith('.firebaseapp.com')
    );
  } catch {
    return false;
  }
}

export function resolveApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    if (
      origin &&
      !origin.includes('localhost') &&
      !origin.startsWith('capacitor:') &&
      !origin.startsWith('file:')
    ) {
      if (isValidPublicBackendUrl(ENV_BACKEND_ORIGIN) && ENV_BACKEND_ORIGIN !== origin) {
        return `${ENV_BACKEND_ORIGIN}${cleanPath}`;
      }
      if (isStaticOnlyHost(origin)) {
        const cached = getCachedBackendUrl();
        if (cached && cached !== origin) {
          return `${cached}${cleanPath}`;
        }
      }
      return cleanPath;
    }
  }
  return `${getActiveBackendOrigin()}${cleanPath}`;
}

/**
 * Returns true when running inside an embedded iframe OR inside a Capacitor native APK (https://localhost).
 * In both environments, navigating the main WebView directly away to Pay@ would break return URLs or lose
 * local session state, so we open PayAtWebViewModal and launch Pay@ in a new tab / system browser while polling.
 */
export function shouldUseHostedPayAtModal(): boolean {
  if (typeof window === 'undefined') return false;
  if (Capacitor.isNativePlatform()) return true;
  if (window.self !== window.top) return true;
  const origin = window.location.origin || '';
  return origin.includes('localhost') || origin.startsWith('capacitor:') || origin.startsWith('file:');
}

export async function safeApiFetch(input: string, init?: RequestInit): Promise<Response> {
  const targetUrl = resolveApiUrl(input);
  return fetch(targetUrl, init);
}
