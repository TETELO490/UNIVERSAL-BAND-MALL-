import React, { useEffect, useState } from 'react';
import { doc, onSnapshot, db } from '../../supabase';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isUserVerifiedAdminSession } from '../../utils/legacyCleanup';
import {
  checkSnapScanPaymentStatus,
  getSnapScanPublicConfig,
  submitSnapScanManualProof,
  toggleSnapScanOrderPaid,
} from '../../utils/snapscanHelper';

export interface SnapScanWebViewModalProps {
  isOpen: boolean;
  orderDocId: string;
  orderNumber: string;
  totalRands: number;
  pressedPayLabel: string;
  attempts: string[];
  paymentUrl: string;
  onAttemptAdded?: (hhmm: string) => void;
  onPaymentSuccess?: () => void;
  onClose: () => void;
}

export const SnapScanWebViewModal: React.FC<SnapScanWebViewModalProps> = ({
  isOpen,
  orderDocId,
  orderNumber,
  totalRands,
  pressedPayLabel,
  paymentUrl,
  onPaymentSuccess,
  onClose,
}) => {
  const { currentUser } = useApp();
  const isVerifiedAdmin = isUserVerifiedAdminSession(currentUser);
  const [copied, setCopied] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [mode, setMode] = useState<'demo' | 'live'>('demo');
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [manualApproving, setManualApproving] = useState(false);

  // Status check state
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // "I have paid with SnapScan" manual reference + screenshot state
  const [showPaidForm, setShowPaidForm] = useState(false);
  const [snapReference, setSnapReference] = useState('');
  const [proofImage, setProofImage] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);
  const [proofSubmitted, setProofSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void getSnapScanPublicConfig().then((cfg) => {
      if (!active) return;
      setMode(cfg.mode);
      setQrImageUrl(cfg.qrImageUrl);
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Real-time listener: auto-approve as soon as Firestore status becomes 'Paid'
  useEffect(() => {
    if (!isOpen || !orderDocId) return;
    const unsub = onSnapshot(doc(db, 'snapscan_orders', orderDocId), (snap) => {
      if (snap.exists() && snap.data()?.status === 'Paid') {
        setIsApproved(true);
        if (onPaymentSuccess) onPaymentSuccess();
      }
    });
    return () => unsub();
  }, [isOpen, orderDocId, onPaymentSuccess]);

  // Automatic SnapScan API verification polling every 5 seconds in Live Mode
  useEffect(() => {
    if (!isOpen || isApproved || mode !== 'live' || !orderDocId) return;
    let cancelled = false;
    const intervalId = window.setInterval(async () => {
      if (cancelled) return;
      const res = await checkSnapScanPaymentStatus(orderDocId, orderNumber);
      if (!cancelled && res.paid) {
        setIsApproved(true);
        if (onPaymentSuccess) onPaymentSuccess();
      }
    }, 5000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [isOpen, isApproved, mode, orderDocId, orderNumber, onPaymentSuccess]);

  if (!isOpen) return null;

  const formattedRands = `R${totalRands % 1 === 0 ? totalRands.toFixed(0) : totalRands.toFixed(2)}`;

  const handleCopyOrder = () => {
    navigator.clipboard?.writeText(orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCheckPaymentStatus = async () => {
    setCheckingStatus(true);
    setStatusMessage(null);
    try {
      const res = await checkSnapScanPaymentStatus(orderDocId, orderNumber);
      if (res.paid) {
        setIsApproved(true);
        if (onPaymentSuccess) onPaymentSuccess();
      } else {
        setStatusMessage(res.message);
      }
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProof(true);
    try {
      await submitSnapScanManualProof(orderDocId, {
        reference: snapReference,
        proofImage,
      });
      setProofSubmitted(true);
      setShowPaidForm(false);
      setStatusMessage('Waiting for SnapScan confirmation - please wait');
    } finally {
      setSubmittingProof(false);
    }
  };

  if (isApproved) {
    return (
      <div className="fixed inset-0 z-[70] bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[#161616] border border-emerald-500/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-black uppercase tracking-wider text-emerald-400">
              {orderNumber}
            </div>
            <h2 className="text-2xl font-black text-white">
              Ticket Approved
            </h2>
            <p className="text-xs text-gray-300">
              SnapScan payment of <strong className="text-white">{formattedRands}</strong> confirmed!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] bg-emerald-500 hover:bg-emerald-400 text-black font-black text-sm rounded-xl transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] bg-[#0A0A0A] flex flex-col">
      {/* Top Bar with Back Button */}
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
          <div className="text-xs font-black text-[#FACC15] truncate">
            Pay with SnapScan • {formattedRands}
          </div>
          <div className="text-[10px] text-gray-400 truncate">
            {orderNumber} • {pressedPayLabel}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyOrder}
          className="min-h-[36px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[10px] font-bold text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#FACC15]" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Main Low-Data Mobile Checkout Screen */}
      <div className="flex-1 overflow-y-auto p-4 max-w-sm w-full mx-auto space-y-4 text-center">
        {mode === 'demo' && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-black uppercase tracking-wider">
            Manual / Demo Mode
          </div>
        )}

        {/* BIG PAY LINK BUTTON & QR CODE */}
        <div className="bg-[#161616] border border-[#FACC15]/40 rounded-3xl p-5 space-y-4 shadow-2xl">
          <div className="text-3xl font-black text-[#FACC15] font-mono">
            {formattedRands}
          </div>
          <div className="text-xs font-bold text-gray-300">
            Order Reference: <span className="text-white font-mono">{orderNumber}</span>
          </div>

          {/* Official SnapScan QR Code for instant scanning */}
          {paymentUrl && (
            <div className="bg-white p-3.5 rounded-2xl w-fit mx-auto shadow-inner flex flex-col items-center">
              <QRCodeSVG value={paymentUrl} size={160} includeMargin={true} />
              <span className="text-[10px] text-gray-800 font-extrabold mt-1.5 uppercase tracking-wider">
                Scan with SnapScan App
              </span>
            </div>
          )}

          <a
            href={paymentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[52px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-black text-base rounded-2xl flex items-center justify-center gap-2 transition shadow-lg"
          >
            <span>Pay {formattedRands} with SnapScan Link</span>
          </a>
          <p className="text-[11px] text-gray-300 leading-snug">
            Tap the button above or scan the QR code for{' '}
            <strong className="text-[#FACC15]">{formattedRands}</strong>. After paying, come back here and tap{' '}
            <strong className="text-white">Check Payment Status</strong>.
          </p>
        </div>

        {/* Status Banner */}
        {statusMessage && (
          <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-bold flex items-center justify-center gap-2">
            <Clock className="w-4 h-4 shrink-0 text-amber-300" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={checkingStatus}
            onClick={() => void handleCheckPaymentStatus()}
            className="w-full min-h-[48px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 stroke-[2.5] text-[#FACC15] ${checkingStatus ? 'animate-spin' : ''}`} />
            <span>{checkingStatus ? 'Checking SnapScan...' : 'Check Payment Status'}</span>
          </button>

          {!showPaidForm && (
            <button
              type="button"
              onClick={() => setShowPaidForm(true)}
              className="w-full min-h-[48px] bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
              <span>
                {proofSubmitted ? 'Update SnapScan Reference / Proof' : 'I have paid with SnapScan'}
              </span>
            </button>
          )}

          {isVerifiedAdmin && (
            <button
              type="button"
              disabled={manualApproving}
              onClick={async () => {
                setManualApproving(true);
                try {
                  await toggleSnapScanOrderPaid(orderDocId, true);
                  setIsApproved(true);
                  if (onPaymentSuccess) onPaymentSuccess();
                } finally {
                  setManualApproving(false);
                }
              }}
              className="w-full min-h-[44px] bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-black text-xs rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
              <span>{manualApproving ? 'Approving...' : 'Admin Backup: Manually Approve Ticket'}</span>
            </button>
          )}
        </div>

        {/* Manual Reference / Screenshot Form */}
        {showPaidForm && (
          <form
            onSubmit={handleSubmitProof}
            className="bg-[#161616] border border-emerald-500/30 rounded-2xl p-4 text-left space-y-3"
          >
            <div className="text-xs font-black text-white">
              Confirm Your SnapScan Payment
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 mb-1">
                SnapScan Reference Number
              </label>
              <input
                type="text"
                value={snapReference}
                onChange={(e) => setSnapReference(e.target.value)}
                placeholder="e.g. 12345678"
                className="w-full min-h-[44px] bg-black/50 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 mb-1">
                Upload Payment Screenshot (Optional)
              </label>
              <label className="w-full min-h-[44px] bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-xl px-3 flex items-center justify-center gap-2 text-xs font-bold text-gray-300 cursor-pointer">
                <Upload className="w-4 h-4 text-[#FACC15]" />
                <span>{proofImage ? 'Screenshot attached ✓' : 'Choose Screenshot'}</span>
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
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPaidForm(false)}
                className="min-h-[42px] bg-white/10 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingProof}
                className="min-h-[42px] bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs rounded-xl cursor-pointer disabled:opacity-50"
              >
                {submittingProof ? 'Sending...' : 'Submit Proof'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SnapScanWebViewModal;
