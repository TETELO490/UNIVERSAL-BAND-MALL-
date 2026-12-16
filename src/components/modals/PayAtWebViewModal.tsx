import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Lock,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { safeApiFetch, isSafeHttpsPaymentUrl } from '../../utils/apiHelper';

export const PAYAT_BROADCAST_CHANNEL = 'ub_payat_channel';
export const PAYAT_ACTIVE_MODAL_KEY = 'ub_payat_modal_active';
export const PAYAT_RETURN_SIGNAL_KEY = 'ub_payat_return_signal';

export interface PayAtPaidItemSummary {
  name: string;
  quantity?: number;
  price?: number;
  details?: string;
}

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
  attachToken?: string;
  accountNumber?: string;
  expiresAt?: string;
  mode?: 'sandbox' | 'live';
  orderType?: 'ticket' | 'store_order' | 'food_preorder' | 'food_reservation' | 'wallet_topup';
  paidItems?: PayAtPaidItemSummary[];
  collectionCode?: string;
  successHeading?: string;
  successActionLabel?: string;
  onPaymentSuccess?: () =>
    | void
    | { collectionCode?: string; orderNumber?: string; deliveryPin?: string }
    | Promise<void | { collectionCode?: string; orderNumber?: string; deliveryPin?: string }>;
  onViewTicket?: () => void;
  onClose: () => void;
}

type CheckoutViewState = 'checkout' | 'verifying' | 'pending_confirm' | 'success' | 'cancelled';

