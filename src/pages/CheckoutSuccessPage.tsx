import React, { useEffect, useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  serverTimestamp,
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
  Wallet,
  ShoppingBag,
} from 'lucide-react';
import { Ticket, ReservationDoc } from '../types';
import { safeApiFetch } from '../utils/apiHelper';
import { resolveCustomerQrId } from '../utils/customerQr';

type CheckoutOrderType = 'ticket' | 'store_order' | 'food_preorder' | 'food_reservation' | 'wallet_topup';

export const CheckoutSuccessPage: React.FC = () => {
  const {
    tickets,
    events,
    mallOrders,
    stores,
    currentUser,
    updateTicketPaymentStatus,
    createMallOrder,
    topUpWallet,
    setSelectedTicket,
    setActiveModal,
    navigateTo,
  } = useApp();

  const [verifying, setVerifying] = useState(true);
  const [rechecking, setRechecking] = useState(false);
  const [orderType, setOrderType] = useState<CheckoutOrderType>('ticket');
  const [resolvedTicket, setResolvedTicket] = useState<Ticket | null>(null);
  const [resolvedMallOrder, setResolvedMallOrder] = useState<any | null>(null);
  const [resolvedReservation, setResolvedReservation] = useState<any | null>(null);
  const [orderRef, setOrderRef] = useState('');
  const [pendingPaymentKey, setPendingPaymentKey] = useState('');
  const [pendingTicketId, setPendingTicketId] = useState('');
  const [pendingMode, setPendingMode] = useState<'sandbox' | 'live' | undefined>(undefined);
  const [pendingPayload, setPendingPayload] = useState<any>(null);
  const [totalRands, setTotalRands] = useState<number>(0);
  const [eventTitle, setEventTitle] = useState('Event Ticket');
  const [ticketTier, setTicketTier] = useState('General');
  const [attendeeName, setAttendeeName] = useState('');
  const [paymentNetwork, setPaymentNetwork] = useState('');
  const [failedNotice, setFailedNotice] = useState<string | null>(null);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);
  const [returnedToParentModal, setReturnedToParentModal] = useState<boolean>(false);
  const finalizedRef = useRef<boolean>(false);

  const verifyAndFinalizeCheckout = async (
    opts: {
      resolvedType: CheckoutOrderType;
      resolvedRef: string;
      resolvedTicketId: string;
      resolvedPaymentKey: string;
      resolvedAmount: number;
      resolvedMode?: 'sandbox' | 'live';
      pendingOrder?: any;
    },
    isMounted: () => boolean = () => true
  ) => {
    const {
      resolvedType,
      resolvedRef,
      resolvedTicketId,
      resolvedPaymentKey,
      resolvedAmount,
      resolvedMode,
      pendingOrder,
    } = opts;

    let verifyData: any = null;
    try {
      const vRes = await safeApiFetch('/api/payat/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentKey: resolvedPaymentKey || undefined,
          reference: resolvedRef,
          sessionId: resolvedPaymentKey || undefined,
          ticketId: resolvedType === 'ticket' ? resolvedTicketId : undefined,
          mode: resolvedMode,
        }),
      });
      if (vRes.ok) {
        verifyData = await vRes.json().catch(() => null);
      }
    } catch {}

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

    const effectiveTicketId =
      resolvedType === 'ticket' ? resolvedTicketId || String(verifyData?.ticketId || '').trim() : '';

    let alreadyConfirmedInDb = false;
    if (!verifyData?.verified && resolvedType === 'ticket' && effectiveTicketId && !isFirestoreQuotaExceeded()) {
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

    const finalizedStorageKey = resolvedRef ? `ub_payat_finalized_${resolvedRef}` : '';
    try {
      if (finalizedStorageKey && localStorage.getItem(finalizedStorageKey) === '1') {
        if (isMounted()) {
          if ((resolvedType === 'store_order' || resolvedType === 'food_preorder') && pendingOrder?.orderPayload?.storeName) {
            const matchedOrder = mallOrders.find(
              (o) =>
                (resolvedRef && o.orderNumber === resolvedRef) ||
                (pendingOrder?.orderPayload?.storeId &&
                  o.storeId === pendingOrder.orderPayload.storeId &&
                  o.customerPhone === pendingOrder.orderPayload.customerPhone)
            );
            if (matchedOrder) setResolvedMallOrder(matchedOrder);
          } else if (resolvedType === 'ticket' && effectiveTicketId) {
            const matchedT = tickets.find((t) => t.id === effectiveTicketId || t.ticketId === effectiveTicketId);
            if (matchedT) setResolvedTicket({ ...matchedT, paymentStatus: 'PAID', status: 'valid' });
          }
          setPendingNotice(null);
          setVerifying(false);
        }
        return;
      }
    } catch {}

    if (finalizedRef.current) {
      if (isMounted()) {
        setPendingNotice(null);
        setVerifying(false);
      }
      return;
    }
    finalizedRef.current = true;
    try {
      if (finalizedStorageKey) localStorage.setItem(finalizedStorageKey, '1');
    } catch {}

    // 1. WALLET TOP-UP
    if (resolvedType === 'wallet_topup') {
      const creditAmt = resolvedAmount > 0 ? resolvedAmount : Number(pendingOrder?.totalRands || 0);
      if (creditAmt > 0) {
        await topUpWallet(creditAmt, refNote);
      }
      if (isMounted()) {
        setEventTitle('Wristband Wallet Top-Up');
        setTicketTier(`R${creditAmt.toFixed(2)} Added`);
        setPendingNotice(null);
        setVerifying(false);
      }
      try {
        localStorage.removeItem('ub_pending_payat_order');
      } catch {}
      return;
    }

    // 2. DAILY STORE ORDER
    if (resolvedType === 'store_order') {
      let p = pendingOrder?.orderPayload;
      if (!p) {
        // Fallback reconstruction if localStorage ub_pending_payat_order was cleared or expired
        const fallbackStore = stores[0] || { id: 'store_general', name: 'Universal Band Mall Store', location: 'Mall' };
        p = {
          storeId: fallbackStore.id,
          storeName: fallbackStore.name,
          storeLocation: fallbackStore.location || 'Universal Band Mall',
          storeOwnerId: fallbackStore.ownerId || '',
          customerId: currentUser?.id && currentUser.id !== 'guest_user' ? currentUser.id : undefined,
          customerQrId: currentUser?.customerQrId || undefined,
          customerPhone: currentUser?.phone || '0820000000',
          customerName: currentUser?.name || currentUser?.fullName || 'Customer',
          collectionDate: 'Today',
          walletDeduction: 0,
          checkoutType: 'COLLECTION',
          items: [
            {
              id: `item_paid_${Date.now()}`,
              name: `Store Order (${resolvedRef || resolvedPaymentKey || 'Paid'})`,
              price: resolvedAmount > 0 ? resolvedAmount : 10,
              quantity: 1,
            },
          ],
        };
      }

      const orderRes = await createMallOrder({
        storeId: p.storeId,
        storeName: p.storeName,
        storeLocation: p.storeLocation,
        storeOwnerId: p.storeOwnerId,
        storeLat: p.storeLat,
        storeLng: p.storeLng,
        customerId: p.customerId || pendingOrder?.customerId,
        customerQrId: p.customerQrId || pendingOrder?.customerQrId,
        customerPhone: p.customerPhone,
        customerName: p.customerName,
        collectionDate: p.collectionDate,
        paymentMethod: 'payat',
        walletAmountToDeduct: p.walletDeduction,
        customItems: Array.isArray(p.items) && p.items.length > 0 ? p.items : [{ id: 'fallback', name: 'Paid Store Order', price: resolvedAmount > 0 ? resolvedAmount : 10, quantity: 1 }],
        checkoutType: p.checkoutType || 'COLLECTION',
        deliveryType: p.deliveryType,
        deliveryTypeLabel: p.deliveryTypeLabel,
        deliveryAddress: p.deliveryAddress,
        deliveryPhone: p.deliveryPhone,
        deliveryFee: p.deliveryFee,
        deliveryLat: p.deliveryLat,
        deliveryLng: p.deliveryLng,
        gpsAccuracy: p.gpsAccuracy,
      });

      if (!orderRes.success || !orderRes.order) {
        finalizedRef.current = false;
        try {
          if (finalizedStorageKey) localStorage.removeItem(finalizedStorageKey);
        } catch {}
        if (isMounted()) {
          setFailedNotice(orderRes.error || 'Payment succeeded, but your order could not be saved. Tap Back or contact support.');
          setPendingNotice(null);
          setVerifying(false);
        }
        return;
      }

      if (isMounted()) {
        setResolvedMallOrder(orderRes.order);
        setEventTitle(p.storeName || 'Mall Store Order');
        setTicketTier(`Collection Code: ${orderRes.order.collectionCode || orderRes.order.orderNumber}`);
        setAttendeeName(p.customerName || '');
        setPendingNotice(null);
        setVerifying(false);
      }
      try {
        localStorage.removeItem('ub_pending_payat_order');
      } catch {}
      return;
    }

    // 3. EVENT FOOD PRE-ORDER
    if (resolvedType === 'food_preorder') {
      let customItems = pendingOrder?.customItems;
      if (!Array.isArray(customItems) || customItems.length === 0) {
        customItems = [
          {
            id: `preorder_${Date.now()}`,
            name: `Event Food Pre-Order (${resolvedRef || 'Paid'})`,
            price: resolvedAmount > 0 ? resolvedAmount : 10,
            quantity: 1,
            storeId: pendingOrder?.storeId || stores[0]?.id || '',
          },
        ];
      }

      const orderRes = await createMallOrder({
        storeId: pendingOrder?.storeId || stores[0]?.id || '',
        storeName: pendingOrder?.storeName || 'Event Vendor',
        storeLocation: pendingOrder?.storeLocation || 'Event Grounds',
        customerId: pendingOrder?.customerId,
        customerQrId: pendingOrder?.customerQrId,
        customerPhone: pendingOrder?.cleanPhone || currentUser?.phone || '0820000000',
        customerName: pendingOrder?.cleanName || currentUser?.name || 'Guest',
        collectionDate: pendingOrder?.eventDate || 'Event Day',
        paymentMethod: 'payat',
        walletAmountToDeduct: pendingOrder?.walletDeduction || 0,
        customItems,
        eventId: pendingOrder?.eventId,
        checkoutType: 'COLLECTION',
      });

      if (!orderRes.success || !orderRes.order) {
        finalizedRef.current = false;
        try {
          if (finalizedStorageKey) localStorage.removeItem(finalizedStorageKey);
        } catch {}
        if (isMounted()) {
          setFailedNotice(orderRes.error || 'Payment succeeded, but your food pre-order could not be saved.');
          setPendingNotice(null);
          setVerifying(false);
        }
        return;
      }

      if (pendingOrder?.ticketId) {
        try {
          await updateDoc(doc(db, 'tickets', pendingOrder.ticketId), {
            hasFoodPreorder: true,
            preorderSummary: pendingOrder.preorderedItemsSummary || 'Food Pre-Order',
            preorderOrderId: orderRes.order.id,
            preorderTotal: pendingOrder.totalRands || resolvedAmount,
          });
        } catch {}
      }

      const wId =
        currentUser?.id && currentUser.id !== 'guest_user'
          ? currentUser.id
          : pendingOrder.customerId || '';
      if (wId) {
        for (const item of pendingOrder.customItems) {
          try {
            const resDoc: ReservationDoc = {
              walletId: wId,
              customerId: wId,
              customerName: pendingOrder.cleanName || 'Guest',
              customerPhone: pendingOrder.cleanPhone || '',
              customerQrId:
                resolveCustomerQrId(wId, pendingOrder.customerQrId || currentUser?.customerQrId) || undefined,
              storeId: item.storeId,
              storeName: item.storeName,
              eventId: pendingOrder.eventId,
              eventName: pendingOrder.eventTitle,
              itemId: item.menuItemId,
              itemName: item.name,
              quantity: item.quantity,
              price: item.price,
              total: item.price * item.quantity,
              category: item.category,
              subCategory: item.subCategory,
              isAlcohol: item.isAlcohol,
              removedIngredients: item.removedIngredients,
              collectionCode: orderRes.order.collectionCode || orderRes.order.orderNumber,
              status: 'reserved_for_event',
              paidAt: serverTimestamp(),
              createdAt: new Date().toISOString(),
            };
            await setDoc(doc(collection(db, 'reservations')), resDoc);
          } catch {}
        }
      }

      if (isMounted()) {
        setResolvedMallOrder(orderRes.order);
        setEventTitle(pendingOrder.eventTitle || 'Event Food Pre-Order');
        setTicketTier(pendingOrder.preorderedItemsSummary || 'Pre-Order Confirmed');
        setAttendeeName(pendingOrder.cleanName || '');
        setPendingNotice(null);
        setVerifying(false);
      }
      try {
        localStorage.removeItem('ub_pending_payat_order');
      } catch {}
      return;
    }

    // 4. FOOD ITEM RESERVATION
    if (resolvedType === 'food_reservation') {
      const rp = pendingOrder?.reservationPayload;
      const tp = pendingOrder?.txPayload;
      if (rp?.id) {
        try {
          await setDoc(doc(db, 'reservations', rp.id), {
            ...rp,
            paymentMethod: verifiedNetwork ? `Pay@ E-Pay (${verifiedNetwork})` : 'Pay@ Gateway',
            paidAt: serverTimestamp(),
          });
          if (tp) {
            const txRef = doc(collection(db, 'transactions'));
            await setDoc(txRef, {
              ...tp,
              timestamp: serverTimestamp(),
              createdAt: new Date().toISOString(),
            });
          }
          if (isMounted()) {
            setResolvedReservation(rp);
            setEventTitle(rp.storeName || 'Food Reservation');
            setTicketTier(`${rp.quantity}x ${rp.itemName}`);
            setAttendeeName(rp.customerName || '');
          }
        } catch {}
      }
      if (isMounted()) {
        setPendingNotice(null);
        setVerifying(false);
      }
      try {
        localStorage.removeItem('ub_pending_payat_order');
      } catch {}
      return;
    }

    // 5. EVENT TICKET (DEFAULT)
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
        const paramType = search?.get('type') || '';
        const paramPaymentKey = search?.get('paymentKey') || search?.get('sessionId') || search?.get('id') || '';
        const paramAmountCents = Number(search?.get('amount') || 0);

        let pendingOrder: any = null;
        try {
          const raw = localStorage.getItem('ub_pending_payat_order');
          if (raw) pendingOrder = JSON.parse(raw);
        } catch {}

        const resolvedType = (paramType || pendingOrder?.orderType || 'ticket') as CheckoutOrderType;
        const resolvedRef = paramRef || search?.get('orderId') || pendingOrder?.orderNumber || '';
        const resolvedTicketId =
          resolvedType === 'ticket'
            ? paramTicketId || pendingOrder?.ticketId || pendingOrder?.orderDocId || ''
            : '';
        const resolvedPaymentKey = paramPaymentKey || pendingOrder?.paymentKey || pendingOrder?.sessionId || '';
        const resolvedMode = pendingOrder?.mode;
        const resolvedAmount =
          Number.isFinite(paramAmountCents) && paramAmountCents > 0
            ? paramAmountCents / 100
            : Number(pendingOrder?.totalRands || 0);

        // Notify any open PayAtWebViewModal tab immediately via BroadcastChannel + localStorage
        const signalPayload = {
          type: 'PAYAT_OVERLAY_RETURN',
          intent: 'success',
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
        } catch {}

        // If the original checkout modal is open in another tab, let it finalize and try closing this return tab
        let parentModalActive = false;
        try {
          const activeRaw = localStorage.getItem('ub_payat_modal_active');
          if (activeRaw) {
            const parsedActive = JSON.parse(activeRaw);
            const ageMs = Date.now() - Number(parsedActive?.ts || 0);
            const matchesOrder =
              !resolvedRef ||
              !parsedActive?.orderNumber ||
              parsedActive.orderNumber === resolvedRef ||
              parsedActive.orderDocId === resolvedRef;
            if (ageMs >= 0 && ageMs < 45 * 60 * 1000 && matchesOrder) {
              parentModalActive = true;
            }
          }
        } catch {}

        if (active) {
          setOrderType(resolvedType);
          setOrderRef(resolvedRef || resolvedTicketId);
          setPendingPaymentKey(resolvedPaymentKey);
          setPendingTicketId(resolvedTicketId);
          setPendingMode(resolvedMode);
          setPendingPayload(pendingOrder);
          setTotalRands(resolvedAmount);
          if (pendingOrder?.eventTitle) setEventTitle(pendingOrder.eventTitle);
          else if (resolvedType === 'wallet_topup') setEventTitle('Wristband Wallet Top-Up');
          else if (resolvedType === 'store_order') setEventTitle(pendingOrder?.orderPayload?.storeName || 'Mall Store Order');
          else if (resolvedType === 'food_reservation') setEventTitle(pendingOrder?.reservationPayload?.storeName || 'Food Reservation');
          if (pendingOrder?.ticketTier) setTicketTier(pendingOrder.ticketTier);
          if (pendingOrder?.attendeeName) setAttendeeName(pendingOrder.attendeeName);
        }

        if (parentModalActive) {
          if (active) {
            setReturnedToParentModal(true);
            setVerifying(false);
          }
          try {
            window.close();
          } catch {}
          return;
        }

        await verifyAndFinalizeCheckout(
          {
            resolvedType,
            resolvedRef,
            resolvedTicketId,
            resolvedPaymentKey,
            resolvedAmount,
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
      await verifyAndFinalizeCheckout({
        resolvedType: orderType,
        resolvedRef: orderRef,
        resolvedTicketId: pendingTicketId,
        resolvedPaymentKey: pendingPaymentKey,
        resolvedAmount: totalRands,
        resolvedMode: pendingMode,
        pendingOrder: pendingPayload,
      });
    } finally {
      setRechecking(false);
    }
  };

  const handlePrimaryAction = () => {
    if (orderType === 'wallet_topup') {
      navigateTo('/wallet');
      return;
    }
    if (orderType === 'store_order') {
      navigateTo('/orders');
      return;
    }
    if (orderType === 'food_reservation') {
      navigateTo('/reserved');
      return;
    }
    if (orderType === 'food_preorder') {
      navigateTo('/tickets');
      return;
    }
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

  const backFallbackRoute =
    orderType === 'wallet_topup'
      ? '/wallet'
      : orderType === 'store_order' || orderType === 'food_reservation'
      ? '/stores'
      : '/events';

  if (returnedToParentModal) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 pb-28">
        <div className="w-full max-w-sm bg-[#161619] border border-emerald-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-black text-white">Payment Received</h1>
            <p className="text-xs text-gray-300 leading-relaxed">
              Your checkout has been sent back to your open Universal Band window. You can close this tab or tap below to return.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              try {
                window.close();
              } catch {}
              navigateTo(backFallbackRoute);
            }}
            className="w-full min-h-[46px] bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-2xl transition cursor-pointer"
          >
            Return to App
          </button>
        </div>
      </div>
    );
  }

  if (failedNotice) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 pb-28">
        <div className="w-full max-w-sm bg-[#161619] border border-red-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center">
          <h1 className="text-xl font-black text-white">Payment Not Completed</h1>
          <p className="text-xs text-red-200 leading-relaxed">{failedNotice}</p>
          <button
            type="button"
            onClick={() => navigateTo(backFallbackRoute)}
            className="w-full min-h-[46px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl transition cursor-pointer"
          >
            Back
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
              onClick={() => navigateTo(backFallbackRoute)}
              className="w-full min-h-[42px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl transition cursor-pointer"
            >
              Return
            </button>
          </div>
        </div>
      </div>
    );
  }

  const headingText = verifying
    ? 'Confirming Payment...'
    : orderType === 'wallet_topup'
    ? 'Wallet Topped Up!'
    : orderType === 'store_order'
    ? 'Order Confirmed!'
    : orderType === 'food_preorder'
    ? 'Food Pre-Order Confirmed!'
    : orderType === 'food_reservation'
    ? 'Reservation Confirmed!'
    : 'Your Ticket Is Ready!';

  const subText = verifying
    ? 'Finalizing your Pay@ E-Pay payment confirmation.'
    : orderType === 'wallet_topup'
    ? 'Your Wristband Wallet has been credited and is ready to spend.'
    : orderType === 'store_order' || orderType === 'food_preorder' || orderType === 'food_reservation'
    ? 'Thank you! Your paid order has been sent to the vendor.'
    : 'Thank you for your purchase. Your ticket pass is active and ready for event entry.';

  const primaryBtnLabel =
    orderType === 'wallet_topup'
      ? 'View My Wallet'
      : orderType === 'store_order'
      ? 'View My Orders'
      : orderType === 'food_reservation'
      ? 'View My Reservations'
      : orderType === 'food_preorder'
      ? 'View My Tickets'
      : 'Show My Ticket Pass';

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
            {headingText}
          </h1>
          <p className="text-xs text-gray-300 leading-relaxed">
            {subText}
          </p>
        </div>

        {/* Receipt Summary Card */}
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
              <span className="text-gray-400">
                {orderType === 'ticket' ? 'Event' : 'Store / Event'}
              </span>
              <span className="text-white font-bold text-right truncate max-w-[180px]">
                {eventTitle}
              </span>
            </div>
            {(resolvedTicket?.ticketId || resolvedMallOrder?.orderNumber || resolvedReservation?.collectionCode || orderRef) && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">Reference</span>
                <span className="text-[#FACC15] font-mono font-black">
                  {resolvedTicket?.ticketId || resolvedMallOrder?.orderNumber || resolvedReservation?.collectionCode || orderRef}
                </span>
              </div>
            )}
            {(resolvedMallOrder?.collectionCode || resolvedMallOrder?.deliveryPin) && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">
                  {resolvedMallOrder?.collectionMethod === 'DELIVERY' ? 'Delivery PIN' : 'Collection Code'}
                </span>
                <span className="text-emerald-300 font-mono font-black">
                  {resolvedMallOrder?.collectionMethod === 'DELIVERY'
                    ? (resolvedMallOrder.deliveryPin || resolvedMallOrder.collectionCode)
                    : resolvedMallOrder.collectionCode}
                </span>
              </div>
            )}
            {ticketTier && orderType !== 'wallet_topup' && (
              <div className="flex justify-between gap-2">
                <span className="text-gray-400">
                  {orderType === 'ticket' ? 'Ticket Tier' : 'Summary'}
                </span>
                <span className="text-white font-bold text-right truncate max-w-[180px]">{ticketTier}</span>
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
                <span className="text-gray-400">Customer</span>
                <span className="text-white font-bold">{attendeeName}</span>
              </div>
            )}
            {(() => {
              const rawItems: any[] =
                (Array.isArray(resolvedMallOrder?.items) && resolvedMallOrder.items.length > 0
                  ? resolvedMallOrder.items
                  : null) ||
                (Array.isArray(pendingPayload?.orderPayload?.items) && pendingPayload.orderPayload.items.length > 0
                  ? pendingPayload.orderPayload.items
                  : null) ||
                (Array.isArray(pendingPayload?.customItems) && pendingPayload.customItems.length > 0
                  ? pendingPayload.customItems
                  : null) ||
                (resolvedReservation
                  ? [
                      {
                        name: resolvedReservation.itemName,
                        quantity: resolvedReservation.quantity || 1,
                        price: resolvedReservation.price,
                        total: resolvedReservation.total,
                        removedIngredients: resolvedReservation.removedIngredients,
                      },
                    ]
                  : []) ||
                [];

              const fallbackTicketItems =
                rawItems.length === 0 && orderType === 'ticket' && (resolvedTicket || eventTitle)
                  ? [
                      {
                        name: `${resolvedTicket?.eventTitle || eventTitle} (${resolvedTicket?.ticketTier || ticketTier})`,
                        quantity: resolvedTicket?.quantity || 1,
                        total: totalRands > 0 ? totalRands : undefined,
                      },
                    ]
                  : [];

              const displayItems = rawItems.length > 0 ? rawItems : fallbackTicketItems;
              if (displayItems.length === 0) return null;

              return (
                <div className="pt-2 mt-1 border-t border-white/10 space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#FACC15] block">
                    Items Paid For
                  </span>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {displayItems.map((it: any, idx: number) => {
                      const qty = Number(it.quantity || 1);
                      const lineTotal =
                        typeof it.total === 'number'
                          ? it.total
                          : typeof it.price === 'number'
                          ? it.price * qty
                          : undefined;
                      return (
                        <div key={`${it.name || 'item'}-${idx}`} className="flex items-start justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="text-white font-bold block">
                              {qty > 1 ? `${qty}x ` : ''}
                              {it.name}
                            </span>
                            {Array.isArray(it.removedIngredients) && it.removedIngredients.length > 0 && (
                              <span className="text-[10px] text-rose-300 block">
                                No {it.removedIngredients.join(', ')}
                              </span>
                            )}
                          </div>
                          {typeof lineTotal === 'number' && Number.isFinite(lineTotal) && (
                            <span className="text-gray-200 font-mono font-bold shrink-0">
                              R{lineTotal.toFixed(2)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
            {formattedRands && (
              <div className="flex justify-between gap-2 pt-1.5 border-t border-white/10">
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
            onClick={handlePrimaryAction}
            className="w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-yellow-400/20 disabled:opacity-50"
          >
            {orderType === 'wallet_topup' ? (
              <Wallet className="w-4 h-4 stroke-[2.5]" />
            ) : orderType === 'store_order' || orderType === 'food_preorder' || orderType === 'food_reservation' ? (
              <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <TicketIcon className="w-4 h-4 stroke-[2.5]" />
            )}
            <span>{primaryBtnLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo(backFallbackRoute)}
            className="w-full min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <span>Done</span>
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
