# Security Summary

**Reviewed Files**: 48
**Issues Resolved**: 19

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Exposed Proxy Credentials | `src/pages/AdminPayAtSettingsPage.tsx` | 225 | The Fixie proxy URL (containing proxy username and password) could be saved into the publicly readable `payat_public` settings record and cached in memory. | High | Fixed | Removed client-side storage and input of proxy credentials; `FIXIE_URL` is now read strictly from server environment secrets (`process.env`), with a copy-secret-name helper in Admin Settings. |
| Overly Permissive CORS | `server.ts` | 47 | The Express server returned `Access-Control-Allow-Origin: *` on every route, allowing arbitrary external websites to probe backend APIs from a user's browser. | High | Fixed | Replaced the wildcard header with a strict origin allowlist (`isAllowedCorsOrigin`) supporting same-host origins, Capacitor native origins, localhost dev, and configured production domains, with `Vary: Origin`. |
| Unverified Email on Admin Check | `server.ts` | 169 | Server session verification checked only the user's email string against the admin allowlist without requiring email confirmation (`email_confirmed_at` / `confirmed_at`), and omitted the owner email from `SERVER_ADMIN_EMAILS`. | High | Fixed | Enforced `email_confirmed_at || confirmed_at` before granting server admin status and synchronized the primary admin allowlist with `firestore.rules`. |
| Sandbox Downgrade & Merchant Override | `server.ts` | 876 | Unauthenticated callers to `/api/payat/create-checkout`, `/api/payat/create-payment`, and `/api/payat/verify-payment` could pass `mode: "sandbox"` or an arbitrary `merchantId` to force staging behavior during live checkout. | High | Fixed | Locked `mode`, `merchantId`, and `terminalId` request overrides strictly to verified server admins (`caller?.isAdmin`); updated Admin Settings test checkout to send admin Bearer headers. |
| Return-URL Open Redirect Spoofing | `server.ts` | 678 | `resolveHttpsOrigin` trusted arbitrary non-local `Origin` and `X-Forwarded-Host` headers when building `successReturnUrl` and `failedReturnUrl` for Pay@ payment links. | Medium | Fixed | Restricted `resolveHttpsOrigin` to origins matching `isAllowedCorsOrigin`, falling back to `APP_URL` or the verified production domain. |
| Unauthenticated Ticket Attachment | `server.ts` | 1277 | `POST /api/payat/attach-ticket` allowed any unauthenticated caller knowing or guessing a `merchantReference` to attach or hijack the `ticketId` on a pending checkout session. | High | Fixed | Issued a constant-time-verified HMAC-SHA256 `attachToken` bound to `paymentKey` and `merchantReference` on checkout creation and required either a valid `attachToken` or verified admin session on `/api/payat/attach-ticket`. |
| Stored DOM XSS in Map Popups | `src/components/modals/DriverMapModal.tsx` | 328 | Store and customer names were interpolated directly into Leaflet `.bindPopup(...)` HTML strings, allowing HTML tags or inline event handlers to execute in the driver map view. | High | Fixed | Replaced template string HTML with programmatic DOM elements built via `document.createElement` and `document.createTextNode` (`buildSafePopupContent`). |
| Empty-Filter Ticket Matching Bug | `supabase/functions/payat-webhook/index.ts` | 310 | Stripping only `%` and `_` from `merchantReference` before building `%${safeRef}%` allowed punctuation-only or short values to produce `%%` and match unrelated rows in `tickets` (also present in `pay-notification` and `server.ts`). | Medium | Fixed | Restricted `safeRef` to alphanumeric, underscore, and hyphen characters (`[^a-zA-Z0-9_-]`) and enforced a minimum length of 6 characters before running the fallback `ilike` lookup. |
| Unvalidated Payment Redirect Scheme | `src/components/modals/PayAtWebViewModal.tsx` | 206 | Payment links returned to the modal and checkout callers were assigned to `window.location.assign(...)` and `<a href>` without verifying an `https:` scheme. | Medium | Fixed | Added `isSafeHttpsPaymentUrl` in `src/utils/apiHelper.ts` and validated payment redirect URLs across `PayAtWebViewModal`, `BuyTicketModal`, `FoodReserveModal`, `StoreCartDrawer`, `PayshapTopUpPage`, and `AdminPayAtSettingsPage`. |
| Client Admin Flag Bypass | `src/utils/attendanceService.ts` | 45 | Multiple UI components and `formatPhoneForViewer` allowed `localStorage.getItem('ub_admin_session') === 'true'` alone to satisfy admin UI checks or unmask customer phone numbers without checking an active registered account and 5-lock vault state. | Medium | Fixed | Removed standalone `localStorage.ub_admin_session` fallbacks across `AppContext`, `attendanceService`, `PromoterDashboardModal`, `StoresPage`, `DiscoverPage`, `AdminEventsPage`, `AdminLivePaymentsPage`, `AdminPayshapSettingsPage`, `AdminLogoSettingsPage`, `AdminBuyTicketAlarmPage`, `AppIconSettingsPage`, `AddEventModal`, `StoreManagerModal`, `MyStoresModal`, and `FloatingSupportButton`. |
| Live-Mode Proxy Isolation | `server.ts` | 214 | `getFixieProxyUrl` fell back to an in-memory global variable populated from Supabase public settings instead of strictly isolating proxy credentials inside server secrets. | High | Fixed | Removed the `globalThis.__cachedPayAtFixieUrl` bridge and `PublicPayAtSettings.fixieUrl` field so outbound Fixie routing exclusively reads `FIXIE_URL` / `FIXIE_PROXY_URL` / `PAYAT_PROXY_URL` from `process.env`. |
| Hardcoded Attachment-Token Fallback | `supabase/functions/payat-api/index.ts` | 70 | `attachSecret()` fell back to a static literal `"ub_attach_secret"` when signing secrets were unset, which could let attackers forge `attachToken` signatures. | Critical | Fixed | Replaced the literal fallback with a per-isolate cryptographically random 256-bit secret (`crypto.getRandomValues`) and included `PAYAT_SANDBOX_CLIENT_SECRET` before the ephemeral fallback. |
| Edge Function Wildcard CORS & Redirect Origin | `supabase/functions/payat-api/index.ts` | 3 | `payat-api` returned `Access-Control-Allow-Origin: *` and accepted any HTTPS `Origin` or request-body return URL (`successUrl`, `failureUrl`, `cancelUrl`) when generating Pay@ return links. | High | Fixed | Added `isAllowedOrigin` and `getCorsHeaders(req)` with `Vary: Origin`, rejected untrusted preflights with HTTP `403`, and constrained `resolveOrigin` strictly to trusted allowlisted HTTPS domains. |
| Payment Link Cancel IDOR & Mode Override | `supabase/functions/payat-api/index.ts` | 501 | Any authenticated user could cancel another customer's active checkout link via `/api/payat/cancel-payment`, and non-admin callers could pass `mode: "sandbox"` on cancellation (also in `server.ts`). | High | Fixed | Recorded `userId` on session creation, passed `attachToken` through `PayAtWebViewModal` and checkout callers, required session ownership, valid `attachToken`, or admin status to cancel, and locked `mode` overrides to admins. |
| SQL Wildcard Characters & Ticket Hijack Guard | `supabase/functions/payat-api/index.ts` | 312 | `merchantReference` values containing six `_` characters could act as Postgres `ILIKE` single-char wildcards across webhooks/sync, and `/api/payat/attach-ticket` silently tolerated conflicting `ticketId` re-binding. | Medium | Fixed | Escaped `%`, `_`, and `\` before `ilike` queries, required at least 6 alphanumeric characters across `payat-api`, `payat-webhook`, `pay-notification`, and `server.ts`, and returned HTTP `409` on conflicting non-admin ticket attachment. |
| Forged Client Profile Role Escalation | `src/context/AppContext.tsx` | 1393 | Editing `ub_user_profile` in `localStorage` (`role: "Admin"`) or setting `ub_admin_session` allowed customers to hydrate Admin UI routes and staff tools across `App.tsx`, `Header`, and Admin pages. | High | Fixed | Restricted Admin status strictly to verified `firebaseUser` / email-allowlisted accounts (`isAuthorizedAdminEmail`), sanitized forged `role: "Admin"` profiles on hydration and login, and updated UI components to check `firebaseUser` and email allowlist. |
| OneVoucher Endpoint & Amount Trust Bypass | `src/pages/WalletPage.tsx` | 95 | Customers could trigger OneVoucher requests over unvalidated URLs, fall back to client-selected `voucherAmount` if the API/Firestore doc omitted `amount`, view `"API Settings"` links, and store keys in `localStorage` under misleading text. | High | Fixed | Enforced `isValidPublicBackendUrl` on voucher endpoints, required strictly positive numeric server/Firestore amounts (removing `voucherAmount` fallback), required signed-in non-guest users, moved `onevoucher_api_key` to `sessionStorage`, and hid API Settings controls from non-admins. |
| Guest Customer Directory Probing | `src/pages/CustomerProfileViewPage.tsx` | 34 | Navigating to `/customer/<id>` queried `searchCustomerByIdOrPhone` before verifying caller identity or staff/admin authorization, and `FoodReserveModal` allowed guest lookup attempts. | Medium | Fixed | Gated `searchCustomerByIdOrPhone` behind signed-in self-match, staff role, or verified admin session in `CustomerProfileViewPage` and added an authenticated-user guard to recipient lookup in `FoodReserveModal`. |
| URL Credentials & Admin Health Check Target | `src/utils/apiHelper.ts` | 41 | `isValidPublicBackendUrl` and `isSafeHttpsPaymentUrl` accepted URLs containing embedded `username:password@` credentials, and Admin Pay@ Settings health/test links used looser URL checks. | Low | Fixed | Rejected URLs containing embedded credentials (`parsed.username || parsed.password`) and enforced `isValidPublicBackendUrl` and `isSafeHttpsPaymentUrl` in `AdminPayAtSettingsPage`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Public Database Publishable Key | `src/supabase.ts` | Uses only the Supabase public publishable key (`VITE_SUPABASE_ANON_KEY`) protected by Row Level Security policies; the `SUPABASE_SERVICE_ROLE_KEY` remains strictly server-side (`server.ts` & Edge Functions). |
| Webhook Replay & Signature Validation | `server.ts` | Enforces fail-closed `PAYAT_WEBHOOK_SECRET`, +/- 5 minute `X-Timestamp` replay checks, 64-character hex formatting, and `crypto.timingSafeEqual` HMAC-SHA256 verification across Express (`server.ts:1672-1741`) and Edge Functions. |
| Production Security Rules | `firestore.rules` | Defaults to global deny (`allow read, write: if false`), validates document IDs, isolates private `adminSecurity` and `admin_config` records to verified primary admins, and confines public `app_settings` access to `payat_public` and `snapscan_public`. |
| Dependency Audit | `package.json` | Ran `bun audit`; flagged advisories exist only inside build/CLI tooling (`@capacitor/cli`, `vite-plugin-pwa`) and an unused `@google/genai` transitive `ws` dependency not imported by runtime server or client code. |

---

## PoC Verification

### 1. Fixie Proxy Credentials Exposure via Public Settings

#### Summary
| Field | Value |
|---|---|
| Issue Type | Sensitive Configuration Exposure in Public Settings |
| Impact | High |
| Affected File | `src/pages/AdminPayAtSettingsPage.tsx:225` & `server.ts:214` |
| Test Scenario | `GET /rest/v1/app_settings?id=eq.payat_public&select=data` as an anonymous client, plus saving Pay@ settings in Admin UI. |

#### How It Was Fixed
Removed the `fixieUrl` input, state, and persistence from `AdminPayAtSettingsPage.tsx` and stripped `fixieUrl` handling from `fetchPayAtSettingsFromSupabase` and `getFixieProxyUrl` in `server.ts`, ensuring proxy credentials live strictly in server environment secrets (`FIXIE_URL`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Admin submits the form on `AdminPayAtSettingsPage.tsx:219-236` (`setDoc(doc(db, 'app_settings', 'payat_public'), ...)`). | Payload contains only non-secret configuration (`merchantId`, `terminalId`, `apiUrl`, `tokenUrl`, `scope`, `webhookUrl`, `mode`). |
| 2 | Backend loads public settings in `server.ts:360-396` (`fetchPayAtSettingsFromSupabase`) and resolves outbound proxy in `server.ts:214-235` (`getFixieProxyUrl`). | `getFixieProxyUrl` reads strictly from `process.env.FIXIE_URL` / `FIXIE_PROXY_URL` / `PAYAT_PROXY_URL`. |
| 3 | Anonymous caller queries `app_settings/payat_public` via Supabase REST API. | Zero proxy credentials or usernames/passwords exist in the returned JSON object. |

#### Conclusion
**Fix Verified** - Proxy credentials can no longer be written to or leaked from public database configuration.

---

### 2. Wildcard CORS Policy on Backend API Routes

#### Summary
| Field | Value |
|---|---|
| Issue Type | Overly Permissive Cross-Origin Resource Sharing |
| Impact | High |
| Affected File | `server.ts:47-101` |
| Test Scenario | `OPTIONS /api/payat/diagnostics` with header `Origin: https://evil.example` |

