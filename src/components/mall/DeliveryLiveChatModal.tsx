import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MallOrder } from '../../types';
import { db, doc, onSnapshot } from '../../supabase';
import { getDeliveryOptionLabel } from '../../utils/mallFees';
import { ensureMicrophonePermission } from '../../utils/nativePermissions';
import {
  X,
  Send,
  Mic,
  Square,
  Phone,
  MapPin,
  Trash2,
  Bike,
  User,
  Lock,
  Radio,
} from 'lucide-react';

interface DeliveryLiveChatModalProps {
  order: MallOrder | null;
  isOpen: boolean;
  onClose: () => void;
  viewerRole: 'customer' | 'driver';
  onOpenLiveMap?: () => void;
}

export const DeliveryLiveChatModal: React.FC<DeliveryLiveChatModalProps> = ({
  order,
  isOpen,
  onClose,
  viewerRole,
  onOpenLiveMap,
}) => {
  const { mallOrders, sendDeliveryChatMessage, markDeliveryChatRead } = useApp();

  const [directSnapshotOrder, setDirectSnapshotOrder] = useState<MallOrder | null>(null);
  const [textInput, setTextInput] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Voice Note Recording State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSec, setRecordingSec] = useState<number>(0);
  const [pendingAudioUrl, setPendingAudioUrl] = useState<string | null>(null);
  const [pendingAudioDuration, setPendingAudioDuration] = useState<number>(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordSecRef = useRef<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const contextOrder = order ? mallOrders.find((o) => o.id === order.id) : undefined;
  const liveOrder = directSnapshotOrder?.id === order?.id
    ? { ...(contextOrder || order!), ...directSnapshotOrder }
    : contextOrder || order;

  const stopRecordingCleanup = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {}
      });
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setIsRecording(false);
  };

  useEffect(() => {
    if (!isOpen || !order?.id) {
      stopRecordingCleanup();
      setPendingAudioUrl(null);
      setPendingAudioDuration(0);
      setErrorMsg(null);
      return;
    }

    const unsub = onSnapshot(
      doc(db, 'mall_orders', order.id),
      (snap) => {
        if (snap.exists()) {
          setDirectSnapshotOrder({ id: snap.id, ...(snap.data() as any) } as MallOrder);
        }
      },
      () => {}
    );

    return () => {
      unsub();
      stopRecordingCleanup();
    };
  }, [isOpen, order?.id]);

  const messages = Array.isArray(liveOrder?.deliveryMessages) ? liveOrder!.deliveryMessages : [];

  useEffect(() => {
    if (!isOpen || !liveOrder?.id) return;
    void markDeliveryChatRead(liveOrder.id, viewerRole);
  }, [isOpen, liveOrder?.id, messages.length, viewerRole]);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, messages.length]);

  if (!isOpen || !liveOrder) return null;

  const isDeliveryActive =
    liveOrder.status !== 'delivered' &&
    liveOrder.status !== 'collected' &&
    liveOrder.status !== 'cancelled';

  const counterpartName =
    viewerRole === 'customer'
      ? liveOrder.deliveryDriverName || 'Waiting for Driver'
      : liveOrder.customerName || 'Customer';

  const counterpartPhone =
    viewerRole === 'customer'
      ? liveOrder.deliveryDriverPhone || ''
      : liveOrder.customerPhone || '';

  const deliveryOptionLabel = getDeliveryOptionLabel(
    liveOrder.deliveryType,
    liveOrder.deliveryTypeLabel
  );

  const quickReplies =
    viewerRole === 'customer'
      ? [
          "I'm outside waiting",
          'Please call when you arrive',
          'At the main gate',
        ]
      : [
          'On my way to pick up your order',
          'Collected parcel — heading to you now',
          "I've arrived outside",
        ];

  const handleToggleVoiceRecord = async () => {
    if (!isDeliveryActive) return;
    setErrorMsg(null);

    if (isRecording && mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        stopRecordingCleanup();
      }
      return;
    }

    const perm = await ensureMicrophonePermission();
    if (!perm.granted) {
      setErrorMsg(perm.message || 'Microphone permission is required to record voice notes.');
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMsg('Voice recording is not supported on this device/browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      recordSecRef.current = 0;
      setRecordingSec(0);

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { audioBitsPerSecond: 24000 });
      } catch {
        recorder = new MediaRecorder(stream);
      }
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const finalSec = Math.max(1, recordSecRef.current);
        stopRecordingCleanup();

        if (blob.size <= 0) return;
        if (blob.size > 400 * 1024) {
          setErrorMsg('Voice note too large. Please keep voice notes under 30 seconds.');
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setPendingAudioUrl(reader.result);
            setPendingAudioDuration(finalSec);
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setIsRecording(true);

      recordTimerRef.current = setInterval(() => {
        recordSecRef.current += 1;
        setRecordingSec(recordSecRef.current);
        if (recordSecRef.current >= 30 && mediaRecorderRef.current?.state === 'recording') {
          try {
            mediaRecorderRef.current.stop();
          } catch {}
        }
      }, 1000);
    } catch {
      stopRecordingCleanup();
      setErrorMsg('Microphone permission denied or unavailable.');
    }
  };

  const handleSend = async (e?: React.FormEvent, overrideText?: string) => {
    if (e) e.preventDefault();
    if (!isDeliveryActive || isSending) return;

    const cleanText = (overrideText !== undefined ? overrideText : textInput).trim();
    if (!cleanText && !pendingAudioUrl) return;

    setIsSending(true);
    setErrorMsg(null);
    const res = await sendDeliveryChatMessage({
      orderId: liveOrder.id,
      senderRole: viewerRole,
      text: cleanText,
      audioUrl: pendingAudioUrl || undefined,
      audioDurationSec: pendingAudioDuration || undefined,
    });
    setIsSending(false);

    if (res.success) {
      if (overrideText === undefined) setTextInput('');
      setPendingAudioUrl(null);
      setPendingAudioDuration(0);
    } else {
      setErrorMsg(res.error || 'Could not send message.');
    }
  };

  const formatDuration = (sec?: number) => {
    if (!sec || sec <= 0) return 'VN';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const formatMsgTime = (iso?: string) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md h-[90vh] max-h-[780px] bg-[#111317] text-white rounded-3xl overflow-hidden border border-white/15 shadow-2xl flex flex-col">
        {/* Top Header */}
        <div className="bg-[#0D47A1] px-4 py-3 flex items-center justify-between gap-2 shrink-0 shadow">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              {viewerRole === 'customer' ? (
                <Bike className="w-5 h-5 text-[#FACC15]" />
              ) : (
                <User className="w-5 h-5 text-[#FACC15]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-black truncate">{counterpartName}</h3>
                {isDeliveryActive && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-400 text-black text-[9px] font-black shrink-0">
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    LIVE
                  </span>
                )}
              </div>
              <p className="text-[10px] text-blue-100 truncate">
                {liveOrder.orderNumber} • {deliveryOptionLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenLiveMap && (
              <button
                type="button"
                onClick={onOpenLiveMap}
                className="px-2.5 py-1.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-black font-black text-[10px] flex items-center gap-1 cursor-pointer shadow"
                title="View Live Driver Map"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Live Map</span>
              </button>
            )}
            {counterpartPhone && (
              <a
                href={`tel:${counterpartPhone}`}
                className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black transition"
                title="Call"
              >
                <Phone className="w-4 h-4" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Delivery Period Banner */}
        <div className="bg-[#181B22] border-b border-white/10 px-3.5 py-2 flex items-center justify-between text-[11px] shrink-0">
          <span className="text-gray-300 truncate">
            {viewerRole === 'customer'
              ? liveOrder.deliveryDriverName
                ? `${liveOrder.deliveryDriverName} (${liveOrder.deliveryDriverPlate || 'Courier'})`
                : 'Driver will appear here as soon as assigned'
              : `Drop-off: ${liveOrder.deliveryAddress || 'Customer Address'}`}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase shrink-0 ${
              isDeliveryActive
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-gray-700 text-gray-300'
            }`}
          >
            {liveOrder.status.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#0C0E12]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-gray-400">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                <Mic className="w-6 h-6 text-[#FACC15]" />
              </div>
              <p className="text-xs font-black text-white">
                Delivery Chat &amp; Voice Notes
              </p>
              <p className="text-[11px] max-w-xs leading-relaxed">
                {viewerRole === 'customer'
                  ? 'Send a message or tap the microphone to send a voice note to your driver during this delivery.'
                  : 'Message or send a voice note to the customer during pickup and drop-off.'}
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderRole === viewerRole;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 space-y-1.5 shadow ${
                      isMine
                        ? 'bg-[#0D47A1] text-white rounded-br-sm border border-blue-400/30'
                        : 'bg-[#1D2028] text-gray-100 rounded-bl-sm border border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[10px] opacity-80">
                      <span className="font-black">
                        {isMine ? 'You' : msg.senderName}
                      </span>
                      <span className="font-mono">{formatMsgTime(msg.timestamp)}</span>
                    </div>

                    {msg.audioUrl && (
                      <div className="bg-black/30 rounded-xl p-2 space-y-1 border border-white/10">
                        <div className="flex items-center justify-between text-[10px] font-bold text-[#FACC15]">
                          <span className="flex items-center gap-1">
                            <Mic className="w-3 h-3" />
                            <span>Voice Note</span>
                          </span>
                          <span className="font-mono">{formatDuration(msg.audioDurationSec)}</span>
                        </div>
                        <audio controls src={msg.audioUrl} className="w-full h-8" />
                      </div>
                    )}

                    {msg.text && !(msg.audioUrl && msg.text === '🎤 Voice note') && (
                      <p className="text-xs leading-relaxed whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Composer / Closed Banner */}
        {!isDeliveryActive ? (
          <div className="p-3.5 bg-[#181B22] border-t border-white/10 flex items-center justify-center gap-2 text-xs text-gray-300 shrink-0">
            <Lock className="w-4 h-4 text-gray-400 shrink-0" />
            <span>
              Delivery ended — chat and voice notes are only open during an active delivery.
            </span>
          </div>
        ) : (
          <div className="p-3 bg-[#161920] border-t border-white/10 space-y-2 shrink-0">
            {errorMsg && (
              <div className="text-[11px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-xl px-3 py-1.5">
                {errorMsg}
              </div>
            )}

            {/* Quick Reply Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {quickReplies.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isSending}
                  onClick={() => void handleSend(undefined, q)}
                  className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold text-gray-200 whitespace-nowrap transition cursor-pointer shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Pending Recorded Voice Note Preview */}
            {pendingAudioUrl && (
              <div className="bg-black/50 border border-[#FACC15]/40 rounded-2xl p-2.5 flex items-center gap-2">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-black text-[#FACC15]">
                    <span>Voice Note Ready ({formatDuration(pendingAudioDuration)})</span>
                    <span>Tap Send →</span>
                  </div>
                  <audio controls src={pendingAudioUrl} className="w-full h-8" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingAudioUrl(null);
                    setPendingAudioDuration(0);
                  }}
                  className="p-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white transition cursor-pointer shrink-0"
                  title="Discard voice note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Active Recording Banner */}
            {isRecording && (
              <div className="bg-rose-950/80 border border-rose-500/60 rounded-2xl px-3 py-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-black text-rose-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  <span>Recording Voice Note... {formatDuration(recordingSec)} / 0:30</span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleVoiceRecord}
                  className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={(e) => void handleSend(e)} className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleVoiceRecord}
                disabled={isSending}
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                  isRecording
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-white/10 hover:bg-white/20 text-[#FACC15]'
                }`}
                title={isRecording ? 'Stop recording' : 'Record Voice Note (VN)'}
              >
                {isRecording ? <Square className="w-4 h-4 fill-current" /> : <Mic className="w-5 h-5" />}
              </button>

              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={
                  pendingAudioUrl
                    ? 'Optional caption or tap Send...'
                    : viewerRole === 'customer'
                    ? 'Message your driver...'
                    : 'Message customer...'
                }
                className="flex-1 bg-black/60 border border-white/15 rounded-full px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
              />

              <button
                type="submit"
                disabled={isSending || (!textInput.trim() && !pendingAudioUrl)}
                className="w-10 h-10 rounded-full bg-[#FACC15] hover:bg-yellow-300 disabled:opacity-40 text-black flex items-center justify-center shrink-0 transition cursor-pointer shadow"
                title="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
export default DeliveryLiveChatModal;
