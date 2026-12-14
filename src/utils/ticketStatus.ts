import { Ticket } from '../types';

export const isTicketWaitingPayment = (
  ticket?: Pick<Ticket, 'paymentStatus'> | null
): boolean => {
  if (!ticket) return false;
  return (
    ticket.paymentStatus === 'WAITING FOR PAYMENT' ||
    ticket.paymentStatus === 'PENDING_PAYMENT'
  );
};

export const isTicketPaid = (
  ticket?: Pick<Ticket, 'paymentStatus'> | null
): boolean => {
  if (!ticket) return false;
  return ticket.paymentStatus === 'PAID' || ticket.paymentStatus === 'VERIFIED';
};

export const parsePriceNumber = (val?: string | number | null): number => {
  if (val === undefined || val === null) return 0;
  const cleaned = String(val).replace(/[^0-9.]/g, '');
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const TOPUP_PAYSHAP_REFERENCE = 'Universal Band Top Up';

export const getTopUpPayshapReference = (): string => TOPUP_PAYSHAP_REFERENCE;

export const getEventPayshapReference = (eventTitle?: string | null): string => {
  const cleanTitle = String(eventTitle || '').trim();
  return cleanTitle ? `Universal Band - ${cleanTitle}` : 'Universal Band - Event';
};

export const extractEventNameFromPayshapRef = (reference?: string | null): string | null => {
  const clean = String(reference || '').trim();
  const match = clean.match(/^universal\s+band\s*-\s*(.+)$/i);
  return match && match[1] ? match[1].trim() : null;
};

export const isTopUpPayshapReference = (reference?: string | null): boolean => {
  const clean = String(reference || '').trim().toLowerCase();
  if (!clean) return false;
  if (extractEventNameFromPayshapRef(clean)) return false;
  if (clean === TOPUP_PAYSHAP_REFERENCE.toLowerCase()) return true;
  if (clean.includes('universal band top up') || clean.includes('universal band topup')) {
    return true;
  }
  const parts = clean.split(/\s+/);
  const lastUpper = (parts[parts.length - 1] || '').toUpperCase();
  const isTierSuffix =
    lastUpper === 'GENERAL' ||
    lastUpper === 'VIP' ||
    lastUpper === 'KIDS' ||
    lastUpper === 'EARLYBIRD' ||
    lastUpper === 'EARLY' ||
    lastUpper === 'VVIP';
  return !isTierSuffix && parts.length >= 2 && (parts[1] === 'topup' || clean === 'top up' || clean === 'topup');
};
