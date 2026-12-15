import React, { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, db, supabase, getAdminSessionToken } from '../supabase';
import {
  ArrowLeft,
  KeyRound,
  Save,
  ShieldCheck,
  CheckCircle2,
  Globe,
  Link as LinkIcon,
  Lock,
  RefreshCw,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_SUPABASE_FUNCTIONS_ORIGIN,
  buildSupabaseFunctionHeaders,
  safeApiFetch,
  setCachedBackendUrl,
  getActiveBackendOrigin,
  isValidPublicBackendUrl,
  isSafeHttpsPaymentUrl,
} from '../utils/apiHelper';

const isPayAtGoUrl = (url: string): boolean => {
  const clean = url.trim().toLowerCase();
  return clean.includes('payat.io/qr') || clean.includes('go.payat.co.za');
};

interface DiagnosticsPayload {
  environment: 'staging' | 'production';
  baseUrl: string;
  tokenUrl?: string;
  scope?: string;
  webhookUrl?: string;
  encoding?: string;
  outboundIps?: { ipv4?: string; ipv6?: string };
  envStatus?: {
    hasMerchantId: boolean;
    merchantId: string | null;
    terminalId: string;
    hasClientId: boolean;
    effectiveClientId: string | null;
    hasSecret: boolean;
    secretSource?: string;
    secretLength?: number;
    hasWebhookSecret: boolean;
    hasFixieProxy?: boolean;
  };
  oauthOk: boolean;
  oauthErrorCode: string | null;
  oauthError: string | null;
}

const DEFAULT_SUPABASE_WEBHOOK_URL =
  'https://oezdxdrzlthjjsxpcrrc.supabase.co/functions/v1/super-responder';

