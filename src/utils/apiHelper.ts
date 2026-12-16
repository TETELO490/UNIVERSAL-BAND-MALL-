import { Capacitor } from '@capacitor/core';
import { SUPABASE_URL, SUPABASE_ANON_KEY, supabase } from '../supabase';

/**
 * Utility to resolve backend API endpoints across Web, Mobile PWA, and Capacitor Android/iOS.
 * Routes Pay@ payment & status calls directly to Supabase Edge Functions (`payat-api` with Fixie static IP),
 * with transparent same-origin `/api/*` fallback on Express-hosted web servers if the Edge Function
 * has not been deployed yet.
 */

const BACKEND_STORAGE_KEY = 'ub_public_backend_url';

export const DEFAULT_SUPABASE_FUNCTIONS_ORIGIN = `${SUPABASE_URL.replace(
  /\/+$/,
  ''
)}/functions/v1/payat-api`;

const ENV_BACKEND_ORIGIN = String(
  (import.meta as any).env?.VITE_SUPABASE_PAYMENTS_URL ||
    (import.meta as any).env?.VITE_BACKEND_URL ||
    (import.meta as any).env?.VITE_PUBLIC_APP_URL ||
    ''
)
  .trim()
  .replace(/\/+$/, '');

export function isSupabaseFunctionUrl(url?: string | null): boolean {
  const clean = String(url || '').trim().toLowerCase();
  return clean.includes('.supabase.co/functions/v1/');
}

function isEphemeralAiStudioUrl(url?: string | null): boolean {
  try {
    const host = new URL(String(url || '').trim()).hostname.toLowerCase();
    return /^ais-(?:dev|pre)-/i.test(host) && host.endsWith('.run.app');
  } catch {
    return false;
  }
}

export function isValidPublicBackendUrl(url?: string | null): boolean {
  const clean = String(url || '').trim();
  if (!/^https:\/\/.+/i.test(clean)) return false;
  try {
    const parsed = new URL(clean);
    if (parsed.username || parsed.password) return false;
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
    if (parsed.username || parsed.password) return false;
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
      if (isValidPublicBackendUrl(saved) && !isEphemeralAiStudioUrl(saved)) {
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
    if (isValidPublicBackendUrl(clean) && !isEphemeralAiStudioUrl(clean)) {
      localStorage.setItem(BACKEND_STORAGE_KEY, clean);
    } else if (!clean) {
      localStorage.removeItem(BACKEND_STORAGE_KEY);
    }
  } catch {}
}

export function getActiveBackendOrigin(): string {
  if (isValidPublicBackendUrl(ENV_BACKEND_ORIGIN) && !isEphemeralAiStudioUrl(ENV_BACKEND_ORIGIN)) {
    return ENV_BACKEND_ORIGIN;
  }
  const cached = getCachedBackendUrl();
  if (cached) return cached;
  return DEFAULT_SUPABASE_FUNCTIONS_ORIGIN;
}

function isStaticOnlyHost(origin: string): boolean {
  try {
    const host = new URL(origin).hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.ai.studio') ||
      host.endsWith('.web.app') ||
      host.endsWith('.firebaseapp.com') ||
      host.endsWith('.vercel.app') ||
      host.endsWith('.netlify.app') ||
      host.endsWith('.pages.dev') ||
      host.endsWith('.github.io')
    );
  } catch {
    return false;
  }
}

function canFallbackToSameOriginExpress(): boolean {
  if (typeof window === 'undefined') return false;
  if (Capacitor.isNativePlatform()) return false;
  const origin = window.location.origin || '';
  if (
    !origin ||
    origin.includes('localhost') ||
    origin.startsWith('capacitor:') ||
    origin.startsWith('file:') ||
    isStaticOnlyHost(origin)
  ) {
    return false;
  }
  return true;
}

export function resolveApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${getActiveBackendOrigin()}${cleanPath}`;
}

export function buildSupabaseFunctionHeaders(
  targetUrl: string,
  extraHeaders?: HeadersInit
): Headers {
  const headers = new Headers(extraHeaders || {});
  if (isSupabaseFunctionUrl(targetUrl)) {
    if (!headers.has('apikey')) {
      headers.set('apikey', SUPABASE_ANON_KEY);
    }
    if (!headers.has('x-client-info')) {
      headers.set('x-client-info', 'universal-band-app');
    }
  }
  return headers;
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
  const cleanPath = input.startsWith('/') ? input : `/${input}`;
  const targetUrl = /^https?:\/\//i.test(input) ? input : resolveApiUrl(cleanPath);
  const headers = buildSupabaseFunctionHeaders(targetUrl, init?.headers);

  if (!headers.has('Authorization')) {
    try {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.access_token) {
        headers.set('Authorization', `Bearer ${data.session.access_token}`);
      }
    } catch {}
  }

  const buildFallbackInit = (): RequestInit => {
    const fallbackHeaders = new Headers(init?.headers || {});
    const authHeader = headers.get('Authorization');
    if (authHeader && !fallbackHeaders.has('Authorization')) {
      fallbackHeaders.set('Authorization', authHeader);
    }
    return { ...init, headers: fallbackHeaders };
  };

  try {
    const res = await fetch(targetUrl, { ...init, headers });
    if (
      res.status === 404 &&
      isSupabaseFunctionUrl(targetUrl) &&
      canFallbackToSameOriginExpress()
    ) {
      return fetch(cleanPath, buildFallbackInit());
    }
    return res;
  } catch (err) {
    if (isSupabaseFunctionUrl(targetUrl) && canFallbackToSameOriginExpress()) {
      return fetch(cleanPath, buildFallbackInit());
    }
    throw err;
  }
}
