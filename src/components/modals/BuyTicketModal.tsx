import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatEventDate, isEventExpired } from '../../utils/dateHelper';
import { getEventTicketStats } from '../../utils/eventTicketLimit';
import {
  doc,
  getDoc,
  updateDoc,
  db,
  isFirestoreQuotaError,
  isFirestoreQuotaExceeded,
  markFirestoreQuotaExceeded,
} from '../../supabase';
import {
  X,
  CreditCard,
  ShieldCheck,
  User,
  Phone,
  Contact,
  Upload,
  Banknote,
  Globe,
} from 'lucide-react';
import { pickRealContact } from '../../utils/nativePermissions';
import { PayAtWebViewModal } from './PayAtWebViewModal';
import { safeApiFetch, isSafeHttpsPaymentUrl } from '../../utils/apiHelper';

export const BuyTicketModal: React.FC = () => {
  const {
    selectedBuyingEvent,
    setSelectedBuyingEvent,
    events,
    tickets,
    currentUser,
    buyTicket,
    buyTicketWithPayShap,
    updateTicketPaymentStatus,
    setSelectedTicket,
    setActiveModal,
  } = useApp();

  const [paymentMode, setPaymentMode] = useState<'payat' | 'capitec' | 'wallet'>('payat');
  const [payAtResult, setPayAtResult] = useState<{
    orderDocId: string;
    ticketId?: string;
    ticketObj?: any;
    orderNumber: string;
    totalRands: number;
    paymentUrl: string;
    paymentKey?: string;
    sessionId?: string;
    attachToken?: string;
    accountNumber?: string;
    expiresAt?: string;
    mode?: 'sandbox' | 'live';
    eventTitle: string;
    ticketTier: string;
    attendeeName: string;
    quantity?: number;
  } | null>(null);

  const [fullName, setFullName] = useState<string>(currentUser.fullName || currentUser.name || '');
  const [phone, setPhone] = useState<string>(currentUser.phone || '');
  const [payerName, setPayerName] = useState<string>(currentUser.fullName || currentUser.name || '');
  const [proofImage, setProofImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCapitec, setCopiedCapitec] = useState<boolean>(false);

  const liveEvent = useMemo(() => {
    if (!selectedBuyingEvent) return null;
    return events.find((e) => e.id === selectedBuyingEvent.id) || selectedBuyingEvent;
  }, [events, selectedBuyingEvent]);

  const ticketStats = useMemo(() => getEventTicketStats(liveEvent, tickets), [liveEvent, tickets]);

  const availableTiers = useMemo(() => {
    return ticketStats.availableTiers;
  }, [ticketStats]);

  const [selectedTierId, setSelectedTierId] = useState<string>(() => availableTiers[0]?.id || 'general');

  useEffect(() => {
    if (availableTiers.length > 0 && !availableTiers.some((t) => t.id === selectedTierId)) {
      setSelectedTierId(availableTiers[0].id);
    }
  }, [availableTiers, selectedTierId]);

  useEffect(() => {
    if (
      ticketStats.hasLimit &&
      ticketStats.remaining !== null &&
      ticketStats.remaining > 0 &&
      quantity > ticketStats.remaining
    ) {
      setQuantity(ticketStats.remaining);
    }
  }, [ticketStats.hasLimit, ticketStats.remaining, quantity]);

  if (!liveEvent) return null;

  const isExpired = isEventExpired(liveEvent);
  const isClosed = liveEvent.status === 'Closed';
  const isSoldOut = ticketStats.isSoldOut;

  const selectedTierObj = availableTiers.find((t) => t.id === selectedTierId) || availableTiers[0] || {
    id: 'general',
    name: 'General Admission',
    shortName: 'GENERAL',
    price: parseFloat(liveEvent.price.replace(/[^0-9.]/g, '')) || 0,
    formattedPrice: liveEvent.price || 'R0',
    badge: '🎟️ GENERAL',
  };

  const numericUnitPrice = selectedTierObj.price;
  const totalCost = numericUnitPrice * quantity;
  const balanceAfter = currentUser.walletBalance - totalCost;
  const purchaseBlocked = isExpired || isClosed || isSoldOut;

  const handlePickFromContacts = async () => {
    const contact = await pickRealContact();
    if (!contact.granted || contact.cancelled) return;
    if (contact.name && !fullName.trim()) {
      setFullName(contact.name);
    }
    if (contact.phone) {
      setPhone(contact.phone);
    }
  };

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isExpired) {
      setError('This event has already passed. Tickets are no longer available for purchase.');
      return;
    }
    if (isClosed) {
      setError('Ticket sales for this event are currently closed.');
      return;
    }
    if (isSoldOut) {
      setError('Sold Out! All tickets for this event have been sold.');
      return;
    }
    if (ticketStats.hasLimit && ticketStats.remaining !== null && quantity > ticketStats.remaining) {
      setError(`Only ${ticketStats.remaining} ticket(s) remaining for this event.`);
      return;
    }
    if (!fullName.trim()) {
      setError('Please enter attendee full name.');
      return;
    }
    if (paymentMode === 'capitec' && !payerName.trim()) {
      setError('Please enter the name of the person paying (Payer Name).');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      setError('Please provide a valid attendee mobile phone number (min 9-10 digits).');
      return;
    }

    setLoading(true);
    setError(null);

    if (paymentMode === 'payat') {
      if (totalCost < 0.01) {
        setError(
          `Pay@ Gateway requires at least R0.01 (1 cent). Your total is R${totalCost.toFixed(
            2
          )} — select Wallet to claim a R0.00 pass.`
        );
        setLoading(false);
        return;
      }

      const orderNumber = `UB-${Date.now().toString(36).toUpperCase()}`;
      try {
        const originBase =
          typeof window !== 'undefined' &&
          window.location?.origin &&
          /^https:\/\/.+/i.test(window.location.origin)
            ? window.location.origin
            : '';

        const settingsSnap = !isFirestoreQuotaExceeded()
          ? await Promise.race([
              getDoc(doc(db, 'app_settings', 'payat_public')),
              new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
            ]).catch((e) => {
              if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
              return null;
            })
          : null;

        let savedMerchantId = '';
        let savedTerminalId = 'TERM-001';
        let savedApiUrl = '';
        let savedMode: 'sandbox' | 'live' | undefined;
        if (settingsSnap && typeof (settingsSnap as any).exists === 'function' && (settingsSnap as any).exists()) {
          const sData = (settingsSnap as any).data() || {};
          const rawMerchantId = String(sData.merchantId || '').trim();
          savedMerchantId = !rawMerchantId || rawMerchantId === '11700_951424' ? '951424' : rawMerchantId;
          const rawTerminalId = String(sData.terminalId || 'TERM-001').trim();
          savedTerminalId =
            !rawTerminalId ||
            rawTerminalId === savedMerchantId ||
            rawTerminalId === '11700_951424' ||
            rawTerminalId === '951424'
              ? 'TERM-001'
              : rawTerminalId;
          if (sData.mode === 'sandbox' || sData.mode === 'live') {
            savedMode = sData.mode;
          }
          const candidateUrl = String(sData.apiUrl || '').trim();
          if (
            candidateUrl &&
            /^https?:\/\//i.test(candidateUrl) &&
            !candidateUrl.toLowerCase().includes('payat.io/qr') &&
            !candidateUrl.toLowerCase().includes('go.payat.co.za')
          ) {
            savedApiUrl = candidateUrl;
          }
        }

        const amountInCents = Math.round(totalCost * 100);
        const successUrl = originBase
          ? `${originBase}/checkout/success?ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}`
          : undefined;
        const failureUrl = originBase
          ? `${originBase}/checkout/failed?ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}`
          : undefined;

        const res = await safeApiFetch('/api/create-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: totalCost,
            amountInRands: totalCost,
            userId: currentUser?.id && currentUser.id !== 'guest_user' ? currentUser.id : undefined,
            orderId: orderNumber,
            orderNumber,
            description: `${liveEvent.title} (${selectedTierObj.name}) x${quantity}`,
            customerId: currentUser?.id && currentUser.id !== 'guest_user' ? currentUser.id : undefined,
            customerName: fullName.trim(),
            customerPhone: phone.trim(),
            customerEmail: currentUser?.email || undefined,
            merchantId: savedMerchantId || undefined,
            terminalId: savedTerminalId,
            apiUrl: savedApiUrl || undefined,
            mode: savedMode,
            successUrl,
            failureUrl,
            cancelUrl: failureUrl ? `${failureUrl}&cancelled=1` : undefined,
          }),
        });

        const rawBody = await res.text().catch(() => '');
        let data: any = {};
        try {
          data = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          data = {};
        }
        const checkoutUrl = String(data?.checkout_url || data?.paymentUrl || '');
        if (!res.ok || !data?.success || !isSafeHttpsPaymentUrl(checkoutUrl)) {
          setError(
            data?.error ||
              (rawBody && !rawBody.trim().startsWith('<')
                ? rawBody.slice(0, 180)
                : `Pay@ checkout server returned HTTP ${res.status || 'network error'}. Please retry in a moment.`)
          );
          return;
        }

        const paymentUrl = checkoutUrl;
        const paymentKey = String(data.paymentKey || data.sessionId || '');
        const resolvedRef = String(data.merchantReference || data.reference || orderNumber);
        const resolvedMode: 'sandbox' | 'live' = data.environment === 'staging' ? 'sandbox' : 'live';

        const ticketRes = await buyTicketWithPayShap(liveEvent, {
          fullName: fullName.trim(),
          phone: phone.trim(),
          quantity,
          ticketTier: selectedTierObj.name,
          tierPrice: selectedTierObj.formattedPrice,
          payshapReference: `Pay@ E-Pay (${resolvedRef})`,
          selectedBank: 'Pay@ Gateway',
        });

        const ticketId = ticketRes?.ticket?.id || '';

        if (ticketId && (paymentKey || resolvedRef)) {
          await Promise.race([
            safeApiFetch('/api/payat/attach-ticket', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                paymentKey,
                reference: resolvedRef,
                ticketId,
                attachToken: data.attachToken,
              }),
            }).catch(() => {}),
            new Promise((resolve) => setTimeout(resolve, 1000)),
          ]);
        }

        try {
          localStorage.setItem(
            'ub_pending_payat_order',
            JSON.stringify({
              orderDocId: ticketId || resolvedRef,
              ticketId,
              ticketObj: ticketRes?.ticket,
              orderNumber: resolvedRef,
              paymentKey,
              sessionId: paymentKey,
              accountNumber: data.accountNumber,
              expiresAt: data.expiresAt,
              mode: resolvedMode,
              eventId: liveEvent.id,
              totalRands: totalCost,
              eventTitle: liveEvent.title,
              ticketTier: selectedTierObj.name,
              attendeeName: fullName.trim(),
              paymentUrl,
              timestamp: Date.now(),
            })
          );
        } catch {}

        // Keep user inside the embedded checkout modal instead of leaving the app
        setPayAtResult({
          orderDocId: ticketId || resolvedRef,
          ticketId,
          ticketObj: ticketRes?.ticket,
          orderNumber: resolvedRef,
          totalRands: totalCost,
          paymentUrl,
          paymentKey,
          sessionId: paymentKey,
          attachToken: data.attachToken,
          accountNumber: data.accountNumber,
          expiresAt: data.expiresAt,
          mode: resolvedMode,
          eventTitle: liveEvent.title,
          ticketTier: selectedTierObj.name,
          attendeeName: fullName.trim(),
          quantity,
        });
      } catch (err: any) {
        setError(err?.message || 'Failed to initialize Pay@ Gateway checkout.');
      } finally {
        setLoading(false);
      }
    } else if (paymentMode === 'capitec') {
      const res = await buyTicketWithPayShap(liveEvent, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        quantity,
        ticketTier: selectedTierObj.name,
        tierPrice: selectedTierObj.formattedPrice,
        payshapReference: `Capitec Transfer - Payer: ${payerName.trim()}`,
        selectedBank: 'Capitec Bank',
      });

      setLoading(false);

      if (res.success && res.ticket) {
        if (proofImage && res.ticket.id && !isFirestoreQuotaExceeded()) {
          try {
            await updateDoc(doc(db, 'tickets', res.ticket.id), {
              proofImage,
              payerName: payerName.trim(),
              paymentMethod: 'Capitec Direct Transfer',
            });
          } catch (e) {
            if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
          }
        }
        setSelectedBuyingEvent(null);
        setSelectedTicket(res.ticket);
        setActiveModal('ticket-detail');
      } else if (res.error) {
        setError(res.error);
      }
    } else {
      // Wallet flow
      const res = await buyTicket(liveEvent, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        quantity,
        ticketTier: selectedTierObj.name,
        tierPrice: selectedTierObj.formattedPrice,
      });

      setLoading(false);

      if (res.success && res.ticket) {
        setSelectedBuyingEvent(null);
        setSelectedTicket(res.ticket);
        setActiveModal('ticket-detail');
      } else if (res.error) {
        setError(res.error);
      }
    }
  };

  if (payAtResult) {
    return (
      <PayAtWebViewModal
        isOpen={true}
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
        eventTitle={payAtResult.eventTitle}
        ticketTier={payAtResult.ticketTier}
        attendeeName={payAtResult.attendeeName}
        paidItems={[
          {
            name: `${payAtResult.eventTitle} (${payAtResult.ticketTier})`,
            quantity: payAtResult.quantity || 1,
            price: payAtResult.totalRands,
          },
        ]}
        successHeading="Your Ticket Is Ready!"
        successActionLabel="View My Ticket Pass"
        onPaymentSuccess={() => {
          if (payAtResult.ticketId) {
            void updateTicketPaymentStatus(
              payAtResult.ticketId,
              'PAID',
              `Pay@ Live Gateway Verified (${payAtResult.orderNumber})`
            );
          }
        }}
        onViewTicket={() => {
          const liveTicket = tickets.find(
            (t) =>
              (payAtResult.ticketId && (t.id === payAtResult.ticketId || t.ticketId === payAtResult.ticketId)) ||
              t.id === payAtResult.orderDocId
          );
          const rawTicket = liveTicket || payAtResult.ticketObj;
          const tObj = rawTicket
            ? { ...rawTicket, paymentStatus: 'PAID' as const, status: 'valid' as const }
            : null;
          setPayAtResult(null);
          setSelectedBuyingEvent(null);
          if (tObj) {
            setSelectedTicket(tObj);
            setActiveModal('ticket-detail');
          }
        }}
        onClose={() => {
          setPayAtResult(null);
          setSelectedBuyingEvent(null);
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#1A1A1A] rounded-2xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => setSelectedBuyingEvent(null)}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg focus:outline-none cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title & Badge */}
        <div className="flex items-center gap-2.5 mb-3.5">
          <div className="w-8 h-8 rounded-full bg-[#FACC15] flex items-center justify-center text-black font-black text-xs">
            UB
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Buy Event Ticket
            </h2>
            <p className="text-[11px] text-gray-400">Pay@ Gateway, Capitec &amp; Pass</p>
          </div>
        </div>

        {/* Selected Event Card Preview */}
        <div className="bg-[#121212] rounded-2xl p-3.5 border border-white/5 mb-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FACC15]">
              {liveEvent.title}
            </span>
            <span className="text-[9px] font-mono text-gray-400 bg-white/5 px-1.5 py-0.5 rounded">
              {formatEventDate(liveEvent.date)}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {liveEvent.location} • <strong className="text-white">{selectedTierObj.formattedPrice}</strong>
          </p>

          {/* Ticket Tier Selector */}
          <div className="mt-3 pt-2.5 border-t border-white/10 space-y-2">
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider block">
              Select Ticket Tier:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {availableTiers.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTierId(tier.id)}
                  className={`p-2.5 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${
                    selectedTierId === tier.id
                      ? 'bg-[#FACC15] text-black border-[#FACC15] font-black shadow-md'
                      : 'bg-[#1E1E1E] text-white border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-tight truncate">
                      {tier.badge}
                    </span>
                    {tier.remaining <= 10 && tier.remaining > 0 && (
                      <span className="text-[9px] bg-rose-500/20 text-rose-300 font-bold px-1 rounded">
                        Only {tier.remaining} left!
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs font-black">
                      {tier.formattedPrice}
                    </span>
                    <span className="text-[9px] opacity-75 font-mono">
                      {tier.soldCount}/{tier.maxLimit} sold
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Payment Method Selector (Pay@ Gateway, Capitec Transfer, Wallet) */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-black/60 rounded-xl border border-white/10 text-[10px] mb-3">
          <button
            type="button"
            onClick={() => setPaymentMode('payat')}
            className={`py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              paymentMode === 'payat'
                ? 'bg-[#FACC15] text-black font-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Pay@ Gateway</span>
          </button>
          <button
            type="button"
            onClick={() => setPaymentMode('capitec')}
            className={`py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              paymentMode === 'capitec'
                ? 'bg-white/20 text-white font-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#FACC15]" />
            <span className="truncate">Capitec</span>
          </button>
          <button
            type="button"
            onClick={() => setPaymentMode('wallet')}
            className={`py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              paymentMode === 'wallet'
                ? 'bg-white/20 text-white font-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Banknote className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Wallet</span>
          </button>
        </div>

        {/* PAY@ GATEWAY INFO BOX */}
        {paymentMode === 'payat' && (
          <div className="bg-[#121212] border border-[#FACC15]/40 rounded-xl p-3 mb-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#FACC15] font-black uppercase text-[10px]">Pay@ Gateway Checkout</span>
              <span className="text-sm font-black text-white font-mono">R{totalCost.toFixed(2)}</span>
            </div>
            <p className="text-[11px] text-gray-300 leading-snug">
              Tapping <strong className="text-[#FACC15]">Pay with Pay@ Gateway</strong> creates a secure checkout session and redirects you to Pay@ Gateway to pay <strong className="text-white">R{totalCost.toFixed(2)}</strong> using <strong className="text-white">Card, EFT, or QR</strong>.
            </p>
            {totalCost < 0.01 && (
              <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5 font-semibold">
                Pay@ Gateway requires at least R0.01 (1 cent). Use Wallet for free R0.00 test passes.
              </p>
            )}
          </div>
        )}

        {/* CAPITEC PAYMENT MESSAGE & INSTRUCTIONS */}
        {paymentMode === 'capitec' && (
          <div className="bg-[#18181B] border border-[#FACC15]/40 rounded-xl p-3.5 mb-3 space-y-2 text-xs">
            <div className="text-[11px] font-black text-[#FACC15] uppercase tracking-wider">
              Capitec Direct Transfer
            </div>
            <p className="text-gray-200 leading-snug font-medium text-[11px]">
              We are still fixing our payment system. If you want to buy the ticket now, send money to this Capitec number:{' '}
              <strong className="text-[#FACC15] font-mono text-sm block mt-1 tracking-wider">0763046653</strong>
            </p>
            <div className="pt-1 flex items-center justify-between text-[11px] text-gray-300 border-t border-white/10">
              <span>Amount Due: <strong className="text-white font-mono">R{totalCost.toFixed(2)}</strong></span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('0763046653');
                  setCopiedCapitec(true);
                  setTimeout(() => setCopiedCapitec(false), 2000);
                }}
                className="bg-white/10 hover:bg-white/20 text-[#FACC15] font-bold px-2.5 py-1 rounded-lg text-[10px] cursor-pointer"
              >
                {copiedCapitec ? 'Copied ✓' : 'Copy Number'}
              </button>
            </div>
          </div>
        )}

        {/* Wallet Balance Preview */}
        {paymentMode === 'wallet' && (
          <div className="bg-black/50 rounded-xl p-3 border border-white/5 mb-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between text-gray-400">
              <span>Wristband Balance:</span>
              <span className="font-bold text-white">R{currentUser.walletBalance.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-gray-400">
              <span>Total ({quantity}x Pass{quantity > 1 ? 'es' : ''}):</span>
              <span className="font-bold text-red-400">-R{totalCost.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between pt-1.5 border-t border-white/10 font-bold text-white">
              <span>Balance After:</span>
              <span className={balanceAfter >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                R{balanceAfter.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 mb-3 bg-red-950/80 border border-red-500/30 rounded-xl text-red-200 text-xs">
            {error}
          </div>
        )}

        {/* Form: Attendee Name + Phone + Payer Name + Picture Upload (if capitec) */}
        <form onSubmit={handlePurchase} className="space-y-3 text-xs">
          <div>
            <label className="block text-gray-300 font-semibold mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>Attendee Full Name</span>
            </label>
            <input
              type="text"
              required
              disabled={purchaseBlocked}
              placeholder="e.g. Sipho Nkosi"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:border-[#FACC15] focus:outline-none disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>Primary Mobile Phone</span>
              </span>
              <button
                type="button"
                disabled={purchaseBlocked}
                onClick={handlePickFromContacts}
                className="text-[10px] bg-white/10 hover:bg-white/20 text-[#FACC15] font-bold px-2 py-0.5 rounded-md transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Contact className="w-3 h-3" />
                <span>Pick Contact</span>
              </button>
            </label>
            <input
              type="tel"
              required
              disabled={purchaseBlocked}
              placeholder="e.g. 082 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-[#121212] text-white p-2.5 rounded-xl border border-yellow-400/30 focus:border-[#FACC15] focus:outline-none font-mono disabled:opacity-50"
            />
          </div>

          {paymentMode === 'capitec' && (
            <>
              <div>
                <label className="block text-gray-300 font-semibold mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>Name of Who Is Paying (Payer Name)</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Thabo Mokoena (Account Name)"
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  className="w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:border-[#FACC15] focus:outline-none"
                />
                <p className="text-[10px] text-gray-400 mt-1">So someone can know who is paying.</p>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>Upload Picture / Proof of Payment</span>
                </label>
                <label className="w-full min-h-[48px] bg-[#121212] hover:bg-[#1c1c1c] border border-dashed border-white/20 rounded-xl px-3 flex items-center justify-center gap-2 text-xs font-bold text-gray-300 cursor-pointer transition">
                  <Upload className="w-4 h-4 text-[#FACC15] shrink-0" />
                  <span className="truncate">{proofImage ? 'Picture uploaded ✓' : 'Choose payment screenshot / receipt'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setProofImage(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {proofImage && (
                  <div className="mt-2 flex items-center gap-2 bg-black/40 p-2 rounded-xl border border-emerald-500/30">
                    <img src={proofImage} alt="Proof" className="w-10 h-10 object-cover rounded-lg border border-emerald-500/40" />
                    <span className="text-[10px] text-emerald-400 font-bold">Picture uploaded to show you paid!</span>
                  </div>
                )}
              </div>
            </>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={
                loading ||
                (paymentMode === 'wallet' && balanceAfter < 0) ||
                purchaseBlocked
              }
              className={`w-full font-extrabold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-xs ${
                purchaseBlocked
                  ? 'bg-zinc-800 text-gray-500 border border-zinc-700 cursor-not-allowed opacity-60'
                  : 'bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black shadow-lg shadow-yellow-400/20 disabled:opacity-50 cursor-pointer'
              }`}
            >
              <CreditCard className="w-4 h-4 stroke-[2.5]" />
              <span>
                {loading
                  ? paymentMode === 'payat'
                    ? 'Creating secure payment...'
                    : 'Processing...'
                  : paymentMode === 'payat'
                  ? `Pay R${totalCost.toFixed(2)} with Pay@ Gateway`
                  : paymentMode === 'capitec'
                  ? `Submit Capitec Proof & Get Ticket • R${totalCost.toFixed(2)}`
                  : `Confirm & Pay R${totalCost.toFixed(2)} with Wallet`}
              </span>
            </button>
          </div>
        </form>

        <div className="mt-3 text-center flex items-center justify-center gap-1.5 text-[10px] text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Pay@ live gateway &amp; Capitec transfers admin approved</span>
        </div>
      </div>
    </div>
  );
};

export default BuyTicketModal;
