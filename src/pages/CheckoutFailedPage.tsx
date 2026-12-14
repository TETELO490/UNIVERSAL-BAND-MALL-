import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  doc,
  updateDoc,
  db,
  isFirestoreQuotaError,
  isFirestoreQuotaExceeded,
  markFirestoreQuotaExceeded,
} from '../supabase';
import {
  XCircle,
  RotateCcw,
  ArrowLeft,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { resolveApiUrl } from '../utils/apiHelper';

export const CheckoutFailedPage: React.FC = () => {
  const { events, setSelectedBuyingEvent, navigateTo } = useApp();

  const [orderRef, setOrderRef] = useState('');
  const [reason, setReason] = useState('');
  const [eventId, setEventId] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [orderType, setOrderType] = useState<'ticket' | 'store_order' | 'food_preorder' | 'food_reservation' | 'wallet_topup'>('ticket');
  const [isCancelled, setIsCancelled] = useState(false);

  useEffect(() => {
    let active = true;
    const search =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const paramRef = search?.get('ref') || search?.get('reference') || '';
    const paramTicketId = search?.get('ticketId') || '';
    const paramPaymentKey = search?.get('paymentKey') || search?.get('sessionId') || search?.get('id') || '';
    const paramReason = search?.get('reason') || search?.get('message') || search?.get('error') || '';
    const paramType = search?.get('type') || '';
    const cancelledParam =
      search?.get('cancelled') === '1' ||
      search?.get('status') === 'cancelled' ||
      (typeof window !== 'undefined' && window.location.pathname.includes('/cancelled'));

    let pendingOrder: any = null;
    try {
      const raw = localStorage.getItem('ub_pending_payat_order');
      if (raw) pendingOrder = JSON.parse(raw);
    } catch {}

    const resolvedRef = paramRef || search?.get('orderId') || pendingOrder?.orderNumber || '';
    const resolvedTicketId = paramTicketId || pendingOrder?.ticketId || (pendingOrder?.orderType === 'ticket' ? pendingOrder?.orderDocId : '') || '';
    const resolvedPaymentKey = paramPaymentKey || pendingOrder?.paymentKey || pendingOrder?.sessionId || '';
    const resolvedType = (paramType || pendingOrder?.orderType || 'ticket') as any;

    const signalPayload = {
      type: 'PAYAT_OVERLAY_RETURN',
      intent: 'cancel',
      orderNumber: resolvedRef,
      ref: resolvedRef,
      paymentKey: resolvedPaymentKey,
      url: typeof window !== 'undefined' ? window.location.href : '',
      ts: Date.now(),
    };
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('ub_payat_channel');
        bc.postMessage(signalPayload);
        bc.close();
      }
    } catch {}
    try {
      localStorage.setItem('ub_payat_return_signal', JSON.stringify(signalPayload));
      const activeRaw = localStorage.getItem('ub_payat_modal_active');
      if (activeRaw) {
        const parsedActive = JSON.parse(activeRaw);
        const ageMs = Date.now() - Number(parsedActive?.ts || 0);
        if (ageMs >= 0 && ageMs < 45 * 60 * 1000) {
          window.close();
        }
      }
    } catch {}

    setOrderRef(resolvedRef || resolvedTicketId);
    setReason(paramReason);
    setOrderType(resolvedType);
    setIsCancelled(Boolean(cancelledParam));
    if (pendingOrder?.eventId) setEventId(String(pendingOrder.eventId));
    if (pendingOrder?.eventTitle) setEventTitle(String(pendingOrder.eventTitle));

    if (resolvedPaymentKey) {
      fetch(resolveApiUrl('/api/payat/verify-payment'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentKey: resolvedPaymentKey,
          reference: resolvedRef,
          ticketId: resolvedTicketId || undefined,
          mode: pendingOrder?.mode,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!active || !data) return;
          if (data.status === 'CANCELLED' || data.status === 'EXPIRED') {
            setIsCancelled(data.status === 'CANCELLED');
          }
          const detail =
            data?.lastFailedResult?.networkErrorMessage ||
            data?.lastFailedResult?.errorCode ||
            (data.status === 'EXPIRED' ? 'Your payment link expired before payment was completed.' : '');
          if (detail && !paramReason) {
            setReason(detail);
          }
        })
        .catch(() => {});
    }

    if (resolvedType === 'ticket' && resolvedTicketId && !isFirestoreQuotaExceeded()) {
      updateDoc(doc(db, 'tickets', resolvedTicketId), {
        paymentStatus: cancelledParam ? 'CANCELLED' : 'PAYMENT_FAILED',
      }).catch((e) => {
        if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
      });
    }

    return () => {
      active = false;
    };
  }, []);

  const handleRetryPayment = () => {
    if (orderType === 'wallet_topup') {
      navigateTo('/top-up');
      return;
    }
    if (orderType === 'store_order' || orderType === 'food_reservation') {
      navigateTo('/stores');
      return;
    }
    const targetEvent = eventId ? events.find((e) => e.id === eventId) : null;
    if (targetEvent) {
      navigateTo('/events');
      setSelectedBuyingEvent(targetEvent);
      return;
    }
    navigateTo('/events');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 pb-28">
      <div className="w-full max-w-sm bg-[#161619] border border-red-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/15 border border-red-500/40 text-red-400 flex items-center justify-center shadow-lg shadow-red-500/10">
          {isCancelled ? <AlertTriangle className="w-8 h-8" /> : <XCircle className="w-9 h-9" />}
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 text-[10px] font-black uppercase tracking-wider">
            <ShieldAlert className="w-3 h-3" />
            <span>{isCancelled ? 'Checkout Cancelled' : 'Payment Failed'}</span>
          </div>

          <h1 className="text-2xl font-black text-white tracking-tight">
            {isCancelled ? 'Payment Cancelled' : 'Payment Was Not Completed'}
          </h1>
          <p className="text-xs text-gray-300 leading-relaxed">
            {reason ||
              (isCancelled
                ? 'You cancelled the Pay@ Gateway checkout before payment was completed. No charge was made.'
                : 'Pay@ Gateway could not authorize this payment. You can retry with Card, EFT, or QR.')}
          </p>
        </div>

        {(orderRef || eventTitle) && (
          <div className="bg-black/60 border border-white/10 rounded-2xl p-3.5 text-left space-y-1.5 text-xs">
            {eventTitle && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Event</span>
                <span className="text-white font-bold truncate max-w-[180px]">{eventTitle}</span>
              </div>
            )}
            {orderRef && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Reference</span>
                <span className="text-[#FACC15] font-mono font-bold">{orderRef}</span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-gray-400">Status</span>
              <span className="text-red-400 font-bold">
                {isCancelled ? 'CANCELLED' : 'FAILED'}
              </span>
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleRetryPayment}
            className="w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-yellow-400/20"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            <span>Try Payment Again</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('/events')}
            className="w-full min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#FACC15]" />
            <span>Back to Events</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutFailedPage;