#### How It Was Fixed
Replaced `Access-Control-Allow-Origin: *` with `isAllowedCorsOrigin(reqOrigin, req)`, reflecting only allowlisted origins (`universalbandmallt.co.za`, `capacitor://localhost`, `localhost`, configured backend/app URLs, and verified preview hosts) and rejecting untrusted preflights with HTTP `403`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Preflight `OPTIONS` request arrives at middleware in `server.ts:80` with `Origin: https://evil.example`. | Enters CORS check. |
| 2 | `isAllowedCorsOrigin('https://evil.example', req)` checks `configuredAllowedOrigins` and trusted host patterns at `server.ts:47-77`. | Returns `false`. |
| 3 | Middleware executes lines `83-96`; omits `Access-Control-Allow-Origin` and calls `res.sendStatus(403)`. | **Blocked (HTTP 403)** |

#### Conclusion
**Fix Verified** - Untrusted third-party origins cannot perform cross-origin preflights or read responses from authenticated backend APIs.

---

### 3. Unconfirmed Email Admin Privilege Check

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Email Verification on Admin Session |
| Impact | High |
| Affected File | `server.ts:166-176` |
| Test Scenario | Bearer token for a newly created Supabase user whose `email_confirmed_at` and `confirmed_at` are `null`. |

#### How It Was Fixed
Added a confirmation check (`Boolean(userJson?.email_confirmed_at || userJson?.confirmed_at)`) in `verifyCallerSession` before setting `isAdmin: true`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `GET /api/payat/diagnostics` calls `verifyCallerSession(req)` at `server.ts:717`. | Fetches user profile from `/auth/v1/user`. |
| 2 | `server.ts:169` evaluates `isEmailConfirmed` as `false` because both confirmation timestamps are missing. | Rejects admin privilege flag (`isAdmin: false`). |
| 3 | Route guard at `server.ts:722` returns HTTP `403 Admin privileges required.` | **Access Denied (HTTP 403)** |

