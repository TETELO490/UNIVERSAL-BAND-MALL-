import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED_ORIGIN_PATTERNS = [
  /^capacitor:\/\/localhost$/i,
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i,
  /^https:\/\/([a-z0-9-]+\.)*universalbandmallt\.co\.za(:\d+)?$/i,
  /^https:\/\/([a-z0-9-]+\.)*universalbandmall\.co\.za(:\d+)?$/i,
  /^https:\/\/[a-z0-9-]+\.run\.app(:\d+)?$/i,
  /^https:\/\/([a-z0-9-]+\.)*aistudio\.google\.com(:\d+)?$/i,
  /^https:\/\/([a-z0-9-]+\.)*ai\.studio(:\d+)?$/i,
  /^https:\/\/[a-z0-9-]+\.web\.app(:\d+)?$/i,
  /^https:\/\/[a-z0-9-]+\.firebaseapp\.com(:\d+)?$/i,
];

const configuredAllowedOrigins = new Set(
  [
    Deno.env.get("APP_URL"),
    Deno.env.get("PUBLIC_WEB_APP_URL"),
    Deno.env.get("VITE_PUBLIC_APP_URL"),
    Deno.env.get("VITE_BACKEND_URL"),
    Deno.env.get("CORS_ALLOWED_ORIGINS"),
  ]
    .filter(Boolean)
    .join(",")
    .split(",")
    .map((v) => {
      try {
        return new URL(v.trim()).origin;
      } catch {
        return "";
      }
    })
    .filter(Boolean)
);

const isAllowedOrigin = (raw?: string | null): boolean => {
  const clean = String(raw || "").trim().replace(/\/+$/, "");
  if (!clean) return false;
  if (configuredAllowedOrigins.has(clean)) return true;
  return ALLOWED_ORIGIN_PATTERNS.some((rx) => rx.test(clean));
};

const getCorsHeaders = (req?: Request): Record<string, string> => {
  const reqOrigin = String(req?.headers.get("origin") || "").trim().replace(/\/+$/, "");
  const allowed = Boolean(reqOrigin && isAllowedOrigin(reqOrigin));
  return {
    ...(allowed ? { "Access-Control-Allow-Origin": reqOrigin, Vary: "Origin" } : {}),
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-requested-with",
  };
};

const jsonResponse = (body: unknown, status = 200, req?: Request): Response =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...getCorsHeaders(req) } });

const enc = new TextEncoder();
const dec = new TextDecoder();
const toHex = (b: Uint8Array) => Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
const b64Enc = (s: string) => {
  const bytes = enc.encode(s);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
};
const b64Dec = (b64: string) => {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return dec.decode(bytes);
};
const sha256Hex = async (s: string) => toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s))));
const hmacHex = async (secret: string, payload: string) => {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(payload))));
};
const safeEq = (a: string, b: string) => {
  const ab = enc.encode(a), bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let d = 0;
  for (let i = 0; i < ab.length; i++) d |= ab[i] ^ bb[i];
  return d === 0;
};

const SUPABASE_URL_DEF = "https://oezdxdrzlthjjsxpcrrc.supabase.co";
const PUBLIC_WEB_DEF = "https://universalbandmallt.co.za";
const getSbAdmin = () => {
  const url = (Deno.env.get("SUPABASE_URL") || SUPABASE_URL_DEF).trim();
  const key = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "").trim();
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
};

const ADMIN_EMAILS = new Set([
  "tetelophokwane98@gmail.com", "admin@universalband.co.za", "admin@ub.co.za",
  ...(Deno.env.get("ADMIN_EMAILS") || Deno.env.get("VITE_ADMIN_EMAILS") || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean),
]);

