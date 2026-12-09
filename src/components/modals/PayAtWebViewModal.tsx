import React, { useEffect, useState } from 'react';
import {
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
  db,
  supabase,
  isFirestoreQuotaError,
  isFirestoreQuotaExceeded,
  markFirestoreQuotaExceeded,
} from '../../supabase';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Lock,
  RefreshCw,
  ShieldCheck,
  CreditCard,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isUserVerifiedAdminSession } from '../../utils/legacyCleanup';
import { resolveApiUrl, shouldUseHostedPayAtModal, isSafeHttpsPaymentUrl } from '../../utils/apiHelper';

export interface PayAtWebViewModalProps {
  isOpen: boolean;
  orderDocId: string;
  orderNumber: string;
  totalRands: number;
  paymentUrl: string;
  eventTitle?: string;
  ticketTier?: string;
  attendeeName?: string;
  paymentKey?: string;
  sessionId?: string;
  accountNumber?: string;
  expiresAt?: string;
  mode?: 'sandbox' | 'live';
  orderType?: 'ticket' | 'store_order' | 'food_preorder' | 'food_reservation' | 'wallet_topup';
  successHeading?: string;
  successActionLabel?: string;
  onPaymentSuccess?: () => void | Promise<void>;
  onViewTicket?: () => void;
  onClose: () => void;
}