#### Conclusion
**Fix Verified** - Unconfirmed email accounts can never acquire server-side admin privileges.

---

### 4. Unauthenticated Sandbox Downgrade & Merchant Override

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Authorization on Gateway Mode & Merchant Parameters |
| Impact | High |
| Affected File | `server.ts:876-893` & `server.ts:1154-1156` |
| Test Scenario | `POST /api/payat/create-checkout` without admin credentials containing `{ "amountInRands": 50, "mode": "sandbox", "merchantId": "999999" }`. |

#### How It Was Fixed
Checked `verifyCallerSession(req)` inside `handleCreatePayAtGatewayCheckout` and `/api/payat/verify-payment` so client-supplied `mode`, `merchantId`, and `terminalId` overrides are ignored unless `caller?.isAdmin === true`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated `POST /api/payat/create-checkout` enters `handleCreatePayAtGatewayCheckout` (`server.ts:839`). | Parses request payload. |
| 2 | `caller` resolves to `null` at `server.ts:876-877`, setting `isAdminCaller = false`. | Overrides disabled. |
| 3 | `resolveEpayEnvironmentAsync(undefined)` and server/Supabase `merchantId` are used at `server.ts:878-893`. | Request cannot downgrade Live Production to Sandbox. |

#### Conclusion
**Fix Verified** - Customers and unauthenticated callers cannot force live payments into staging mode or swap merchant IDs.

