import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Wallet, CreditCard, ExternalLink, ShieldCheck } from 'lucide-react';
import { PayAtWebViewModal } from '../components/modals/PayAtWebViewModal';
import { doc, getDoc, db } from '../supabase';
import { safeApiFetch, isSafeHttpsPaymentUrl } from '../utils/apiHelper';

export const PayshapTopUpPage: React.FC = () => {
  const { currentWalletBalance, currentUser, topUpWallet, navigateTo } = useApp();
  const [topUpAmount, setTopUpAmount] = useState<string>('1');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [payAtResult, setPayAtResult] = useState<{
    orderDocId: string;
    orderNumber: string;
    totalRands: number;
    paymentUrl: string;
    paymentKey?: string;
    sessionId?: string;
    attachToken?: string;
    accountNumber?: string;
    expiresAt?: string;
    mode?: 'sandbox' | 'live';
  } | null>(null);
  const topUpFinalizedRef = useRef<boolean>(false);

  const handlePayAtTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amt = parseFloat(topUpAmount);
    if (isNaN(amt) || amt < 0.01) {
      setError('Minimum wallet top-up amount via Pay@ Gateway is R0.01');
      return;
    }

    setLoading(true);
    try {
      let targetApiUrl = '';
      let savedMerchantId = '';
      let savedTerminalId = 'TERM-001';
      let savedMode: 'sandbox' | 'live' | undefined;
      try {
        const snap = await getDoc(doc(db, 'app_settings', 'payat_public'));
        if (snap.exists()) {
          const sData = snap.data() || {};
          if (sData?.apiUrl) targetApiUrl = String(sData.apiUrl).trim();
          if (sData?.merchantId) savedMerchantId = String(sData.merchantId).trim();
          if (sData?.terminalId) savedTerminalId = String(sData.terminalId).trim();
          if (sData?.mode === 'sandbox' || sData?.mode === 'live') savedMode = sData.mode;
        }
      } catch {}

      const cleanPhone = currentUser.phone || '0821234567';
      const cleanName = currentUser.fullName || currentUser.name || 'Wallet User';
      const orderNumber = `TOPUP-${Date.now().toString(36).toUpperCase()}`;
      const originBase =
        typeof window !== 'undefined' &&
        window.location?.origin &&
        /^https:\/\/.+/i.test(window.location.origin)
          ? window.location.origin
          : '';
      const amountInCents = Math.round(amt * 100);
      const successUrl = originBase
        ? `${originBase}/checkout/success?type=wallet_topup&ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}`
        : undefined;
      const failureUrl = originBase
        ? `${originBase}/checkout/failed?type=wallet_topup&ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}`
        : undefined;

      const res = await safeApiFetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amt,
          amountInRands: amt,
          userId: currentUser?.id && currentUser.id !== 'guest_user' ? currentUser.id : undefined,
          orderId: orderNumber,
          orderNumber,
          description: `Wristband Wallet Top-Up R${amt.toFixed(2)}`,
          customerId: currentUser?.id && currentUser.id !== 'guest_user' ? currentUser.id : undefined,
          customerName: cleanName,
          customerPhone: cleanPhone,
          customerEmail: currentUser?.email || undefined,
          merchantId: savedMerchantId || undefined,
          terminalId: savedTerminalId,
          apiUrl: targetApiUrl || undefined,
          mode: savedMode,
          successUrl,
          failureUrl,
          cancelUrl: failureUrl ? `${failureUrl}&cancelled=1` : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      const checkoutUrl = String(data?.checkout_url || data?.paymentUrl || '');
      if (!res.ok || !data.success || !isSafeHttpsPaymentUrl(checkoutUrl)) {
        throw new Error(data?.error || `Pay@ E-Pay server returned HTTP ${res.status}`);
      }

      const paymentKey = String(data.paymentKey || data.sessionId || '');
      const resolvedRef = String(data.merchantReference || data.reference || orderNumber);
      const resolvedMode: 'sandbox' | 'live' = data.environment === 'staging' ? 'sandbox' : 'live';

      try {
        localStorage.setItem(
          'ub_pending_payat_order',
          JSON.stringify({
            orderType: 'wallet_topup',
            orderDocId: resolvedRef,
            orderNumber: resolvedRef,
            paymentKey,
            sessionId: paymentKey,
            accountNumber: data.accountNumber,
            expiresAt: data.expiresAt,
            totalRands: amt,
            mode: resolvedMode,
            paymentUrl: checkoutUrl,
            attendeeName: cleanName,
            timestamp: Date.now(),
          })
        );
      } catch {}

      topUpFinalizedRef.current = false;
      setPayAtResult({
        orderDocId: resolvedRef,
        orderNumber: resolvedRef,
        totalRands: amt,
        paymentUrl: checkoutUrl,
        paymentKey,
        sessionId: paymentKey,
        attachToken: data.attachToken,
        accountNumber: data.accountNumber,
        expiresAt: data.expiresAt,
        mode: resolvedMode,
      });
    } catch (err: any) {
      setError(err?.message || 'Failed to initialize Pay@ E-Pay top-up session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4 text-white">
      {payAtResult && (
        <PayAtWebViewModal
          isOpen={true}
          orderType="wallet_topup"
          orderDocId={payAtResult.orderDocId}
          orderNumber={payAtResult.orderNumber}
          totalRands={payAtResult.totalRands}
          paymentUrl={payAtResult.paymentUrl}
          paymentKey={payAtResult.paymentKey}
          sessionId={payAtResult.sessionId}
          attachToken={payAtResult.attachToken}
          accountNumber={payAtResult.accountNumber}
          expiresAt={payAtResult.expiresAt}
          mode={payAtResult.mode}
          eventTitle="Wristband Wallet Top-Up"
          ticketTier={`R${payAtResult.totalRands.toFixed(2)} Credit`}
          successHeading="Wallet Topped Up!"
          successActionLabel="View Wallet"
          onPaymentSuccess={async () => {
            if (topUpFinalizedRef.current) return;
            topUpFinalizedRef.current = true;
            await topUpWallet(payAtResult.totalRands, `Pay@ Gateway (${payAtResult.orderNumber})`);
            try {
              localStorage.removeItem('ub_pending_payat_order');
            } catch {}
          }}
          onViewTicket={() => {
            setPayAtResult(null);
            navigateTo('/wallet');
          }}
          onClose={() => setPayAtResult(null)}
        />
      )}

      {/* Top Bar */}
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#FACC15]" />
          <span>Back</span>
        </button>

        <span className="text-xs font-bold text-[#FACC15] tracking-wide">
          Wallet Top-Up via Pay@
        </span>
      </div>

      {/* Current Wallet Balance Summary */}
      <div className="bg-[#1A1A1A] border border-[#FACC15]/40 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
            Current Wallet Balance
          </span>
          <span className="text-2xl font-black text-[#FACC15] tabular-nums">
            R{(Number(currentWalletBalance) || 0).toFixed(2)}
          </span>
        </div>
        <div className="w-11 h-11 rounded-xl bg-[#FACC15]/10 border border-[#FACC15]/30 flex items-center justify-center shrink-0">
          <Wallet className="w-5 h-5 text-[#FACC15]" />
        </div>
      </div>

      {/* Pay@ E-Pay Top-Up Form */}
      <form onSubmit={handlePayAtTopUp} className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h2 className="text-sm font-black text-white uppercase tracking-wider">
              Pay@ E-Pay Gateway Top-Up
            </h2>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Secure Card, EFT, or QR payment processed via Pay@ E-Pay
            </p>
          </div>
          <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-300 block mb-1.5">
            Select Top-Up Amount (ZAR)
          </label>
          <div className="grid grid-cols-4 gap-2 mb-2">
            {[1, 2, 5, 10].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setTopUpAmount(String(amt))}
                className={`py-2.5 rounded-xl text-xs font-black transition border cursor-pointer ${
                  topUpAmount === String(amt)
                    ? 'bg-[#FACC15] text-black border-[#FACC15]'
                    : 'bg-black/40 text-gray-300 border-white/10 hover:bg-white/5'
                }`}
              >
                R{amt}
              </button>
            ))}
          </div>

          <div className="relative">
            <span className="absolute left-3.5 top-3 text-xs font-bold text-gray-400">R</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={topUpAmount}
              onChange={(e) => setTopUpAmount(e.target.value)}
              placeholder="1"
              className="w-full bg-black/60 border border-white/20 rounded-xl pl-8 pr-3 py-2.5 text-xs font-black text-white focus:outline-none focus:border-[#FACC15]"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-950/80 border border-red-500/30 rounded-xl text-red-200 text-xs font-medium">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || isNaN(parseFloat(topUpAmount)) || parseFloat(topUpAmount) < 0.01}
          className="w-full min-h-[44px] bg-[#FACC15] hover:bg-yellow-400 active:scale-98 text-black font-black text-xs py-3 rounded-xl transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <CreditCard className="w-4 h-4 stroke-[2.5]" />
          <span>
            {loading ? 'Creating secure payment...' : `Pay R${(parseFloat(topUpAmount) || 0).toFixed(2)} via Pay@ Gateway`}
          </span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>

        <p className="text-[10px] text-gray-400 text-center leading-relaxed">
          🔒 Encrypted checkout session hosted securely on Pay@ E-Pay servers. Funds credit instantly to your Wristband Wallet upon approval.
        </p>
      </form>
    </div>
  );
};

export default PayshapTopUpPage;
