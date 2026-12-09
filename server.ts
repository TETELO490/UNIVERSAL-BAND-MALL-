import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { ProxyAgent, fetch as undiciFetch } from 'undici';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');

  const parseAllowedOriginList = (): Set<string> => {
    const origins = new Set<string>([
      'capacitor://localhost',
      'https://localhost',
      'https://universalbandmallt.co.za',
      'https://www.universalbandmallt.co.za',
    ]);
    const rawVars = [
      process.env.APP_URL,
      process.env.VITE_BACKEND_URL,
      process.env.VITE_PUBLIC_APP_URL,
      process.env.CORS_ALLOWED_ORIGINS,
    ]
      .filter(Boolean)
      .join(',');
    for (const item of rawVars.split(',')) {
      const clean = item.trim().replace(/\/+$/, '');
      if (!clean) continue;
      try {
        origins.add(new URL(clean).origin);
      } catch {}
    }
    return origins;
  };

  const configuredAllowedOrigins = parseAllowedOriginList();

  const isAllowedCorsOrigin = (rawOrigin: string | undefined, req: express.Request): boolean => {
    const clean = String(rawOrigin || '').trim().replace(/\/+$/, '');
    if (!clean) return false;
    if (configuredAllowedOrigins.has(clean)) return true;

    const reqHost = String(req.headers['x-forwarded-host'] || req.get('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();

    try {
      const parsed = new URL(clean);
      const hostname = parsed.hostname.toLowerCase();
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        if (hostname === 'localhost' || hostname === '127.0.0.1') return true;
        if (reqHost && parsed.host.toLowerCase() === reqHost) return true;
      }
      if (parsed.protocol === 'https:') {
        if (
          hostname === 'universalbandmallt.co.za' ||
          hostname.endsWith('.universalbandmallt.co.za') ||
          hostname.endsWith('.run.app') ||
          hostname.endsWith('.aistudio.google.com') ||
          hostname.endsWith('.ai.studio')
        ) {
          return true;
        }
      }
    } catch {}
    return false;
  };

  // CORS & Security headers compatible with allowlisted origins, embedded preview iframes, and Capacitor native Android
  app.use((req, res, next) => {
    const reqOrigin = String(req.headers.origin || '').trim();
    const originAllowed = reqOrigin ? isAllowedCorsOrigin(reqOrigin, req) : false;
    if (originAllowed) {
      res.setHeader('Access-Control-Allow-Origin', reqOrigin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(self), microphone=()');
    if (req.method === 'OPTIONS') {
      if (reqOrigin && !originAllowed) {
        res.sendStatus(403);
        return;
      }
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'universal-band-api',
      port: PORT,
      timestamp: new Date().toISOString(),
    });
  });

  app.use(
    express.json({
      limit: '2mb',
      verify: (req: any, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );

  const SUPABASE_URL = String(
    process.env.VITE_SUPABASE_URL || 'https://oezdxdrzlthjjsxpcrrc.supabase.co'
  ).trim();
  const SUPABASE_ANON_KEY = String(
    process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_0p8eIcrOruT6G9hyOH0_uw_BzLuMm6w'
  ).trim();
  const SUPABASE_SERVER_KEY = String(
    process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY
  ).trim();
  const supabaseServerClient = createClient(SUPABASE_URL, SUPABASE_SERVER_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const SERVER_ADMIN_EMAILS = new Set(
    [
      'tetelophokwane98@gmail.com',
      'admin@universalband.co.za',
      'admin@ub.co.za',
      ...String(process.env.VITE_ADMIN_EMAILS || process.env.ADMIN_EMAILS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    ]
  );

  const verifyCallerSession = async (
    req: express.Request
  ): Promise<{ id: string; email: string; isAdmin: boolean } | null> => {
    const authHeader = String(req.headers.authorization || '').trim();
    if (!authHeader.toLowerCase().startsWith('bearer ')) return null;
    const token = authHeader.slice(7).trim();
    if (!token) return null;

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;

    try {
      const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        method: 'GET',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`,
        },
        signal: AbortSignal.timeout(4000),
      });
      if (!userRes.ok) return null;
      const userJson: any = await userRes.json().catch(() => null);
      const id = String(userJson?.id || '').trim();
      const email = String(userJson?.email || '').trim().toLowerCase();
      const isEmailConfirmed = Boolean(userJson?.email_confirmed_at || userJson?.confirmed_at);
      if (!id) return null;
      return {
        id,
        email,
        isAdmin: Boolean(email && isEmailConfirmed && SERVER_ADMIN_EMAILS.has(email)),
      };
    } catch {
      return null;
    }
  };

  const ATTACH_TOKEN_SECRET = String(
    process.env.PAYAT_WEBHOOK_SECRET ||
      process.env.PAYAT_CLIENT_SECRET ||
      process.env.PAYAT_SECRET_KEY ||
      crypto.randomBytes(32).toString('hex')
  ).trim();

  const signAttachToken = (paymentKey: string, merchantReference: string): string => {
    const payload = `${paymentKey}|${merchantReference}`;
    return crypto.createHmac('sha256', ATTACH_TOKEN_SECRET).update(payload).digest('hex');
  };

  const verifyAttachToken = (token: string, paymentKey: string, merchantReference: string): boolean => {
    const clean = String(token || '').trim().toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(clean)) return false;
    const expected = signAttachToken(paymentKey, merchantReference);
    const a = Buffer.from(clean, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  };


  // ============================================================================
  // PAY@ E-PAY API (OpenAPI 3.1.0) INTEGRATION
  // Production: https://e-api.payat-labs.io
  // Staging/QA: https://e-api.staging-payat-labs.io
  // ============================================================================
  const EPAY_PROD_BASE = 'https://e-api.payat-labs.io';
  const EPAY_STAGING_BASE = 'https://e-api.staging-payat-labs.io';
  const EPAY_PROD_SCOPE = '60443fdb-2321-4eca-bd14-674887ca2f38';
  const EPAY_STAGING_SCOPE = 'fd7e009f-52a7-48d2-832a-19d5a8992fc1';
  const EPAY_API_VERSION = '1.0.0';

  type EpayTokenCacheEntry = {
    accessToken: string;
    expiresAtMs: number;
  };
  const epayTokenCache = new Map<string, EpayTokenCacheEntry>();
  const epayNetworksCache = new Map<string, { data: any[]; expiresAtMs: number }>();

  const getFixieProxyUrl = (): string => {
    const raw = String(
      process.env.FIXIE_URL ||
        process.env.FIXIE_PROXY_URL ||
        process.env.PAYAT_PROXY_URL ||
        ''
    ).trim();
    if (!raw) return '';
    const withScheme = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
    try {
      const parsed = new URL(withScheme);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Unsupported Fixie proxy protocol.');
      }
      return parsed.toString();
    } catch {
      throw Object.assign(
        new Error('FIXIE_URL is invalid. Expected format: http://username:password@host:port'),
        { statusCode: 500, code: 'INVALID_FIXIE_URL' }
      );
    }
  };

  let cachedFixieUrl = '';
  let cachedFixieAgent: ProxyAgent | null = null;
  const getFixieDispatcher = (requireProxy = false): ProxyAgent | undefined => {
    const proxyUrl = getFixieProxyUrl();
    if (!proxyUrl) {
      if (requireProxy) {
        throw Object.assign(
          new Error(
            'FIXIE_URL is not configured in environment Secrets. Add your Fixie proxy URL so Pay@ Production requests route through your static Fixie IP.'
          ),
          { statusCode: 503, code: 'MISSING_FIXIE_PROXY' }
        );
      }
      return undefined;
    }
    if (!cachedFixieAgent || cachedFixieUrl !== proxyUrl) {
      cachedFixieAgent = new ProxyAgent(proxyUrl);
      cachedFixieUrl = proxyUrl;
    }
    return cachedFixieAgent;
  };

  const payAtFetch = async (url: string, init: RequestInit = {}, requireProxy = false) => {
    const dispatcher = getFixieDispatcher(requireProxy);
    if (dispatcher) {
      return undiciFetch(url, {
        ...(init as any),
        dispatcher,
      });
    }
    return fetch(url, init);
  };

  let cachedOutboundIps: { ipv4?: string; ipv6?: string; proxyKey?: string; fetchedAt: number } | null = null;
  const getServerOutboundIps = async (): Promise<{ ipv4?: string; ipv6?: string }> => {
    const proxyKey = getFixieProxyUrl();
    if (
      cachedOutboundIps &&
      cachedOutboundIps.proxyKey === proxyKey &&
      Date.now() - cachedOutboundIps.fetchedAt < 60_000
    ) {
      return { ipv4: cachedOutboundIps.ipv4, ipv6: cachedOutboundIps.ipv6 };
    }
    const [ip4, ip6] = await Promise.all([
      payAtFetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(3000) })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: any) => (d?.ip ? String(d.ip) : undefined))
        .catch(() => undefined),
      payAtFetch('https://api64.ipify.org?format=json', { signal: AbortSignal.timeout(3000) })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: any) => (d?.ip ? String(d.ip) : undefined))
        .catch(() => undefined),
    ]);
    cachedOutboundIps = { ipv4: ip4, ipv6: ip6, proxyKey, fetchedAt: Date.now() };
    return { ipv4: ip4, ipv6: ip6 };
  };

  interface StoredPayAtSession {
    status: 'PAID' | 'FAILED' | 'CANCELLED' | 'EXPIRED' | 'PENDING' | 'OPEN';
    reference: string;
    merchantReference: string;
    paymentKey?: string;
    sessionId?: string;
    accountNumber?: string;
    expiresAt?: string;
    ticketId?: string;
    transactionId?: string;
    paymentMethod?: any;
    networkName?: string;
    lastFailedResult?: any;
    completedAt?: string;
    updatedAt: string;
  }

  const payAtSessionStatuses = new Map<string, StoredPayAtSession>();
  const processedWebhookPaymentKeys = new Set<string>();

  const isPayAtGoUrl = (url?: string | null): boolean => {
    const clean = String(url || '').trim().toLowerCase();
    return clean.includes('payat.io/qr') || clean.includes('go.payat.co.za');
  };

  const getSpecSandboxConfig = (() => {
    let cached: { username?: string; password?: string; scope?: string; baseUrl?: string } | null = null;
    return () => {
      if (cached) return cached;
      cached = {};
      try {
        const specPath = path.join(__dirname, 'public', 'assets', 'aistudio', 'e-pay-api_62__ffa39c41.yaml');
        if (fs.existsSync(specPath)) {
          const yamlText = fs.readFileSync(specPath, 'utf8');
          const schemesIdx = yamlText.lastIndexOf('securitySchemes:');
          const qaIdx = yamlText.indexOf('oAuthQA:', schemesIdx !== -1 ? schemesIdx : 0);
          if (qaIdx !== -1) {
            const qaSection = yamlText.slice(qaIdx, qaIdx + 800);
            const userMatch = qaSection.match(/username:\s*`([^`]+)`/);
            const passMatch = qaSection.match(/password:\s*`([^`]+)`/);
            const tokenUrlMatch = qaSection.match(/tokenUrl:\s*(https:\/\/[^\s\r\n]+)/);
            const scopeMatch = qaSection.match(/scopes:\s*\r?\n\s+([0-9a-f-]{36})\s*:/i);
            if (userMatch?.[1]) cached.username = userMatch[1].trim();
            if (passMatch?.[1]) cached.password = passMatch[1].trim();
            if (tokenUrlMatch?.[1]) {
              try {
                cached.baseUrl = new URL(tokenUrlMatch[1].trim()).origin;
              } catch {}
            }
            if (scopeMatch?.[1]) cached.scope = scopeMatch[1].trim();
          }
        }
      } catch {}
      return cached;
    };
  })();

  type PublicPayAtSettings = {
    mode?: 'sandbox' | 'live';
    merchantId?: string;
    terminalId?: string;
    apiUrl?: string;
    tokenUrl?: string;
    scope?: string;
    webhookUrl?: string;
  };
  let cachedSupabasePayAtSettings: { settings?: PublicPayAtSettings; fetchedAt: number } = { fetchedAt: 0 };
  const fetchPayAtSettingsFromSupabase = async (): Promise<PublicPayAtSettings | undefined> => {
    if (Date.now() - cachedSupabasePayAtSettings.fetchedAt < 15_000 && cachedSupabasePayAtSettings.settings) {
      return cachedSupabasePayAtSettings.settings;
    }
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return undefined;
    try {
      const resp = await fetch(
        `${SUPABASE_URL}/rest/v1/app_settings?id=eq.payat_public&select=data`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
          signal: AbortSignal.timeout(2000),
        }
      );
      if (!resp.ok) return cachedSupabasePayAtSettings.settings;
      const rows: any = await resp.json().catch(() => null);
      const rawData = Array.isArray(rows) ? rows[0]?.data : null;
      const parsedData = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
      if (parsedData && typeof parsedData === 'object') {
        const settings: PublicPayAtSettings = {
          mode: parsedData?.mode === 'sandbox' || parsedData?.mode === 'live' ? parsedData.mode : undefined,
          merchantId: typeof parsedData?.merchantId === 'string' ? parsedData.merchantId.trim() : undefined,
          terminalId: typeof parsedData?.terminalId === 'string' ? parsedData.terminalId.trim() : undefined,
          apiUrl: typeof parsedData?.apiUrl === 'string' ? parsedData.apiUrl.trim() : undefined,
          tokenUrl: typeof parsedData?.tokenUrl === 'string' ? parsedData.tokenUrl.trim() : undefined,
          scope: typeof parsedData?.scope === 'string' ? parsedData.scope.trim() : undefined,
          webhookUrl: typeof parsedData?.webhookUrl === 'string' ? parsedData.webhookUrl.trim() : undefined,
        };
        cachedSupabasePayAtSettings = { settings, fetchedAt: Date.now() };
        return settings;
      }
      return cachedSupabasePayAtSettings.settings;
    } catch {
      return cachedSupabasePayAtSettings.settings;
    }
  };

  const isAllowedPayAtHostname = (hostname: string): boolean =>
    /(^|\.)(payat-labs\.io|staging-payat-labs\.io|payat\.co\.za|payat\.io)$/i.test(hostname);

  const sanitizePayAtHttpsUrl = (rawUrl?: string): string | undefined => {
    const clean = String(rawUrl || '').trim();
    if (!clean || isPayAtGoUrl(clean) || !/^https:\/\/.+/i.test(clean)) return undefined;
    try {
      const parsed = new URL(clean);
      if (parsed.protocol === 'https:' && isAllowedPayAtHostname(parsed.hostname)) {
        return clean.replace(/\/+$/, '');
      }
    } catch {}
    return undefined;
  };

  const resolveEpayEnvironment = (requestedMode?: string, publicSettings?: PublicPayAtSettings) => {
    const envFlag = String(process.env.PAYAT_ENV || '').trim().toLowerCase();
    const isStaging =
      requestedMode === 'sandbox' ||
      requestedMode === 'staging' ||
      (!requestedMode && (envFlag === 'sandbox' || envFlag === 'staging' || envFlag === 'qa'));

    const specSandbox = isStaging ? getSpecSandboxConfig() : null;
    let baseUrl = isStaging ? (specSandbox?.baseUrl || EPAY_STAGING_BASE) : EPAY_PROD_BASE;

    const envBaseOverride = sanitizePayAtHttpsUrl(process.env.PAYAT_API_URL);
    const savedBaseOverride = !isStaging ? sanitizePayAtHttpsUrl(publicSettings?.apiUrl) : undefined;
    if (envBaseOverride && (!isStaging || envBaseOverride.includes('staging'))) {
      baseUrl = new URL(envBaseOverride).origin;
    } else if (savedBaseOverride) {
      baseUrl = new URL(savedBaseOverride).origin;
    }

    const envTokenOverride = sanitizePayAtHttpsUrl(process.env.PAYAT_TOKEN_URL);
    const savedTokenOverride = !isStaging ? sanitizePayAtHttpsUrl(publicSettings?.tokenUrl) : undefined;
    const tokenUrl =
      (envTokenOverride && (!isStaging || envTokenOverride.includes('staging')) ? envTokenOverride : undefined) ||
      savedTokenOverride ||
      `${baseUrl}/oauth/v1/token`;

    const envScopeOverride = String(process.env.PAYAT_SCOPE || '').trim();
    const scope =
      (!isStaging ? envScopeOverride || String(publicSettings?.scope || '').trim() : '') ||
      (isStaging || baseUrl.includes('staging') ? (specSandbox?.scope || EPAY_STAGING_SCOPE) : EPAY_PROD_SCOPE);

    return {
      isStaging: isStaging || baseUrl.includes('staging'),
      baseUrl,
      tokenUrl,
      scope,
      publicSettings,
    };
  };

  const resolveEpayEnvironmentAsync = async (requestedMode?: string) => {
    const publicSettings = await fetchPayAtSettingsFromSupabase();
    const effectiveMode = requestedMode || publicSettings?.mode;
    return resolveEpayEnvironment(effectiveMode, publicSettings);
  };

  const normalizePayAtMerchantId = (raw?: string | null): string => {
    const clean = String(raw || '').trim();
    if (!clean || clean === '11700_951424') return '951424';
    return clean;
  };

  const resolveOAuthCredentials = (isStaging: boolean, merchantIdFallback?: string) => {
    if (isStaging) {
      const envSandboxId = String(process.env.PAYAT_SANDBOX_CLIENT_ID || '').trim();
      const envSandboxSecret = String(process.env.PAYAT_SANDBOX_CLIENT_SECRET || '').trim();
      if (envSandboxId && envSandboxSecret) {
        return { clientId: envSandboxId, clientSecret: envSandboxSecret };
      }
      const specSandbox = getSpecSandboxConfig();
      if (specSandbox.username && specSandbox.password) {
        return {
          clientId: envSandboxId || specSandbox.username,
          clientSecret: envSandboxSecret || specSandbox.password,
        };
      }
      return { clientId: envSandboxId, clientSecret: envSandboxSecret };
    }

    const explicitClientSecret = String(process.env.PAYAT_CLIENT_SECRET || '').trim();
    const rawFallbackKey = String(process.env.PAYAT_SECRET_KEY || '').trim();
    let clientId = String(process.env.PAYAT_CLIENT_ID || '').trim();
    let clientSecret = explicitClientSecret || rawFallbackKey;

    // Support combined "clientId:clientSecret" in PAYAT_SECRET_KEY
    if (!explicitClientSecret && rawFallbackKey.includes(':')) {
      const colonIdx = rawFallbackKey.indexOf(':');
      if (!clientId) {
        clientId = rawFallbackKey.slice(0, colonIdx).trim();
      }
      clientSecret = rawFallbackKey.slice(colonIdx + 1).trim();
    }

    if (!clientId) {
      clientId = normalizePayAtMerchantId(process.env.PAYAT_MERCHANT_ID || merchantIdFallback);
    }

    return { clientId, clientSecret };
  };

  const getEpayAccessToken = async (
    envConfig: {
      isStaging: boolean;
      baseUrl: string;
      tokenUrl: string;
      scope: string;
      publicSettings?: PublicPayAtSettings;
    },
    merchantIdFallback?: string,
    forceRefresh = false
  ): Promise<string> => {
    const cacheKey = `${envConfig.baseUrl}|${envConfig.tokenUrl}|${envConfig.scope}`;
    const cached = epayTokenCache.get(cacheKey);
    // Refresh 5–10 minutes before expiration per OpenAPI Best Practices (7 min margin)
    const REFRESH_BUFFER_MS = 7 * 60 * 1000;
    if (!forceRefresh && cached && Date.now() < cached.expiresAtMs - REFRESH_BUFFER_MS) {
      return cached.accessToken;
    }

    const { clientId, clientSecret } = resolveOAuthCredentials(
      envConfig.isStaging,
      merchantIdFallback || envConfig.publicSettings?.merchantId
    );
    if (!clientId || !clientSecret) {
      throw Object.assign(
        new Error(
          envConfig.isStaging
            ? 'Pay@ E-Pay staging OAuth credentials (PAYAT_SANDBOX_CLIENT_ID / PAYAT_SANDBOX_CLIENT_SECRET or PAYAT_CLIENT_ID / PAYAT_SECRET_KEY) are not configured in .env.'
            : 'Pay@ E-Pay OAuth credentials (PAYAT_CLIENT_ID / PAYAT_CLIENT_SECRET) are not configured in server Secrets.'
        ),
        { statusCode: 400, code: 'MISSING_OAUTH_CREDENTIALS' }
      );
    }

    const tokenUrl = new URL(envConfig.tokenUrl || `${envConfig.baseUrl}/oauth/v1/token`);
    tokenUrl.searchParams.set('grant_type', 'client_credentials');
    tokenUrl.searchParams.set('scope', envConfig.scope);

    const basicHeader = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const tokenRes = await payAtFetch(
      tokenUrl.toString(),
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basicHeader}`,
          Accept: 'application/json',
        },
      },
      !envConfig.isStaging
    );

    const rawText = await tokenRes.text();
    let tokenJson: any = {};
    try {
      tokenJson = rawText ? JSON.parse(rawText) : {};
    } catch {}

    if (!tokenRes.ok || !tokenJson?.access_token) {
      if (tokenRes.status === 403 || /access denied|whitelisted/i.test(rawText)) {
        const ips = await getServerOutboundIps();
        const ipList = [ips.ipv4, ips.ipv6].filter(Boolean).join(' / ') || 'unknown';
        throw Object.assign(
          new Error(
            `Pay@ Production (${envConfig.baseUrl}) rejected this server's IP (${ipList}) — HTTP 403 IP not whitelisted. Send this IP to Pay@ support to whitelist production API access (note: Cloud Run requires a static Cloud NAT egress IP), or switch to Staging / Sandbox in Admin → Pay@ Settings to test immediately.`
          ),
          {
            statusCode: 403,
            code: 'OAUTH_IP_NOT_WHITELISTED',
            serverIps: ips,
          }
        );
      }

      const rawDetail =
        tokenJson?.error_description ||
        tokenJson?.detail ||
        tokenJson?.message ||
        tokenJson?.error ||
        `OAuth token exchange failed (HTTP ${tokenRes.status})`;

      const isInvalidClient =
        tokenRes.status === 401 || String(tokenJson?.error || '').toLowerCase() === 'invalid_client';
      const friendlyDetail = isInvalidClient
        ? `Pay@ OAuth rejected client "${clientId}" on ${envConfig.baseUrl} (${rawDetail}). Verify PAYAT_CLIENT_ID and PAYAT_SECRET_KEY${
            envConfig.isStaging ? ' (or PAYAT_SANDBOX_CLIENT_ID / PAYAT_SANDBOX_CLIENT_SECRET for Staging)' : ''
          } in .env.`
        : rawDetail;

      throw Object.assign(new Error(friendlyDetail), {
        statusCode: tokenRes.status || 401,
        code: isInvalidClient ? 'OAUTH_INVALID_CLIENT' : 'OAUTH_TOKEN_ERROR',
      });
    }

    const expiresInSec = Number(tokenJson.expires_in || 86400);
    const expiresAtMs = Date.now() + Math.max(60, expiresInSec) * 1000;
    epayTokenCache.set(cacheKey, {
      accessToken: String(tokenJson.access_token),
      expiresAtMs,
    });

    return String(tokenJson.access_token);
  };

  // Helper that executes an E-Pay API request with OAuth Bearer token and automatic 401 refresh-and-retry once
  const epayFetch = async (
    envConfig: {
      isStaging: boolean;
      baseUrl: string;
      tokenUrl: string;
      scope: string;
      publicSettings?: PublicPayAtSettings;
    },
    endpointPath: string,
    init: RequestInit,
    merchantIdFallback?: string
  ) => {
    let token = await getEpayAccessToken(envConfig, merchantIdFallback, false);
    const execute = async (bearer: string) =>
      payAtFetch(
        `${envConfig.baseUrl}${endpointPath}`,
        {
          ...init,
          headers: {
            Accept: 'application/json',
            'X-API-Version': EPAY_API_VERSION,
            ...(init.headers || {}),
            Authorization: `Bearer ${bearer}`,
          },
        },
        !envConfig.isStaging
      );

    let response = await execute(token);
    if (response.status === 401) {
      token = await getEpayAccessToken(envConfig, merchantIdFallback, true);
      response = await execute(token);
    }
    return response;
  };

  const normalizeMerchantReference = (raw?: string | null, fallbackSeed?: string): string => {
    const cleaned = String(raw || fallbackSeed || `UBTICKET${Date.now().toString(36).toUpperCase()}`)
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '');
    if (cleaned.length >= 10 && cleaned.length <= 36) return cleaned;
    if (cleaned.length > 36) return cleaned.slice(0, 36);
    const pad = Date.now().toString(36).toUpperCase();
    return `${cleaned}-${pad}`.slice(0, 36).padEnd(10, '0');
  };

  const normalizeE164Phone = (raw?: string | null): string | undefined => {
    if (!raw) return undefined;
    const digitsAndPlus = String(raw).replace(/[\s()-]/g, '').trim();
    if (/^\+[1-9]\d{7,14}$/.test(digitsAndPlus)) {
      return digitsAndPlus;
    }
    // South African local format: 0821234567 -> +27821234567
    if (/^0\d{9}$/.test(digitsAndPlus)) {
      return `+27${digitsAndPlus.slice(1)}`;
    }
    if (/^27\d{9}$/.test(digitsAndPlus)) {
      return `+${digitsAndPlus}`;
    }
    return undefined;
  };

  const resolveHttpsOrigin = (req: express.Request): string => {
    const envUrl = String(process.env.APP_URL || '').trim().replace(/\/+$/, '');
    const isLocalOrigin = (val: string) =>
      /(^|\/\/)(localhost|127\.0\.0\.1)(:|\/|$)/i.test(val);
    const reqOrigin = String(req.headers.origin || '').trim().replace(/\/+$/, '');
    if (
      reqOrigin &&
      /^https:\/\//i.test(reqOrigin) &&
      !isLocalOrigin(reqOrigin) &&
      isAllowedCorsOrigin(reqOrigin, req)
    ) {
      return reqOrigin;
    }
    const fwdProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
    const fwdHost = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
    if (fwdHost && fwdProto === 'https' && !isLocalOrigin(fwdHost)) {
      const candidate = `https://${fwdHost}`;
      if (isAllowedCorsOrigin(candidate, req)) return candidate;
    }
    if (envUrl && /^https:\/\//i.test(envUrl) && !isLocalOrigin(envUrl)) return envUrl;
    return 'https://universalbandmallt.co.za';
  };

  const extractProblemMessage = (json: any, fallback: string): string => {
    if (!json || typeof json !== 'object') return fallback;
    const base = String(json.detail || json.message || json.title || json.error || fallback);
    const fieldErrors = json?.properties?.errors;
    if (fieldErrors && typeof fieldErrors === 'object') {
      const details = Object.entries(fieldErrors)
        .map(([k, v]) => `${k}: ${String(v)}`)
        .join('; ');
      if (details) return `${base} — ${details}`;
    }
    return base;
  };

  // Pay@ E-Pay Diagnostics (strictly Admin authenticated)
  app.get('/api/payat/diagnostics', async (req, res) => {
    try {
      const caller = await verifyCallerSession(req);
      if (!caller) {
        res.status(401).json({ success: false, error: 'Authentication required.' });
        return;
      }
      if (!caller.isAdmin) {
        res.status(403).json({ success: false, error: 'Admin privileges required.' });
        return;
      }

      const modeParam = typeof req.query.mode === 'string' ? req.query.mode : undefined;
      const envConfig = await resolveEpayEnvironmentAsync(modeParam);
      const { clientId, clientSecret } = resolveOAuthCredentials(
        envConfig.isStaging,
        envConfig.publicSettings?.merchantId
      );
      const outboundIps = await getServerOutboundIps();

      let oauthOk = false;
      let oauthErrorCode: string | null = null;
      let oauthError: string | null = null;

      try {
        await getEpayAccessToken(envConfig, envConfig.publicSettings?.merchantId, false);
        oauthOk = true;
      } catch (err: any) {
        oauthOk = false;
        oauthErrorCode = err?.code || 'OAUTH_TOKEN_ERROR';
        oauthError = err?.message || 'OAuth token exchange failed';
      }

      const resolvedMerchantId = normalizePayAtMerchantId(
        process.env.PAYAT_MERCHANT_ID || envConfig.publicSettings?.merchantId
      );
      const resolvedWebhookUrl =
        envConfig.publicSettings?.webhookUrl ||
        'https://oezdxdrzlthjjsxpcrrc.supabase.co/functions/v1/super-responder';

      res.json({
        success: true,
        environment: envConfig.isStaging ? 'staging' : 'production',
        baseUrl: envConfig.baseUrl,
        tokenUrl: envConfig.tokenUrl,
        scope: envConfig.scope,
        webhookUrl: resolvedWebhookUrl,
        encoding: 'hex',
        outboundIps,
        envStatus: {
          hasMerchantId: Boolean(resolvedMerchantId),
          merchantId: resolvedMerchantId,
          terminalId: process.env.PAYAT_TERMINAL_ID || envConfig.publicSettings?.terminalId || 'TERM-001',
          hasClientId: Boolean(
            envConfig.isStaging
              ? process.env.PAYAT_SANDBOX_CLIENT_ID || clientId
              : process.env.PAYAT_CLIENT_ID
          ),
          effectiveClientId: clientId || null,
          hasSecret: Boolean(clientSecret),
          hasWebhookSecret: Boolean(process.env.PAYAT_WEBHOOK_SECRET),
          hasFixieProxy: Boolean(getFixieProxyUrl()),
        },
        oauthOk,
        oauthErrorCode,
        oauthError,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Diagnostics failed' });
    }
  });

  // Get available networks from Pay@ E-Pay API (Admin authenticated)
  app.get('/api/payat/networks', async (req, res) => {
    try {
      const caller = await verifyCallerSession(req);
      if (!caller) {
        res.status(401).json({ success: false, error: 'Authentication required.' });
        return;
      }
      if (!caller.isAdmin) {
        res.status(403).json({ success: false, error: 'Admin privileges required.' });
        return;
      }

      const modeParam = typeof req.query.mode === 'string' ? req.query.mode : undefined;
      const envConfig = await resolveEpayEnvironmentAsync(modeParam);
      const cached = epayNetworksCache.get(envConfig.baseUrl);
      if (cached && Date.now() < cached.expiresAtMs) {
        res.json({ success: true, networks: cached.data, cached: true });
        return;
      }

      const apiRes = await epayFetch(envConfig, '/epay-api/networks', { method: 'GET' });
      const rawBody = await apiRes.text();
      let apiJson: any = null;
      try {
        apiJson = rawBody ? JSON.parse(rawBody) : null;
      } catch {}
      if (!apiRes.ok || !Array.isArray(apiJson)) {
        res.status(apiRes.status || 502).json({
          success: false,
          error: extractProblemMessage(apiJson, `Pay@ E-Pay returned HTTP ${apiRes.status}`),
        });
        return;
      }

      epayNetworksCache.set(envConfig.baseUrl, {
        data: apiJson,
        expiresAtMs: Date.now() + 5 * 60 * 1000,
      });

      res.json({ success: true, networks: apiJson });
    } catch (err: any) {
      res.status(err?.statusCode || 500).json({
        success: false,
        code: err?.code,
        serverIps: err?.serverIps,
        error: err?.message || 'Failed to fetch available Pay@ networks.',
      });
    }
  });

  // Pay@ E-Pay API: Create Payment Link (POST /epay-api/payment-links)
  const handleCreatePayAtGatewayCheckout = async (req: express.Request, res: express.Response) => {
    try {
      const {
        amountInRands,
        orderNumber,
        merchantReference: bodyMerchantRef,
        ticketId,
        description,
        customerId: bodyCustomerId,
        customerName,
        customerPhone,
        customerEmail,
        merchantId: bodyMerchantId,
        terminalId: bodyTerminalId,
        mode: bodyMode,
        expiresIn: bodyExpiresIn,
        enabledNetworks: bodyEnabledNetworks,
        successUrl,
        failureUrl,
        cancelUrl,
      } = req.body || {};

      const safeRands = Number(amountInRands);
      if (!Number.isFinite(safeRands) || safeRands < 5 || safeRands > 100000) {
        res.status(400).json({
          success: false,
          code: 'AMOUNT_BELOW_MINIMUM',
          error:
            !Number.isFinite(safeRands) || safeRands <= 0
              ? 'Invalid payment amount for Pay@ Gateway.'
              : safeRands < 5
              ? `Pay@ E-Pay minimum payment is R5.00 (500 cents). Current amount is R${safeRands.toFixed(2)}. Increase quantity to total at least R5.00, or use Capitec / Wallet.`
              : 'Maximum Pay@ Gateway amount is R100,000.',
        });
        return;
      }

      const caller = await verifyCallerSession(req);
      const isAdminCaller = Boolean(caller?.isAdmin);
      const envConfig = await resolveEpayEnvironmentAsync(isAdminCaller ? bodyMode : undefined);
      const envMerchantRaw = String(process.env.PAYAT_MERCHANT_ID || '').trim();
      const bodyMerchantRaw = String(
        (isAdminCaller ? bodyMerchantId : '') || envConfig.publicSettings?.merchantId || ''
      ).trim();
      const merchantId = normalizePayAtMerchantId(
        envMerchantRaw && envMerchantRaw !== '11700_951424'
          ? envMerchantRaw
          : bodyMerchantRaw || envMerchantRaw
      );
      const rawTerminal = String(
        process.env.PAYAT_TERMINAL_ID ||
          (isAdminCaller ? bodyTerminalId : '') ||
          envConfig.publicSettings?.terminalId ||
          'TERM-001'
      ).trim();
      const terminalId =
        !rawTerminal ||
        rawTerminal === merchantId ||
        rawTerminal === '11700_951424' ||
        rawTerminal === '951424'
          ? 'TERM-001'
          : rawTerminal;

      const amountInCents = Math.round(safeRands * 100);
      const merchantReference = normalizeMerchantReference(bodyMerchantRef || orderNumber, ticketId);
      const httpsOrigin = resolveHttpsOrigin(req);

      const normalizeHttpsReturnUrl = (candidate: unknown, fallbackPath: string): string | undefined => {
        const raw = String(candidate || '').trim();
        if (raw) {
          try {
            const parsed = new URL(raw);
            if (parsed.protocol === 'https:' && parsed.origin === httpsOrigin) {
              return parsed.toString();
            }
          } catch {}
        }
        const built = `${httpsOrigin}${fallbackPath}`;
        return /^https:\/\/.+$/i.test(built) ? built : undefined;
      };

      const resolvedSuccessUrl = normalizeHttpsReturnUrl(
        successUrl,
        `/checkout/success?ref=${encodeURIComponent(merchantReference)}&ticketId=${encodeURIComponent(
          String(ticketId || '')
        )}&amount=${amountInCents}`
      );
      const resolvedFailedUrl = normalizeHttpsReturnUrl(
        failureUrl || cancelUrl,
        `/checkout/failed?ref=${encodeURIComponent(merchantReference)}&ticketId=${encodeURIComponent(
          String(ticketId || '')
        )}&amount=${amountInCents}`
      );

      const cleanEmail = String(customerEmail || '').trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ? cleanEmail.slice(0, 255) : undefined;
      const validPhone = normalizeE164Phone(customerPhone);
      const cleanName = String(customerName || '').trim().slice(0, 50);

      // customerId is REQUIRED and must be unique per customer (never shared across different buyers)
      const cleanCustomerId = String(bodyCustomerId || '').trim();
      const resolvedCustomerId =
        cleanCustomerId && cleanCustomerId !== 'guest_user'
          ? cleanCustomerId.slice(0, 100)
          : `CUST-${crypto
              .createHash('sha256')
              .update(validPhone || validEmail || `${cleanName}:${merchantReference}`)
              .digest('hex')
              .slice(0, 16)
              .toUpperCase()}`;

      const expiresIn =
        typeof bodyExpiresIn === 'number' && Number.isFinite(bodyExpiresIn)
          ? Math.min(2592000, Math.max(60, Math.round(bodyExpiresIn)))
          : 1800;

      // Flat string metadata (max 10 entries, total <= 500 chars per CreatePaymentLink schema)
      const metadata: Record<string, string> = {};
      if (ticketId) metadata.ticketId = String(ticketId).slice(0, 64);
      if (orderNumber) metadata.orderNumber = String(orderNumber).slice(0, 64);
      metadata.terminalId = terminalId.slice(0, 32);

      const createPayload: Record<string, any> = {
        amount: amountInCents,
        merchantReference,
        description: String(description || `Ticket Purchase (${merchantReference})`).trim().slice(0, 255),
        expiresIn,
        customer: {
          customerId: resolvedCustomerId,
          ...(cleanName ? { name: cleanName } : {}),
          ...(validEmail ? { email: validEmail } : {}),
          ...(validPhone ? { phone: validPhone } : {}),
        },
        ...(resolvedSuccessUrl ? { successReturnUrl: resolvedSuccessUrl } : {}),
        ...(resolvedFailedUrl ? { failedReturnUrl: resolvedFailedUrl } : {}),
        ...(Array.isArray(bodyEnabledNetworks) && bodyEnabledNetworks.length > 0
          ? { enabledNetworks: bodyEnabledNetworks.map((n: any) => String(n)) }
          : {}),
        metadata,
      };

      const idempotencyKey = crypto.randomUUID();
      const apiRes = await epayFetch(
        envConfig,
        '/epay-api/payment-links',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify(createPayload),
        },
        merchantId
      );

      const rawCreateText = await apiRes.text();
      let apiJson: any = {};
      try {
        apiJson = rawCreateText ? JSON.parse(rawCreateText) : {};
      } catch {}
      const paymentUrl = String(apiJson?.paymentUrl || apiJson?.checkoutUrl || apiJson?.url || '').trim();
      const paymentKey = String(apiJson?.paymentKey || apiJson?.sessionId || apiJson?.id || '').trim();
      const accountNumber = apiJson?.accountNumber ? String(apiJson.accountNumber) : undefined;
      const expiresAt = apiJson?.expiresAt ? String(apiJson.expiresAt) : undefined;

      if (!apiRes.ok || !paymentUrl || isPayAtGoUrl(paymentUrl)) {
        const errMsg = isPayAtGoUrl(paymentUrl)
          ? 'Gateway returned a Pay@Go URL instead of a Pay@ E-Pay link.'
          : extractProblemMessage(apiJson, `Pay@ E-Pay returned HTTP ${apiRes.status}`);
        res.status(apiRes.ok ? 502 : apiRes.status).json({
          success: false,
          code: apiJson?.type || `HTTP_${apiRes.status}`,
          error: errMsg,
        });
        return;
      }

      const attachToken = signAttachToken(paymentKey || '', merchantReference);

      const sessionEntry: StoredPayAtSession = {
        status: 'OPEN',
        reference: merchantReference,
        merchantReference,
        paymentKey: paymentKey || undefined,
        sessionId: paymentKey || merchantReference,
        accountNumber,
        expiresAt,
        ticketId: ticketId ? String(ticketId) : undefined,
        updatedAt: new Date().toISOString(),
      };
      payAtSessionStatuses.set(merchantReference, sessionEntry);
      if (paymentKey) {
        payAtSessionStatuses.set(paymentKey, sessionEntry);
      }

      res.status(201).json({
        success: true,
        paymentKey,
        sessionId: paymentKey || merchantReference,
        attachToken,
        paymentUrl,
        checkoutUrl: paymentUrl,
        accountNumber,
        expiresAt,
        merchantReference,
        reference: merchantReference,
        merchantId,
        terminalId,
        amountInCents,
        environment: envConfig.isStaging ? 'staging' : 'production',
      });
    } catch (err: any) {
      res.status(err?.statusCode || 500).json({
        success: false,
        code: err?.code,
        serverIps: err?.serverIps,
        error: err?.message || 'Failed to create Pay@ E-Pay payment link.',
      });
    }
  };

  app.post('/api/payat/create-checkout', handleCreatePayAtGatewayCheckout);
  app.post('/api/payat/create-payment', handleCreatePayAtGatewayCheckout);

  // Map Pay@ E-Pay PaymentState response to normalized status
  const mapPaymentStateToResult = (stateObj: any, fallbackTicketId?: string) => {
    const paymentKey = String(stateObj?.paymentKey || '').trim();
    const merchantReference = String(stateObj?.merchantReference || '').trim();
    const finalized = stateObj?.finalized || null;
    const active = stateObj?.active || null;

    if (finalized) {
      const fState = String(finalized.state || '').toUpperCase();
      const verified = fState === 'SUCCESS';
      const cancelled = fState === 'CANCELLED_BY_CUSTOMER' || fState === 'CANCELLED_BY_MERCHANT';
      const expired = fState === 'EXPIRED';
      const normalizedStatus: StoredPayAtSession['status'] = verified
        ? 'PAID'
        : cancelled
        ? 'CANCELLED'
        : expired
        ? 'EXPIRED'
        : 'FAILED';

      return {
        verified,
        failed: !verified,
        finalized: true,
        status: normalizedStatus,
        rawState: fState,
        paymentKey,
        reference: merchantReference,
        ticketId: stateObj?.metadata?.ticketId || fallbackTicketId,
        transactionId: finalized?.successResult?.transactionId,
        paymentMethod: finalized?.successResult?.paymentMethod,
        networkName: finalized?.successResult?.paymentMethod?.network?.name,
        completedAt: finalized?.completedAt,
        lastFailedResult: finalized?.lastFailedResult || null,
        events: Array.isArray(stateObj?.events) ? stateObj.events : undefined,
      };
    }

    const activeState = String(active?.activeState || 'OPEN').toUpperCase();
    return {
      verified: false,
      failed: false,
      finalized: false,
      status: activeState === 'PENDING' ? ('PENDING' as const) : ('OPEN' as const),
      rawState: activeState,
      paymentKey,
      reference: merchantReference,
      ticketId: stateObj?.metadata?.ticketId || fallbackTicketId,
      networkName: active?.networkName || undefined,
      lastFailedResult: active?.lastFailedResult || null,
      events: Array.isArray(stateObj?.events) ? stateObj.events : undefined,
    };
  };

  // Pay@ E-Pay API: Poll Payment State (GET /epay-api/payments/{paymentKey})
  app.post('/api/payat/verify-payment', async (req, res) => {
    try {
      const { paymentKey: bodyPaymentKey, reference, sessionId, ticketId, mode } = req.body || {};
      const lookupKeys = [bodyPaymentKey, sessionId, reference]
        .map((k) => String(k || '').trim())
        .filter(Boolean);

      let recorded: StoredPayAtSession | undefined;
      for (const k of lookupKeys) {
        recorded = payAtSessionStatuses.get(k);
        if (recorded) break;
      }

      const resolvedPaymentKey = String(bodyPaymentKey || sessionId || recorded?.paymentKey || '').trim();

      // If webhook already finalized this payment link, return immediately
      if (recorded && ['PAID', 'CANCELLED', 'EXPIRED'].includes(recorded.status)) {
        res.json({
          success: true,
          verified: recorded.status === 'PAID',
          failed: recorded.status !== 'PAID',
          finalized: true,
          status: recorded.status,
          paymentKey: recorded.paymentKey,
          reference: recorded.merchantReference || recorded.reference,
          ticketId: recorded.ticketId || ticketId,
          transactionId: recorded.transactionId,
          paymentMethod: recorded.paymentMethod,
          networkName: recorded.networkName,
          completedAt: recorded.completedAt,
          lastFailedResult: recorded.lastFailedResult || null,
        });
        return;
      }

      if (resolvedPaymentKey) {
        const caller = await verifyCallerSession(req);
        const envConfig = await resolveEpayEnvironmentAsync(caller?.isAdmin ? mode : undefined);
        try {
          const apiRes = await epayFetch(
            envConfig,
            `/epay-api/payments/${encodeURIComponent(resolvedPaymentKey)}`,
            { method: 'GET' }
          );

          if (apiRes.ok) {
            const stateJson: any = await apiRes.json().catch(() => ({}));
            const mapped = mapPaymentStateToResult(stateJson, ticketId || recorded?.ticketId);

            const entry: StoredPayAtSession = {
              status: mapped.status,
              reference: mapped.reference || resolvedPaymentKey,
              merchantReference: mapped.reference || resolvedPaymentKey,
              paymentKey: mapped.paymentKey || resolvedPaymentKey,
              sessionId: mapped.paymentKey || resolvedPaymentKey,
              ticketId: mapped.ticketId,
              transactionId: mapped.transactionId,
              paymentMethod: mapped.paymentMethod,
              networkName: mapped.networkName,
              lastFailedResult: mapped.lastFailedResult,
              completedAt: mapped.completedAt,
              updatedAt: new Date().toISOString(),
            };
            if (entry.paymentKey) payAtSessionStatuses.set(entry.paymentKey, entry);
            if (entry.merchantReference) payAtSessionStatuses.set(entry.merchantReference, entry);

            res.json({ success: true, ...mapped });
            return;
          }
        } catch (pollErr: any) {
          console.warn('Pay@ E-Pay getPaymentState warning:', pollErr?.message);
        }
      }

      if (recorded) {
        res.json({
          success: true,
          verified: recorded.status === 'PAID',
          failed: ['FAILED', 'CANCELLED', 'EXPIRED'].includes(recorded.status),
          finalized: ['PAID', 'FAILED', 'CANCELLED', 'EXPIRED'].includes(recorded.status),
          status: recorded.status,
          paymentKey: recorded.paymentKey,
          reference: recorded.merchantReference || recorded.reference,
          ticketId: recorded.ticketId || ticketId,
          transactionId: recorded.transactionId,
          networkName: recorded.networkName,
          lastFailedResult: recorded.lastFailedResult || null,
        });
        return;
      }

      res.json({
        success: true,
        verified: false,
        failed: false,
        finalized: false,
        status: 'PENDING',
        paymentKey: resolvedPaymentKey || undefined,
        reference: reference || resolvedPaymentKey,
        ticketId,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Verification failed.' });
    }
  });

  // Pay@ E-Pay API: Cancel active payment link (Authenticated callers only)
  app.post('/api/payat/cancel-payment', async (req, res) => {
    try {
      const caller = await verifyCallerSession(req);
      if (!caller) {
        res.status(401).json({ success: false, error: 'Authentication required to cancel a payment link.' });
        return;
      }

      const { paymentKey, mode } = req.body || {};
      const cleanKey = String(paymentKey || '').trim();
      if (!cleanKey) {
        res.status(400).json({ success: false, error: 'Missing paymentKey.' });
        return;
      }

      const envConfig = await resolveEpayEnvironmentAsync(mode);
      const apiRes = await epayFetch(
        envConfig,
        `/epay-api/payment-links/${encodeURIComponent(cleanKey)}`,
        { method: 'DELETE' }
      );
      const apiJson: any = await apiRes.json().catch(() => ({}));

      if (!apiRes.ok) {
        res.status(apiRes.status).json({
          success: false,
          code: apiRes.status === 409 ? 'PAYMENT_IN_PROGRESS_OR_FINALIZED' : `HTTP_${apiRes.status}`,
          error: extractProblemMessage(apiJson, `Could not cancel payment link (HTTP ${apiRes.status})`),
        });
        return;
      }

      const mapped = mapPaymentStateToResult(apiJson);
      payAtSessionStatuses.set(cleanKey, {
        status: 'CANCELLED',
        reference: mapped.reference || cleanKey,
        merchantReference: mapped.reference || cleanKey,
        paymentKey: cleanKey,
        updatedAt: new Date().toISOString(),
      });

      res.json({ success: true, ...mapped });
    } catch (err: any) {
      res.status(err?.statusCode || 500).json({
        success: false,
        error: err?.message || 'Failed to cancel payment link.',
      });
    }
  });

  // Attach ticketId to an existing Pay@ checkout session created just before ticket creation
  app.post('/api/payat/attach-ticket', async (req, res) => {
    try {
      const { paymentKey, reference, ticketId, attachToken } = req.body || {};
      const cleanTicketId = String(ticketId || '').trim();
      const keys = [paymentKey, reference].map((v) => String(v || '').trim()).filter(Boolean);
      if (!cleanTicketId || keys.length === 0) {
        res.status(400).json({ success: false, error: 'Missing ticketId or payment reference.' });
        return;
      }

      const caller = await verifyCallerSession(req);
      let existing: StoredPayAtSession | undefined;
      for (const k of keys) {
        const found = payAtSessionStatuses.get(k);
        if (found) {
          existing = found;
          break;
        }
      }

      if (!existing) {
        res.status(404).json({ success: false, error: 'Payment session not found.' });
        return;
      }

      const tokenValid = verifyAttachToken(
        String(attachToken || ''),
        existing.paymentKey || '',
        existing.merchantReference
      );
      if (!caller?.isAdmin && !tokenValid) {
        res.status(401).json({ success: false, error: 'Invalid or missing session attachment token.' });
        return;
      }

      let updated = false;
      if (!existing.ticketId) {
        existing.ticketId = cleanTicketId;
        existing.updatedAt = new Date().toISOString();
        updated = true;
      }
      res.json({ success: true, updated });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to attach ticket.' });
    }
  });

  // Pay@ E-Pay API: Create Refund Link (POST /epay-api/refund-links) — Admin only
  app.post('/api/payat/create-refund', async (req, res) => {
    try {
      const caller = await verifyCallerSession(req);
      if (!caller) {
        res.status(401).json({ success: false, error: 'Authentication required.' });
        return;
      }
      if (!caller.isAdmin) {
        res.status(403).json({ success: false, error: 'Admin privileges required.' });
        return;
      }

      const {
        paymentKey,
        amountInRands,
        merchantReference: bodyMerchantRef,
        description,
        customerId,
        customerName,
        customerEmail,
        customerPhone,
        mode,
        expiresIn: bodyExpiresIn,
      } = req.body || {};

      const cleanPaymentKey = String(paymentKey || '').trim();
      const safeRands = Number(amountInRands);
      if (!cleanPaymentKey || !Number.isFinite(safeRands) || safeRands < 5 || safeRands > 100000) {
        res.status(400).json({
          success: false,
          error: 'Valid paymentKey and refund amount (R5 – R100,000) are required.',
        });
        return;
      }

      const envConfig = await resolveEpayEnvironmentAsync(mode);
      const amountInCents = Math.round(safeRands * 100);
      const merchantReference = normalizeMerchantReference(bodyMerchantRef, `REFUND-${Date.now().toString(36).toUpperCase()}`);
      const httpsOrigin = resolveHttpsOrigin(req);

      const cleanCustomerId = String(customerId || '').trim();
      if (!cleanCustomerId) {
        res.status(400).json({
          success: false,
          error: 'customerId matching the original payment is required for refunds.',
        });
        return;
      }

      const cleanEmail = String(customerEmail || '').trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ? cleanEmail.slice(0, 255) : undefined;
      const validPhone = normalizeE164Phone(customerPhone);
      const cleanName = String(customerName || '').trim().slice(0, 50);

      const expiresIn =
        typeof bodyExpiresIn === 'number' && Number.isFinite(bodyExpiresIn)
          ? Math.min(604800, Math.max(60, Math.round(bodyExpiresIn)))
          : 1800;

      const refundPayload: Record<string, any> = {
        amount: amountInCents,
        paymentKey: cleanPaymentKey,
        merchantReference,
        description: String(description || `Refund for ${cleanPaymentKey}`).trim().slice(0, 255),
        expiresIn,
        customer: {
          customerId: cleanCustomerId.slice(0, 100),
          ...(cleanName ? { name: cleanName } : {}),
          ...(validEmail ? { email: validEmail } : {}),
          ...(validPhone ? { phone: validPhone } : {}),
        },
        successReturnUrl: `${httpsOrigin}/checkout/success?refund=1&ref=${encodeURIComponent(merchantReference)}`,
        failedReturnUrl: `${httpsOrigin}/checkout/failed?refund=1&ref=${encodeURIComponent(merchantReference)}`,
      };

      const apiRes = await epayFetch(envConfig, '/epay-api/refund-links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': crypto.randomUUID(),
        },
        body: JSON.stringify(refundPayload),
      });

      const rawText = await apiRes.text();
      let apiJson: any = {};
      try {
        apiJson = rawText ? JSON.parse(rawText) : {};
      } catch {}

      if (!apiRes.ok || !apiJson?.refundUrl) {
        res.status(apiRes.ok ? 502 : apiRes.status).json({
          success: false,
          error: extractProblemMessage(apiJson, `Pay@ E-Pay refund creation failed (HTTP ${apiRes.status})`),
        });
        return;
      }

      res.status(201).json({
        success: true,
        refundKey: apiJson.refundKey,
        refundUrl: apiJson.refundUrl,
        paymentKey: apiJson.paymentKey,
        merchantReference: apiJson.merchantReference,
        expiresAt: apiJson.expiresAt,
      });
    } catch (err: any) {
      res.status(err?.statusCode || 500).json({
        success: false,
        error: err?.message || 'Failed to create Pay@ E-Pay refund link.',
      });
    }
  });

  // Pay@ E-Pay API: Get Refund State (GET /epay-api/refunds/{refundKey}) — Admin only
  app.post('/api/payat/refund-status', async (req, res) => {
    try {
      const caller = await verifyCallerSession(req);
      if (!caller) {
        res.status(401).json({ success: false, error: 'Authentication required.' });
        return;
      }
      if (!caller.isAdmin) {
        res.status(403).json({ success: false, error: 'Admin privileges required.' });
        return;
      }

      const { refundKey, mode } = req.body || {};
      const cleanKey = String(refundKey || '').trim();
      if (!cleanKey) {
        res.status(400).json({ success: false, error: 'Missing refundKey.' });
        return;
      }

      const envConfig = await resolveEpayEnvironmentAsync(mode);
      const apiRes = await epayFetch(envConfig, `/epay-api/refunds/${encodeURIComponent(cleanKey)}`, {
        method: 'GET',
      });
      const apiJson: any = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok) {
        res.status(apiRes.status).json({
          success: false,
          error: extractProblemMessage(apiJson, `Pay@ E-Pay refund lookup failed (HTTP ${apiRes.status})`),
        });
        return;
      }
      res.json({ success: true, refundState: apiJson });
    } catch (err: any) {
      res.status(err?.statusCode || 500).json({
        success: false,
        error: err?.message || 'Failed to fetch refund state.',
      });
    }
  });

  // Pay@ E-Pay API: Cancel Refund Link (DELETE /epay-api/refund-links/{refundKey}) — Admin only
  app.post('/api/payat/cancel-refund', async (req, res) => {
    try {
      const caller = await verifyCallerSession(req);
      if (!caller) {
        res.status(401).json({ success: false, error: 'Authentication required.' });
        return;
      }
      if (!caller.isAdmin) {
        res.status(403).json({ success: false, error: 'Admin privileges required.' });
        return;
      }

      const { refundKey, mode } = req.body || {};
      const cleanKey = String(refundKey || '').trim();
      if (!cleanKey) {
        res.status(400).json({ success: false, error: 'Missing refundKey.' });
        return;
      }

      const envConfig = await resolveEpayEnvironmentAsync(mode);
      const apiRes = await epayFetch(envConfig, `/epay-api/refund-links/${encodeURIComponent(cleanKey)}`, {
        method: 'DELETE',
      });
      const apiJson: any = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok) {
        res.status(apiRes.status).json({
          success: false,
          error: extractProblemMessage(apiJson, `Could not cancel refund link (HTTP ${apiRes.status})`),
        });
        return;
      }
      res.json({ success: true, refundState: apiJson });
    } catch (err: any) {
      res.status(err?.statusCode || 500).json({
        success: false,
        error: err?.message || 'Failed to cancel refund link.',
      });
    }
  });

  const persistPayAtWebhookToSupabase = async (
    mapped: ReturnType<typeof mapPaymentStateToResult>,
    payload: Record<string, any>
  ): Promise<{ updatedOrders: number; updatedTickets: number }> => {
    const paymentKey = String(mapped.paymentKey || payload?.paymentKey || '').trim();
    const merchantReference = String(mapped.reference || payload?.merchantReference || '').trim();
    const metadata = payload?.metadata && typeof payload.metadata === 'object' ? payload.metadata : {};
    const metaTicketId = String(mapped.ticketId || metadata.ticketId || '').trim();
    const metaOrderId = String(metadata.orderId || metadata.orderNumber || '').trim();
    const isSuccess = Boolean(mapped.verified);
    const nowIso = new Date().toISOString();
    const paidAt = mapped.completedAt || nowIso;

    const targetOrderStatus = isSuccess
      ? 'paid'
      : mapped.status === 'CANCELLED'
      ? 'cancelled'
      : mapped.status === 'EXPIRED'
      ? 'expired'
      : mapped.finalized
      ? 'failed'
      : 'pending';

    const targetTicketPaymentStatus = isSuccess
      ? 'PAID'
      : mapped.status === 'CANCELLED'
      ? 'CANCELLED'
      : mapped.status === 'EXPIRED'
      ? 'EXPIRED'
      : mapped.finalized
      ? 'FAILED'
      : 'WAITING FOR PAYMENT';

    let updatedOrders = 0;
    let updatedTickets = 0;

    try {
      const orderRefs = Array.from(new Set([metaOrderId, merchantReference, paymentKey].filter(Boolean)));
      for (const ref of orderRefs) {
        const { data: orderRow } = await supabaseServerClient
          .from('orders')
          .select('*')
          .eq('id', ref)
          .maybeSingle();

        if (!orderRow) continue;

        if (orderRow.data && typeof orderRow.data === 'object') {
          const cur = String(orderRow.data.paymentStatus || orderRow.data.status || 'pending').toLowerCase();
          if (cur === 'paid' && isSuccess) continue;

          const nextData = {
            ...orderRow.data,
            status: targetOrderStatus,
            paymentStatus: isSuccess ? 'paid' : targetTicketPaymentStatus,
            payatPaymentKey: paymentKey || orderRow.data.payatPaymentKey,
            payatTransactionId: mapped.transactionId || orderRow.data.payatTransactionId,
            payatMerchantReference: merchantReference || orderRow.data.payatMerchantReference,
            paidAt: isSuccess ? paidAt : orderRow.data.paidAt,
            updatedAt: nowIso,
          };
          const { error: updErr } = await supabaseServerClient
            .from('orders')
            .update({ data: nextData, updated_at: nowIso })
            .eq('id', orderRow.id);
          if (!updErr) updatedOrders++;
        } else {
          const cur = String(orderRow.status || 'pending').toLowerCase();
          if (cur === 'paid' && isSuccess) continue;

          const { error: updErr } = await supabaseServerClient
            .from('orders')
            .update({ status: targetOrderStatus, updated_at: nowIso })
            .eq('id', orderRow.id);
          if (!updErr) updatedOrders++;
        }
      }

      const matchedTickets = new Map<string, any>();

      if (metaTicketId) {
        const { data: byId } = await supabaseServerClient
          .from('tickets')
          .select('id, data')
          .eq('id', metaTicketId)
          .maybeSingle();
        if (byId) matchedTickets.set(byId.id, byId.data);
      }

      if (matchedTickets.size === 0 && merchantReference) {
        const safeRef = merchantReference.replace(/[^a-zA-Z0-9_-]/g, '');
        if (safeRef.length >= 6) {
          const { data: byRef } = await supabaseServerClient
            .from('tickets')
            .select('id, data')
            .filter('data->>payshapReference', 'ilike', `%${safeRef}%`)
            .limit(5);
          for (const row of byRef || []) {
            matchedTickets.set(row.id, row.data);
          }
        }
      }

      if (matchedTickets.size === 0 && paymentKey) {
        const { data: byKey } = await supabaseServerClient
          .from('tickets')
          .select('id, data')
          .filter('data->>paymentKey', 'eq', paymentKey)
          .limit(5);
        for (const row of byKey || []) {
          matchedTickets.set(row.id, row.data);
        }
      }

      for (const [tId, tData] of matchedTickets.entries()) {
        const existingObj = tData && typeof tData === 'object' ? tData : {};
        const curPayStatus = String(existingObj.paymentStatus || '').toUpperCase();
        if (curPayStatus === 'PAID' && isSuccess) continue;

        const updatedData = {
          ...existingObj,
          paymentStatus: targetTicketPaymentStatus,
          status: isSuccess ? 'valid' : existingObj.status || 'valid',
          payatPaymentKey: paymentKey || existingObj.payatPaymentKey,
          payatTransactionId: mapped.transactionId || existingObj.payatTransactionId,
          payatMerchantReference: merchantReference || existingObj.payatMerchantReference,
          payatFinalizedState: mapped.rawState || existingObj.payatFinalizedState,
          paymentVerifiedBy: 'payat-webhook',
          paidAt: isSuccess ? paidAt : existingObj.paidAt,
          paymentStatusUpdatedAt: nowIso,
        };

        const { error: tErr } = await supabaseServerClient
          .from('tickets')
          .update({ data: updatedData, updated_at: nowIso })
          .eq('id', tId);
        if (!tErr) updatedTickets++;
      }
    } catch (dbErr: any) {
      console.warn('Pay@ webhook Supabase sync warning:', dbErr?.message);
    }

    return { updatedOrders, updatedTickets };
  };

  // Pay@ E-Pay Webhook Callback Endpoints (/api/payat-webhook and /api/payat-webhook/refund)
  // Spec verification (fail-closed, HEX format only):
  //   1. PAYAT_WEBHOOK_SECRET MUST be configured
  //   2. Timestamp validation: |now - X-Timestamp| <= 300000 ms (handles ms or sec)
  //   3. Signature validation: HEX-encoded HMAC-SHA256(secret, HTTP_METHOD + "&" + FULL_URI + "&" + X-Timestamp + "&" + raw_request_body)
  //   4. Idempotent using paymentKey / refundKey; marks order/ticket paid in Supabase and returns HTTP 200 within 2s
  const handlePayAtWebhook = async (req: any, res: express.Response) => {
    try {
      const secret = String(process.env.PAYAT_WEBHOOK_SECRET || '').trim();
      if (!secret) {
        res.status(503).json({ success: false, error: 'Webhook verification secret not configured.' });
        return;
      }

      const xTimestamp = String(req.headers['x-timestamp'] || '').trim();
      const xSignature = String(req.headers['x-signature'] || '').trim();

      if (!xTimestamp || !xSignature) {
        res.status(401).json({ success: false, error: 'Missing X-Timestamp or X-Signature.' });
        return;
      }

      const rawTs = Number(xTimestamp);
      const tsMs = Number.isFinite(rawTs) ? (rawTs < 1e12 ? rawTs * 1000 : rawTs) : NaN;
      if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 300000) {
        res.status(401).json({ success: false, error: 'Expired or invalid X-Timestamp.' });
        return;
      }

      // Enforce strict 64-character HEX format for X-Signature (case-insensitive hex, optional sha256= prefix)
      const incomingHex = xSignature.replace(/^sha256=/i, '').trim().toLowerCase();
      if (!/^[a-f0-9]{64}$/.test(incomingHex)) {
        res.status(401).json({ success: false, error: 'Invalid HEX webhook signature format.' });
        return;
      }

      const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
      const host = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
      const candidateUris = new Set<string>();
      if (host) {
        candidateUris.add(`${proto}://${host}${req.originalUrl}`);
        candidateUris.add(`https://${host}${req.originalUrl}`);
      }
      const envAppUrl = String(process.env.APP_URL || '').trim().replace(/\/+$/, '');
      if (envAppUrl && /^https?:\/\//i.test(envAppUrl)) {
        try {
          candidateUris.add(`${new URL(envAppUrl).origin}${req.originalUrl}`);
        } catch {}
      }

      const rawBodyBuf = Buffer.isBuffer(req.rawBody)
        ? req.rawBody
        : Buffer.from(JSON.stringify(req.body || {}), 'utf8');

      const incomingBuf = Buffer.from(incomingHex, 'utf8');
      let hexSignatureValid = false;

      for (const uri of candidateUris) {
        const prefixBuf = Buffer.from(`${req.method.toUpperCase()}&${uri}&${xTimestamp}&`, 'utf8');
        const expectedHex = crypto
          .createHmac('sha256', secret)
          .update(Buffer.concat([prefixBuf, rawBodyBuf]))
          .digest('hex')
          .toLowerCase();
        const expectedBuf = Buffer.from(expectedHex, 'utf8');
        if (incomingBuf.length === expectedBuf.length && crypto.timingSafeEqual(incomingBuf, expectedBuf)) {
          hexSignatureValid = true;
          break;
        }
      }

      if (!hexSignatureValid) {
        res.status(401).json({ success: false, error: 'Invalid HEX webhook signature.' });
        return;
      }

      const payload = req.body || {};
      const refundKey = String(payload.refundKey || '').trim();
      const paymentKey = String(payload.paymentKey || '').trim();
      const idempotencyEntityKey = refundKey ? `refund:${refundKey}` : paymentKey;

      // Idempotent duplicate handling per spec: always return 200 for already-processed keys
      if (idempotencyEntityKey && processedWebhookPaymentKeys.has(idempotencyEntityKey)) {
        res.status(200).json({
          success: true,
          received: true,
          duplicate: true,
          paymentKey: paymentKey || undefined,
          refundKey: refundKey || undefined,
        });
        return;
      }

      if (refundKey) {
        if (payload.finalized) {
          processedWebhookPaymentKeys.add(idempotencyEntityKey);
        }
        res.status(200).json({
          success: true,
          received: true,
          refundKey,
          status: String(payload?.finalized?.state || payload?.active?.activeState || 'RECEIVED'),
        });
        return;
      }

      const mapped = mapPaymentStateToResult(payload);
      if (idempotencyEntityKey && mapped.finalized) {
        processedWebhookPaymentKeys.add(idempotencyEntityKey);
      }

      const existing = (paymentKey && payAtSessionStatuses.get(paymentKey)) ||
        (mapped.reference && payAtSessionStatuses.get(mapped.reference)) ||
        undefined;
      const entry: StoredPayAtSession = {
        status: mapped.status,
        reference: mapped.reference || paymentKey,
        merchantReference: mapped.reference || paymentKey,
        paymentKey: paymentKey || undefined,
        sessionId: paymentKey || undefined,
        ticketId: mapped.ticketId || existing?.ticketId,
        transactionId: mapped.transactionId,
        paymentMethod: mapped.paymentMethod,
        networkName: mapped.networkName,
        lastFailedResult: mapped.lastFailedResult,
        completedAt: mapped.completedAt,
        updatedAt: new Date().toISOString(),
      };
      if (paymentKey) payAtSessionStatuses.set(paymentKey, entry);
      if (entry.merchantReference) payAtSessionStatuses.set(entry.merchantReference, entry);

      // Persist payment status ('PAID' / 'paid' on verified success) to Supabase within 1.5s budget
      const dbSync = await Promise.race([
        persistPayAtWebhookToSupabase(mapped, payload),
        new Promise<{ updatedOrders: number; updatedTickets: number }>((resolve) =>
          setTimeout(() => resolve({ updatedOrders: 0, updatedTickets: 0 }), 1500)
        ),
      ]);

      res.status(200).json({
        success: true,
        received: true,
        status: mapped.status,
        paid: Boolean(mapped.verified),
        paymentKey,
        updatedOrders: dbSync.updatedOrders,
        updatedTickets: dbSync.updatedTickets,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Webhook error' });
    }
  };

  app.post('/api/payat-webhook', handlePayAtWebhook);
  app.post('/api/payat-webhook/refund', handlePayAtWebhook);
  app.post('/api/payat-webhookrefund', handlePayAtWebhook);

  app.all('/api/*', (req, res) => {
    res.status(404).json({
      success: false,
      error: `API endpoint not found: ${req.method} ${req.path}`,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    const indexHtmlPath = path.join(distPath, 'index.html');
    if (fs.existsSync(indexHtmlPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(indexHtmlPath);
      });
    } else {
      app.get('/', (_req, res) => {
        res.json({ ok: true, service: 'universal-band-api' });
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