async function verifyCaller(req: Request): Promise<{ id: string; email: string; isAdmin: boolean } | null> {
  const auth = (req.headers.get("authorization") || "").trim();
  if (!auth.toLowerCase().startsWith("bearer ")) return null;
  const token = auth.slice(7).trim();
  const sbUrl = (Deno.env.get("SUPABASE_URL") || SUPABASE_URL_DEF).trim();
  const apiKey = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || req.headers.get("apikey") || "").trim();
  if (!token || !sbUrl || !apiKey) return null;
  try {
    const r = await fetch(`${sbUrl}/auth/v1/user`, { headers: { apikey: apiKey, Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    const u: any = await r.json().catch(() => null);
    const id = String(u?.id || "").trim(), email = String(u?.email || "").trim().toLowerCase();
    const ok = Boolean(u?.email_confirmed_at || u?.confirmed_at);
    return id ? { id, email, isAdmin: Boolean(email && ok && ADMIN_EMAILS.has(email)) } : null;
  } catch { return null; }
}

const RUNTIME_ATTACH_FALLBACK = toHex(crypto.getRandomValues(new Uint8Array(32)));
const attachSecret = () => (Deno.env.get("PAYAT_WEBHOOK_SECRET") || Deno.env.get("PAYAT_CLIENT_SECRET") || Deno.env.get("PAYAT_SECRET_KEY") || Deno.env.get("PAYAT_SANDBOX_CLIENT_SECRET") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || RUNTIME_ATTACH_FALLBACK).trim();
const signAttach = (pk: string, ref: string) => hmacHex(attachSecret(), `${pk}|${ref}`);
const verifyAttach = async (tok: string, pk: string, ref: string) => /^[a-f0-9]{64}$/.test(tok.trim().toLowerCase()) && safeEq(tok.trim().toLowerCase(), await signAttach(pk, ref));

// Fixie static-IP HTTP proxy via Deno.createHttpClient
function getFixieUrl(): string {
  const raw = [Deno.env.get("FIXIE_PROXY_URL"), Deno.env.get("FIXIE_URL"), Deno.env.get("PAYAT_PROXY_URL")]
    .map((v) => String(v || "").trim()).find((v) => v.length > 0 && !/^MY_/i.test(v)) || "";
  if (!raw) return "";
  if (/^socks/i.test(raw)) throw Object.assign(new Error("Use your http:// Fixie URL (not socks5://) in FIXIE_PROXY_URL."), { statusCode: 500, code: "UNSUPPORTED_FIXIE_PROTOCOL" });
  try {
    const p = new URL(/^https?:\/\//i.test(raw) ? raw : `http://${raw}`);
    if (p.protocol !== "http:" && p.protocol !== "https:") throw new Error("bad proto");
    return p.toString();
  } catch {
    throw Object.assign(new Error("Invalid FIXIE_PROXY_URL. Expected http://user:pass@host:port"), { statusCode: 500, code: "INVALID_FIXIE_URL" });
  }
}

let fixieKey = "", fixieClient: any = null;
function getFixieClient(requireProxy = false) {
  const u = getFixieUrl();
  if (!u) {
    if (requireProxy) throw Object.assign(new Error("FIXIE_PROXY_URL is missing in Supabase Edge Function Secrets."), { statusCode: 503, code: "MISSING_FIXIE_PROXY" });
    return undefined;
  }
  if (!fixieClient || fixieKey !== u) {
    const p = new URL(u);
    const port = p.port || (p.protocol === "https:" ? "443" : "80");
    fixieClient = Deno.createHttpClient({
      proxy: {
        url: `${p.protocol}//${p.hostname}:${port}`,
        ...(p.username || p.password ? { basicAuth: { username: decodeURIComponent(p.username), password: decodeURIComponent(p.password) } } : {}),
      },
    });
    fixieKey = u;
  }
  return fixieClient;
}

const payAtFetch = (url: string, init: RequestInit = {}, requireProxy = false) => {
  const client = getFixieClient(requireProxy);
  // @ts-ignore: Deno supports client option on fetch
  return client ? fetch(url, { ...init, client }) : fetch(url, init);
};

let ipCache: { ipv4?: string; ipv6?: string; key: string; ts: number } | null = null;
async function getOutboundIps() {
  const key = getFixieUrl();
  if (ipCache && ipCache.key === key && Date.now() - ipCache.ts < 60_000) return { ipv4: ipCache.ipv4, ipv6: ipCache.ipv6 };
  const [ipv4, ipv6] = await Promise.all([
    payAtFetch("https://api.ipify.org?format=json", { signal: AbortSignal.timeout(3500) }).then((r) => r.ok ? r.json() : null).then((d: any) => d?.ip ? String(d.ip) : undefined).catch(() => undefined),
    payAtFetch("https://api64.ipify.org?format=json", { signal: AbortSignal.timeout(3500) }).then((r) => r.ok ? r.json() : null).then((d: any) => d?.ip ? String(d.ip) : undefined).catch(() => undefined),
  ]);
  ipCache = { ipv4, ipv6, key, ts: Date.now() };
  return { ipv4, ipv6 };
}

const PROD_BASE = "https://e-api.payat-labs.io", STAG_BASE = "https://e-api.staging-payat-labs.io";
const PROD_SCOPE = "60443fdb-2321-4eca-bd14-674887ca2f38", STAG_SCOPE = "fd7e009f-52a7-48d2-832a-19d5a8992fc1";
const tokenCache = new Map<string, { tok: string; exp: number }>();
const netCache = new Map<string, { data: any[]; exp: number }>();
let settingsCache: { s?: any; ts: number } = { ts: 0 };

async function getPublicSettings() {
  if (Date.now() - settingsCache.ts < 15_000 && settingsCache.s) return settingsCache.s;
  const sb = getSbAdmin();
  if (!sb) return settingsCache.s;
  try {
    const { data: row } = await sb.from("app_settings").select("data").eq("id", "payat_public").maybeSingle();
    const d = typeof row?.data === "string" ? JSON.parse(row.data) : row?.data;
    if (d && typeof d === "object") { settingsCache = { s: d, ts: Date.now() }; return d; }
  } catch {}
  return settingsCache.s;
}

const isPayAtGo = (u?: string | null) => { const c = String(u || "").toLowerCase(); return c.includes("payat.io/qr") || c.includes("go.payat.co.za"); };
const cleanPayAtUrl = (raw?: string) => {
  const c = String(raw || "").trim();
  if (!c || isPayAtGo(c) || !/^https:\/\/.+/i.test(c)) return undefined;
  try { const p = new URL(c); if (p.protocol === "https:" && /(^|\.)(payat-labs\.io|staging-payat-labs\.io|payat\.co\.za|payat\.io)$/i.test(p.hostname)) return c.replace(/\/+$/, ""); } catch {}
  return undefined;
};

async function resolveEnv(reqMode?: string) {
  const ps = await getPublicSettings();
  const m = reqMode || ps?.mode, ef = (Deno.env.get("PAYAT_ENV") || "").trim().toLowerCase();
  const isStag = m === "sandbox" || m === "staging" || (!m && ["sandbox", "staging", "qa"].includes(ef));
  let baseUrl = isStag ? STAG_BASE : PROD_BASE;
  const eb = cleanPayAtUrl(Deno.env.get("PAYAT_API_URL")), sb = !isStag ? cleanPayAtUrl(ps?.apiUrl) : undefined;
  if (eb && (!isStag || eb.includes("staging"))) baseUrl = new URL(eb).origin;
  else if (sb) baseUrl = new URL(sb).origin;
  const et = cleanPayAtUrl(Deno.env.get("PAYAT_TOKEN_URL")), st = !isStag ? cleanPayAtUrl(ps?.tokenUrl) : undefined;
  const tokenUrl = (et && (!isStag || et.includes("staging")) ? et : undefined) || st || `${baseUrl}/oauth/v1/token`;
  const scope = (!isStag ? (Deno.env.get("PAYAT_SCOPE") || "").trim() || String(ps?.scope || "").trim() : "") || (isStag || baseUrl.includes("staging") ? STAG_SCOPE : PROD_SCOPE);
  return { isStaging: isStag || baseUrl.includes("staging"), baseUrl, tokenUrl, scope, publicSettings: ps };
}

const normMerchant = (r?: string | null) => { const c = String(r || "").trim(); return !c || c === "11700_951424" ? "951424" : c; };
const cleanSec = (v: unknown) => {
  const s = String(v || "").replace(/^[\s\u00A0\u200B-\u200D\uFEFF]+|[\s\u00A0\u200B-\u200D\uFEFF]+$/g, "");
  const u = s.replace(/^(['"`\u2018\u2019\u201C\u201D])([\s\S]*)\1$/, "$2").trim();
  return /^MY_/i.test(u) ? "" : u;
};

function resolveOAuth(isStag: boolean, fallbackMid?: string) {
  if (isStag) {
    const id = cleanSec(Deno.env.get("PAYAT_SANDBOX_CLIENT_ID")) || "epay-sandbox";
    const sec = cleanSec(Deno.env.get("PAYAT_SANDBOX_CLIENT_SECRET")) || "epay-sandbox-password";
    return { clientId: id, clientSecret: sec, secretSource: "Sandbox", candidates: [{ clientId: id, clientSecret: sec }] };
  }
  let b64 = "", uri = "";
  try { const r = cleanSec(Deno.env.get("PAYAT_CLIENT_SECRET_B64")); if (r) b64 = b64Dec(r); } catch {}
  try { const r = cleanSec(Deno.env.get("PAYAT_CLIENT_SECRET_URI")); if (r) uri = decodeURIComponent(r); } catch {}
  const exp = cleanSec(Deno.env.get("PAYAT_CLIENT_SECRET")), fk = cleanSec(Deno.env.get("PAYAT_SECRET_KEY"));
  let cid = cleanSec(Deno.env.get("PAYAT_CLIENT_ID")), fId = cid, fSec = fk;
  if (fk.includes(":")) { const i = fk.indexOf(":"); if (!fId) fId = fk.slice(0, i).trim(); fSec = fk.slice(i + 1).trim(); }
  if (!cid) cid = normMerchant(Deno.env.get("PAYAT_MERCHANT_ID") || fallbackMid);
  if (!fId) fId = cid;
  const clientSecret = b64 || uri || exp || fSec;
  const secretSource = b64 ? "PAYAT_CLIENT_SECRET_B64" : uri ? "PAYAT_CLIENT_SECRET_URI" : exp ? "PAYAT_CLIENT_SECRET" : fSec ? "PAYAT_SECRET_KEY" : "missing";
  const candidates: Array<{ clientId: string; clientSecret: string }> = [], seen = new Set<string>();
  const add = (id: string, sec: string) => { if (id && sec && !seen.has(`${id}\0${sec}`)) { seen.add(`${id}\0${sec}`); candidates.push({ clientId: id, clientSecret: sec }); } };
  add(cid, b64); add(cid, uri); add(cid, exp); add(fId, fSec);
  return { clientId: cid, clientSecret, secretSource, candidates };
}

async function getToken(env: any, midFallback?: string, force = false): Promise<string> {
  const ck = `${env.baseUrl}|${env.tokenUrl}|${env.scope}`, c = tokenCache.get(ck);
  if (!force && c && Date.now() < c.exp - 420_000) return c.tok;
  const { clientId, clientSecret, secretSource, candidates } = resolveOAuth(env.isStaging, midFallback || env.publicSettings?.merchantId);
  if (!clientId || !clientSecret) throw Object.assign(new Error("Pay@ OAuth credentials are not configured in Supabase Secrets."), { statusCode: 400, code: "MISSING_OAUTH_CREDENTIALS" });
  const tUrl = new URL(env.tokenUrl);
  tUrl.searchParams.set("grant_type", "client_credentials");
  tUrl.searchParams.set("scope", env.scope);
  const formUrl = `${tUrl.origin}${tUrl.pathname}`;
  const rfc = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (x) => `%${x.charCodeAt(0).toString(16).toUpperCase()}`);
  const parse = async (r: Response) => { const text = await r.text(); let json: any = {}; try { json = text ? JSON.parse(text) : {}; } catch {} return { res: r, text, json }; };
  const reqTok = (u: string, headers: Record<string, string>, body?: string) => payAtFetch(u, { method: "POST", headers: { Accept: "application/json", ...headers }, ...(body ? { body } : {}) }, !env.isStaging).then(parse);

  let last: any = null;
  for (const cand of candidates) {
    const tries = [
      () => reqTok(tUrl.toString(), { Authorization: `Basic ${b64Enc(`${rfc(cand.clientId)}:${rfc(cand.clientSecret)}`)}` }),
      () => reqTok(tUrl.toString(), { Authorization: `Basic ${b64Enc(`${cand.clientId}:${cand.clientSecret}`)}` }),
      () => reqTok(formUrl, { Authorization: `Basic ${b64Enc(`${rfc(cand.clientId)}:${rfc(cand.clientSecret)}`)}`, "Content-Type": "application/x-www-form-urlencoded" }, new URLSearchParams({ grant_type: "client_credentials", scope: env.scope }).toString()),
      () => reqTok(formUrl, { "Content-Type": "application/x-www-form-urlencoded" }, new URLSearchParams({ grant_type: "client_credentials", scope: env.scope, client_id: cand.clientId, client_secret: cand.clientSecret }).toString()),
    ];
    for (const fn of tries) {
      last = await fn();
      if ((last.res.ok && last.json?.access_token) || last.res.status === 403 || /access denied|whitelisted/i.test(last.text)) break;
      if (last.res.status !== 401) break;
    }
    if (last?.res.ok && last.json?.access_token) break;
    if (last?.res.status === 403) break;
  }

  if (!last?.res?.ok || !last.json?.access_token) {
    const st = last?.res?.status || 401;
    if (st === 403 || /access denied|whitelisted/i.test(last?.text || "")) {
      const ips = await getOutboundIps();
      throw Object.assign(new Error(`Pay@ Production rejected IP (${[ips.ipv4, ips.ipv6].filter(Boolean).join(" / ") || "unknown"}) — HTTP 403 IP not whitelisted.`), { statusCode: 403, code: "OAUTH_IP_NOT_WHITELISTED", serverIps: ips });
    }
    const msg = last?.json?.error_description || last?.json?.detail || last?.json?.message || last?.json?.error || `OAuth failed (HTTP ${st})`;
    throw Object.assign(new Error(st === 401 ? `Pay@ OAuth rejected "${clientId}" (${msg}) via ${secretSource}.` : msg), { statusCode: st, code: st === 401 ? "OAUTH_INVALID_CLIENT" : "OAUTH_TOKEN_ERROR" });
  }
  tokenCache.set(ck, { tok: String(last.json.access_token), exp: Date.now() + Math.max(60, Number(last.json.expires_in || 86400)) * 1000 });
  return String(last.json.access_token);
}

async function epayFetch(env: any, path: string, init: RequestInit, mid?: string) {
  let tok = await getToken(env, mid, false);
  const run = (b: string) => payAtFetch(`${env.baseUrl}${path}`, { ...init, headers: { Accept: "application/json", "X-API-Version": "1.0.0", ...(init.headers || {}), Authorization: `Bearer ${b}` } }, !env.isStaging);
  let r = await run(tok);
  if (r.status === 401) { tok = await getToken(env, mid, true); r = await run(tok); }
  return r;
}

const sessCache = new Map<string, any>();
const docId = (p: string, k: string) => `${p}${String(k || "").trim().replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80)}`;

async function saveSession(entry: any) {
  for (const k of [entry.merchantReference, entry.orderId, entry.paymentKey, entry.ticketId].filter(Boolean)) sessCache.set(k, entry);
  const sb = getSbAdmin();
  if (!sb) return;
  const ids = new Set<string>();
  if (entry.merchantReference) ids.add(docId("payat_sess_", entry.merchantReference));
  if (entry.paymentKey) ids.add(docId("payat_sess_key_", entry.paymentKey));
  if (entry.orderId && entry.orderId !== entry.merchantReference) ids.add(docId("payat_sess_", entry.orderId));
  const now = new Date().toISOString();
  await Promise.all(Array.from(ids).map((id) => sb.from("app_settings").upsert({ id, data: entry, updated_at: now }, { onConflict: "id" }).then(() => {}).catch(() => {})));
}

async function loadSession(keys: string[]) {
  for (const k of keys) if (sessCache.has(k)) return sessCache.get(k);
  const sb = getSbAdmin();
  if (!sb || keys.length === 0) return undefined;
  const ids = Array.from(new Set(keys.flatMap((k) => [docId("payat_sess_", k), docId("payat_sess_key_", k)])));
  try {
    const { data } = await sb.from("app_settings").select("id, data").in("id", ids).limit(5);
    const found = Array.isArray(data) ? data.find((r: any) => r?.data && typeof r.data === "object")?.data : null;
    if (found) { for (const k of keys) sessCache.set(k, found); return found; }
  } catch {}
  return undefined;
}

function mapState(s: any, fbTicket?: string) {
  const pk = String(s?.paymentKey || "").trim(), ref = String(s?.merchantReference || "").trim();
  const fin = s?.finalized || null, act = s?.active || null;
  if (fin) {
    const fs = String(fin.state || "").toUpperCase(), verified = fs === "SUCCESS";
    const status = verified ? "PAID" : (fs === "CANCELLED_BY_CUSTOMER" || fs === "CANCELLED_BY_MERCHANT") ? "CANCELLED" : fs === "EXPIRED" ? "EXPIRED" : "FAILED";
    return { verified, failed: !verified, finalized: true, status, rawState: fs, paymentKey: pk, reference: ref, ticketId: s?.metadata?.ticketId || fbTicket, transactionId: fin?.successResult?.transactionId, paymentMethod: fin?.successResult?.paymentMethod, networkName: fin?.successResult?.paymentMethod?.network?.name, completedAt: fin?.completedAt, lastFailedResult: fin?.lastFailedResult || null };
  }
  const as = String(act?.activeState || "OPEN").toUpperCase();
  return { verified: false, failed: false, finalized: false, status: as === "PENDING" ? "PENDING" : "OPEN", rawState: as, paymentKey: pk, reference: ref, ticketId: s?.metadata?.ticketId || fbTicket, networkName: act?.networkName, lastFailedResult: act?.lastFailedResult || null };
}

async function syncToSupabase(mapped: any, payload: any) {
  const sb = getSbAdmin();
  if (!sb) return;
  const pk = String(mapped.paymentKey || payload?.paymentKey || "").trim();
  const ref = String(mapped.reference || payload?.merchantReference || "").trim();
  const meta = payload?.metadata && typeof payload.metadata === "object" ? payload.metadata : {};
  const tid = String(mapped.ticketId || meta.ticketId || "").trim(), oid = String(meta.orderId || meta.orderNumber || "").trim();
  const ok = Boolean(mapped.verified), now = new Date().toISOString(), paidAt = mapped.completedAt || now;
  const oStat = ok ? "paid" : mapped.status === "CANCELLED" ? "cancelled" : mapped.status === "EXPIRED" ? "expired" : mapped.finalized ? "failed" : "pending";
  const tStat = ok ? "PAID" : mapped.status === "CANCELLED" ? "CANCELLED" : mapped.status === "EXPIRED" ? "EXPIRED" : mapped.finalized ? "FAILED" : "WAITING FOR PAYMENT";
  try {
    for (const r of Array.from(new Set([oid, ref, pk].filter(Boolean)))) {
      const { data: row } = await sb.from("orders").select("*").eq("id", r).maybeSingle();
      if (!row) continue;
      if (row.data && typeof row.data === "object") {
        if (String(row.data.paymentStatus || row.data.status || "").toLowerCase() === "paid" && ok) continue;
        await sb.from("orders").update({ data: { ...row.data, status: oStat, paymentStatus: ok ? "paid" : tStat, payatPaymentKey: pk || row.data.payatPaymentKey, payatTransactionId: mapped.transactionId || row.data.payatTransactionId, payatMerchantReference: ref || row.data.payatMerchantReference, paidAt: ok ? paidAt : row.data.paidAt, updatedAt: now }, updated_at: now }).eq("id", row.id);
      } else {
        if (String(row.status || "").toLowerCase() === "paid" && ok) continue;
        await sb.from("orders").update({ status: oStat, updated_at: now }).eq("id", row.id);
      }
    }
    const tMap = new Map<string, any>();
    if (tid) { const { data } = await sb.from("tickets").select("id, data").eq("id", tid).maybeSingle(); if (data) tMap.set(data.id, data.data); }
    if (tMap.size === 0) {
      const safeRef = ref.replace(/[^a-zA-Z0-9_-]/g, "");
      if (safeRef.replace(/[_-]/g, "").length >= 6) {
        const escapedRef = safeRef.replace(/([%_\\])/g, "\\$1");
        const { data } = await sb.from("tickets").select("id, data").filter("data->>payshapReference", "ilike", `%${escapedRef}%`).limit(5);
        for (const row of data || []) tMap.set(row.id, row.data);
      }
    }
    for (const [id, td] of tMap.entries()) {
      const ex = td && typeof td === "object" ? td : {};
      if (String(ex.paymentStatus || "").toUpperCase() === "PAID" && ok) continue;
      await sb.from("tickets").update({ data: { ...ex, paymentStatus: tStat, status: ok ? "valid" : ex.status || "valid", payatPaymentKey: pk || ex.payatPaymentKey, payatTransactionId: mapped.transactionId || ex.payatTransactionId, payatMerchantReference: ref || ex.payatMerchantReference, paidAt: ok ? paidAt : ex.paidAt, paymentStatusUpdatedAt: now }, updated_at: now }).eq("id", id);
    }
  } catch {}
}

const normRef = (r?: string | null, fb?: string) => {
  const c = String(r || fb || `UBTICKET${Date.now().toString(36).toUpperCase()}`).trim().replace(/[^a-zA-Z0-9_-]/g, "");
  return c.length >= 10 && c.length <= 36 ? c : c.length > 36 ? c.slice(0, 36) : `${c}-${Date.now().toString(36).toUpperCase()}`.slice(0, 36).padEnd(10, "0");
};
const normPhone = (r?: string | null) => {
  if (!r) return undefined;
  const d = String(r).replace(/[\s()-]/g, "").trim();
  return /^\+[1-9]\d{7,14}$/.test(d) ? d : /^0\d{9}$/.test(d) ? `+27${d.slice(1)}` : /^27\d{9}$/.test(d) ? `+${d}` : undefined;
};
const resolveOrigin = (req: Request, urls?: unknown[]) => {
  const isTrustedWebReturnOrigin = (cand: string) => {
    try {
      const p = new URL(cand);
      const host = p.hostname.toLowerCase();
      if (p.protocol !== "https:") return false;
      if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".supabase.co")) return false;
      return isAllowedOrigin(p.origin);
    } catch {
      return false;
    }
  };
  const ro = (req.headers.get("origin") || "").trim().replace(/\/+$/, "");
  if (ro && isTrustedWebReturnOrigin(ro)) return new URL(ro).origin;
  for (const u of urls || []) {
    try {
      const p = new URL(String(u || "").trim());
      if (isTrustedWebReturnOrigin(p.origin)) return p.origin;
    } catch {}
  }
  const eu = (Deno.env.get("APP_URL") || Deno.env.get("PUBLIC_WEB_APP_URL") || "").trim().replace(/\/+$/, "");
  return eu && isTrustedWebReturnOrigin(eu) ? new URL(eu).origin : PUBLIC_WEB_DEF;
};
const errMsg = (j: any, fb: string) => {
  if (!j || typeof j !== "object") return fb;
  const base = String(j.detail || j.message || j.title || j.error || fb);
  const errs = j?.properties?.errors;
  return errs && typeof errs === "object" ? `${base} — ${Object.entries(errs).map(([k, v]) => `${k}: ${String(v)}`).join("; ")}` : base;
};

async function checkStatus(req: Request, p: any) {
  const oid = String(p.orderId || "").trim(), ref = String(p.reference || "").trim(), tid = String(p.ticketId || "").trim();
  const keys = [p.paymentKey, p.sessionId, oid, ref, tid].map((k) => String(k || "").trim()).filter(Boolean);
  const rec = await loadSession(keys);
  const pk = String(p.paymentKey || p.sessionId || rec?.paymentKey || "").trim();
  if (rec && ["PAID", "CANCELLED", "EXPIRED"].includes(rec.status)) {
    return { success: true, orderId: rec.orderId || oid || rec.merchantReference, verified: rec.status === "PAID", paid: rec.status === "PAID", failed: rec.status !== "PAID", finalized: true, status: rec.status, paymentKey: rec.paymentKey, reference: rec.merchantReference || rec.reference, ticketId: rec.ticketId || tid || undefined, transactionId: rec.transactionId, networkName: rec.networkName, completedAt: rec.completedAt, lastFailedResult: rec.lastFailedResult || null };
  }
  if (pk) {
    const caller = await verifyCaller(req);
    const reqMode = caller?.isAdmin ? String(p.mode || "").trim() : undefined;
    const recMode = rec?.environment === "staging" ? "sandbox" : rec?.environment === "production" ? "live" : undefined;
    const env = await resolveEnv(reqMode || recMode);
    try {
      const r = await epayFetch(env, `/epay-api/payments/${encodeURIComponent(pk)}`, { method: "GET" });
      if (r.ok) {
        const sj: any = await r.json().catch(() => ({}));
        const mapped = mapState(sj, tid || rec?.ticketId);
        const effOid = oid || rec?.orderId || String(sj?.metadata?.orderId || "").trim() || mapped.reference || pk;
        await saveSession({ ...mapped, userId: rec?.userId, orderId: effOid, merchantReference: mapped.reference || pk, environment: env.isStaging ? "staging" : "production", paymentKey: mapped.paymentKey || pk, sessionId: mapped.paymentKey || pk, updatedAt: new Date().toISOString() });
        if (mapped.finalized) await syncToSupabase(mapped, sj);
        return { success: true, orderId: effOid, paid: mapped.verified, ...mapped };
      }
    } catch {}
  }
  if (rec) return { success: true, orderId: rec.orderId || oid || rec.merchantReference, verified: rec.status === "PAID", paid: rec.status === "PAID", failed: ["FAILED", "CANCELLED", "EXPIRED"].includes(rec.status), finalized: ["PAID", "FAILED", "CANCELLED", "EXPIRED"].includes(rec.status), status: rec.status, paymentKey: rec.paymentKey, reference: rec.merchantReference || rec.reference, ticketId: rec.ticketId || tid || undefined, transactionId: rec.transactionId, networkName: rec.networkName, lastFailedResult: rec.lastFailedResult || null };
  const sb = getSbAdmin(), dk = oid || ref || tid;
  if (sb && dk) {
    try {
      const { data: o } = await sb.from("orders").select("id, status, data").eq("id", dk).maybeSingle();
      if (o && String(o.data?.paymentStatus || o.data?.status || o.status || "").toUpperCase() === "PAID") {
        return { success: true, orderId: dk, verified: true, paid: true, failed: false, finalized: true, status: "PAID", paymentKey: o.data?.payatPaymentKey, reference: o.data?.payatMerchantReference || dk, transactionId: o.data?.payatTransactionId, completedAt: o.data?.paidAt };
      }
      const { data: t } = await sb.from("tickets").select("id, data").eq("id", dk).maybeSingle();
      if (t?.data && ["PAID", "VERIFIED"].includes(String(t.data.paymentStatus || "").toUpperCase())) {
        return { success: true, orderId: dk, verified: true, paid: true, failed: false, finalized: true, status: "PAID", paymentKey: t.data.payatPaymentKey, reference: t.data.payatMerchantReference || dk, ticketId: t.id, transactionId: t.data.payatTransactionId, completedAt: t.data.paidAt };
      }
    } catch {}
  }
  return { success: true, orderId: oid || ref || pk || undefined, verified: false, paid: false, failed: false, finalized: false, status: "PENDING", paymentKey: pk || undefined, reference: ref || oid || pk || undefined, ticketId: tid || undefined };
}

Deno.serve(async (req: Request) => {
  const reqOrigin = String(req.headers.get("origin") || "").trim().replace(/\/+$/, "");
  if (req.method === "OPTIONS") {
    if (reqOrigin && !isAllowedOrigin(reqOrigin)) {
      return new Response("Forbidden", { status: 403 });
    }
    return new Response(null, { status: 204, headers: getCorsHeaders(req) });
  }
  const reply = (body: unknown, status = 200) => jsonResponse(body, status, req);
  const url = new URL(req.url);
  let route = url.pathname;
  const ai = route.indexOf("/api/");
  route = ai !== -1 ? route.slice(ai) : route.replace(/^\/(?:functions\/v1\/)?payat-api\/?/, "/");
  route = (route.startsWith("/") ? route : `/${route}`).replace(/\/+$/, "") || "/";

  try {
    if (req.method === "GET" && (route === "/" || route === "/api/health")) {
      let hasFixieProxy = false;
      try { hasFixieProxy = Boolean(getFixieUrl()); } catch {}
      return reply({ ok: true, service: "universal-band-supabase-edge", runtime: "supabase-edge-deno", hasFixieProxy, timestamp: new Date().toISOString() });
    }

    if (req.method === "GET" && route === "/api/payat/diagnostics") {
      const caller = await verifyCaller(req);
      if (!caller) return reply({ success: false, error: "Authentication required." }, 401);
      if (!caller.isAdmin) return reply({ success: false, error: "Admin privileges required." }, 403);
      const env = await resolveEnv(url.searchParams.get("mode") || undefined);
      const { clientId, clientSecret, secretSource } = resolveOAuth(env.isStaging, env.publicSettings?.merchantId);
      let hasFixieProxy = false, fixErr: string | null = null;
      try { hasFixieProxy = Boolean(getFixieUrl()); } catch (e: any) { fixErr = e?.message || "Invalid Fixie URL"; }
      const outboundIps = fixErr ? {} : await getOutboundIps().catch(() => ({}));
      let oauthOk = false, oauthErrorCode: string | null = null, oauthError: string | null = null;
      if (fixErr) { oauthErrorCode = "INVALID_FIXIE_URL"; oauthError = fixErr; }
      else { try { await getToken(env, env.publicSettings?.merchantId, false); oauthOk = true; } catch (e: any) { oauthErrorCode = e?.code || "OAUTH_TOKEN_ERROR"; oauthError = e?.message || "OAuth failed"; } }
      const mid = normMerchant(Deno.env.get("PAYAT_MERCHANT_ID") || env.publicSettings?.merchantId);
      return reply({
        success: true, runtime: "supabase-edge-deno", environment: env.isStaging ? "staging" : "production", baseUrl: env.baseUrl, tokenUrl: env.tokenUrl, scope: env.scope,
        webhookUrl: env.publicSettings?.webhookUrl || `${SUPABASE_URL_DEF}/functions/v1/payat-webhook`, encoding: "hex", outboundIps,
        envStatus: { hasMerchantId: Boolean(mid), merchantId: mid, terminalId: Deno.env.get("PAYAT_TERMINAL_ID") || env.publicSettings?.terminalId || "TERM-001", hasClientId: Boolean(clientId), effectiveClientId: clientId || null, hasSecret: Boolean(clientSecret), secretSource, secretLength: clientSecret.length, hasWebhookSecret: Boolean(Deno.env.get("PAYAT_WEBHOOK_SECRET")), hasFixieProxy },
        oauthOk, oauthErrorCode, oauthError,
      });
    }

    if (req.method === "GET" && route === "/api/payat/networks") {
      const caller = await verifyCaller(req);
      if (!caller) return reply({ success: false, error: "Authentication required." }, 401);
      if (!caller.isAdmin) return reply({ success: false, error: "Admin privileges required." }, 403);
      const env = await resolveEnv(url.searchParams.get("mode") || undefined), cached = netCache.get(env.baseUrl);
      if (cached && Date.now() < cached.exp) return reply({ success: true, networks: cached.data, cached: true });
      const r = await epayFetch(env, "/epay-api/networks", { method: "GET" });
      const j: any = await r.json().catch(() => null);
      if (!r.ok || !Array.isArray(j)) return reply({ success: false, error: errMsg(j, `Pay@ returned HTTP ${r.status}`) }, r.status || 502);
      netCache.set(env.baseUrl, { data: j, exp: Date.now() + 300_000 });
      return reply({ success: true, networks: j });
    }

    if (req.method === "GET" && route === "/api/check-payment-status") {
      const orderId = (url.searchParams.get("orderId") || "").trim(), paymentKey = (url.searchParams.get("paymentKey") || url.searchParams.get("sessionId") || "").trim();
      const reference = (url.searchParams.get("reference") || url.searchParams.get("ref") || "").trim(), ticketId = (url.searchParams.get("ticketId") || "").trim();
      if (!orderId && !paymentKey && !reference && !ticketId) return reply({ success: false, error: "Missing orderId query parameter." }, 400);
      return reply(await checkStatus(req, { orderId: orderId || reference, paymentKey, reference: reference || orderId, ticketId, mode: url.searchParams.get("mode") || "" }));
    }

    const body: Record<string, any> = req.method === "POST" ? await req.json().catch(() => { throw Object.assign(new Error("Invalid JSON body."), { statusCode: 400 }); }) : {};

    if (req.method === "POST" && ["/api/create-payment", "/api/payat/create-checkout", "/api/payat/create-payment"].includes(route)) {
      const rands = Number(body.amountInRands ?? body.amount);
      // Production minimum was R5.00; temporarily lowered to R0.01 for testing.
      if (!Number.isFinite(rands) || rands < 0.01 || rands > 100000) return reply({ success: false, code: "AMOUNT_BELOW_MINIMUM", error: !Number.isFinite(rands) || rands <= 0 ? "Invalid amount." : rands < 0.01 ? `Pay@ minimum is R0.01 (current R${rands.toFixed(2)}).` : "Maximum is R100,000." }, 400);
      const caller = await verifyCaller(req), isAdmin = Boolean(caller?.isAdmin);
      const env = await resolveEnv(isAdmin ? body.mode : undefined);
      const envMid = (Deno.env.get("PAYAT_MERCHANT_ID") || "").trim(), bodyMid = String((isAdmin ? body.merchantId : "") || env.publicSettings?.merchantId || "").trim();
      const merchantId = normMerchant(envMid && envMid !== "11700_951424" ? envMid : bodyMid || envMid);
      const rawTerm = String(Deno.env.get("PAYAT_TERMINAL_ID") || (isAdmin ? body.terminalId : "") || env.publicSettings?.terminalId || "TERM-001").trim();
      const terminalId = !rawTerm || [merchantId, "11700_951424", "951424"].includes(rawTerm) ? "TERM-001" : rawTerm;
      const cents = Math.round(rands * 100), oid = String(body.orderId || body.orderNumber || body.merchantReference || "").trim();
      const mRef = normRef(body.merchantReference || body.orderNumber || body.orderId, body.ticketId);
      const origin = resolveOrigin(req, [body.successUrl, body.failureUrl, body.cancelUrl]);
      const retUrl = (cand: unknown, fbPath: string, params: Record<string, string>) => {
        let u: URL | null = null;
        try { const p = new URL(String(cand || "").trim()); if (p.protocol === "https:" && p.origin === origin) u = p; } catch {}
        if (!u) try { u = new URL(`${origin}${fbPath}`); } catch {}
        if (!u) return undefined;
        for (const [k, v] of Object.entries(params)) if (v && !u.searchParams.has(k)) u.searchParams.set(k, v);
        return u.toString();
      };
      const cleanEmail = String(body.customerEmail || "").trim(), validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ? cleanEmail.slice(0, 255) : undefined;
      const validPhone = normPhone(body.customerPhone), cleanName = String(body.customerName || "").trim().slice(0, 50);
      const cid = String(caller?.id || body.customerId || body.userId || "").trim();
      const customerId = cid && cid !== "guest_user" ? cid.slice(0, 100) : `CUST-${(await sha256Hex(validPhone || validEmail || `${cleanName}:${mRef}`)).slice(0, 16).toUpperCase()}`;
      const metadata: Record<string, string> = { terminalId: terminalId.slice(0, 32) };
      if (body.ticketId) metadata.ticketId = String(body.ticketId).slice(0, 64);
      if (body.orderNumber || oid) metadata.orderId = String(oid || body.orderNumber).slice(0, 64);
      if (body.orderNumber) metadata.orderNumber = String(body.orderNumber).slice(0, 64);
      const apiRes = await epayFetch(env, "/epay-api/payment-links", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({
          amount: cents, merchantReference: mRef, description: String(body.description || `Ticket Purchase (${mRef})`).trim().slice(0, 255),
          expiresIn: typeof body.expiresIn === "number" && Number.isFinite(body.expiresIn) ? Math.min(2592000, Math.max(60, Math.round(body.expiresIn))) : 1800,
          customer: { customerId, ...(cleanName ? { name: cleanName } : {}), ...(validEmail ? { email: validEmail } : {}), ...(validPhone ? { phone: validPhone } : {}) },
          successReturnUrl: retUrl(body.successUrl, `/checkout/success?ref=${encodeURIComponent(mRef)}&ticketId=${encodeURIComponent(String(body.ticketId || ""))}&amount=${cents}`, { "payment-success": "1", success: "true", orderId: oid || mRef }),
          failedReturnUrl: retUrl(body.failureUrl || body.cancelUrl, `/checkout/failed?ref=${encodeURIComponent(mRef)}&ticketId=${encodeURIComponent(String(body.ticketId || ""))}&amount=${cents}`, { "payment-cancelled": "1", cancel: "true", cancelled: "1", orderId: oid || mRef }),
          ...(Array.isArray(body.enabledNetworks) && body.enabledNetworks.length > 0 ? { enabledNetworks: body.enabledNetworks.map(String) } : {}),
          metadata,
        }),
      }, merchantId);
      const j: any = await apiRes.json().catch(() => ({}));
      const paymentUrl = String(j?.paymentUrl || j?.checkoutUrl || j?.url || "").trim(), paymentKey = String(j?.paymentKey || j?.sessionId || j?.id || "").trim();
      if (!apiRes.ok || !paymentUrl || isPayAtGo(paymentUrl)) {
        return reply({ success: false, code: j?.type || `HTTP_${apiRes.status}`, error: isPayAtGo(paymentUrl) ? "Gateway returned a Pay@Go URL." : errMsg(j, `Pay@ returned HTTP ${apiRes.status}`) }, apiRes.ok ? 502 : apiRes.status);
      }
      const attachToken = await signAttach(paymentKey, mRef);
      await saveSession({ status: "OPEN", userId: caller?.id || undefined, reference: mRef, merchantReference: mRef, orderId: oid || mRef, environment: env.isStaging ? "staging" : "production", paymentKey: paymentKey || undefined, sessionId: paymentKey || mRef, accountNumber: j?.accountNumber, expiresAt: j?.expiresAt, ticketId: body.ticketId ? String(body.ticketId) : undefined, updatedAt: new Date().toISOString() });
      return reply({ success: true, orderId: oid || mRef, paymentKey, sessionId: paymentKey || mRef, attachToken, checkout_url: paymentUrl, paymentUrl, checkoutUrl: paymentUrl, accountNumber: j?.accountNumber, expiresAt: j?.expiresAt, merchantReference: mRef, reference: mRef, merchantId, terminalId, amountInCents: cents, environment: env.isStaging ? "staging" : "production" }, 201);
    }

    if (req.method === "POST" && route === "/api/payat/verify-payment") return reply(await checkStatus(req, body));

    if (req.method === "POST" && route === "/api/payat/cancel-payment") {
      const pk = String(body.paymentKey || "").trim();
      if (!pk) return reply({ success: false, error: "Missing paymentKey." }, 400);
      const caller = await verifyCaller(req), ex = await loadSession([pk]);
      const isOwner = Boolean(ex?.userId && caller?.id && ex.userId === caller.id);
      const tokenValid = Boolean(ex && (await verifyAttach(String(body.attachToken || ""), ex.paymentKey || pk, ex.merchantReference || "")));
      if (!caller && !tokenValid) return reply({ success: false, error: "Authentication required." }, 401);
      if (!caller?.isAdmin && !isOwner && !tokenValid) return reply({ success: false, error: "You are not authorized to cancel this payment link." }, 403);
      const resolvedMode = caller?.isAdmin ? body.mode : (ex?.environment === "staging" ? "sandbox" : ex?.environment === "production" ? "live" : undefined);
      const r = await epayFetch(await resolveEnv(resolvedMode), `/epay-api/payment-links/${encodeURIComponent(pk)}`, { method: "DELETE" });
      const j: any = await r.json().catch(() => ({}));
      if (!r.ok) return reply({ success: false, code: r.status === 409 ? "PAYMENT_IN_PROGRESS_OR_FINALIZED" : `HTTP_${r.status}`, error: errMsg(j, `Could not cancel (HTTP ${r.status})`) }, r.status);
      const mapped = mapState(j);
      await saveSession({ status: "CANCELLED", userId: ex?.userId || caller?.id, orderId: ex?.orderId, ticketId: ex?.ticketId, environment: ex?.environment, reference: mapped.reference || ex?.merchantReference || pk, merchantReference: mapped.reference || ex?.merchantReference || pk, paymentKey: pk, updatedAt: new Date().toISOString() });
      return reply({ success: true, ...mapped });
    }

    if (req.method === "POST" && route === "/api/payat/attach-ticket") {
      const tid = String(body.ticketId || "").trim(), keys = [body.paymentKey, body.reference].map((v) => String(v || "").trim()).filter(Boolean);
      if (!tid || keys.length === 0) return reply({ success: false, error: "Missing ticketId or payment reference." }, 400);
      const caller = await verifyCaller(req), ex = await loadSession(keys);
      if (!ex) return reply({ success: false, error: "Payment session not found." }, 404);
      if (!caller?.isAdmin && !(await verifyAttach(String(body.attachToken || ""), ex.paymentKey || "", ex.merchantReference))) {
        return reply({ success: false, error: "Invalid attachment token." }, 401);
      }
      if (ex.ticketId && ex.ticketId !== tid && !caller?.isAdmin) {
        return reply({ success: false, error: "Payment session is already attached to a different ticket." }, 409);
      }
      let updated = false;
      if (!ex.ticketId || (caller?.isAdmin && ex.ticketId !== tid)) { ex.ticketId = tid; ex.updatedAt = new Date().toISOString(); await saveSession(ex); updated = true; }
      const sb = getSbAdmin();
      if (sb && ex.paymentKey) {
        try {
          const { data: tr } = await sb.from("tickets").select("id, data").eq("id", tid).maybeSingle();
          if (tr?.data && typeof tr.data === "object") await sb.from("tickets").update({ data: { ...tr.data, payatPaymentKey: ex.paymentKey, payatMerchantReference: ex.merchantReference }, updated_at: new Date().toISOString() }).eq("id", tid);
        } catch {}
      }
      return reply({ success: true, updated });
    }

    if (req.method === "POST" && route === "/api/payat/create-refund") {
      const caller = await verifyCaller(req);
      if (!caller) return reply({ success: false, error: "Authentication required." }, 401);
      if (!caller.isAdmin) return reply({ success: false, error: "Admin privileges required." }, 403);
      const pk = String(body.paymentKey || "").trim(), rands = Number(body.amountInRands), cid = String(body.customerId || "").trim();
      if (!pk || !Number.isFinite(rands) || rands < 0.01 || rands > 100000 || !cid) return reply({ success: false, error: "Valid paymentKey, customerId, and amount (R0.01-R100,000) required." }, 400);
      const env = await resolveEnv(body.mode), mRef = normRef(body.merchantReference, `REFUND-${Date.now().toString(36).toUpperCase()}`), origin = resolveOrigin(req);
      const r = await epayFetch(env, "/epay-api/refund-links", {
        method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({
          amount: Math.round(rands * 100), paymentKey: pk, merchantReference: mRef, description: String(body.description || `Refund for ${pk}`).trim().slice(0, 255),
          expiresIn: typeof body.expiresIn === "number" ? Math.min(604800, Math.max(60, Math.round(body.expiresIn))) : 1800,
          customer: { customerId: cid.slice(0, 100), ...(body.customerName ? { name: String(body.customerName).trim().slice(0, 50) } : {}), ...(body.customerEmail ? { email: String(body.customerEmail).trim().slice(0, 255) } : {}), ...(normPhone(body.customerPhone) ? { phone: normPhone(body.customerPhone) } : {}) },
          successReturnUrl: `${origin}/checkout/success?refund=1&ref=${encodeURIComponent(mRef)}`, failedReturnUrl: `${origin}/checkout/failed?refund=1&ref=${encodeURIComponent(mRef)}`,
        }),
      });
      const j: any = await r.json().catch(() => ({}));
      if (!r.ok || !j?.refundUrl) return reply({ success: false, error: errMsg(j, `Refund failed (HTTP ${r.status})`) }, r.ok ? 502 : r.status);
      return reply({ success: true, refundKey: j.refundKey, refundUrl: j.refundUrl, paymentKey: j.paymentKey, merchantReference: j.merchantReference, expiresAt: j.expiresAt }, 201);
    }

    if (req.method === "POST" && (route === "/api/payat/refund-status" || route === "/api/payat/cancel-refund")) {
      const caller = await verifyCaller(req);
      if (!caller) return reply({ success: false, error: "Authentication required." }, 401);
      if (!caller.isAdmin) return reply({ success: false, error: "Admin privileges required." }, 403);
      const rk = String(body.refundKey || "").trim();
      if (!rk) return reply({ success: false, error: "Missing refundKey." }, 400);
      const isDel = route.endsWith("cancel-refund");
      const r = await epayFetch(await resolveEnv(body.mode), isDel ? `/epay-api/refund-links/${encodeURIComponent(rk)}` : `/epay-api/refunds/${encodeURIComponent(rk)}`, { method: isDel ? "DELETE" : "GET" });
      const j: any = await r.json().catch(() => ({}));
      if (!r.ok) return reply({ success: false, error: errMsg(j, `Refund request failed (HTTP ${r.status})`) }, r.status);
      return reply({ success: true, refundState: j });
    }

    if (req.method === "POST" && route === "/api/account/delete") {
      const caller = await verifyCaller(req);
      if (!caller) return reply({ success: false, error: "Authentication required." }, 401);
      const sb = getSbAdmin();
      if (!sb) return reply({ success: false, error: "Database service unavailable." }, 503);
      try {
        await sb.from("users").delete().eq("id", caller.id);
      } catch {}
      try {
        await sb.from("wallets").delete().eq("id", caller.id);
      } catch {}
      try {
        await sb.from("revoked_users").upsert({
          id: caller.id,
          data: {
            uid: caller.id,
            deletedAt: new Date().toISOString(),
            reason: "user_self_delete",
          },
          updated_at: new Date().toISOString(),
        });
      } catch {}
      let authDeleted = false;
      try {
        const { error: delErr } = await sb.auth.admin.deleteUser(caller.id);
        authDeleted = !delErr;
      } catch {}
      return reply({ success: true, deletedUid: caller.id, authDeleted });
    }

    return reply({ success: false, error: `API endpoint not found: ${req.method} ${route}` }, 404);
  } catch (err: any) {
    return jsonResponse({ success: false, code: err?.code, serverIps: err?.serverIps, error: err?.message || "Pay@ Edge Function failed." }, err?.statusCode || 500, req);
  }
});

