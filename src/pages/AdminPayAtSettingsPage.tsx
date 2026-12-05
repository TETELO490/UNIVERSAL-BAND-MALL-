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

const isPayAtGoUrl = (url: string): boolean => {
  const clean = url.trim().toLowerCase();
  return clean.includes('payat.io/qr') || clean.includes('go.payat.co.za');
};

interface DiagnosticsPayload {
  environment: 'staging' | 'production';
  baseUrl: string;
  outboundIps?: { ipv4?: string; ipv6?: string };
  envStatus?: {
    hasMerchantId: boolean;
    merchantId: string | null;
    terminalId: string;
    hasClientId: boolean;
    effectiveClientId: string | null;
    hasSecret: boolean;
    hasWebhookSecret: boolean;
  };
  oauthOk: boolean;
  oauthErrorCode: string | null;
  oauthError: string | null;
}

export const AdminPayAtSettingsPage: React.FC = () => {
  const { navigateTo } = useApp();

  const [merchantId, setMerchantId] = useState('951424');
  const [terminalId, setTerminalId] = useState('TERM-001');
  const [apiUrl, setApiUrl] = useState('');
  const [mode, setMode] = useState<'sandbox' | 'live'>('live');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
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
      const res = await fetch(`/api/payat/diagnostics?mode=${targetMode}`, { headers });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setDiagnostics(data);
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
          resolvedMode = data?.mode === 'sandbox' ? 'sandbox' : 'live';
          setMode(resolvedMode);
        }
        await loadDiagnostics(resolvedMode);
      } catch {
        if (!active) return;
        setErrorMsg('Failed to load Pay@ Gateway settings.');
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

    const trimmedApiUrl = apiUrl.trim();
    if (trimmedApiUrl && isPayAtGoUrl(trimmedApiUrl)) {
      setSaving(false);
      setErrorMsg('Pay@Go URLs (payat.io/qr) are not supported. Leave blank to use Pay@ E-Pay official servers.');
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
          checkoutUrl: '',
          mode,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      setTerminalId(cleanTerminalId);
      setSuccessMsg('Pay@ E-Pay Gateway settings saved successfully!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save Pay@ Gateway settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestNetworks = async () => {
    setTestingNetworks(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await loadDiagnostics(mode);
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/payat/networks?mode=${mode}`, { headers });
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
      const res = await fetch('/api/payat/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
      if (!res.ok || !data?.success || !data?.paymentUrl) {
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

  const webhookUrl =
    typeof window !== 'undefined' && /^https?:\/\//i.test(window.location.origin)
      ? `${window.location.origin}/api/payat-webhook`
      : '/api/payat-webhook';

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
                  <span className="text-gray-400">Webhook URL:</span>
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

                {diagnostics.envStatus && (
                  <div className="pt-1.5 border-t border-white/10 flex flex-wrap gap-1.5 text-[10px]">
                    <span
                      className={`px-2 py-0.5 rounded font-mono ${
                        diagnostics.envStatus.hasMerchantId
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      MERCHANT_ID: {diagnostics.envStatus.hasMerchantId ? diagnostics.envStatus.merchantId : 'Missing'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono ${
                        diagnostics.envStatus.hasClientId
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      CLIENT_ID: {diagnostics.envStatus.hasClientId ? 'Set' : `Fallback (${diagnostics.envStatus.effectiveClientId || 'none'})`}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono ${
                        diagnostics.envStatus.hasSecret
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      SECRET: {diagnostics.envStatus.hasSecret ? 'Set' : 'Missing'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono ${
                        diagnostics.envStatus.hasWebhookSecret
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      WEBHOOK_SECRET: {diagnostics.envStatus.hasWebhookSecret ? 'Set' : 'Unset'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Merchant & Gateway Endpoint Inputs */}
          <div className="bg-[#161616] border border-white/10 rounded-2xl p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-black text-[#FACC15] uppercase tracking-wider">
              <KeyRound className="w-4 h-4" />
              <span>Pay@ E-Pay Terminal &amp; API Settings</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Pay@ Merchant ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 951424"
                  value={merchantId}
                  onChange={(e) => setMerchantId(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Pay@ Terminal ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="TERM-001"
                  value={terminalId}
                  onChange={(e) => setTerminalId(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                Custom Pay@ E-Pay Base URL (Optional Override)
              </label>
              <div className="relative">
                <input
                  type="url"
                  placeholder="https://e-api.payat-labs.io"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl pl-3 pr-10 py-2.5 text-xs text-white outline-none font-mono"
                />
                <LinkIcon className="absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              <p className="text-[10px] text-gray-400 mt-1">
                Leave blank to automatically use <code className="text-[#FACC15]">https://e-api.payat-labs.io</code> (Live) or <code className="text-[#FACC15]">https://e-api.staging-payat-labs.io</code> (Staging).
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex items-start gap-2.5 text-[11px] text-gray-300">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-white">OAuth 2.0 Credentials &amp; Webhook Secret Stay Server-Side</div>
                <p className="text-gray-400 leading-relaxed">
                  Your server exchanges <code className="text-[#FACC15]">PAYAT_CLIENT_ID</code> + <code className="text-[#FACC15]">PAYAT_CLIENT_SECRET</code> (or <code className="text-[#FACC15]">PAYAT_SECRET_KEY</code>) via <code className="text-[#FACC15]">/oauth/v1/token</code>, creates links at <code className="text-[#FACC15]">/epay-api/payment-links</code>, and verifies <code className="text-[#FACC15]">X-Timestamp</code> / <code className="text-[#FACC15]">X-Signature</code> callbacks at <code className="text-[#FACC15]">/api/payat-webhook</code> using <code className="text-[#FACC15]">PAYAT_WEBHOOK_SECRET</code>.
                </p>
              </div>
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

              {testCheckoutLink && /^https:\/\//i.test(testCheckoutLink) && (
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
