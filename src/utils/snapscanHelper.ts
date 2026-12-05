import { arrayUnion, collection, doc, getDoc, getDocs, setDoc, updateDoc, db, supabase } from '../supabase';

export interface SnapScanOrderRecord {
  id: string;
  orderNumber: string;
  sequenceNumber: number;
  totalRands: number;
  pressedPayTime: string;
  pressedPayLabel: string;
  attempts?: string[];
  status: 'Waiting for payment' | 'Paid';
  storeId?: string;
  storeName?: string;
  customerName?: string;
  customerPhone?: string;
  createdAt: string;
  paidAt?: string;
}

let cachedPublicSnapCode: string | null = null;

/**
 * Clears the cached SnapCode (called when Admin saves new SnapScan settings).
 */
export function setCachedPublicSnapCode(snapCode: string): void {
  cachedPublicSnapCode = snapCode.trim();
}

/**
 * Fetches the live Online Merchant ID / SnapCode saved by Admin Settings
 * from Firestore (`app_settings/snapscan_public`). Never uses any hardcoded old code.
 */
export async function getPublicSnapCode(): Promise<string> {
  try {
    const snap = await getDoc(doc(db, 'app_settings', 'snapscan_public'));
    if (snap.exists()) {
      const code = String(snap.data()?.snapCode || '').trim();
      if (code) {
        cachedPublicSnapCode = code;
        return code;
      }
    }
  } catch (e) {
    console.warn('Could not load public SnapCode from Firestore:', e);
  }

  // Fallback for admin session if admin_config/snapscan was written directly
  try {
    const adminSnap = await getDoc(doc(db, 'admin_config', 'snapscan'));
    if (adminSnap.exists()) {
      const code = String(adminSnap.data()?.snapCode || '').trim();
      if (code) {
        cachedPublicSnapCode = code;
        return code;
      }
    }
  } catch {}

  return cachedPublicSnapCode || '';
}

/**
 * Formats current local time as HH:MM (e.g. "14:31").
 */
export function formatTimeHHMM(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Generates a unique Order ID for SnapScan payments.
 */
export function generateSnapScanOrderId(prefix = 'UB'): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${ts}-${rand}`;
}

/**
 * Converts Rands to cents (Total x 100) and builds the strict SnapScan payment URL
 * using the Online Merchant ID / SnapCode saved in Admin Settings.
 * Example: R18 -> amount=1800
 */
export function buildSnapScanUrl(
  amountInRands: number,
  orderId: string,
  snapCode: string
): string {
  const cleanCode = snapCode.trim();
  const safeRands = Number.isFinite(amountInRands) && amountInRands > 0 ? amountInRands : 0;
  const amountInCents = Math.round(safeRands * 100);
  const safeRef = orderId.trim().replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'ORDER';
  return `https://pos.snapscan.io/qr/${encodeURIComponent(cleanCode)}?origin=snapstore&source=link&strict=true&amount=${amountInCents}&id=${encodeURIComponent(safeRef)}`;
}

export interface SnapScanPublicConfig {
  snapCode: string;
  mode: 'manual' | 'live';
  qrImageUrl: string;
}

/**
 * Reads public SnapScan settings (mode, snapCode, optional QR image) from Firestore.
 */
export async function getSnapScanPublicConfig(): Promise<SnapScanPublicConfig> {
  try {
    const snap = await getDoc(doc(db, 'app_settings', 'snapscan_public'));
    if (snap.exists()) {
      const data = snap.data();
      const snapCode = String(data?.snapCode || '').trim();
      const mode: 'manual' | 'live' =
        data?.mode === 'manual' || data?.mode === 'demo'
          ? 'manual'
          : snapCode
          ? 'live'
          : 'manual';
      return {
        snapCode,
        mode,
        qrImageUrl: String(data?.qrImageUrl || '').trim(),
      };
    }
  } catch (e) {
    console.warn('Could not load snapscan_public config:', e);
  }
  return { snapCode: '', mode: 'live', qrImageUrl: '' };
}

/**
 * Saves customer-submitted SnapScan reference and optional screenshot proof to Firestore.
 */
export async function submitSnapScanManualProof(
  orderDocId: string,
  params: { reference?: string; proofImage?: string }
): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'snapscan_orders', orderDocId), {
      customerReference: (params.reference || '').trim(),
      proofImage: params.proofImage || '',
      proofSubmittedAt: new Date().toISOString(),
    });
    return true;
  } catch (e) {
    console.warn('Could not save SnapScan manual proof:', e);
    return false;
  }
}

/**
 * Checks whether a SnapScan order has been confirmed as Paid (via Firestore or Live SnapScan API).
 */
export async function checkSnapScanPaymentStatus(
  orderDocId: string,
  orderNumber: string
): Promise<{ paid: boolean; message: string }> {
  // 1. Check Firestore first (covers Admin manual approval & webhook updates)
  try {
    const orderSnap = await getDoc(doc(db, 'snapscan_orders', orderDocId));
    if (orderSnap.exists() && orderSnap.data()?.status === 'Paid') {
      return { paid: true, message: 'Ticket Approved' };
    }
  } catch {}

  // 2. If Live Mode, query SnapScan's official verification endpoint via authenticated server proxy
  try {
    const pub = await getSnapScanPublicConfig();
    if (pub.mode === 'live') {
      const safeRef =
        orderNumber
          .trim()
          .replace(/[^a-zA-Z0-9_-]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '') || orderNumber;

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (token) {
        const res = await fetch('/api/snapscan/verify-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ merchantReference: safeRef }),
        });
        const data = await res.json();
        if (res.ok && data?.paid) {
          await toggleSnapScanOrderPaid(orderDocId, true);
          return { paid: true, message: 'Ticket Approved' };
        }
      }
    }
  } catch {}

  return {
    paid: false,
    message: 'Waiting for SnapScan confirmation - please wait',
  };
}