---

### 5. Payment Return-URL Spoofing via `Origin` / `X-Forwarded-Host`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Untrusted Header Injection / Open Redirect Setup |
| Impact | Medium |
| Affected File | `server.ts:678-699` |
| Test Scenario | `POST /api/payat/create-checkout` with forged `Origin: https://phishing.example` and `successUrl: https://phishing.example/steal`. |

#### How It Was Fixed
Tightened `resolveHttpsOrigin` so `Origin` and `X-Forwarded-Host` headers are accepted only when `isAllowedCorsOrigin(..., req)` validates them as trusted origins; otherwise it falls back to `APP_URL` or `https://universalbandmallt.co.za`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `resolveHttpsOrigin(req)` inspects `Origin: https://phishing.example` at `server.ts:682-690`. | Calls `isAllowedCorsOrigin`. |
| 2 | Allowlist rejects `https://phishing.example`, falling back to configured `APP_URL` or `https://universalbandmallt.co.za` at `server.ts:697-698`. | Trusted origin selected. |
| 3 | `normalizeHttpsReturnUrl` at `server.ts:906-918` checks `parsed.origin === httpsOrigin` and discards `https://phishing.example/steal`. | Uses safe fallback path on trusted origin. |

#### Conclusion
**Fix Verified** - Forged request headers cannot redirect Pay@ checkout return URLs to untrusted third-party domains.

---

### 6. Unauthenticated Session Ticket Attachment

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Session Proof on Ticket Attachment Endpoint |
| Impact | High |
| Affected File | `server.ts:1277-1318` |
| Test Scenario | `POST /api/payat/attach-ticket` with `{ "reference": "UB-TEST123", "ticketId": "attacker-ticket" }` and no `attachToken` or admin token. |

#### How It Was Fixed
Generated a per-session HMAC-SHA256 `attachToken` (`signAttachToken`) returned by `/api/payat/create-checkout`, passed from `BuyTicketModal.tsx:297`, and verified using `crypto.timingSafeEqual` (or verified admin privileges) inside `POST /api/payat/attach-ticket`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Attacker sends `POST /api/payat/attach-ticket` without a valid `attachToken` (`server.ts:1277`). | Looks up stored session `existing`. |
| 2 | `verifyAttachToken` at `server.ts:1302-1306` rejects the missing/forged token, and `caller?.isAdmin` is `false`. | Proof fails. |
| 3 | Guard at `server.ts:1307-1309` responds with HTTP `401 Invalid or missing session attachment token.` | **Blocked (HTTP 401)** |

