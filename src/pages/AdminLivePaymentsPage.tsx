import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { isAuthorizedAdminEmail } from '../utils/cryptoHelper';
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Ticket as TicketIcon,
  ShoppingBag,
} from 'lucide-react';

export const AdminLivePaymentsPage: React.FC = () => {
  const {
    currentUser,
    firebaseUser,
    confirmTicketPaymentManually,
    confirmMallOrderPaymentManually,
    tickets,
    mallOrders,
    navigateTo,
  } = useApp();

  const isUserLoggedIn = Boolean(
    firebaseUser ||
      (currentUser?.isRegistered && currentUser?.id !== 'guest_user')
  );

  const has5LocksPassed =
    typeof window !== 'undefined' &&
    sessionStorage.getItem('ub_admin_5locks_passed') === 'true' &&
    localStorage.getItem('ub_admin_session') === 'true';

  const isAdmin = Boolean(
    firebaseUser &&
      isUserLoggedIn &&
      has5LocksPassed &&
      isAuthorizedAdminEmail(firebaseUser.email || undefined) &&
      isAuthorizedAdminEmail(currentUser?.email)
  );

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const handleConfirmTicket = async (ticketId: string, label: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setConfirmingId(ticketId);
    try {
      const ok = await confirmTicketPaymentManually(ticketId);
      if (ok) {
        setSuccessMsg(`Approved payment for ticket ${label} (${ticketId}). Status updated to PAID.`);
      } else {
        setErrorMsg(`Could not approve ticket ${ticketId}. Please try again.`);
      }
    } finally {
      setConfirmingId(null);
    }
  };

  const handleConfirmOrder = async (orderId: string, label: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setConfirmingId(orderId);
    try {
      const ok = await confirmMallOrderPaymentManually(orderId);
      if (ok) {
        setSuccessMsg(`Approved payment for order ${label}. Status updated to PAID.`);
      } else {
        setErrorMsg(`Could not approve order ${label}. Please try again.`);
      }
    } finally {
      setConfirmingId(null);
    }
  };

  if (!isAdmin) {
    return (
      <div className="pb-24 pt-6 px-4 max-w-md mx-auto">
        <div className="bg-[#1A1A1A] border border-rose-500/30 rounded-2xl p-6 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-rose-400 mx-auto" />
          <h1 className="text-lg font-extrabold text-white">Admin Access Only</h1>
          <p className="text-xs text-gray-400">
            Pending Payment Approvals are restricted to authorized administrators.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="min-h-[44px] px-5 bg-[#FACC15] text-black font-black text-xs rounded-xl cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const waitingTicketsList = tickets.filter(
    (t) => t.paymentStatus === 'WAITING FOR PAYMENT' || t.paymentStatus === 'PENDING_PAYMENT'
  );
  const waitingOrdersList = mallOrders.filter(
    (o) => o.paymentStatus === 'WAITING FOR PAYMENT' || o.status === 'new_order'
  );

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-5">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigateTo('/admin/payshap-settings')}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#FACC15]" />
          <span>Admin Settings</span>
        </button>

        <span className="text-xs font-bold text-[#FACC15] tracking-wide">
          Manual Approvals
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-[#FACC15]" />
          <span>Pending Payment Approvals</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Review waiting customer tickets and orders and manually confirm payments once verified.
        </p>
      </div>

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Manual Approval Queue */}
      <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-black text-white uppercase tracking-wider">
            Waiting for Payment ({waitingTicketsList.length + waitingOrdersList.length})
          </h3>
          <span className="text-[10px] font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full">
            Manual Approval Only
          </span>
        </div>

        <p className="text-[11px] text-gray-400 leading-relaxed">
          Tap Confirm Payment below after verifying a customer&apos;s transfer to mark their ticket or order as PAID.
        </p>

        {waitingTicketsList.length === 0 && waitingOrdersList.length === 0 ? (
          <p className="text-xs text-gray-400 py-4 text-center bg-black/40 rounded-xl border border-white/5">
            No orders or tickets currently waiting for payment.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {waitingTicketsList.map((t) => (
              <div
                key={t.id}
                className="bg-black/60 p-3 rounded-xl border border-white/10 space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <TicketIcon className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {t.eventName || t.eventTitle}
                      </p>
                      <p className="text-[11px] text-gray-300 truncate">
                        {t.attendeeName || t.customerName}
                        {t.attendeePhone || t.customerPhone
                          ? ` · ${t.attendeePhone || t.customerPhone}`
                          : ''}
                      </p>
                      <p className="text-[11px] text-gray-400 font-mono">
                        ID: {t.id}
                        {t.payshapReference ? ` · Ref: ${t.payshapReference}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#FACC15] font-mono shrink-0">
                    {t.price}
                  </span>
                </div>

                {t.selectedBank && (
                  <div className="bg-white/5 border border-[#FACC15]/30 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-[#FACC15] flex items-center justify-between">
                    <span>Customer Bank:</span>
                    <span className="text-white">{t.selectedBank}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={confirmingId === t.id}
                  onClick={() =>
                    void handleConfirmTicket(t.id, t.eventName || t.eventTitle || t.id)
                  }
                  className="w-full min-h-[42px] bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {confirmingId === t.id ? 'CONFIRMING...' : 'Confirm Payment (Mark PAID)'}
                  </span>
                </button>
              </div>
            ))}

            {waitingOrdersList.map((o) => (
              <div
                key={o.id}
                className="bg-black/60 p-3 rounded-xl border border-white/10 space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <ShoppingBag className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {o.storeName} · {o.orderNumber}
                      </p>
                      <p className="text-[11px] text-gray-300 truncate">
                        {o.customerName}
                        {o.customerPhone ? ` · ${o.customerPhone}` : ''}
                      </p>
                      <p className="text-[11px] text-gray-400 font-mono">
                        Ref: {o.collectionCode || o.id}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#FACC15] font-mono shrink-0">
                    R{Number(o.total || 0).toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={confirmingId === o.id}
                  onClick={() =>
                    void handleConfirmOrder(o.id, `${o.storeName} ${o.orderNumber}`)
                  }
                  className="w-full min-h-[42px] bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {confirmingId === o.id ? 'CONFIRMING...' : 'Confirm Payment (Mark PAID)'}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLivePaymentsPage;