function detectReturnIntent(rawUrl: string): 'success' | 'cancel' | null {
  const lower = String(rawUrl || '').toLowerCase();
  if (!lower) return null;
  if (
    lower.includes('payment-success') ||
    lower.includes('success=true') ||
    lower.includes('/checkout/success')
  ) {
    return 'success';
  }
  if (
    lower.includes('payment-cancelled') ||
    lower.includes('cancel=true') ||
    lower.includes('/checkout/failed') ||
    lower.includes('/checkout/cancelled')
  ) {
    return 'cancel';
  }
  return null;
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
  attachToken,
  mode,
  orderType = 'ticket',
  paidItems,
  collectionCode,
  successHeading,
  successActionLabel,
  onPaymentSuccess,
  onViewTicket,
  onClose,
}) => {
  const { updateTicketPaymentStatus } = useApp();

  const [viewState, setViewState] = useState<CheckoutViewState>('checkout');
  const [overlayLaunched, setOverlayLaunched] = useState(false);
  const [showCancelPrompt, setShowCancelPrompt] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [verifiedTxId, setVerifiedTxId] = useState<string | null>(null);
  const [verifiedNetwork, setVerifiedNetwork] = useState<string | null>(null);
  const [confirmedMeta, setConfirmedMeta] = useState<{
    collectionCode?: string;
    orderNumber?: string;
    deliveryPin?: string;
  } | null>(null);

  const approvedTriggeredRef = useRef(false);
  const verifyingLockRef = useRef(false);
  const onPaymentSuccessRef = useRef(onPaymentSuccess);
  const updateTicketRef = useRef(updateTicketPaymentStatus);

  useEffect(() => {
    onPaymentSuccessRef.current = onPaymentSuccess;
  }, [onPaymentSuccess]);

  useEffect(() => {
    updateTicketRef.current = updateTicketPaymentStatus;
  }, [updateTicketPaymentStatus]);

  // Reset modal internal state cleanly when opened for a new payment URL/order
  useEffect(() => {
    if (!isOpen) return;
    setViewState('checkout');
    setOverlayLaunched(false);
    setShowCancelPrompt(false);
    setCancelling(false);
    setCheckingStatus(false);
    setStatusMessage(null);
    setVerifiedTxId(null);
    setVerifiedNetwork(null);
    setConfirmedMeta(null);
    approvedTriggeredRef.current = false;
    verifyingLockRef.current = false;
  }, [isOpen, paymentUrl, orderNumber]);

  // Mark active checkout modal in localStorage so return tab signals back instead of duplicating orders
  useEffect(() => {
    if (!isOpen || typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(
        PAYAT_ACTIVE_MODAL_KEY,
        JSON.stringify({
          orderNumber,
          orderDocId,
          orderType,
          ts: Date.now(),
        })
      );
    } catch {}
    return () => {
      try {
        localStorage.removeItem(PAYAT_ACTIVE_MODAL_KEY);
      } catch {}
    };
  }, [isOpen, orderNumber, orderDocId, orderType]);

  // Lock background page scroll on desktop & mobile (Android/iPhone) while modal is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  const activeKey = paymentKey || sessionId || '';
  const safePaymentUrl = isSafeHttpsPaymentUrl(paymentUrl) ? paymentUrl : '';
  const formattedRands = `R${totalRands % 1 === 0 ? totalRands.toFixed(0) : totalRands.toFixed(2)}`;

  const finalizePaidSuccess = useCallback(
    async (txId?: string, network?: string) => {
      if (txId) setVerifiedTxId(txId);
      if (network) setVerifiedNetwork(network);

      if (orderDocId && orderType === 'ticket') {
        await updateTicketRef.current(
          orderDocId,
          'PAID',
          `Pay@ Verified (${txId || orderNumber})`
        ).catch(() => {});
      }

      if (onPaymentSuccessRef.current && !approvedTriggeredRef.current) {
        approvedTriggeredRef.current = true;
        const result = await onPaymentSuccessRef.current();
        if (result && typeof result === 'object') {
          setConfirmedMeta(result);
        }
      }

      try {
        localStorage.removeItem('ub_pending_payat_order');
        localStorage.removeItem(PAYAT_ACTIVE_MODAL_KEY);
      } catch {}

      setShowCancelPrompt(false);
      setViewState('success');
    },
    [orderDocId, orderNumber, orderType]
  );

  const queryBackendPaymentStatus = useCallback(async () => {
    const params = new URLSearchParams();
    params.set('orderId', orderNumber || orderDocId || activeKey);
    if (activeKey) params.set('paymentKey', activeKey);
    if (orderNumber) params.set('reference', orderNumber);
    if (orderType === 'ticket' && orderDocId) params.set('ticketId', orderDocId);
    if (mode) params.set('mode', mode);

    const res = await safeApiFetch(`/api/check-payment-status?${params.toString()}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json().catch(() => null);
  }, [orderNumber, orderDocId, activeKey, orderType, mode]);

  const verifyWithBackendAfterReturn = useCallback(
    async (intent: 'success' | 'cancel' | 'manual', showBlockingSpinner = true) => {
      if (verifyingLockRef.current) return;
      verifyingLockRef.current = true;
      setShowCancelPrompt(false);
      setCheckingStatus(true);
      if (showBlockingSpinner) {
        setViewState('verifying');
        setStatusMessage(
          intent === 'cancel'
            ? 'Checking final payment status...'
            : 'Confirming payment status with server...'
        );
      }

      try {
        const maxAttempts = intent === 'success' ? 3 : 1;
        let lastData: any = null;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          lastData = await queryBackendPaymentStatus().catch(() => null);
          const statusStr = String(lastData?.status || '').toUpperCase();
          const isPaid = statusStr === 'PAID' || lastData?.paid === true || lastData?.verified === true;

          if (isPaid) {
            await finalizePaidSuccess(
              lastData?.transactionId || undefined,
              lastData?.networkName || undefined
            );
            return;
          }

          if (['CANCELLED', 'FAILED', 'EXPIRED'].includes(statusStr)) {
            break;
          }

          if (attempt < maxAttempts - 1) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
          }
        }

        // Extra check for ticket row in Supabase in case webhook updated DB directly
        if (orderDocId && orderType === 'ticket' && !isFirestoreQuotaExceeded()) {
          try {
            const snap = await getDoc(doc(db, 'tickets', orderDocId));
            if (snap.exists()) {
              const pStatus = String(snap.data()?.paymentStatus || '').toUpperCase();
              if (pStatus === 'PAID' || pStatus === 'VERIFIED') {
                await finalizePaidSuccess(
                  snap.data()?.payatTransactionId || undefined,
                  undefined
                );
                return;
              }
            }
          } catch {}
        }

        const lastStatus = String(lastData?.status || '').toUpperCase();
        const detail =
          lastData?.lastFailedResult?.networkErrorMessage ||
          lastData?.lastFailedResult?.errorCode ||
          null;

        if (intent === 'cancel' || ['CANCELLED', 'FAILED', 'EXPIRED'].includes(lastStatus)) {
          if (orderDocId && orderType === 'ticket' && !isFirestoreQuotaExceeded()) {
            await updateDoc(doc(db, 'tickets', orderDocId), {
              paymentStatus: lastStatus === 'FAILED' ? 'PAYMENT_FAILED' : 'CANCELLED',
            }).catch(() => {});
          }
          setStatusMessage(detail || 'Payment Cancelled, try again');
          setViewState('cancelled');
          return;
        }

        if (showBlockingSpinner) {
          setStatusMessage(
            `Backend reported status ${lastStatus || 'PENDING'} (not yet PAID). Complete payment on Pay@ or tap Check Payment Status once finished.`
          );
          setViewState('pending_confirm');
        }
      } finally {
        setCheckingStatus(false);
        verifyingLockRef.current = false;
      }
    },
    [queryBackendPaymentStatus, finalizePaidSuccess, orderDocId, orderType]
  );

  // Real-time Supabase listener on ticket row (for ticket purchases)
  useEffect(() => {
    if (!isOpen || !orderDocId || orderType !== 'ticket' || viewState === 'success') return;
    const unsub = onSnapshot(
      doc(db, 'tickets', orderDocId),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const pStatus = String(data?.paymentStatus || '').toUpperCase();
          if (pStatus === 'PAID' || pStatus === 'VERIFIED') {
            void finalizePaidSuccess(data?.payatTransactionId || undefined, undefined);
          }
        }
      },
      (err) => {
        if (isFirestoreQuotaError(err)) markFirestoreQuotaExceeded();
      }
    );
    return () => unsub();
  }, [isOpen, orderDocId, orderType, viewState, finalizePaidSuccess]);

  // Listen for completion signal from the Pay@ return tab (BroadcastChannel + localStorage + postMessage)
  useEffect(() => {
    if (!isOpen || (viewState !== 'checkout' && viewState !== 'pending_confirm')) return;

    const handleSignal = (payload: any) => {
      if (!payload) return;
      const targetRef = String(payload?.orderNumber || payload?.ref || '');
      if (targetRef && orderNumber && targetRef !== orderNumber && targetRef !== orderDocId) {
        return;
      }
      const intent =
        payload?.intent === 'success' || payload?.intent === 'cancel'
          ? payload.intent
          : detectReturnIntent(String(payload?.url || ''));
      if (intent) {
        void verifyWithBackendAfterReturn(intent, true);
      }
    };

    let bc: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel(PAYAT_BROADCAST_CHANNEL);
        bc.onmessage = (ev) => {
          if (ev.data?.type === 'PAYAT_OVERLAY_RETURN') {
            handleSignal(ev.data);
          }
        };
      }
    } catch {}

    const handleStorage = (ev: StorageEvent) => {
      if (ev.key !== PAYAT_RETURN_SIGNAL_KEY || !ev.newValue) return;
      try {
        handleSignal(JSON.parse(ev.newValue));
      } catch {}
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'PAYAT_IFRAME_RETURN' || event.data?.type === 'PAYAT_OVERLAY_RETURN') {
        handleSignal(event.data);
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('message', handleMessage);
    return () => {
      try {
        bc?.close();
      } catch {}
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('message', handleMessage);
    };
  }, [isOpen, viewState, orderNumber, orderDocId, verifyWithBackendAfterReturn]);

  // Auto-check immediately when user returns to app focus/visibility after paying in overlay tab/sheet
  useEffect(() => {
    if (!isOpen || !overlayLaunched || (viewState !== 'checkout' && viewState !== 'pending_confirm')) return;

    const checkOnReturn = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void verifyWithBackendAfterReturn('manual', false);
    };

    window.addEventListener('focus', checkOnReturn);
    document.addEventListener('visibilitychange', checkOnReturn);
    return () => {
      window.removeEventListener('focus', checkOnReturn);
      document.removeEventListener('visibilitychange', checkOnReturn);
    };
  }, [isOpen, overlayLaunched, viewState, verifyWithBackendAfterReturn]);

  // Background GET /api/check-payment-status polling while waiting for Pay@ webhook
  useEffect(() => {
    if (!isOpen || (viewState !== 'checkout' && viewState !== 'pending_confirm') || !(activeKey || orderNumber)) {
      return;
    }
    const intervalMs = overlayLaunched ? 3000 : 5000;
    const timer = setInterval(() => {
      void queryBackendPaymentStatus()
        .then(async (statusData) => {
          if (!statusData) return;
          const s = String(statusData?.status || '').toUpperCase();
          if (s === 'PAID' || statusData?.paid === true || statusData?.verified === true) {
            await finalizePaidSuccess(
              statusData?.transactionId || undefined,
              statusData?.networkName || undefined
            );
          } else if (['CANCELLED', 'FAILED', 'EXPIRED'].includes(s) && overlayLaunched) {
            const detail =
              statusData?.lastFailedResult?.networkErrorMessage ||
              statusData?.lastFailedResult?.errorCode ||
              null;
            setStatusMessage(detail || 'Payment Cancelled, try again');
            setViewState('cancelled');
          }
        })
        .catch(() => {});
    }, intervalMs);
    return () => clearInterval(timer);
  }, [
    isOpen,
    viewState,
    overlayLaunched,
    activeKey,
    orderNumber,
    queryBackendPaymentStatus,
    finalizePaidSuccess,
  ]);

  if (!isOpen) return null;

  const handleConfirmCancelPayment = async () => {
    setCancelling(true);
    try {
      const statusData = await queryBackendPaymentStatus().catch(() => null);
      const s = String(statusData?.status || '').toUpperCase();
      if (s === 'PAID' || statusData?.paid === true || statusData?.verified === true) {
        await finalizePaidSuccess(
          statusData?.transactionId || undefined,
          statusData?.networkName || undefined
        );
        return;
      }

      if (activeKey) {
        let authHeader: Record<string, string> = {};
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData?.session?.access_token) {
            authHeader = { Authorization: `Bearer ${sessionData.session.access_token}` };
          }
        } catch {}

        await safeApiFetch('/api/payat/cancel-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader },
          body: JSON.stringify({ paymentKey: activeKey, mode, attachToken }),
        }).catch(() => {});
      }

      if (orderDocId && orderType === 'ticket' && !isFirestoreQuotaExceeded()) {
        await updateDoc(doc(db, 'tickets', orderDocId), {
          paymentStatus: 'CANCELLED',
        }).catch(() => {});
      }

      setShowCancelPrompt(false);
      setStatusMessage('Payment Cancelled, try again');
      setViewState('cancelled');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-xs flex items-center justify-center sm:p-4 overflow-hidden overscroll-none"
      role="dialog"
      aria-modal="true"
      aria-label="PayAt Checkout"
    >
      <div className="w-full h-[100dvh] rounded-none sm:w-[95%] sm:max-w-[500px] sm:h-[80vh] sm:rounded-2xl bg-white text-gray-900 shadow-2xl flex flex-col overflow-hidden relative">
        {/* Top Modal Bar with Order Summary & Close (X) Button */}
        <div className="shrink-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-gray-900 truncate">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">{eventTitle || 'Pay@ Checkout'}</span>
            </div>
            <div className="text-[11px] text-gray-500 font-medium truncate">
              {formattedRands} • Order {orderNumber}
            </div>
          </div>

          {viewState === 'success' ? (
            <button
              type="button"
              onClick={() => {
                if (onViewTicket) {
                  onViewTicket();
                } else {
                  onClose();
                }
              }}
              aria-label="Close payment modal"
              className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          ) : viewState === 'cancelled' ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cancelled checkout"
              className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowCancelPrompt(true)}
              aria-label="Close checkout"
              className="w-9 h-9 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-700 flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-h-0 relative bg-white overflow-y-auto">
          {viewState === 'checkout' && (
            <div className="min-h-full flex flex-col justify-between p-5 sm:p-6">
              {safePaymentUrl ? (
                <div className="my-auto space-y-5 max-w-sm mx-auto w-full text-center">
                  <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shadow-xs">
                    {overlayLaunched ? (
                      <Loader2 className="w-8 h-8 animate-spin" />
                    ) : (
                      <ShieldCheck className="w-8 h-8" />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black uppercase tracking-wider">
                      {overlayLaunched ? 'Waiting for Pay@ Confirmation' : 'Secure Pay@ Session Ready'}
                    </span>
                    <h2 className="text-xl font-black text-gray-900">
                      {overlayLaunched ? 'Complete Payment in Pay@' : `Pay ${formattedRands}`}
                    </h2>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {overlayLaunched
                        ? 'Finish paying in the Pay@ window, then switch back here. Your order updates automatically as soon as Pay@ confirms payment.'
                        : 'Pay@ opens in a secure checkout overlay so your bank 3D-Secure and Capitec Pay approvals work smoothly while your order stays open here.'}
                    </p>
                  </div>

                  {/* Order & Supported Methods Box */}
                  <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-left space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">Order Reference</span>
                      <span className="font-mono font-bold text-gray-900">{orderNumber}</span>
                    </div>
                    {eventTitle && (
                      <div className="flex items-center justify-between text-xs gap-3">
                        <span className="text-gray-500 shrink-0">Item</span>
                        <span className="font-bold text-gray-900 truncate text-right">{eventTitle}</span>
                      </div>
                    )}
                    {ticketTier && (
                      <div className="flex items-center justify-between text-xs gap-3">
                        <span className="text-gray-500 shrink-0">Details</span>
                        <span className="font-semibold text-gray-700 truncate text-right">{ticketTier}</span>
                      </div>
                    )}
                    {paidItems && paidItems.length > 0 && (
                      <div className="pt-2 border-t border-gray-200 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                          Items in this order
                        </span>
                        <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                          {paidItems.map((pi, idx) => (
                            <div key={`${pi.name}-${idx}`} className="flex items-start justify-between gap-2 text-xs">
                              <div className="min-w-0 text-left">
                                <span className="font-bold text-gray-900">
                                  {(pi.quantity || 1) > 1 ? `${pi.quantity}x ` : ''}
                                  {pi.name}
                                </span>
                                {pi.details && (
                                  <span className="block text-[10px] text-rose-600">{pi.details}</span>
                                )}
                              </div>
                              {typeof pi.price === 'number' && Number.isFinite(pi.price) && (
                                <span className="font-mono font-semibold text-gray-700 shrink-0">
                                  R{pi.price.toFixed(2)}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-200">
                      <span className="text-gray-500 font-semibold">Amount Due</span>
                      <span className="text-base font-black text-emerald-700">{formattedRands}</span>
                    </div>

                    <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                        Card
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                        Capitec Pay / EFT
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                        QR
                      </span>
                    </div>
                  </div>

                  {/* Primary Action Buttons */}
                  <div className="space-y-2.5">
                    <a
                      href={safePaymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOverlayLaunched(true)}
                      className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-black text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition"
                    >
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>
                        {overlayLaunched ? 'Re-open Pay@ Checkout' : `Continue to Pay@ (${formattedRands})`}
                      </span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>

                    {overlayLaunched && (
                      <button
                        type="button"
                        disabled={checkingStatus}
                        onClick={() => void verifyWithBackendAfterReturn('manual', true)}
                        className="w-full py-3 px-4 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`w-4 h-4 ${checkingStatus ? 'animate-spin' : ''}`} />
                        <span>{checkingStatus ? 'Confirming with Server...' : 'I Have Paid — Check Status'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowCancelPrompt(true)}
                      className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition cursor-pointer"
                    >
                      Cancel Payment
                    </button>
                  </div>
                </div>
              ) : (
                <div className="my-auto flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <AlertTriangle className="w-8 h-8 text-amber-500" />
                  <p className="text-sm font-bold text-gray-900">Invalid Checkout URL</p>
                  <p className="text-xs text-gray-500">
                    Unable to open an insecure or missing Pay@ checkout URL.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          )}

          {viewState === 'verifying' && (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
              <Loader2 className="w-9 h-9 animate-spin text-emerald-600" />
              <h3 className="text-base font-extrabold text-gray-900">Verifying Payment</h3>
              <p className="text-xs text-gray-600 max-w-xs">
                {statusMessage || 'Confirming your payment directly with our backend server...'}
              </p>
            </div>
          )}

          {viewState === 'pending_confirm' && (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                <Clock className="w-8 h-8" />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <h3 className="text-lg font-black text-gray-900">Awaiting Confirmation</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {statusMessage ||
                    'Payment has not been confirmed as PAID by the server yet. Please verify again.'}
                </p>
              </div>
              <div className="w-full max-w-xs space-y-2 pt-1">
                <button
                  type="button"
                  disabled={checkingStatus}
                  onClick={() => void verifyWithBackendAfterReturn('success', true)}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${checkingStatus ? 'animate-spin' : ''}`} />
                  <span>{checkingStatus ? 'Checking...' : 'Check Payment Status'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewState('checkout')}
                  className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition cursor-pointer"
                >
                  Back to Checkout
                </button>
              </div>
            </div>
          )}

          {viewState === 'success' && (
            <div className="w-full h-full overflow-y-auto flex flex-col items-center justify-center p-6 text-center space-y-5 bg-gradient-to-b from-emerald-50/70 to-white">
              <div className="w-20 h-20 rounded-full bg-emerald-100 border-4 border-emerald-500/20 text-emerald-600 flex items-center justify-center shadow-md">
                <CheckCircle2 className="w-11 h-11" />
              </div>

              <div className="space-y-1">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                  PAID • Verified
                </span>
                <h2 className="text-2xl font-black text-emerald-700">
                  {successHeading || 'Payment Successful'}
                </h2>
                <p className="text-xs text-gray-600">
                  Your payment of <strong className="text-gray-900">{formattedRands}</strong> has been confirmed.
                </p>
              </div>

              {(confirmedMeta?.collectionCode || confirmedMeta?.deliveryPin || collectionCode) && (
                <div className="w-full max-w-xs bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-center">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">
                    {confirmedMeta?.deliveryPin ? 'Delivery PIN' : 'Collection Code'}
                  </span>
                  <span className="text-lg font-black font-mono tracking-widest text-gray-900">
                    {confirmedMeta?.deliveryPin || confirmedMeta?.collectionCode || collectionCode}
                  </span>
                </div>
              )}

              <div className="w-full max-w-xs bg-white border border-emerald-200 rounded-2xl p-4 text-left space-y-2 shadow-xs">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Order ID</span>
                  <span className="font-mono font-bold text-gray-900">
                    {confirmedMeta?.orderNumber || orderNumber}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-bold text-emerald-700">{formattedRands}</span>
                </div>
                {eventTitle && (
                  <div className="flex justify-between text-xs gap-3">
                    <span className="text-gray-500 shrink-0">Store / Event</span>
                    <span className="font-bold text-gray-900 truncate text-right">{eventTitle}</span>
                  </div>
                )}
                {ticketTier && (
                  <div className="flex justify-between text-xs gap-3">
                    <span className="text-gray-500 shrink-0">Details</span>
                    <span className="font-semibold text-gray-800 truncate text-right">{ticketTier}</span>
                  </div>
                )}
                {attendeeName && (
                  <div className="flex justify-between text-xs gap-3">
                    <span className="text-gray-500 shrink-0">Customer</span>
                    <span className="font-semibold text-gray-800 truncate text-right">{attendeeName}</span>
                  </div>
                )}
                {paidItems && paidItems.length > 0 && (
                  <div className="pt-2 border-t border-emerald-100 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">
                      Items Paid For
                    </span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {paidItems.map((pi, idx) => (
                        <div key={`${pi.name}-${idx}`} className="flex items-start justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="font-bold text-gray-900">
                              {(pi.quantity || 1) > 1 ? `${pi.quantity}x ` : ''}
                              {pi.name}
                            </span>
                            {pi.details && (
                              <span className="block text-[10px] text-rose-600">{pi.details}</span>
                            )}
                          </div>
                          {typeof pi.price === 'number' && Number.isFinite(pi.price) && (
                            <span className="font-mono font-bold text-gray-900 shrink-0">
                              R{pi.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {(verifiedNetwork || verifiedTxId) && (
                  <div className="flex justify-between text-[11px] pt-1 border-t border-gray-100">
                    <span className="text-gray-500">Receipt</span>
                    <span className="font-mono text-gray-700 truncate max-w-[170px]">
                      {verifiedNetwork ? `${verifiedNetwork} ` : ''}
                      {verifiedTxId ? `#${verifiedTxId}` : ''}
                    </span>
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
                className="w-full max-w-xs py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-black text-sm shadow-lg shadow-emerald-600/20 transition cursor-pointer"
              >
                {successActionLabel || 'Continue'}
              </button>
            </div>
          )}

          {viewState === 'cancelled' && (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center">
                <XCircle className="w-9 h-9" />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <h2 className="text-xl font-black text-gray-900">Payment Cancelled, try again</h2>
                <p className="text-xs text-gray-600">
                  {statusMessage && statusMessage !== 'Payment Cancelled, try again'
                    ? statusMessage
                    : `No funds were confirmed for order ${orderNumber}.`}
                </p>
              </div>
              <div className="w-full max-w-xs space-y-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs transition cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* In-app "Cancel payment?" Confirmation Overlay */}
          {showCancelPrompt && (
            <div className="absolute inset-0 z-20 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-5">
              <div className="w-full max-w-xs bg-white rounded-2xl p-5 shadow-2xl border border-gray-200 text-center space-y-4">
                <div className="space-y-1">
                  <h3 className="text-base font-black text-gray-900">Cancel payment?</h3>
                  <p className="text-xs text-gray-600">
                    Your Pay@ checkout session for <strong>{formattedRands}</strong> is still in progress.
                  </p>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={() => void handleConfirmCancelPayment()}
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
                  >
                    {cancelling ? 'Cancelling...' : 'Yes, Cancel Payment'}
                  </button>
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={() => setShowCancelPrompt(false)}
                    className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition cursor-pointer"
                  >
                    No, Continue Paying
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Secured by PayAt Footer */}
        <div className="shrink-0 bg-gray-50 border-t border-gray-200 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-center gap-1.5 text-[11px] font-semibold text-gray-600">
          <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
          <span>Secured by PayAt</span>
        </div>
      </div>
    </div>
  );
};

export default PayAtWebViewModal;
