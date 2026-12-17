import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { MallOrder } from '../../types';
import { MALL_FEES, getDeliveryOptionLabel } from '../../utils/mallFees';
import { isValidCoordinatePair, parseCoordsFromAddress } from '../../utils/gpsHelper';
import { DriverMapModal } from '../modals/DriverMapModal';
import { DeliveryLiveChatModal } from './DeliveryLiveChatModal';
import {
  X,
  CheckCircle2,
  Phone,
  Calendar,
  MapPin,
  Sparkles,
  Download,
  Info,
  ShieldCheck,
  User,
  MessageSquare,
  Radio,
} from 'lucide-react';

interface MallOrderSuccessModalProps {
  order: MallOrder | null;
  isOpen: boolean;
  onClose: () => void;
  initialSubModal?: 'summary' | 'map' | 'chat';
}

export const MallOrderSuccessModal: React.FC<MallOrderSuccessModalProps> = ({
  order,
  isOpen,
  onClose,
  initialSubModal = 'summary',
}) => {
  const { navigateTo, mallOrders, stores } = useApp();
  const [showLiveMap, setShowLiveMap] = useState<boolean>(false);
  const [showDeliveryChat, setShowDeliveryChat] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      setShowLiveMap(false);
      setShowDeliveryChat(false);
      return;
    }
    if (initialSubModal === 'map') {
      setShowLiveMap(true);
      setShowDeliveryChat(false);
    } else if (initialSubModal === 'chat') {
      setShowDeliveryChat(true);
      setShowLiveMap(false);
    } else {
      setShowLiveMap(false);
      setShowDeliveryChat(false);
    }
  }, [isOpen, order?.id, initialSubModal]);

  if (!isOpen || !order) return null;

  const liveOrder = mallOrders.find((o) => o.id === order.id) || order;
  const isDelivery = liveOrder.collectionMethod === 'DELIVERY';
  const isToday = liveOrder.isTodayCollection || liveOrder.collectionDate === 'Today';
  const isDeliveryActive =
    isDelivery &&
    liveOrder.status !== 'delivered' &&
    liveOrder.status !== 'collected' &&
    liveOrder.status !== 'cancelled';

  const hostStore = stores.find((s) => s.id === liveOrder.storeId);
  const storeLat = liveOrder.storeLat ?? liveOrder.vendorLat ?? hostStore?.lat;
  const storeLng = liveOrder.storeLng ?? liveOrder.vendorLng ?? hostStore?.lng;
  const parsedAddr = parseCoordsFromAddress(liveOrder.deliveryAddress || liveOrder.customerAddress);
  const customerLat = liveOrder.deliveryLat ?? liveOrder.customerLat ?? parsedAddr?.lat;
  const customerLng = liveOrder.deliveryLng ?? liveOrder.customerLng ?? parsedAddr?.lng;
  const hasDriverGps = isValidCoordinatePair(liveOrder.driverLat, liveOrder.driverLng);

  const unreadDriverCount = (liveOrder.deliveryMessages || []).filter((m) => {
    if (m.senderRole !== 'driver') return false;
    if (!liveOrder.lastDeliveryCustomerReadAt) return true;
    return m.timestamp > liveOrder.lastDeliveryCustomerReadAt;
  }).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-white text-black rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]">
        {/* Header - Limpopo Blue #0D47A1 */}
        <div className="bg-[#0D47A1] text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            <div>
              <h2 className="text-sm font-black tracking-tight leading-tight">
                {isDelivery ? 'Delivery Order Confirmed!' : 'Order Paid & Confirmed!'}
              </h2>
              <p className="text-[10px] text-blue-200">
                Universal Band Mall • {liveOrder.orderNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 overflow-y-auto space-y-3.5 text-center">
          {/* DELIVERY TRACKER & DRIVER BADGE */}
          {isDelivery ? (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-[#0D47A1]/30 rounded-2xl p-3 text-left space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-[#0D47A1] tracking-wider flex items-center gap-1">
                  <span>🛵</span>
                  <span>DELIVERY SERVICE MODULE</span>
                </span>
                <span className="bg-[#0D47A1] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                  {liveOrder.status === 'delivered'
                    ? 'DELIVERED'
                    : liveOrder.status === 'out_for_delivery' || liveOrder.status === 'collected_by_driver'
                    ? 'ON THE WAY'
                    : liveOrder.deliveryDriverId
                    ? 'DRIVER ASSIGNED'
                    : liveOrder.status === 'ready_for_pickup'
                    ? 'READY FOR DRIVER'
                    : 'PREPARING'}
                </span>
              </div>

              {liveOrder.deliveryDriverName ? (
                <div className="bg-white p-2.5 rounded-xl border border-blue-200 text-xs text-gray-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-500 font-bold">Assigned Courier:</span>
                    {isDeliveryActive && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                        <Radio className="w-2.5 h-2.5 animate-pulse" />
                        {hasDriverGps ? 'Live GPS Active' : 'Connecting GPS'}
                      </span>
                    )}
                  </div>
                  <div className="font-black text-sm text-[#0D47A1]">
                    {liveOrder.deliveryDriverName}
                  </div>
                  <div className="text-[11px] text-gray-600 flex items-center justify-between pt-0.5">
                    <span>Plate: <strong>{liveOrder.deliveryDriverPlate || 'Courier'}</strong></span>
                    {liveOrder.deliveryDriverPhone && (
                      <a href={`tel:${liveOrder.deliveryDriverPhone}`} className="text-[#0D47A1] font-bold underline">
                        {liveOrder.deliveryDriverPhone}
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white/80 p-2 rounded-xl border border-blue-200 text-xs text-blue-900 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>Looking for closest driver in the area to accept...</span>
                </div>
              )}

              <div className="text-[11px] text-gray-700">
                <strong>Drop-Off Destination:</strong> {liveOrder.deliveryAddress || 'Your Address'}
              </div>

              {/* Live Driver Location & Real-Time Chat / Voice Notes Actions */}
              {isDeliveryActive && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowLiveMap(true)}
                    className="py-2.5 px-2.5 bg-[#0D47A1] hover:bg-blue-900 active:scale-95 text-white font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow transition"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#FACC15]" />
                    <span>Live Driver Map</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowDeliveryChat(true)}
                    className="relative py-2.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow transition"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat &amp; Voice Notes</span>
                    {unreadDriverCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-[#FACC15] text-black text-[9px] font-black">
                        {unreadDriverCount}
                      </span>
                    )}
                  </button>
                </div>
              )}

              {!isDeliveryActive && (liveOrder.deliveryMessages?.length || 0) > 0 && (
                <button
                  type="button"
                  onClick={() => setShowDeliveryChat(true)}
                  className="w-full py-2 px-3 bg-white hover:bg-gray-100 text-[#0D47A1] border border-blue-200 font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>View Delivery Chat History ({liveOrder.deliveryMessages?.length})</span>
                </button>
              )}
            </div>
          ) : (
            isToday && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-left flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-black text-emerald-900">
                    ⚡ TODAY PICKUP: Store Owner Notified!
                  </h4>
                  <p className="text-[11px] text-emerald-700 mt-0.5 leading-snug">
                    The store owner at <strong>{liveOrder.storeName}</strong> has received a notification showing what you ordered and is preparing your parcel.
                  </p>
                </div>
              </div>
            )
          )}

          {/* Large Alphanumeric Code / PIN */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-2.5">
            <span className="text-[10px] font-black uppercase text-gray-500 tracking-wider block">
              {isDelivery ? 'Customer Delivery PIN (Backup)' : 'Collection Code'}
            </span>
            <span className="text-xl font-black text-[#0D47A1] tracking-widest font-mono">
              {isDelivery ? (liveOrder.deliveryPin || liveOrder.collectionCode || '—') : liveOrder.collectionCode}
            </span>
          </div>

          {/* Linked to Profile ONE QR */}
          <div className="bg-blue-50 p-4 rounded-2xl border border-[#0D47A1]/25 flex flex-col items-center justify-center space-y-2.5">
            <p className="text-xs font-extrabold text-[#0D47A1]">
              {isDelivery
                ? 'Added to your Profile ONE QR — show your Profile ONE QR to the driver on drop-off'
                : 'Added to your Profile ONE QR — show your Profile ONE QR at the store counter to collect'}
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigateTo('/profile');
              }}
              className="w-full min-h-[44px] py-2.5 px-4 bg-[#0D47A1] hover:bg-blue-900 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <User className="w-4 h-4" />
              <span>Open My ONE QR on Profile</span>
            </button>
          </div>

          {/* Order Details & Store Info */}
          <div className="bg-gray-50 rounded-2xl p-3 border border-gray-200 text-left space-y-1.5 text-xs text-gray-700">
            <div className="flex items-center justify-between font-bold text-gray-900 pb-1 border-b border-gray-200">
              <span>{liveOrder.storeName}</span>
              <span className="text-[#D32F2F]">R{liveOrder.total.toFixed(2)} Paid</span>
            </div>

            <div className="flex items-center gap-1.5 text-gray-600 text-[11px]">
              <Calendar className="w-3.5 h-3.5 text-[#0D47A1] shrink-0" />
              <span>
                Type: <strong>{isDelivery ? getDeliveryOptionLabel(liveOrder.deliveryType, liveOrder.deliveryTypeLabel) : 'In-Store Collection'}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-gray-600 text-[11px]">
              <Phone className="w-3.5 h-3.5 text-[#D32F2F] shrink-0" />
              <span>Customer Phone: <strong>{liveOrder.customerPhone}</strong></span>
            </div>

            {isDelivery && typeof liveOrder.deliveryFee === 'number' && (
              <div className="text-[11px] text-emerald-700 font-bold">
                Delivery Fee ({getDeliveryOptionLabel(liveOrder.deliveryType, liveOrder.deliveryTypeLabel)}): R{liveOrder.deliveryFee.toFixed(2)} Included
              </div>
            )}

            <div className="pt-1.5 text-[11px] text-gray-600 border-t border-gray-200">
              <span className="font-bold text-gray-800 block mb-0.5">Items Ordered ({liveOrder.totalQuantity}):</span>
              <ul className="list-disc list-inside space-y-0.5 text-gray-600">
                {liveOrder.items.map((item, idx) => (
                  <li key={idx} className="text-left py-0.5">
                    <span className="font-semibold text-gray-800">
                      {item.quantity}x {item.name}
                    </span>{' '}
                    <span>(R{(item.price * item.quantity).toFixed(2)})</span>
                    {item.removedIngredients && item.removedIngredients.length > 0 && (
                      <span className="block text-[10px] font-bold text-rose-700 pl-4">
                        ⚠️ Request: No {item.removedIngredients.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(', No ')}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Phone Lookup Collection Explainer Card (for collection) */}
          {!isDelivery && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-left text-xs text-amber-900 space-y-1">
              <div className="flex items-center gap-1.5 font-black text-amber-950">
                <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>No QR Code with you?</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-800">
                You can also collect your parcel by giving the vendor your phone number (<strong>{liveOrder.customerPhone}</strong>).{' '}
                {MALL_FEES.PHONE_LOOKUP_TOTAL > 0 ? (
                  <>
                    When using phone lookup, an <strong>R{MALL_FEES.PHONE_LOOKUP_TOTAL.toFixed(2)} fee</strong> is charged (R{MALL_FEES.PHONE_LOOKUP_STORE_SHARE} to the store owner&apos;s wallet, R{MALL_FEES.PHONE_LOOKUP_PLATFORM_SHARE} to Universal Band Mall).
                  </>
                ) : (
                  <>Testing mode active: phone lookup collection currently has <strong>R0.00 fee</strong>.</>
                )}
              </p>
            </div>
          )}
        </div>

        {/* Footer Close Button - Limpopo Red #D32F2F */}
        <div className="p-3 bg-gray-50 border-t border-gray-200 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 px-4 bg-[#D32F2F] hover:bg-red-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95 cursor-pointer"
          >
            Done • Save to My Orders
          </button>
        </div>
      </div>

      {/* Live Customer Map Viewer */}
      {showLiveMap && (
        <DriverMapModal
          isOpen={showLiveMap}
          onClose={() => setShowLiveMap(false)}
          viewerRole="customer"
          orderId={liveOrder.id}
          orderNumber={liveOrder.orderNumber}
          orderStatus={liveOrder.status}
          storeLat={storeLat}
          storeLng={storeLng}
          customerLat={customerLat}
          customerLng={customerLng}
          driverLat={liveOrder.driverLat}
          driverLng={liveOrder.driverLng}
          driverName={liveOrder.deliveryDriverName}
          driverPlate={liveOrder.deliveryDriverPlate}
          driverPhone={liveOrder.deliveryDriverPhone}
          driverLocationUpdatedAt={liveOrder.driverLocationUpdatedAt}
          storeLabel={liveOrder.storeName || liveOrder.storeLocation}
          customerLabel={liveOrder.deliveryAddress || liveOrder.customerName}
          unreadChatCount={unreadDriverCount}
          onOpenChat={() => {
            setShowLiveMap(false);
            setShowDeliveryChat(true);
          }}
        />
      )}

      {/* Live Customer <-> Driver Chat & Voice Notes */}
      {showDeliveryChat && (
        <DeliveryLiveChatModal
          order={liveOrder}
          isOpen={showDeliveryChat}
          onClose={() => setShowDeliveryChat(false)}
          viewerRole="customer"
          onOpenLiveMap={() => {
            setShowDeliveryChat(false);
            setShowLiveMap(true);
          }}
        />
      )}
    </div>
  );
};