#### Conclusion
**Fix Verified** - Only the originating checkout session holder (or a verified admin) can bind a ticket ID to a pending Pay@ checkout session.

---

### 7. Stored DOM XSS in Driver Delivery Map Popups

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsanitized HTML Rendering in Map Marker Popups |
| Impact | High |
| Affected File | `src/components/modals/DriverMapModal.tsx:328-367` |
| Test Scenario | Store or customer label set to `<img src=x onerror=alert(1)>` rendered in `DriverMapModal`. |

#### How It Was Fixed
Replaced HTML template interpolation in `.bindPopup(...)` with `buildSafePopupContent`, which writes heading and label strings strictly via `.textContent` and `document.createTextNode(...)`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `storeLabel = "<img src=x onerror=alert(1)>"` enters `useEffect` in `DriverMapModal.tsx:349`. | Passed to `buildSafePopupContent`. |
| 2 | `buildSafePopupContent` (`DriverMapModal.tsx:328-336`) calls `document.createTextNode(labelText)`. | Characters `<` and `>` remain literal text nodes, not HTML elements. |
| 3 | Driver taps the shop marker pin to open the popup. | Renders literal string safely with zero script execution. |

#### Conclusion
**Fix Verified** - Malicious HTML/JavaScript inside store or customer labels cannot execute when viewing the driver route map.

---

### 8. Empty-Filter Reference Matching in Webhook Handlers

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unintended Wildcard Matching in Database Lookup |
| Impact | Medium |
| Affected File | `supabase/functions/payat-webhook/index.ts:310` & `server.ts:1611` |
| Test Scenario | Signed webhook payload with `merchantReference: "%%%"` or `"__"` triggering the fallback reference query. |

#### How It Was Fixed
Stripped non-reference characters via `replace(/[^a-zA-Z0-9_-]/g, "")` and required `safeRef.length >= 6` before issuing the `ilike` filter across `payat-webhook`, `pay-notification`, and `server.ts`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Webhook payload with `merchantReference: "%%%"` reaches fallback ticket matching at `payat-webhook/index.ts:309`. | Enters reference sanitizer. |
| 2 | Line `310` computes `safeRef = ""`. | Length is `0`. |
| 3 | Condition `if (safeRef.length >= 6)` at line `311` evaluates to `false`, skipping the `ilike` query. | **No Unrelated Tickets Matched** |

#### Conclusion
**Fix Verified** - Short or punctuation-only merchant references can no longer expand into wildcard `%%` queries across unrelated tickets.

---

### 9. Unvalidated Payment Redirect URL Scheme

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe Client Navigation Scheme |
| Impact | Medium |
| Affected File | `src/components/modals/PayAtWebViewModal.tsx:206-211` & `src/utils/apiHelper.ts:35-52` |
| Test Scenario | `paymentUrl` set to `javascript:alert(document.domain)` passed to `PayAtWebViewModal` or returned by checkout. |

#### How It Was Fixed
Added `isSafeHttpsPaymentUrl` in `src/utils/apiHelper.ts` allowing only `https:` URLs (or exact same-origin URLs) and enforced it before storing/redirecting `paymentUrl` or rendering `<a href>`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `paymentUrl = "javascript:alert(document.domain)"` enters `PayAtWebViewModal.tsx:206`. | Evaluated by `isSafeHttpsPaymentUrl`. |
| 2 | `new URL(clean).protocol` is `"javascript:"` in `src/utils/apiHelper.ts:40-47`, returning `false`. | `safePaymentUrl` resolves to `""`. |
| 3 | `handleContinueToGateway` (`line 209`) returns early and `{safePaymentUrl && ...}` (`line 484`) hides the link. | **Navigation Blocked** |

#### Conclusion
**Fix Verified** - `javascript:` or untrusted non-HTTPS schemes cannot be rendered in payment links or executed on redirect.

---

### 10. Standalone Client Admin Flag Privilege Escalation

#### Summary
| Field | Value |
|---|---|
| Issue Type | Client Storage Admin Spoofing |
| Impact | Medium |
| Affected File | `src/utils/attendanceService.ts:45-53` & `src/context/AppContext.tsx:1036` |
| Test Scenario | Guest or customer browser sets `localStorage.setItem('ub_admin_session', 'true')` via DevTools and views masked phone numbers or promoter/admin UI gates. |

