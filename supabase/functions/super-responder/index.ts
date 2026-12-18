import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_PROJECT_ORIGIN = "https://oezdxdrzlthjjsxpcrrc.supabase.co";
const PROJECT_WEBHOOK_URLS = [
  `${SUPABASE_PROJECT_ORIGIN}/functions/v1/super-responder`,
  `${SUPABASE_PROJECT_ORIGIN}/functions/v1/payat-webhook`,
  `${SUPABASE_PROJECT_ORIGIN}/functions/v1/pay-notification`,
  `${SUPABASE_PROJECT_ORIGIN}/functions/v1/clever-api`,
];
const MAX_TIMESTAMP_DRIFT_MS = 300_000; // 5 minutes per Pay@ E-Pay spec

function toHexLower(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualString(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

async function computeHmacSha256Hex(
  secret: string,
  prefix: string,
  rawBodyBytes: Uint8Array
): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const prefixBytes = enc.encode(prefix);
  const message = new Uint8Array(prefixBytes.length + rawBodyBytes.length);
  message.set(prefixBytes, 0);
  message.set(rawBodyBytes, prefixBytes.length);

  const signature = await crypto.subtle.sign("HMAC", key, message);
  return toHexLower(new Uint8Array(signature));
}

function buildCandidateUris(req: Request): string[] {
  const candidates = new Set<string>();
  const addWithSlashVariants = (rawUrl: string) => {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return;
    candidates.add(trimmed);
    try {
      const u = new URL(trimmed);
      if (u.pathname.length > 1 && u.pathname.endsWith("/")) {
        candidates.add(`${u.origin}${u.pathname.slice(0, -1)}${u.search}`);
      } else if (u.pathname.length > 1 && !u.pathname.endsWith("/")) {
        candidates.add(`${u.origin}${u.pathname}/${u.search}`);
      }
    } catch {}
  };

  addWithSlashVariants(req.url);

  const parsedUrl = new URL(req.url);
  const search = parsedUrl.search || "";
  const rawPathname = parsedUrl.pathname || "/";
  const normalizedFunctionsPath = rawPathname.startsWith("/functions/v1")
    ? rawPathname
    : `/functions/v1${rawPathname.startsWith("/") ? rawPathname : `/${rawPathname}`}`;

  const firstHeader = (name: string): string =>
    (req.headers.get(name) || "").split(",")[0].trim();

  const protos = new Set<string>(["https"]);
  const hosts = new Set<string>();
  const paths = new Set<string>([
    `${rawPathname}${search}`,
    `${normalizedFunctionsPath}${search}`,
  ]);

  const forwardedHeader = firstHeader("forwarded");
  if (forwardedHeader) {
    for (const part of forwardedHeader.split(";")) {
      const eqIdx = part.indexOf("=");
      if (eqIdx <= 0) continue;
      const k = part.slice(0, eqIdx).trim().toLowerCase();
      const v = part.slice(eqIdx + 1).trim().replace(/^"|"$/g, "");
      if (k === "proto" && (v === "http" || v === "https")) protos.add(v);
      if (k === "host" && v) hosts.add(v);
    }
  }

  for (const pHeader of [
    firstHeader("x-forwarded-proto").toLowerCase(),
    firstHeader("x-forwarded-scheme").toLowerCase(),
    firstHeader("x-url-scheme").toLowerCase(),
    parsedUrl.protocol.replace(":", "").toLowerCase(),
  ]) {
    if (pHeader === "http" || pHeader === "https") protos.add(pHeader);
  }

  const cfVisitor = (req.headers.get("cf-visitor") || "").trim();
  if (cfVisitor) {
    try {
      const parsedCf = JSON.parse(cfVisitor);
      if (parsedCf?.scheme === "http" || parsedCf?.scheme === "https") {
        protos.add(parsedCf.scheme);
      }
    } catch {}
  }

  const xfPort = firstHeader("x-forwarded-port");
  for (const h of [
    firstHeader("x-forwarded-host"),
    firstHeader("x-original-host"),
    firstHeader("x-host"),
    firstHeader("host"),
    parsedUrl.host,
  ]) {
    if (!h) continue;
    hosts.add(h);
    if (xfPort && !h.includes(":")) {
      hosts.add(`${h}:${xfPort}`);
    }
  }

  const xfPrefix = firstHeader("x-forwarded-prefix").replace(/\/+$/, "");
  const headerPathValues = [
    firstHeader("x-original-url"),
    firstHeader("x-rewrite-url"),
    firstHeader("x-forwarded-uri"),
    firstHeader("x-envoy-original-path"),
    firstHeader("x-forwarded-path"),
    xfPrefix ? `${xfPrefix}${rawPathname.startsWith("/") ? rawPathname : `/${rawPathname}`}${search}` : "",
  ];

  for (const hp of headerPathValues) {
    if (!hp) continue;
    if (/^https?:\/\//i.test(hp)) {
      addWithSlashVariants(hp);
      try {
        const u = new URL(hp);
        paths.add(`${u.pathname}${u.search}`);
      } catch {}
    } else {
      const np = hp.startsWith("/") ? hp : `/${hp}`;
      paths.add(np);
      if (!np.includes("?") && search) {
        paths.add(`${np}${search}`);
      }
      if (!np.startsWith("/functions/v1")) {
        paths.add(`/functions/v1${np}`);
      }
    }
  }

  for (const proto of protos) {
    for (const host of hosts) {
      for (const path of paths) {
        addWithSlashVariants(`${proto}://${host}${path}`);
      }
    }
  }

  for (const path of paths) {
    addWithSlashVariants(`${SUPABASE_PROJECT_ORIGIN}${path}`);
  }

  for (const base of PROJECT_WEBHOOK_URLS) {
    addWithSlashVariants(`${base}${search}`);
  }

  const configuredPublicUrl = (
    Deno.env.get("PAYAT_PUBLIC_WEBHOOK_URL") || ""
  ).trim();
  if (configuredPublicUrl) {
    addWithSlashVariants(`${configuredPublicUrl.replace(/\/+$/, "")}${search}`);
  }

  return Array.from(candidates);
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return jsonResponse(
      { success: false, error: "Method Not Allowed. Expected POST." },
      405
    );
  }

  const webhookSecret = (Deno.env.get("PAYAT_WEBHOOK_SECRET") || "").trim();
  if (!webhookSecret) {
    return jsonResponse(
      { success: false, error: "PAYAT_WEBHOOK_SECRET is not configured." },
      503
    );
  }

  const xTimestamp = (req.headers.get("x-timestamp") || "").trim();
  const xSignature = (req.headers.get("x-signature") || "").trim();

  if (!xTimestamp || !xSignature) {
    return jsonResponse(
      { success: false, error: "Missing X-Timestamp or X-Signature header." },
      401
    );
  }

  // Replay protection: verify X-Timestamp is within +/- 5 minutes (supports ms or sec)
  const numericTs = Number(xTimestamp);
  const tsMs = Number.isFinite(numericTs)
    ? numericTs < 1e12
      ? numericTs * 1000
      : numericTs
    : NaN;

  if (
    !Number.isFinite(tsMs) ||
    Math.abs(Date.now() - tsMs) > MAX_TIMESTAMP_DRIFT_MS
  ) {
    return jsonResponse(
      { success: false, error: "Expired or invalid X-Timestamp." },
      401
    );
  }

  // Read exact raw request bytes before parsing JSON
  const rawBodyBytes = new Uint8Array(await req.arrayBuffer());

  // Normalize incoming HEX signature (strip optional "sha256=" prefix)
  const incomingHex = xSignature.replace(/^sha256=/i, "").trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(incomingHex)) {
    return jsonResponse(
      { success: false, error: "Invalid HEX X-Signature format." },
      401
    );
  }

  // Verify Pay@ E-Pay signature:
  // HMAC-SHA256(secret, HTTP_METHOD + "&" + FULL_URI + "&" + X-Timestamp + "&" + request_body)
  const candidateUris = buildCandidateUris(req);
  let signatureValid = false;
  for (const uri of candidateUris) {
    const prefix = `${req.method.toUpperCase()}&${uri}&${xTimestamp}&`;
    const expectedHex = await computeHmacSha256Hex(
      webhookSecret,
      prefix,
      rawBodyBytes
    );
    if (timingSafeEqualString(incomingHex, expectedHex)) {
      signatureValid = true;
      break;
    }
  }

  if (!signatureValid) {
    return jsonResponse(
      { success: false, error: "Invalid Pay@ webhook signature." },
      401
    );
  }

  let payload: Record<string, any>;
  try {
    const rawText = new TextDecoder().decode(rawBodyBytes);
    payload = rawText ? JSON.parse(rawText) : {};
  } catch {
    return jsonResponse({ success: false, error: "Invalid JSON payload." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      { success: false, error: "Supabase service credentials unavailable." },
      500
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  const paymentKey = String(payload.paymentKey || "").trim();
  const merchantReference = String(payload.merchantReference || "").trim();
  const metadata =
    payload.metadata && typeof payload.metadata === "object"
      ? payload.metadata
      : {};
  const metaTicketId = String(metadata.ticketId || "").trim();
  const metaOrderId = String(
    metadata.orderId || metadata.orderNumber || ""
  ).trim();

  const finalized =
    payload.finalized && typeof payload.finalized === "object"
      ? payload.finalized
      : null;
  const finalState = String(finalized?.state || "").toUpperCase();
  const isSuccess = finalState === "SUCCESS";
  const isCancelled =
    finalState === "CANCELLED_BY_CUSTOMER" ||
    finalState === "CANCELLED_BY_MERCHANT";
  const isExpired = finalState === "EXPIRED";

  const targetOrderStatus = isSuccess
    ? "paid"
    : isCancelled
      ? "cancelled"
      : isExpired
        ? "expired"
        : finalized
          ? "failed"
          : "pending";

  const targetTicketPaymentStatus = isSuccess
    ? "PAID"
    : isCancelled
      ? "CANCELLED"
      : isExpired
        ? "EXPIRED"
        : finalized
          ? "FAILED"
          : "WAITING FOR PAYMENT";

  const transactionId =
    finalized?.successResult?.transactionId || paymentKey || null;
  const completedAt = finalized?.completedAt || new Date().toISOString();
  const nowIso = new Date().toISOString();

  let updatedTickets = 0;
  let updatedOrders = 0;

  // 1. Update matching rows in `orders` (supports both JSONB `{ id, data }` and flat SQL columns)
  const orderRefCandidates = Array.from(
    new Set([metaOrderId, merchantReference, paymentKey].filter(Boolean))
  );
  const matchedOrderMap = new Map<string, any>();

  for (const ref of orderRefCandidates) {
    const { data: orderRow } = await supabase
      .from("orders")
      .select("*")
      .eq("id", ref)
      .maybeSingle();
    if (orderRow) matchedOrderMap.set(orderRow.id, orderRow);
  }

  if (matchedOrderMap.size === 0 && paymentKey) {
    const { data: byOrderPayKey } = await supabase
      .from("orders")
      .select("*")
      .filter("data->>payatPaymentKey", "eq", paymentKey)
      .limit(3);
    for (const row of byOrderPayKey || []) {
      matchedOrderMap.set(row.id, row);
    }
  }

  if (matchedOrderMap.size === 0 && merchantReference) {
    const { data: byOrderNum } = await supabase
      .from("orders")
      .select("*")
      .filter("data->>orderNumber", "eq", merchantReference)
      .limit(3);
    for (const row of byOrderNum || []) {
      matchedOrderMap.set(row.id, row);
    }
  }

  for (const orderRow of matchedOrderMap.values()) {
    if (orderRow.data && typeof orderRow.data === "object") {
      const curStatus = String(
        orderRow.data.paymentStatus || orderRow.data.status || "pending"
      ).toLowerCase();
      if (curStatus === "paid" && isSuccess) continue;

      const nextData = {
        ...orderRow.data,
        status: targetOrderStatus,
        paymentStatus: isSuccess ? "paid" : targetTicketPaymentStatus,
        payatPaymentKey: paymentKey || orderRow.data.payatPaymentKey,
        payatTransactionId: transactionId || orderRow.data.payatTransactionId,
        payatMerchantReference:
          merchantReference || orderRow.data.payatMerchantReference,
        paidAt: isSuccess ? completedAt : orderRow.data.paidAt,
        updatedAt: nowIso,
      };
      const { error: updErr } = await supabase
        .from("orders")
        .update({ data: nextData, updated_at: nowIso })
        .eq("id", orderRow.id);
      if (!updErr) updatedOrders++;
    } else {
      const curStatus = String(orderRow.status || "pending").toLowerCase();
      if (curStatus === "paid" && isSuccess) continue;

      const { error: updErr } = await supabase
        .from("orders")
        .update({ status: targetOrderStatus, updated_at: nowIso })
        .eq("id", orderRow.id);
      if (!updErr) updatedOrders++;
    }
  }

  // 2. Update matching rows in `tickets` (`{ id, data, updated_at }`)
  const matchedTickets = new Map<string, any>();

  if (metaTicketId) {
    const { data: byId } = await supabase
      .from("tickets")
      .select("id, data")
      .eq("id", metaTicketId)
      .maybeSingle();
    if (byId) matchedTickets.set(byId.id, byId.data);
  }

  if (matchedTickets.size === 0 && merchantReference) {
    const safeRef = merchantReference.replace(/[^a-zA-Z0-9_-]/g, "");
    if (safeRef.replace(/[_-]/g, "").length >= 6) {
      const escapedRef = safeRef.replace(/([%_\\])/g, "\\$1");
      const { data: byRef } = await supabase
        .from("tickets")
        .select("id, data")
        .filter("data->>payshapReference", "ilike", `%${escapedRef}%`)
        .limit(5);
      for (const row of byRef || []) {
        matchedTickets.set(row.id, row.data);
      }
    }
  }

  if (matchedTickets.size === 0 && paymentKey) {
    const { data: byKey } = await supabase
      .from("tickets")
      .select("id, data")
      .filter("data->>paymentKey", "eq", paymentKey)
      .limit(5);
    for (const row of byKey || []) {
      matchedTickets.set(row.id, row.data);
    }
  }

  for (const [tId, tData] of matchedTickets.entries()) {
    const existingObj = tData && typeof tData === "object" ? tData : {};
    const curPayStatus = String(existingObj.paymentStatus || "").toUpperCase();
    if (curPayStatus === "PAID" && isSuccess) {
      // Idempotent duplicate delivery: keep PAID and return HTTP 200
      continue;
    }

    const updatedData = {
      ...existingObj,
      paymentStatus: targetTicketPaymentStatus,
      status: isSuccess ? "valid" : existingObj.status || "valid",
      payatPaymentKey: paymentKey || existingObj.payatPaymentKey,
      payatTransactionId: transactionId || existingObj.payatTransactionId,
      payatMerchantReference:
        merchantReference || existingObj.payatMerchantReference,
      payatFinalizedState: finalState || existingObj.payatFinalizedState,
      paymentVerifiedBy: "payat-webhook",
      paidAt: isSuccess ? completedAt : existingObj.paidAt,
      paymentStatusUpdatedAt: nowIso,
    };

    const { error: tErr } = await supabase
      .from("tickets")
      .update({ data: updatedData, updated_at: nowIso })
      .eq("id", tId);
    if (!tErr) updatedTickets++;
  }

  // Always respond HTTP 200 quickly with {"status":"ok"} so Pay@ stops retrying
  return jsonResponse({ status: "ok", updatedOrders, updatedTickets }, 200);
});
