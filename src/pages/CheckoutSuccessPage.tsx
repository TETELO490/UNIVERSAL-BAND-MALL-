import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  doc,
  getDoc,
  updateDoc,
  db,
  isFirestoreQuotaError,
  isFirestoreQuotaExceeded,
  markFirestoreQuotaExceeded,
} from '../supabase';
import {
  CheckCircle2,
  Ticket as TicketIcon,
  Calendar,
  MapPin,
  Sparkles,
  ArrowRight,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { Ticket } from '../types';

export const CheckoutSuccessPage: React.FC = () => {
  const {
    tickets,
    events,
    updateTicketPaymentStatus,
    setSelectedTicket,
    setActiveModal,
    navigateTo,
  } = useApp();

  const [verifying, setVerifying] = useState(true);
  const [rechecking, setRechecking] = useState(false);
  const [resolvedTicket, setResolvedTicket] = useState<Ticket | null>(null);
  const [orderRef, setOrderRef] = useState('');
  const [pendingPaymentKey, setPendingPaymentKey] = useState('');
  const [pendingTicketId, setPendingTicketId] = useState('');
  const [pendingMode, setPendingMode] = useState<'sandbox' | 'live' | undefined>(undefined);
  const [totalRands, setTotalRands] = useState<number>(0);
  const [eventTitle, setEventTitle] = useState('Event Ticket');
  const [ticketTier, setTicketTier] = useState('General');
  const [attendeeName, setAttendeeName] = useState('');
  const [paymentNetwork, setPaymentNetwork] = useState('');
  const [failedNotice, setFailedNotice] = useState<string | null>(null);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  const verifyAndFinalizeTicket = async (
    opts: {
      resolvedRef: string;
      resolvedTicketId: string;
      resolvedPaymentKey: string;
      resolvedMode?: 'sandbox' | 'live';
      pendingOrder?: any;
    },
    isMounted: () => boolean = () => true
  ) => {
    const { resolvedRef, resolvedTicketId, resolvedPaymentKey, resolvedMode, pendingOrder } = opts;

    let verifyData: any = null;
    try {
      const vRes = await fetch('/api/payat/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentKey: resolvedPaymentKey || undefined,
          reference: resolvedRef,
          sessionId: resolvedPaymentKey || undefined,
          ticketId: resolvedTicketId,
          mode: resolvedMode,
        }),
      });
      if (vRes.ok) {
        verifyData = await vRes.json().catch(() => null);
      }
    } catch {}

    // If E-Pay API explicitly reports the link finalized as CANCELLED/EXPIRED/FAILED, do not mark PAID
    if (verifyData?.failed) {
      const failMsg =
        verifyData?.lastFailedResult?.networkErrorMessage ||
        verifyData?.lastFailedResult?.errorCode ||
        `Payment not completed (${verifyData.status || 'FAILED'})`;
      if (isMounted()) {
        setFailedNotice(failMsg);
        setPendingNotice(null);
        setVerifying(false);
      }
      return;
    }

    const effectiveTicketId = resolvedTicketId || String(verifyData?.ticketId || '').trim();

    // Also allow confirmation if webhook already wrote PAID/VERIFIED into the authoritative ticket row
    let alreadyConfirmedInDb = false;
    if (!verifyData?.verified && effectiveTicketId && !isFirestoreQuotaExceeded()) {
      try {
        const snap = await getDoc(doc(db, 'tickets', effectiveTicketId));
        if (snap.exists()) {
          const pStatus = String(snap.data()?.paymentStatus || '').toUpperCase();
          if (pStatus === 'PAID' || pStatus === 'VERIFIED') {
            alreadyConfirmedInDb = true;
          }
        }
      } catch {}
    }

    // Strict fail-closed gate: never grant PAID status without confirmed server verification
    if (!verifyData?.verified && !alreadyConfirmedInDb) {
      if (isMounted()) {
        setPendingNotice(
          resolvedPaymentKey || resolvedRef
            ? `Payment status is currently ${verifyData?.status || 'PENDING'}. Complete payment on Pay@ E-Pay or tap "Re-check Confirmation" once approved.`
            : 'No verified Pay@ payment session was found for this checkout link.'
        );
        setVerifying(false);
      }
      return;
    }

    const verifiedNetwork = String(verifyData?.networkName || '').trim();
    const verifiedTxId = String(verifyData?.transactionId || '').trim();
    if (isMounted() && verifiedNetwork) {
      setPaymentNetwork(verifiedNetwork);
    }

    const refNote = `Pay@ E-Pay${verifiedNetwork ? ` (${verifiedNetwork})` : ''} • Ref: ${
      verifiedTxId || resolvedPaymentKey || resolvedRef || effectiveTicketId
    }`;

    // Mark ticket PAID in Supabase + local AppContext strictly after verified confirmation
    if (effectiveTicketId) {
      if (!isFirestoreQuotaExceeded()) {
        try {
          await updateDoc(doc(db, 'tickets', effectiveTicketId), {
            paymentStatus: 'PAID',
            status: 'valid',
            paymentMethod: verifiedNetwork ? `Pay@ E-Pay (${verifiedNetwork})` : 'Pay@ Gateway',
            selectedBank: verifiedNetwork || 'Pay@ Gateway',
            payshapReference: refNote,
            paidAt: new Date().toISOString(),
          });
        } catch (e) {
          if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
        }
      }

      await updateTicketPaymentStatus(effectiveTicketId, 'PAID', refNote);
    }

    // Resolve full ticket object to display
    let foundTicket =
      tickets.find(
        (t) =>
          (effectiveTicketId && (t.id === effectiveTicketId || t.ticketId === effectiveTicketId)) ||
          t.id === resolvedRef ||
          (resolvedRef && String(t.payshapReference || '').includes(resolvedRef))
      ) || null;

    if (!foundTicket && effectiveTicketId && !isFirestoreQuotaExceeded()) {
      try {
        const snap = await getDoc(doc(db, 'tickets', effectiveTicketId));
        if (snap.exists()) {
          foundTicket = { id: snap.id, ...(snap.data() as any), paymentStatus: 'PAID', status: 'valid' } as Ticket;
        }
      } catch {}
    }

    if (!foundTicket && pendingOrder?.ticketObj) {
      foundTicket = {
        ...pendingOrder.ticketObj,
        paymentStatus: 'PAID',
        status: 'valid',
      } as Ticket;
    }

    const finalTicketDocId = effectiveTicketId || foundTicket?.id;
    if (!effectiveTicketId && finalTicketDocId) {
      if (!isFirestoreQuotaExceeded()) {
        try {
          await updateDoc(doc(db, 'tickets', finalTicketDocId), {
            paymentStatus: 'PAID',
            status: 'valid',
            paymentMethod: verifiedNetwork ? `Pay@ E-Pay (${verifiedNetwork})` : 'Pay@ Gateway',
            selectedBank: verifiedNetwork || 'Pay@ Gateway',
            payshapReference: refNote,
            paidAt: new Date().toISOString(),
          });
        } catch (e) {
          if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
        }
      }
      await updateTicketPaymentStatus(finalTicketDocId, 'PAID', refNote);
    }

    if (isMounted()) {
      setPendingNotice(null);
      if (foundTicket) {
        setResolvedTicket(foundTicket);
        setEventTitle(foundTicket.eventTitle || foundTicket.eventName || eventTitle);
        setTicketTier(foundTicket.ticketTier || ticketTier);
        setAttendeeName(foundTicket.attendeeName || foundTicket.customerName || attendeeName);
      }
      setVerifying(false);
    }

    try {
      localStorage.removeItem('ub_pending_payat_order');
    } catch {}
  };

  useEffect(() => {
    let active = true;

    const processSuccessRedirect = async () => {
      try {
        const search =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        const paramRef = search?.get('ref') || search?.get('reference') || '';
        const paramTicketId = search?.get('ticketId') || '';
        const paramPaymentKey = search?.get('paymentKey') || search?.get('sessionId') || search?.get('id') || '';
        const paramAmountCents = Number(search?.get('amount') || 0);

        let pendingOrder: any = null;
        try {
          const raw = localStorage.getItem('ub_pending_payat_order');
          if (raw) pendingOrder = JSON.parse(raw);
        } catch {}

        const resolvedRef = paramRef || pendingOrder?.orderNumber || '';
        const resolvedTicketId = paramTicketId || pendingOrder?.ticketId || pendingOrder?.orderDocId || '';
        const resolvedPaymentKey = paramPaymentKey || pendingOrder?.paymentKey || pendingOrder?.sessionId || '';
        const resolvedMode = pendingOrder?.mode;
        const resolvedAmount =
          Number.isFinite(paramAmountCents) && paramAmountCents > 0
            ? paramAmountCents / 100
            : Number(pendingOrder?.totalRands || 0);

        if (active) {
          setOrderRef(resolvedRef || resolvedTicketId);
          setPendingPaymentKey(resolvedPaymentKey);
          setPendingTicketId(resolvedTicketId);
          setPendingMode(resolvedMode);
          setTotalRands(resolvedAmount);
          if (pendingOrder?.eventTitle) setEventTitle(pendingOrder.eventTitle);
          if (pendingOrder?.ticketTier) setTicketTier(pendingOrder.ticketTier);
          if (pendingOrder?.attendeeName) setAttendeeName(pendingOrder.attendeeName);
        }

        await verifyAndFinalizeTicket(
          {
            resolvedRef,
            resolvedTicketId,
            resolvedPaymentKey,
            resolvedMode,
            pendingOrder,
          },
          () => active
        );
      } catch {
        if (active) setVerifying(false);
      }
    };

    void processSuccessRedirect();
    return () => {
      active = false;
    };
  }, []);

  const handleManualRecheck = async () => {
    setRechecking(true);
    try {
      await verifyAndFinalizeTicket({
        resolvedRef: orderRef,
        resolvedTicketId: pendingTicketId,
        resolvedPaymentKey: pendingPaymentKey,
        resolvedMode: pendingMode,
      });
    } finally {
      setRechecking(false);
    }
  };

  const handleOpenTicketPass = () => {
    if (resolvedTicket) {
      setSelectedTicket(resolvedTicket);
      setActiveModal('ticket-detail');
      return;
    }
    navigateTo('/tickets');
  };

  const formattedRands =
    totalRands > 0
      ? `R${totalRands % 1 === 0 ? totalRands.toFixed(0) : totalRands.toFixed(2)}`
      : resolvedTicket?.price || '';

  const matchedEvent = resolvedTicket?.eventId
    ? events.find((e) => e.id === resolvedTicket.eventId)
    : undefined;

  if (failedNotice) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 pb-28">
        <div className="w-full max-w-sm bg-[#161619] border border-red-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center">
          <h1 className="text-xl font-black text-white">Payment Not Completed</h1>
          <p className="text-xs text-red-200 leading-relaxed">{failedNotice}</p>
          <button
            type="button"
            onClick={() => navigateTo('/events')}
            className="w-full min-h-[46px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl transition cursor-pointer"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  if (!verifying && pendingNotice) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 pb-28">
        <div className="w-full max-w-sm bg-[#161619] border border-amber-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center">
          <h1 className="text-xl font-black text-white">Awaiting Payment Confirmation</h1>
          <p className="text-xs text-amber-200 leading-relaxed">{pendingNotice}</p>
          {orderRef && (
            <div className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-gray-300 font-mono">
              Ref: <span className="text-[#FACC15] font-bold">{orderRef}</span>
            </div>
          )}
          <div className="space-y-2.5">
            {(pendingPaymentKey || orderRef) && (
              <button
                type="button"
                disabled={rechecking}
                onClick={handleManualRecheck}
                className="w-full min-h-[46px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl transition cursor-pointer disabled:opacity-50"
              >
                {rechecking ? 'Checking Pay@ Confirmation...' : 'Re-check Confirmation'}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo('/events')}
              className="w-full min-h-[42px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl transition cursor-pointer"
            >
              Back to Events
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 pb-28">
      <div className="w-full max-w-sm bg-[#161619] border border-emerald-500/40 rounded-3xl p-6 space-y-5 shadow-2xl">
        <div className="text-center space-y-2.5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/15">
            {verifying ? (
              <Loader2 className="w-8 h-8 animate-spin text-[#FACC15]" />
            ) : (
              <CheckCircle2 className="w-9 h-9" />
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
            <Sparkles className="w-3 h-3" />
            <span>{verifying ? 'Confirming Pay@ E-Pay...' : 'Payment Successful'}</span>
          </div>

          <h1 className="text-2xl font-black text-white tracking-tight">
            {verifying ? 'Issuing Your Ticket...' : 'Your Ticket Is Ready!'}
          </h1>
          <p className="text-xs text-gray-300 leading-relaxed">
            {verifying
              ? 'Finalizing your Pay@ E-Pay payment confirmation.'
              : 'Thank you for your purchase. Your ticket pass is active and ready for event entry.'}
          </p>
        </div>

        {/* Ticket Summary Card */}
        <div className="bg-black/60 border border-white/10 rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#FACC15]">
              Pay@ E-Pay Receipt
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              PAID
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="text-gray-400">Event</span>
              <span className="text-white font-bold text-right truncate max-w-[180px]">
                {eventTitle}
              </span>
            </div>
            {(resolvedTicket?.ticketId || orderRef) && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Ticket Reference</span>
                <span className="text-[#FACC15] font-mono font-black">
                  {resolvedTicket?.ticketId || orderRef}
                </span>
              </div>
            )}
            {ticketTier && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Ticket Tier</span>
                <span className="text-white font-bold">{ticketTier}</span>
              </div>
            )}
            {paymentNetwork && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Payment Method</span>
                <span className="text-white font-bold">{paymentNetwork}</span>
              </div>
            )}
            {attendeeName && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Attendee</span>
                <span className="text-white font-bold">{attendeeName}</span>
              </div>
            )}
            {formattedRands && (
              <div className="flex justify-between gap-2 pt-1 border-t border-white/10">
                <span className="text-gray-400">Amount Paid</span>
                <span className="text-emerald-400 font-mono font-black text-sm">
                  {formattedRands}
                </span>
              </div>
            )}
          </div>

          {(matchedEvent?.date || resolvedTicket?.eventDate) && (
            <div className="flex items-center gap-2 text-[11px] text-gray-300 pt-1">
              <Calendar className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <span>{resolvedTicket?.eventDate || matchedEvent?.date}</span>
            </div>
          )}
          {(matchedEvent?.location || resolvedTicket?.eventLocation) && (
            <div className="flex items-center gap-2 text-[11px] text-gray-300">
              <MapPin className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <span className="truncate">{resolvedTicket?.eventLocation || matchedEvent?.location}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={verifying}
            onClick={handleOpenTicketPass}
            className="w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-yellow-400/20 disabled:opacity-50"
          >
            <TicketIcon className="w-4 h-4 stroke-[2.5]" />
            <span>Show My Ticket Pass</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('/tickets')}
            className="w-full min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <span>Go to My Tickets</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#FACC15]" />
          </button>
        </div>

        <div className="text-center flex items-center justify-center gap-1.5 text-[10px] text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Secured by Pay@ Gateway</span>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccessPage;