#### How It Was Fixed
Removed standalone `|| localStorage.getItem('ub_admin_session') === 'true'` conditions so admin UI views and phone-unmasking checks require an authenticated registered account, admin role/email match, and 5-lock session verification (`isUserVerifiedAdminSession`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Logged-in customer sets `localStorage.ub_admin_session = 'true'` and calls `formatPhoneForViewer('0821234567', customerProfile)` (`attendanceService.ts:35`). | Checks `hasVerifiedAdminVault` and role/email. |
| 2 | `sessionStorage.ub_admin_5locks_passed` is absent and `customerProfile.role` is `'customer'`. | `isAdmin` evaluates to `false` (`lines 49-53`). |
| 3 | `maskPhoneNumber` runs at `line 59`. | Returns masked phone number instead of cleartext PII. |

#### Conclusion
**Fix Verified** - Setting a client `localStorage` flag alone no longer unlocks admin UI views or exposes unmasked customer phone numbers.

---

### 11. Live-Mode Proxy Configuration Isolation

#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Boundary Configuration Fallback |
| Impact | High |
| Affected File | `server.ts:214-235` & `server.ts:453-457` |
| Test Scenario | Public `app_settings/payat_public` document modified with an attacker-controlled `fixieUrl` proxy address. |

#### How It Was Fixed
Removed `(globalThis as any).__cachedPayAtFixieUrl` and `PublicPayAtSettings.fixieUrl` so `payAtFetch` outbound HTTPS requests only ever route through proxy URLs explicitly defined in server environment variables (`FIXIE_URL`, `FIXIE_PROXY_URL`, `PAYAT_PROXY_URL`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `resolveEpayEnvironmentAsync` fetches `payat_public` from Supabase at `server.ts:453-457`. | Ignores any `fixieUrl` key present in the document. |
| 2 | `epayFetch` invokes `getFixieDispatcher(!envConfig.isStaging)` -> `getFixieProxyUrl()` (`server.ts:214-235`). | Reads solely from `process.env.FIXIE_URL` / `FIXIE_PROXY_URL` / `PAYAT_PROXY_URL`. |
| 3 | Production OAuth and payment requests route through the server-configured Fixie proxy (or fail closed with `MISSING_FIXIE_PROXY` if unset). | **Traffic Safely Confined** |

#### Conclusion
**Fix Verified** - Production Pay@ API traffic and client secrets cannot be redirected through a proxy URL injected into public settings.

---

### 12. Hardcoded Attachment-Token Fallback Secret

#### Summary
| Field | Value |
|---|---|
| Issue Type | Static Cryptographic Secret Fallback |
| Impact | Critical |
| Affected File | `supabase/functions/payat-api/index.ts:113-116` |
| Test Scenario | `POST /api/payat/attach-ticket` with an HMAC-SHA256 signature forged using literal `"ub_attach_secret"` when signing environment variables are unset. |

#### How It Was Fixed
Replaced the literal `"ub_attach_secret"` fallback with a cryptographically random per-isolate 256-bit secret generated at boot (`crypto.getRandomValues(new Uint8Array(32))`) and checked `PAYAT_SANDBOX_CLIENT_SECRET` before falling back to the ephemeral random secret.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Module initializes `RUNTIME_ATTACH_FALLBACK` using `crypto.getRandomValues` (`payat-api/index.ts:113`). | Produces an unpredictable 64-hex-char runtime key. |
| 2 | Attacker computes HMAC-SHA256 of `${pk}|${ref}` using `"ub_attach_secret"` and calls `POST /api/payat/attach-ticket`. | `verifyAttach` compares against `signAttach(pk, ref)` using constant-time `safeEq` (`line 116`). |
| 3 | Comparison returns `false`; route responds with HTTP `401 Invalid attachment token.` (`line 567`). | **Forged Token Rejected (HTTP 401)** |

#### Conclusion
**Fix Verified** - Attackers can no longer forge payment-session attachment tokens using a known fallback literal.

---

### 13. Wildcard CORS & Open Return-URL Origin in Edge Function

#### Summary
| Field | Value |
|---|---|
| Issue Type | Permissive Cross-Origin Policy & Unvalidated Return Redirect Origin |
| Impact | High |
| Affected File | `supabase/functions/payat-api/index.ts:3-56, 377-398` |
| Test Scenario | `OPTIONS /api/payat/diagnostics` with `Origin: https://evil.example`, or `POST /api/create-payment` with `successUrl: "https://evil.example/steal"`. |

#### How It Was Fixed
Replaced `Access-Control-Allow-Origin: *` with `isAllowedOrigin` + `getCorsHeaders(req)`, returned `403` on untrusted `OPTIONS` preflights, and updated `resolveOrigin` so only trusted allowlisted HTTPS origins can ever populate `successReturnUrl` or `failedReturnUrl`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | External page at `https://evil.example` sends `OPTIONS` preflight to `payat-api`. | `Deno.serve` checks `isAllowedOrigin("https://evil.example")` (`lines 429-434`). |
| 2 | Origin fails both `configuredAllowedOrigins` and `ALLOWED_ORIGIN_PATTERNS` (`lines 36-41`). | Preflight immediately returns HTTP `403 Forbidden`. |
| 3 | Checkout request passes `successUrl: "https://evil.example/steal"` without a trusted `Origin` header. | `resolveOrigin` validates against `isAllowedOrigin` (`lines 380-398`), ignores `"https://evil.example"`, and falls back to `https://universalbandmallt.co.za`. |

#### Conclusion
**Fix Verified** - Untrusted third-party sites cannot issue cross-origin requests to `payat-api` or redirect Pay@ checkout return traffic off-domain.

---

### 14. Payment Link Cancellation Ownership Bypass & Mode Override

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Ownership Authorization on Payment Cancellation |
| Impact | High |
| Affected File | `supabase/functions/payat-api/index.ts:535-550` & `server.ts:1665-1738` |
| Test Scenario | Authenticated Customer B sends `POST /api/payat/cancel-payment` with Customer A's `paymentKey` and `{ "mode": "sandbox" }`. |

#### How It Was Fixed
Bound `userId` to stored payment sessions on creation (`create-payment`), propagated `attachToken` from checkout callers into `PayAtWebViewModal`, required the caller on `/api/payat/cancel-payment` to be either a verified admin, the owning `userId`, or holder of the session's `attachToken`, and locked `mode` selection to admins.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Customer A creates a checkout session; `saveSession` stores `userId: caller.id` (`payat-api/index.ts:528` / `server.ts:1309`). | Session binds owner `userId` and HMAC `attachToken`. |
| 2 | Customer B calls `/api/payat/cancel-payment` with Customer A's `paymentKey` and `mode: "sandbox"`. | Server loads session, checks `isOwner` (`false`), `tokenValid` (`false`), and `caller.isAdmin` (`false`). |
| 3 | Route returns HTTP `403 You are not authorized to cancel this payment link.` before calling Pay@ `DELETE`. | **Unauthorized Cancel Blocked (HTTP 403)** |

#### Conclusion
**Fix Verified** - Customers and guests can cancel only their own payment links, and only verified admins can toggle sandbox mode.

---

### 15. SQL Wildcard Matching & Conflicting Ticket Re-Attachment

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unescaped Pattern Wildcards & Session Binding Conflict |
| Impact | Medium |
| Affected File | `supabase/functions/payat-api/index.ts:355-363, 569-571` & `server.ts:1747-1751, 2047-2058` |
| Test Scenario | Webhook or sync with `merchantReference: "______"`, or second `/api/payat/attach-ticket` call attempting to re-bind a session already attached to `ticket_1` onto `ticket_2`. |

#### How It Was Fixed
Escaped SQL pattern characters (`%`, `_`, `\`) before building `%...%` `ilike` filters, required at least 6 alphanumeric characters (excluding `_` and `-`) across `payat-api`, `payat-webhook`, `pay-notification`, and `server.ts`, and returned HTTP `409 Conflict` when a non-admin tries to re-attach a session to a different `ticketId`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload arrives with `merchantReference: "______"`. | `safeRef.replace(/[_-]/g, "").length` evaluates to `0 < 6`. |
| 2 | Fallback `ilike` ticket query is skipped instead of matching every 6-char reference. | **Wildcard Match Prevented** |
| 3 | Caller posts `{ paymentKey, ticketId: "ticket_2", attachToken }` on a session with `ticketId === "ticket_1"`. | Non-admin conflict check rejects with HTTP `409 Conflict`. |

#### Conclusion
**Fix Verified** - Underscore wildcard patterns cannot match arbitrary tickets, and attached payment sessions cannot be re-bound across tickets.

---

### 16. Client Storage Admin Role Escalation

#### Summary
| Field | Value |
|---|---|
| Issue Type | Client-Side Role & Storage Trust Bypass |
| Impact | High |
| Affected File | `src/App.tsx:200-207`, `src/context/AppContext.tsx:1388-1455`, `src/utils/legacyCleanup.ts:142-153` |
| Test Scenario | Customer edits `localStorage.ub_user_profile` to `role: "Admin"` and sets `localStorage.ub_admin_session = "true"` and `sessionStorage.ub_admin_5locks_passed = "true"`, then reloads `/admin/console`. |

#### How It Was Fixed
Updated `AppContext` hydration and auth handlers to sanitize non-allowlisted `role: "Admin"` profiles back to `"Customer"`, and updated `App.tsx`, `legacyCleanup.ts`, `Header`, `BottomNav`, and all Admin/Staff views to require both a verified `firebaseUser` and email membership in `isAuthorizedAdminEmail` (instead of trusting `role === "Admin"` or `ub_admin_session`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Customer sets forged `role: "Admin"` in `localStorage.ub_user_profile` and reloads the app. | `AppContext.tsx:1391-1409` checks `isAuthorizedAdminEmail(clean)` -> `false`, clears `ub_admin_session` & `ub_admin_5locks_passed`, and downgrades `role` to `'Customer'`. |
| 2 | User navigates to `/admin/console` or `/api-settings` and even injects `sessionStorage` flags. | `App.tsx:201-207` verifies `firebaseUser && isAuthorizedAdminEmail(firebaseUser.email)` -> `false`. |
| 3 | Deep-link guard at `App.tsx:403` renders `"Admin only"` instead of admin panels. | **Admin Views Blocked** |

#### Conclusion
**Fix Verified** - Tampering with browser `localStorage` or `sessionStorage` no longer unlocks admin dashboards or staff tools.

---

### 17. OneVoucher Endpoint Validation, Amount Verification & Key Storage

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Voucher URL, Client Amount Fallback & Misleading Key Storage |
| Impact | High |
| Affected File | `src/pages/ApiSettingsPage.tsx:26-79`, `src/pages/WalletPage.tsx:50-165`, `src/components/modals/WalletModal.tsx:55-145` |
| Test Scenario | Saving `http://` or credentialed voucher URL, submitting a OneVoucher redemption without a verified server/Firestore `amount`, or viewing Admin API settings links as a customer. |

#### How It Was Fixed
Validated voucher endpoints with `isValidPublicBackendUrl` (blocking non-HTTPS, localhost, and embedded credentials), removed client `voucherAmount` fallbacks so only verified positive numbers from the API or Firestore voucher doc can credit a wallet, required a signed-in non-guest user, migrated `onevoucher_api_key` into `sessionStorage`, corrected UI storage text, and restricted `"API Settings"` / `"Edit"` controls to verified admins.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Admin enters `http://insecure.example/redeem` on `ApiSettingsPage`. | `isValidPublicBackendUrl` returns `false`; form blocks save with inline error. |
| 2 | Redemption endpoint returns `{ ok: true }` without a numeric `amount > 0`. | `WalletPage` and `WalletModal` throw `"Voucher API did not return a verified positive amount"` instead of crediting client-selected `voucherAmount`. |
| 3 | Regular customer opens Wallet page or modal. | `isVerifiedAdmin` is `false`; `"API Settings"` and `"Edit"` buttons are omitted from the UI. |

#### Conclusion
**Fix Verified** - Voucher redemptions enforce strict HTTPS endpoints, verified positive credit amounts, and session-scoped key handling.

---

### 18. Unauthenticated Customer Directory Probing

#### Summary
| Field | Value |
|---|---|
| Issue Type | Pre-Authorization PII Directory Query |
| Impact | Medium |
| Affected File | `src/pages/CustomerProfileViewPage.tsx:25-70` & `src/components/modals/FoodReserveModal.tsx:81-91` |
| Test Scenario | Anonymous visitor opens `/customer/9804155123088` or a guest user triggers recipient verification in `FoodReserveModal`. |

#### How It Was Fixed
Moved identity, self-match, staff-role, and verified-admin checks ahead of `searchCustomerByIdOrPhone` in `CustomerProfileViewPage` and added an authenticated-account check to `handleVerifyRecipient` in `FoodReserveModal`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated user opens `/customer/9804155123088`. | `CustomerProfileViewPage` evaluates `canQueryDirectory` (`lines 25-51`) -> `false`. |
| 2 | `useEffect` (`lines 55-59`) exits early without calling `searchCustomerByIdOrPhone`. | Zero Firestore queries executed. |
| 3 | Page renders `"Private Customer Profile"` (`lines 105-119`). | **Directory Lookup Blocked** |

#### Conclusion
**Fix Verified** - Guest visitors and unauthorized users cannot probe customer ID or phone records.

---

### 19. Embedded URL Credentials & Admin Health Check Validation

#### Summary
| Field | Value |
|---|---|
| Issue Type | Permissive URL Validator (Embedded Userinfo) |
| Impact | Low |
| Affected File | `src/utils/apiHelper.ts:41-72` & `src/pages/AdminPayAtSettingsPage.tsx:268-276, 866` |
| Test Scenario | Providing `https://user:pass@example.com/pay` to `isSafeHttpsPaymentUrl` / `isValidPublicBackendUrl` or health check input. |

#### How It Was Fixed
Rejected URLs with `parsed.username || parsed.password` in both URL helpers and updated `AdminPayAtSettingsPage` to validate health-check targets with `isValidPublicBackendUrl` and test checkout links with `isSafeHttpsPaymentUrl`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Caller supplies `https://user:pass@evil.example/health` to `handleTestBackendHealth`. | `isValidPublicBackendUrl` checks `if (parsed.username || parsed.password) return false;` (`apiHelper.ts:46`). |
| 2 | `AdminPayAtSettingsPage.tsx:271-274` displays an inline validation error and aborts before calling `fetch`. | **Request Blocked** |

#### Conclusion
**Fix Verified** - URLs with embedded credentials or invalid schemes are rejected before rendering or fetching.