export const PayAtWebViewModal: React.FC<PayAtWebViewModalProps> = ({
  isOpen,
  orderDocId,
  orderNumber,
  totalRands,
  paymentUrl,
  eventTitle,
  ticketTier,
  attendeeName,
  paymentKey,
  sessionId,
  accountNumber,
  expiresAt,
  mode,
  orderType = 'ticket',
  successHeading,
  successActionLabel,
  onPaymentSuccess,
  onViewTicket,
  onClose,
}) => {
  const { currentUser, updateTicketPaymentStatus } = useApp();
  const isVerifiedAdmin = isUserVerifiedAdminSession(currentUser);

  const [copied, setCopied] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const approvedTriggeredRef = React.useRef(false);

  // Real-time Supabase listener on ticket row (for ticket purchases)
  useEffect(() => {
    if (!isOpen || !orderDocId || orderType !== 'ticket') return;
    const unsub = onSnapshot(
      doc(db, 'tickets', orderDocId),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const pStatus = String(data?.paymentStatus || '').toUpperCase();
          if (pStatus === 'PAID' || pStatus === 'VERIFIED') {
            setIsApproved(true);
            if (onPaymentSuccess && !approvedTriggeredRef.current) {
              approvedTriggeredRef.current = true;
              void onPaymentSuccess();
            }
          }
        }
      },
      (err) => {
        if (isFirestoreQuotaError(err)) markFirestoreQuotaExceeded();
        console.warn('Pay@ Gateway ticket listener warning:', err);
      }
    );
    return () => unsub();
  }, [isOpen, orderDocId, orderType, onPaymentSuccess]);

  // Gentle 8s auto-poll per E-Pay OpenAPI spec recommendations while modal is open and unfinalized
  useEffect(() => {
    if (!isOpen || isApproved || !(paymentKey || sessionId)) return;
    const timer = setInterval(() => {
      void fetch(resolveApiUrl('/api/payat/verify-payment'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentKey: paymentKey || sessionId,
          reference: orderNumber,
          sessionId: paymentKey || sessionId,
          ticketId: orderType === 'ticket' ? orderDocId : undefined,
          mode,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then(async (verifyData) => {
          if (!verifyData) return;
          if (verifyData.verified) {
            if (orderDocId && orderType === 'ticket') {
              await updateTicketPaymentStatus(
                orderDocId,
                'PAID',
                `Pay@ E-Pay Verified (${verifyData.transactionId || orderNumber})`
              );
            }
            setIsApproved(true);
            if (onPaymentSuccess && !approvedTriggeredRef.current) {
              approvedTriggeredRef.current = true;
              await onPaymentSuccess();
            }
          } else if (verifyData.failed) {
            const failDetail =
              verifyData?.lastFailedResult?.networkErrorMessage ||
              verifyData?.lastFailedResult?.errorCode ||
              `Payment link status: ${verifyData.status}`;
            setStatusMessage(failDetail);
          }
        })
        .catch(() => {});
    }, 8000);
    return () => clearInterval(timer);
  }, [isOpen, isApproved, paymentKey, sessionId, orderNumber, orderDocId, orderType, mode, onPaymentSuccess, updateTicketPaymentStatus]);

  // Instant re-check when returning to the APK or browser tab after paying in external browser
  useEffect(() => {
    if (!isOpen || isApproved || !(paymentKey || sessionId)) return;
    const triggerCheck = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void fetch(resolveApiUrl('/api/payat/verify-payment'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentKey: paymentKey || sessionId,
          reference: orderNumber,
          sessionId: paymentKey || sessionId,
          ticketId: orderType === 'ticket' ? orderDocId : undefined,
          mode,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then(async (verifyData) => {
          if (!verifyData?.verified) return;
          if (orderDocId && orderType === 'ticket') {
            await updateTicketPaymentStatus(
              orderDocId,
              'PAID',
              `Pay@ E-Pay Verified (${verifyData.transactionId || orderNumber})`
            );
          }
          setIsApproved(true);
          if (onPaymentSuccess && !approvedTriggeredRef.current) {
            approvedTriggeredRef.current = true;
            await onPaymentSuccess();
          }
        })
        .catch(() => {});
    };
    window.addEventListener('focus', triggerCheck);
    document.addEventListener('visibilitychange', triggerCheck);
    return () => {
      window.removeEventListener('focus', triggerCheck);
      document.removeEventListener('visibilitychange', triggerCheck);
    };
  }, [isOpen, isApproved, paymentKey, sessionId, orderNumber, orderDocId, orderType, mode, onPaymentSuccess, updateTicketPaymentStatus]);

  if (!isOpen) return null;

  const formattedRands = `R${totalRands % 1 === 0 ? totalRands.toFixed(0) : totalRands.toFixed(2)}`;

  const handleCopyOrder = () => {
    navigator.clipboard?.writeText(orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const safePaymentUrl = isSafeHttpsPaymentUrl(paymentUrl) ? paymentUrl : '';

  const handleContinueToGateway = () => {
    if (!safePaymentUrl || typeof window === 'undefined') return;
    window.location.assign(safePaymentUrl);
  };

  const handleCheckStatus = async () => {
    setCheckingStatus(true);
    setStatusMessage('Checking Pay@ E-Pay payment status...');
    try {
      const verifyRes = await fetch(resolveApiUrl('/api/payat/verify-payment'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentKey: paymentKey || sessionId,
          reference: orderNumber,
          sessionId: paymentKey || sessionId,
          ticketId: orderType === 'ticket' ? orderDocId : undefined,
          mode,
        }),
      }).catch(() => null);

      if (verifyRes && verifyRes.ok) {
        const verifyData = await verifyRes.json().catch(() => ({}));
        if (verifyData?.verified) {
          if (orderDocId && orderType === 'ticket') {
            await updateTicketPaymentStatus(
              orderDocId,
              'PAID',
              `Pay@ E-Pay Verified (${verifyData.transactionId || orderNumber})`
            );
          }
          setIsApproved(true);
          if (onPaymentSuccess && !approvedTriggeredRef.current) {
            approvedTriggeredRef.current = true;
            await onPaymentSuccess();
          }
          return;
        }

        if (verifyData?.failed) {
          const failDetail =
            verifyData?.lastFailedResult?.networkErrorMessage ||
            verifyData?.lastFailedResult?.errorCode ||
            `Payment link status: ${verifyData.status}`;
          setStatusMessage(failDetail);
          return;
        }

        if (verifyData?.lastFailedResult) {
          const retryMsg =
            verifyData.lastFailedResult.networkErrorMessage ||
            verifyData.lastFailedResult.errorCode ||
            'Last payment attempt failed';
          setStatusMessage(`${retryMsg}. You can retry on the Pay@ E-Pay payment link.`);
          return;
        }
      }

      if (orderDocId && orderType === 'ticket' && !isFirestoreQuotaExceeded()) {
        const snap = await getDoc(doc(db, 'tickets', orderDocId));
        if (snap.exists()) {
          const pStatus = String(snap.data()?.paymentStatus || '').toUpperCase();
          if (pStatus === 'PAID' || pStatus === 'VERIFIED') {
            setIsApproved(true);
            if (onPaymentSuccess && !approvedTriggeredRef.current) {
              approvedTriggeredRef.current = true;
              await onPaymentSuccess();
            }
            return;
          }
        }
      }
      setStatusMessage('Waiting for Pay@ E-Pay confirmation. Complete payment on the Pay@ checkout link.');
    } catch {
      setStatusMessage('Waiting for Pay@ E-Pay confirmation.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleCancelPaymentLink = async () => {
    const activeKey = paymentKey || sessionId;
    if (!activeKey) {
      onClose();
      return;
    }
    setCancelling(true);
    setStatusMessage('Cancelling payment link...');
    try {
      let authHeader: Record<string, string> = {};
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session?.access_token) {
          authHeader = { Authorization: `Bearer ${sessionData.session.access_token}` };
        }
      } catch {}

      const res = await fetch(resolveApiUrl('/api/payat/cancel-payment'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader },
        body: JSON.stringify({ paymentKey: activeKey, mode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMessage(data?.error || 'Payment link cannot be cancelled right now.');
        return;
      }
      if (orderDocId && orderType === 'ticket' && !isFirestoreQuotaExceeded()) {
        await updateDoc(doc(db, 'tickets', orderDocId), {
          paymentStatus: 'CANCELLED',
        }).catch(() => {});
      }
      onClose();
    } catch (err: any) {
      setStatusMessage(err?.message || 'Failed to cancel payment link.');
    } finally {
      setCancelling(false);
    }
  };

  if (isApproved) {
    return (
      <div className="fixed inset-0 z-[70] bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[#161616] border border-emerald-500/50 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <CheckCircle2 className="w-11 h-11" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>Pay@ Gateway Confirmed</span>
            </div>
            <h2 className="text-2xl font-black text-white">
              {successHeading ||
                (orderType === 'ticket'
                  ? 'Ticket Issued!'
                  : orderType === 'wallet_topup'
                  ? 'Wallet Topped Up!'
                  : 'Order Confirmed!')}
            </h2>
            <p className="text-xs text-gray-300">
              Payment of <strong className="text-white">{formattedRands}</strong> via Pay@ Gateway was verified.
            </p>
          </div>

          <div className="bg-black/60 border border-white/10 rounded-2xl p-3 text-left space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400">
                {orderType === 'ticket' ? 'Ticket Reference' : 'Reference'}
              </span>
              <span className="text-white font-mono font-bold">{orderNumber}</span>
            </div>
            {eventTitle && (
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-400">
                  {orderType === 'ticket' ? 'Event' : 'Details'}
                </span>
                <span className="text-white font-bold truncate max-w-[180px]">{eventTitle}</span>
              </div>
            )}
            {ticketTier && (
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-400">
                  {orderType === 'ticket' ? 'Tier' : 'Summary'}
                </span>
                <span className="text-[#FACC15] font-bold">{ticketTier}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (onViewTicket) {
                onViewTicket();
              } else {
                onClose();
              }
            }}
            className="w-full min-h-[50px] bg-emerald-500 hover:bg-emerald-400 text-black font-black text-sm rounded-2xl transition cursor-pointer shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
          >
            <span>
              {successActionLabel ||
                (orderType === 'ticket'
                  ? 'Show My Ticket Pass'
                  : orderType === 'wallet_topup'
                  ? 'View Wallet'
                  : 'View Order Pass')}
            </span>
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] bg-[#0A0A0A] flex flex-col">
      <div className="bg-[#141414] border-b border-white/10 px-3 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#FACC15]" />
          <span>Back</span>
        </button>

        <div className="min-w-0 flex-1 text-center">
          <div className="text-xs font-black text-[#FACC15] truncate flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Pay@ Gateway Checkout</span>
          </div>
          <div className="text-[10px] text-gray-400 truncate">
            Ref: {orderNumber}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyOrder}
          className="min-h-[36px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[10px] font-bold text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#FACC15]" />}
          <span>{copied ? 'Copied' : 'Ref'}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 max-w-sm w-full mx-auto space-y-4">
        <div className="bg-[#161616] border border-[#FACC15]/40 rounded-3xl p-5 text-center space-y-2 shadow-xl">
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Checkout Session Ready
          </div>
          <div className="text-3xl font-black text-[#FACC15] font-mono">
            {formattedRands}
          </div>
          {eventTitle && (
            <div className="text-xs font-bold text-gray-300">
              {eventTitle} {ticketTier ? `• ${ticketTier}` : ''}
              {attendeeName ? ` • ${attendeeName}` : ''}
            </div>
          )}
          <div className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-semibold pt-1">
            <Lock className="w-3 h-3" />
            <span>Card • Capitec Pay • EFT • QR • Pay@ E-Pay</span>
          </div>
          {accountNumber && (
            <div className="text-[10px] text-gray-400 font-mono">
              Pay@ Ref: <span className="text-white">{accountNumber}</span>
            </div>
          )}
          {expiresAt && (
            <div className="text-[10px] text-gray-400">
              Expires: {new Date(expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          )}
        </div>

        {statusMessage && (
          <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-bold flex items-center gap-2">
            <Clock className="w-4 h-4 shrink-0 text-amber-300" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="bg-[#161616] border border-white/10 rounded-3xl p-5 space-y-4 text-center shadow-xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FACC15]/15 border border-[#FACC15]/40 flex items-center justify-center text-[#FACC15]">
            <CreditCard className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-black text-white">Complete Payment on Pay@ E-Pay</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Your one-time payment link for <strong className="text-white">{formattedRands}</strong> (Ref:{' '}
              <span className="font-mono text-[#FACC15]">{orderNumber}</span>) is ready.
            </p>
          </div>

          {safePaymentUrl && (
            shouldUseHostedPayAtModal() ? (
              <a
                href={safePaymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[52px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition shadow-xl shadow-yellow-400/20 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 stroke-[2.5]" />
                <span>Proceed to Pay@ Gateway ({formattedRands})</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleContinueToGateway}
                className="w-full min-h-[52px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition shadow-xl shadow-yellow-400/20 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 stroke-[2.5]" />
                <span>Proceed to Pay@ Gateway ({formattedRands})</span>
              </button>
            )
          )}
        </div>

        <div className="space-y-2 pb-6">
          <button
            type="button"
            disabled={checkingStatus}
            onClick={handleCheckStatus}
            className="w-full min-h-[46px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#FACC15] ${checkingStatus ? 'animate-spin' : ''}`} />
            <span>{checkingStatus ? 'Verifying Payment...' : 'Check Payment Status'}</span>
          </button>

          {(paymentKey || sessionId) && (
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancelPaymentLink}
              className="w-full min-h-[42px] bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 font-bold text-xs rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <span>{cancelling ? 'Cancelling Link...' : 'Cancel Payment Link'}</span>
            </button>
          )}

          {isVerifiedAdmin && (
            <button
              type="button"
              onClick={async () => {
                if (orderDocId && orderType === 'ticket') {
                  await updateDoc(doc(db, 'tickets', orderDocId), {
                    paymentStatus: 'PAID',
                    status: 'valid',
                  });
                  await updateTicketPaymentStatus(
                    orderDocId,
                    'PAID',
                    `Admin Manual Verification (${orderNumber})`
                  );
                }
                setIsApproved(true);
                if (onPaymentSuccess && !approvedTriggeredRef.current) {
                  approvedTriggeredRef.current = true;
                  await onPaymentSuccess();
                }
              }}
              className="w-full min-h-[42px] bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-bold text-xs rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
              <span>Admin: Manually Approve Payment</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PayAtWebViewModal;