/**
 * Creates a SnapScan payment URL using the configured Online Merchant ID / SnapCode.
 */
export async function createSnapScanPayment(params: {
  amountInRands: number;
  orderNumber: string;
}): Promise<{ success: boolean; paymentUrl?: string; error?: string }> {
  const pub = await getSnapScanPublicConfig();
  const snapCode = (pub.snapCode || (await getPublicSnapCode())).trim();

  if (!snapCode) {
    return {
      success: false,
      error: 'SnapScan Merchant ID / SnapCode is not configured yet in Admin Settings.',
    };
  }

  const paymentUrl = buildSnapScanUrl(params.amountInRands, params.orderNumber, snapCode);
  return {
    success: true,
    paymentUrl,
  };
}

/**
 * Strictly allows ONLY https:// payment URLs and blocks external app schemes
 * (snapscan://, intent://, market://, play.google.com).
 */
export function isAllowedHttpsPaymentUrl(url: string): boolean {
  const clean = String(url || '').trim();
  const lower = clean.toLowerCase();
  if (!lower.startsWith('https://')) return false;
  if (
    lower.startsWith('snapscan://') ||
    lower.startsWith('intent://') ||
    lower.startsWith('market://') ||
    lower.includes('play.google.com')
  ) {
    return false;
  }
  return true;
}

/**
 * Opens an allowed https:// payment link without using window.open or external app deep links.
 */
export function openSnapScanLink(url: string): void {
  if (typeof document === 'undefined' || !isAllowedHttpsPaymentUrl(url)) return;
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try {
      document.body.removeChild(a);
    } catch {}
  }, 250);
}

/**
 * Allocates the next sequential ORDER #001, #002... and saves the SnapScan order
 * with exact "Pressed PAY at HH:MM" time, attempts array, and status "Waiting for payment".
 */
export async function recordSnapScanOrder(params: {
  totalRands: number;
  storeId?: string;
  storeName?: string;
  customerName?: string;
  customerPhone?: string;
}): Promise<SnapScanOrderRecord> {
  const now = new Date();
  const hhmm = formatTimeHHMM(now);
  const pressedPayLabel = `Pressed PAY at ${hhmm}`;

  let nextSeq = 1;
  try {
    const snap = await getDocs(collection(db, 'snapscan_orders'));
    let maxSeq = 0;
    snap.forEach((d) => {
      const data = d.data() as any;
      const seq = Number(data?.sequenceNumber || 0);
      if (seq > maxSeq) maxSeq = seq;
    });
    nextSeq = maxSeq > 0 ? maxSeq + 1 : snap.size + 1;
  } catch {
    const localSeq = Number(localStorage.getItem('ub_snapscan_seq') || '0') + 1;
    nextSeq = localSeq;
  }

  try {
    localStorage.setItem('ub_snapscan_seq', String(nextSeq));
  } catch {}

  const padded = String(nextSeq).padStart(3, '0');
  const orderNumber = `ORDER #${padded}`;
  const docId = `snap_${padded}_${Date.now()}`;

  const record: SnapScanOrderRecord = {
    id: docId,
    orderNumber,
    sequenceNumber: nextSeq,
    totalRands: Number(params.totalRands) || 0,
    pressedPayTime: hhmm,
    pressedPayLabel,
    attempts: [hhmm],
    status: 'Waiting for payment',
    storeId: params.storeId || '',
    storeName: params.storeName || '',
    customerName: params.customerName || 'Customer',
    customerPhone: params.customerPhone || '',
    createdAt: now.toISOString(),
  };

  try {
    await setDoc(doc(db, 'snapscan_orders', docId), record, { merge: true });
  } catch (e) {
    console.warn('Could not save snapscan_orders record to Firestore:', e);
  }

  return record;
}

/**
 * Records a retry ("PAY AGAIN") attempt timestamp on an existing SnapScan order.
 */
export async function recordSnapScanRetryAttempt(orderDocId: string): Promise<string> {
  const hhmm = formatTimeHHMM(new Date());
  try {
    await updateDoc(doc(db, 'snapscan_orders', orderDocId), {
      pressedPayTime: hhmm,
      pressedPayLabel: `Pressed PAY at ${hhmm}`,
      attempts: arrayUnion(hhmm),
    });
  } catch (e) {
    console.warn('Could not record SnapScan retry attempt:', e);
  }
  return hhmm;
}

/**
 * Toggles a SnapScan order status between "Waiting for payment" and "Paid".
 */
export async function toggleSnapScanOrderPaid(
  orderId: string,
  markPaid: boolean
): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'snapscan_orders', orderId), {
      status: markPaid ? 'Paid' : 'Waiting for payment',
      paidAt: markPaid ? new Date().toISOString() : '',
    });
    return true;
  } catch (e) {
    console.warn('Could not update snapscan_orders status:', e);
    return false;
  }
}
