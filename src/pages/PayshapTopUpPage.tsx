import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Wallet, CreditCard, ExternalLink, ShieldCheck } from 'lucide-react';
import { PayAtWebViewModal } from '../components/modals/PayAtWebViewModal';
import { doc, getDoc, db } from '../supabase';

export const PayshapTopUpPage: React.FC = () => {
  const { currentWalletBalance, currentUser, navigateTo } = useApp();
  const [topUpAmount, setTopUpAmount] = useState<string>('100');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [payAtResult, setPayAtResult] = useState<{
    orderDocId: string;
    orderNumber: string;
    totalRands: number;
    paymentUrl: string;
  } | null>(null);

  const handlePayAtTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amt = parseFloat(topUpAmount);
    if (isNaN(amt) || amt < 5) {
      setError('Minimum wallet top-up amount via Pay@ Gateway is R5.00');
      return;
    }

    setLoading(true);
    try {
      let targetApiUrl = '';
      try {
        const snap = await getDoc(doc(db, 'app_settings', 'payat_public'));
        if (snap.exists() && snap.data()?.apiUrl) {
          targetApiUrl = String(snap.data().apiUrl).trim();
        }
      } catch {}

      const cleanPhone = currentUser.phone || '0821234567';
      const cleanName = currentUser.fullName || currentUser.name || 'Wallet User';

      const res = await fetch('/api/payat/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amt,
          customerName: cleanName,
          customerPhone: cleanPhone,
          apiUrl: targetApiUrl,
          itemDescription: `Wristband Wallet Top-Up R${amt.toFixed(2)}`,
          returnUrl: `${window.location.origin}/checkout/success?type=wallet_topup`,
          cancelUrl: `${window.location.origin}/checkout/failed`,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.paymentUrl) {
        throw new Error(data?.error || `Pay@ E-Pay server returned HTTP ${res.status}`);
      }

      setPayAtResult({
        orderDocId: data.orderId || `topup_${Date.now()}`,
        orderNumber: data.orderNumber || `TP-${Math.floor(100000 + Math.random() * 900000)}`,
        totalRands: amt,
        paymentUrl: data.paymentUrl,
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
          orderDocId={payAtResult.orderDocId}
          orderNumber={payAtResult.orderNumber}
          totalRands={payAtResult.totalRands}
          paymentUrl={payAtResult.paymentUrl}
          onPaymentSuccess={() => {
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
            {[50, 100, 250, 500].map((amt) => (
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
              min="5"
              step="1"
              value={topUpAmount}
              onChange={(e) => setTopUpAmount(e.target.value)}
              placeholder="100"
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
          disabled={loading || parseFloat(topUpAmount) < 5}
          className="w-full min-h-[44px] bg-[#FACC15] hover:bg-yellow-400 active:scale-98 text-black font-black text-xs py-3 rounded-xl transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <CreditCard className="w-4 h-4 stroke-[2.5]" />
          <span>
            {loading ? 'Connecting to Pay@ E-Pay...' : `Pay R${parseFloat(topUpAmount) || 0} via Pay@ Gateway`}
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