export const AdminPayAtSettingsPage: React.FC = () => {
  const { navigateTo } = useApp();

  const [merchantId, setMerchantId] = useState('951424');
  const [terminalId, setTerminalId] = useState('TERM-001');
  const [apiUrl, setApiUrl] = useState('');
  const [tokenUrl, setTokenUrl] = useState('');
  const [scope, setScope] = useState('');
  const [webhookUrlInput, setWebhookUrlInput] = useState(DEFAULT_SUPABASE_WEBHOOK_URL);
  const [backendUrl, setBackendUrl] = useState('');
  const [mode, setMode] = useState<'sandbox' | 'live'>('live');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testingBackend, setTestingBackend] = useState(false);
  const [testingNetworks, setTestingNetworks] = useState(false);
  const [testingCheckout, setTestingCheckout] = useState(false);
  const [testCheckoutLink, setTestCheckoutLink] = useState<string | null>(null);
  const [networks, setNetworks] = useState<string[] | null>(null);
  const [diagnostics, setDiagnostics] = useState<DiagnosticsPayload | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) return { Authorization: `Bearer ${token}` };
    } catch {}
    const adminToken = getAdminSessionToken();
    if (adminToken) return { Authorization: `Bearer ${adminToken}` };
    return {};
  };

  const loadDiagnostics = async (targetMode: 'sandbox' | 'live') => {
    try {
      const headers = await getAuthHeaders();
      const res = await safeApiFetch(`/api/payat/diagnostics?mode=${targetMode}`, { headers });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setDiagnostics(data);
      } else if (data?.error) {
        setDiagnostics({
          environment: targetMode === 'sandbox' ? 'staging' : 'production',
          baseUrl: targetMode === 'sandbox' ? 'https://e-api.staging-payat-labs.io' : 'https://e-api.payat-labs.io',
          oauthOk: false,
          oauthErrorCode: `HTTP_${res.status}`,
          oauthError: String(data.error),
        });
      }
    } catch {}
  };

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, 'app_settings', 'payat_public'));
        const legacySnap = !snap.exists() ? await getDoc(doc(db, 'admin_config', 'payat')) : null;
        if (!active) return;

        let resolvedMode: 'sandbox' | 'live' = 'live';
        const data = snap.exists() ? snap.data() : legacySnap?.exists() ? legacySnap.data() : null;
        if (data) {
          const rawMerchant = String(data?.merchantId || '').trim();
          const loadedMerchant = !rawMerchant || rawMerchant === '11700_951424' ? '951424' : rawMerchant;
          const rawTerm = String(data?.terminalId || 'TERM-001').trim();
          const loadedTerm =
            !rawTerm || rawTerm === loadedMerchant || rawTerm === '11700_951424' || rawTerm === '951424'
              ? 'TERM-001'
              : rawTerm;
          setMerchantId(loadedMerchant);
          setTerminalId(loadedTerm);
          const loadedApiUrl = String(data?.apiUrl || '').trim();
          setApiUrl(isPayAtGoUrl(loadedApiUrl) ? '' : loadedApiUrl);
          const loadedTokenUrl = String(data?.tokenUrl || '').trim();
          setTokenUrl(isPayAtGoUrl(loadedTokenUrl) ? '' : loadedTokenUrl);
          setScope(String(data?.scope || '').trim());
          const loadedWebhookUrl = String(data?.webhookUrl || '').trim();
          setWebhookUrlInput(loadedWebhookUrl || DEFAULT_SUPABASE_WEBHOOK_URL);
          const loadedBackendUrl = String(data?.backendUrl || '').trim();
          setBackendUrl(loadedBackendUrl);
          if (loadedBackendUrl) {
            setCachedBackendUrl(loadedBackendUrl);
          }
          resolvedMode = data?.mode === 'sandbox' ? 'sandbox' : 'live';
          setMode(resolvedMode);
        }
        await loadDiagnostics(resolvedMode);
      } catch (err: any) {
        if (!active) return;
        setDiagnostics({
          environment: mode === 'sandbox' ? 'staging' : 'production',
          baseUrl: mode === 'sandbox' ? 'https://e-api.staging-payat-labs.io' : 'https://e-api.payat-labs.io',
          oauthOk: false,
          oauthErrorCode: 'LOAD_ERROR',
          oauthError: err?.message || 'Could not load Pay@ diagnostics from server.',
        });
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const handleModeSwitch = (nextMode: 'sandbox' | 'live') => {
    setMode(nextMode);
    setNetworks(null);
    setTestCheckoutLink(null);
    setErrorMsg(null);
    setSuccessMsg(null);
    void loadDiagnostics(nextMode);
  };

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    const trimmedApiUrl = apiUrl.trim().replace(/\/+$/, '');
    if (trimmedApiUrl && isPayAtGoUrl(trimmedApiUrl)) {
      setSaving(false);
      setErrorMsg('Pay@Go URLs (payat.io/qr) are not supported. Leave blank to use Pay@ E-Pay official servers.');
      return;
    }

    const trimmedTokenUrl = tokenUrl.trim().replace(/\/+$/, '');
    if (trimmedTokenUrl && (!/^https:\/\/.+/i.test(trimmedTokenUrl) || isPayAtGoUrl(trimmedTokenUrl))) {
      setSaving(false);
      setErrorMsg('Token url must start with https:// (or leave blank to use <Base url>/oauth/v1/token).');
      return;
    }

    const trimmedScope = scope.trim();
    const trimmedWebhookUrl = (webhookUrlInput.trim() || DEFAULT_SUPABASE_WEBHOOK_URL).replace(/\/+$/, '');
    if (trimmedWebhookUrl && !/^https:\/\/.+/i.test(trimmedWebhookUrl)) {
      setSaving(false);
      setErrorMsg('Webhook url must start with https://.');
      return;
    }

    const trimmedBackendUrl = backendUrl.trim().replace(/\/+$/, '');
    if (trimmedBackendUrl && !isValidPublicBackendUrl(trimmedBackendUrl)) {
      setSaving(false);
      setErrorMsg('Public Backend Server URL must start with https:// and cannot be localhost.');
      return;
    }

    try {
      const rawMerchant = merchantId.trim();
      const cleanMerchantId = !rawMerchant || rawMerchant === '11700_951424' ? '951424' : rawMerchant;
      const rawTerminal = terminalId.trim();
      const cleanTerminalId =
        !rawTerminal || rawTerminal === cleanMerchantId || rawTerminal === '11700_951424' || rawTerminal === '951424'
          ? 'TERM-001'
          : rawTerminal;

      await setDoc(
        doc(db, 'app_settings', 'payat_public'),
        {
          merchantId: cleanMerchantId,
          terminalId: cleanTerminalId,
          apiUrl: trimmedApiUrl,
          tokenUrl: trimmedTokenUrl,
          scope: trimmedScope,
          webhookUrl: trimmedWebhookUrl,
          encoding: 'hex',
          backendUrl: trimmedBackendUrl,
          checkoutUrl: '',
          mode,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      setApiUrl(trimmedApiUrl);
      setTokenUrl(trimmedTokenUrl);
      setScope(trimmedScope);
      setWebhookUrlInput(trimmedWebhookUrl);
      setBackendUrl(trimmedBackendUrl);
      setCachedBackendUrl(trimmedBackendUrl);
      setTerminalId(cleanTerminalId);
      setSuccessMsg('Pay@ Gateway settings saved successfully!');
      await loadDiagnostics(mode);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save Pay@ Gateway settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestBackendHealth = async () => {
    setTestingBackend(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const candidate = backendUrl.trim().replace(/\/+$/, '') || getActiveBackendOrigin();
      if (!isValidPublicBackendUrl(candidate)) {
        setErrorMsg('Enter a valid public HTTPS backend URL (without localhost or embedded credentials).');
        return;
      }
      const targetHealthUrl = `${candidate}/api/health`;
      const res = await fetch(targetHealthUrl, {
        method: 'GET',
        headers: buildSupabaseFunctionHeaders(targetHealthUrl),
      });
      const text = await res.text().catch(() => '');
      let json: any = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {}
      if (!res.ok || !json?.ok) {
        if (res.status === 404 && candidate.includes('supabase.co/functions/v1/')) {
          setErrorMsg(
            `Supabase Edge Function (${candidate}) returned 404 — run "supabase functions deploy payat-api" in your project folder first.`
          );
        } else if (text.trim().startsWith('<!')) {
          setErrorMsg(
            `Backend URL (${candidate}) returned HTML/login redirect instead of JSON API. Use the Supabase Edge Function URL (${DEFAULT_SUPABASE_FUNCTIONS_ORIGIN}) and deploy payat-api.`
          );
        } else {
          setErrorMsg(`Backend check returned HTTP ${res.status} from ${candidate}`);
        }
        return;
      }
      setCachedBackendUrl(candidate);
      setSuccessMsg(
        `Backend reachable! (${candidate}${json?.hasFixieProxy ? ' • Fixie Static IP active' : ''})`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not reach the Backend URL.');
    } finally {
      setTestingBackend(false);
    }
  };

  const handleTestNetworks = async () => {
    setTestingNetworks(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await loadDiagnostics(mode);
      const headers = await getAuthHeaders();
      const res = await safeApiFetch(`/api/payat/networks?mode=${mode}`, { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setNetworks(null);
        setErrorMsg(data?.error || 'Could not connect to Pay@ E-Pay API.');
        return;
      }
      const list = Array.isArray(data.networks)
        ? data.networks.map((n: any) => String(n?.name || '')).filter(Boolean)
        : [];
      setNetworks(list);
      setSuccessMsg(`Connected to Pay@ E-Pay (${mode === 'sandbox' ? 'Staging' : 'Production'})! ${list.length} network(s) enabled.`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to test Pay@ E-Pay connection.');
    } finally {
      setTestingNetworks(false);
    }
  };

  const handleTestCreatePaymentLink = async () => {
    setTestingCheckout(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setTestCheckoutLink(null);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await safeApiFetch('/api/payat/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          amountInRands: 10,
          orderNumber: `UBTEST${Date.now().toString(36).toUpperCase()}`,
          description: 'Admin Diagnostic Test Ticket (R10)',
          customerName: 'Admin Test',
          customerPhone: '+27821234567',
          merchantId: merchantId.trim() || undefined,
          terminalId: terminalId.trim() || 'TERM-001',
          mode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !isSafeHttpsPaymentUrl(data?.paymentUrl)) {
        setErrorMsg(data?.error || 'Could not create test Pay@ payment link.');
        return;
      }
      setTestCheckoutLink(String(data.paymentUrl));
      setSuccessMsg(`Live test link created on Pay@ E-Pay (${data.environment})! Ref: ${data.merchantReference}`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create test payment link.');
    } finally {
      setTestingCheckout(false);
    }
  };

  const activeEndpointDisplay =
    apiUrl.trim() ||
    (mode === 'sandbox' ? 'https://e-api.staging-payat-labs.io' : 'https://e-api.payat-labs.io');

  const activeTokenUrlDisplay =
    tokenUrl.trim() || `${activeEndpointDisplay.replace(/\/+$/, '')}/oauth/v1/token`;

  const activeScopeDisplay =
    scope.trim() ||
    (mode === 'sandbox'
      ? 'fd7e009f-52a7-48d2-832a-19d5a8992fc1'
      : '60443fdb-2321-4eca-bd14-674887ca2f38');

  const webhookUrl = webhookUrlInput.trim() || DEFAULT_SUPABASE_WEBHOOK_URL;

  const ipDisplay = [diagnostics?.outboundIps?.ipv4, diagnostics?.outboundIps?.ipv6]
    .filter(Boolean)
    .join(' / ');

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-4 pb-24 max-w-2xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6 pt-2">
        <button
          type="button"
          onClick={() => navigateTo('/profile')}
          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#FACC15]" />
          <span>Back to Profile</span>
        </button>
        <div className="text-center">
          <h1 className="text-base font-black text-[#FACC15]">Pay@ E-Pay Settings</h1>
          <p className="text-[10px] text-gray-400">OpenAPI 3.1.0 • Card, Capitec Pay, EFT &amp; QR</p>
        </div>
        <div className="w-20" />
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400 text-xs">Loading Pay@ E-Pay settings...</div>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          {successMsg && (
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-950/80 border border-red-500/40 rounded-xl text-red-200 text-xs font-bold leading-relaxed">
              {errorMsg}
            </div>
          )}

          {/* Mode Selector */}
          <div className="bg-[#161616] border border-white/10 rounded-2xl p-4 space-y-3">
            <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
              Pay@ E-Pay Environment
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleModeSwitch('sandbox')}
                className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer border ${
                  mode === 'sandbox'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                    : 'bg-black/40 text-gray-400 border-white/10 hover:border-white/20'
                }`}
              >
                <Globe className="w-4 h-4" />
                <span>Staging / Sandbox</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('live')}
                className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer border ${
                  mode === 'live'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-black/40 text-gray-400 border-white/10 hover:border-white/20'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Live Production</span>
              </button>
            </div>
            <p className="text-[10px] text-gray-400">
              Active E-Pay Server: <code className="text-[#FACC15]">{activeEndpointDisplay}</code>
            </p>
          </div>

          {/* Live Server & Pay@ Whitelist Diagnostics */}
          {diagnostics && (
            <div
              className={`border rounded-2xl p-4 space-y-3 text-xs ${
                diagnostics.oauthOk
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-amber-500/10 border-amber-500/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  {diagnostics.oauthOk ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-300">OAuth Connected ({diagnostics.environment})</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-300" />
                      <span className="text-amber-200">
                        {diagnostics.oauthErrorCode === 'OAUTH_IP_NOT_WHITELISTED'
                          ? 'Production IP Not Whitelisted Yet'
                          : 'OAuth Action Needed'}
                      </span>
                    </>
                  )}
                </span>
              </div>

              {!diagnostics.oauthOk && diagnostics.oauthError && (
                <p className="text-[11px] text-amber-100/90 leading-relaxed">
                  {diagnostics.oauthError}
                </p>
              )}

              <div className="bg-black/50 border border-white/10 rounded-xl p-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-400">Server Outbound IP:</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <code className="text-[#FACC15] font-mono truncate max-w-[180px]">
                      {ipDisplay || 'Detecting...'}
                    </code>
                    {ipDisplay && (
                      <button
                        type="button"
                        onClick={() => handleCopy('ip', ipDisplay)}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {copiedKey === 'ip' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedKey === 'ip' ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-400">Webhook:</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <code className="text-emerald-300 font-mono truncate max-w-[180px]">
                      {webhookUrl}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy('webhook', webhookUrl)}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      {copiedKey === 'webhook' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'webhook' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-400">Encoding:</span>
                  <code className="text-emerald-300 font-mono font-bold">
                    {diagnostics.encoding || 'hex'} (HMAC-SHA256)
                  </code>
                </div>

                {diagnostics.tokenUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-400">Token URL:</span>
                    <code className="text-gray-300 font-mono truncate max-w-[210px]">
                      {diagnostics.tokenUrl}
                    </code>
                  </div>
                )}

                {diagnostics.scope && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-400">Scope:</span>
                    <code className="text-gray-300 font-mono truncate max-w-[210px]">
                      {diagnostics.scope}
                    </code>
                  </div>
                )}

                {diagnostics.envStatus && (
                  <div className="pt-1.5 border-t border-white/10 flex flex-wrap gap-1.5 text-[10px]">
                    <span
                      className={`px-2 py-0.5 rounded font-mono ${
                        diagnostics.envStatus.hasMerchantId
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      Merchant ID: {diagnostics.envStatus.hasMerchantId ? diagnostics.envStatus.merchantId : 'Missing'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono ${
                        diagnostics.envStatus.hasClientId
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      Client ID:{' '}
                      {diagnostics.envStatus.hasClientId
                        ? diagnostics.envStatus.effectiveClientId || 'Set'
                        : 'Missing'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono ${
                        !diagnostics.envStatus.hasSecret
                          ? 'bg-red-500/20 text-red-300'
                          : diagnostics.envStatus.secretSource?.includes('fallback')
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      Client secret:{' '}
                      {!diagnostics.envStatus.hasSecret
                        ? 'Missing'
                        : diagnostics.envStatus.secretSource?.includes('fallback')
                        ? `Fallback (${diagnostics.envStatus.secretSource.replace(' (fallback)', '')}${
                            diagnostics.envStatus.secretLength ? `, ${diagnostics.envStatus.secretLength} chars` : ''
                          })`
                        : `Set (${diagnostics.envStatus.secretSource || 'PAYAT_CLIENT_SECRET'}${
                            diagnostics.envStatus.secretLength ? `, ${diagnostics.envStatus.secretLength} chars` : ''
                          })`}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono ${
                        diagnostics.envStatus.hasWebhookSecret
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      HMAC signing secret: {diagnostics.envStatus.hasWebhookSecret ? 'Set' : 'Missing'}
                    </span>
                    {mode === 'live' && (
                      <span
                        className={`px-2 py-0.5 rounded font-mono ${
                          diagnostics.envStatus.hasFixieProxy
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        Fixie Static IP: {diagnostics.envStatus.hasFixieProxy ? 'Set' : 'Missing'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Pay@ Gateway Terms Inputs */}
          <div className="bg-[#161616] border border-white/10 rounded-2xl p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-black text-[#FACC15] uppercase tracking-wider">
              <KeyRound className="w-4 h-4" />
              <span>Pay@ Gateway Details</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                Base url
              </label>
              <div className="relative">
                <input
                  type="url"
                  placeholder={mode === 'sandbox' ? 'https://e-api.staging-payat-labs.io' : 'https://e-api.payat-labs.io'}
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl pl-3 pr-10 py-2.5 text-xs text-white outline-none font-mono"
                />
                <LinkIcon className="absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              <p className="text-[10px] text-gray-400 mt-1">
                Active: <code className="text-[#FACC15]">{activeEndpointDisplay}</code>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                Token url
              </label>
              <input
                type="url"
                placeholder={`${activeEndpointDisplay.replace(/\/+$/, '')}/oauth/v1/token`}
                value={tokenUrl}
                onChange={(e) => setTokenUrl(e.target.value)}
                className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Active: <code className="text-[#FACC15] break-all">{activeTokenUrlDisplay}</code>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                Scope
              </label>
              <input
                type="text"
                placeholder={activeScopeDisplay}
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Active: <code className="text-[#FACC15] break-all">{activeScopeDisplay}</code>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Merchant ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="951424"
                  value={merchantId}
                  onChange={(e) => setMerchantId(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Terminal ID (Optional)
                </label>
                <input
                  type="text"
                  placeholder="TERM-001"
                  value={terminalId}
                  onChange={(e) => setTerminalId(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-gray-300">
                  Webhook
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy('webhook-input', webhookUrl)}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'webhook-input' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === 'webhook-input' ? 'Copied' : 'Copy Webhook'}</span>
                </button>
              </div>
              <input
                type="url"
                placeholder={DEFAULT_SUPABASE_WEBHOOK_URL}
                value={webhookUrlInput}
                onChange={(e) => setWebhookUrlInput(e.target.value)}
                className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-emerald-300 outline-none font-mono"
              />
            </div>

            <div className="flex items-center justify-between bg-black/50 border border-white/10 rounded-xl px-3 py-2.5">
              <span className="text-xs font-bold text-gray-300">Encoding</span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold">
                hex (HMAC-SHA256)
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-black/60 border border-amber-500/30 space-y-2.5 text-[11px] text-gray-300">
              <div className="flex items-center gap-2 font-bold text-[#FACC15]">
                <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Private Pay@ Secrets (Paste in Server &amp; Supabase Secrets)</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                For security, private secrets are never stored in this screen. Paste these 3 values from Pay@ Team into your **Secrets** using these exact names:
              </p>
              <div className="space-y-1.5 font-mono text-[10px]">
                <div className="flex items-center justify-between gap-2 bg-white/5 px-2.5 py-1.5 rounded-lg">
                  <span className="text-gray-300">Client ID →</span>
                  <div className="flex items-center gap-1.5">
                    <code className="text-[#FACC15] font-bold">PAYAT_CLIENT_ID</code>
                    <button
                      type="button"
                      onClick={() => handleCopy('sec-client-id', 'PAYAT_CLIENT_ID')}
                      className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] cursor-pointer"
                    >
                      {copiedKey === 'sec-client-id' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 bg-white/5 px-2.5 py-1.5 rounded-lg">
                  <span className="text-gray-300">Client secret →</span>
                  <div className="flex items-center gap-1.5">
                    <code className="text-[#FACC15] font-bold">PAYAT_CLIENT_SECRET</code>
                    <button
                      type="button"
                      onClick={() => handleCopy('sec-client-secret', 'PAYAT_CLIENT_SECRET')}
                      className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] cursor-pointer"
                    >
                      {copiedKey === 'sec-client-secret' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 bg-white/5 px-2.5 py-1.5 rounded-lg">
                  <span className="text-gray-300">HMAC signing secret →</span>
                  <div className="flex items-center gap-1.5">
                    <code className="text-emerald-300 font-bold">PAYAT_WEBHOOK_SECRET</code>
                    <button
                      type="button"
                      onClick={() => handleCopy('sec-hmac', 'PAYAT_WEBHOOK_SECRET')}
                      className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] cursor-pointer"
                    >
                      {copiedKey === 'sec-hmac' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 bg-white/5 px-2.5 py-1.5 rounded-lg">
                  <span className="text-gray-300">Fixie static proxy →</span>
                  <div className="flex items-center gap-1.5">
                    <code className="text-amber-300 font-bold">FIXIE_PROXY_URL</code>
                    <button
                      type="button"
                      onClick={() => handleCopy('sec-fixie', 'FIXIE_PROXY_URL')}
                      className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] cursor-pointer"
                    >
                      {copiedKey === 'sec-fixie' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-gray-400">
                Put <code className="text-emerald-300">PAYAT_WEBHOOK_SECRET</code>, <code className="text-[#FACC15]">PAYAT_CLIENT_ID</code>, <code className="text-[#FACC15]">PAYAT_CLIENT_SECRET</code>, <code className="text-[#FACC15]">PAYAT_MERCHANT_ID</code>, and <code className="text-amber-300">FIXIE_PROXY_URL</code> in Supabase (Edge Functions → Secrets), then deploy <code className="text-emerald-300">payat-api</code> so both Web and Native APK route via Supabase + Fixie Static IP without needing Google AI Studio.
              </p>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-gray-300">
                  Supabase / Public Payment Server URL (Web &amp; Native APK)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setBackendUrl(DEFAULT_SUPABASE_FUNCTIONS_ORIGIN);
                    setCachedBackendUrl(DEFAULT_SUPABASE_FUNCTIONS_ORIGIN);
                  }}
                  className="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-[10px] font-bold text-emerald-300 cursor-pointer shrink-0"
                >
                  Use Supabase Edge Function
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder={DEFAULT_SUPABASE_FUNCTIONS_ORIGIN}
                  value={backendUrl}
                  onChange={(e) => setBackendUrl(e.target.value)}
                  className="flex-1 bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
                />
                <button
                  type="button"
                  disabled={testingBackend}
                  onClick={handleTestBackendHealth}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-[#FACC15] shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {testingBackend ? 'Testing...' : 'Test URL'}
                </button>
              </div>
              <p className="text-[10px] text-gray-400">
                Leave blank or set to <code className="text-emerald-300 break-all">{DEFAULT_SUPABASE_FUNCTIONS_ORIGIN}</code> to use Supabase Edge Functions with Fixie.
              </p>
            </div>

            <div className="pt-1 space-y-2">
              <button
                type="button"
                disabled={testingNetworks}
                onClick={handleTestNetworks}
                className="w-full min-h-[42px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#FACC15] ${testingNetworks ? 'animate-spin' : ''}`} />
                <span>{testingNetworks ? 'Checking Pay@ E-Pay OAuth...' : 'Test E-Pay Connection & Load Networks'}</span>
              </button>

              <button
                type="button"
                disabled={testingCheckout}
                onClick={handleTestCreatePaymentLink}
                className="w-full min-h-[42px] bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <LinkIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span>{testingCheckout ? 'Creating Test Payment Link...' : 'Test Create Payment Link (R10)'}</span>
              </button>

              {testCheckoutLink && isSafeHttpsPaymentUrl(testCheckoutLink) && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] space-y-1.5">
                  <div className="font-bold text-emerald-300">Pay@ E-Pay Checkout Link Created:</div>
                  <a
                    href={testCheckoutLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block font-mono text-[10px] text-[#FACC15] underline break-all"
                  >
                    {testCheckoutLink}
                  </a>
                </div>
              )}

              {networks && networks.length > 0 && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-200">
                  <div className="font-bold text-emerald-300 mb-1">Configured Pay@ Networks:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {networks.map((n) => (
                      <span
                        key={n}
                        className="px-2 py-0.5 rounded-md bg-black/50 border border-emerald-500/30 font-mono text-[10px]"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 shadow-lg shadow-yellow-400/20"
          >
            <Save className="w-4 h-4 stroke-[2.5]" />
            <span>{saving ? 'Saving Settings...' : 'Save Pay@ E-Pay Settings'}</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default AdminPayAtSettingsPage;
