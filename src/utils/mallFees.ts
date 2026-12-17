import { DeliveryOptionType, DeliveryPricingConfig, Store } from '../types';

/**
 * Universal Band Mall Fee Calculation Rules
 * 
 * Requirements:
 * 1. Checkout Fee: Flat fee of R4.00 + R1.00 per item, strictly capped at R10.00.
 * 2. Phone Lookup Pickup Fee: If a customer collects without a QR code using their phone number,
 *    an R5.00 fee applies where R2.00 is credited to the store owner's wallet and R3.00 is credited to the platform owner.
 */

export const PRODUCTION_MALL_FEES = {
  FLAT_FEE: 4,
  PER_ITEM_FEE: 1,
  FEE_CAP: 10,
  DEFAULT_DELIVERY_FEE: 25,
  PHONE_LOOKUP_TOTAL: 5,
  PHONE_LOOKUP_STORE_SHARE: 2,
  PHONE_LOOKUP_PLATFORM_SHARE: 3,
} as const;

export const MALL_FEES = {
  ...PRODUCTION_MALL_FEES,
};

export const DEFAULT_DELIVERY_PRICING: DeliveryPricingConfig = {
  onRoad: 25,
  house: 35,
  callOut: 50,
};

export const DELIVERY_OPTION_META: Record<
  DeliveryOptionType,
  { key: keyof DeliveryPricingConfig; label: string; shortLabel: string; description: string }
> = {
  on_road: {
    key: 'onRoad',
    label: 'On-Road Delivery',
    shortLabel: 'On-Road',
    description: 'Meet the courier along the main road / nearby drop point',
  },
  house: {
    key: 'house',
    label: 'Delivery to Your House',
    shortLabel: 'House Delivery',
    description: 'Delivered straight to your home / house gate',
  },
  call_out: {
    key: 'callOut',
    label: 'Call Out',
    shortLabel: 'Call Out',
    description: 'Special call-out delivery service',
  },
};

const parseNonNegativePrice = (val: unknown, fallback: number): number => {
  if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
    return Math.round(val * 100) / 100;
  }
  if (typeof val === 'string' && val.trim() !== '') {
    const parsed = Number(val);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.round(parsed * 100) / 100;
    }
  }
  return fallback;
};

export function normalizeDeliveryPricing(
  raw?: Partial<DeliveryPricingConfig> | null,
  fallback: DeliveryPricingConfig = DEFAULT_DELIVERY_PRICING
): DeliveryPricingConfig {
  return {
    onRoad: parseNonNegativePrice(raw?.onRoad, fallback.onRoad),
    house: parseNonNegativePrice(raw?.house, fallback.house),
    callOut: parseNonNegativePrice(raw?.callOut, fallback.callOut),
  };
}

export function resolveStoreDeliveryPricing(
  store?: Pick<Store, 'deliveryPrices'> | null,
  globalPricing?: Partial<DeliveryPricingConfig> | null
): DeliveryPricingConfig {
  const base = normalizeDeliveryPricing(globalPricing, DEFAULT_DELIVERY_PRICING);
  return normalizeDeliveryPricing(store?.deliveryPrices, base);
}

export function getDeliveryOptionLabel(
  deliveryType?: DeliveryOptionType | string | null,
  explicitLabel?: string | null
): string {
  if (explicitLabel && explicitLabel.trim()) return explicitLabel.trim();
  if (deliveryType === 'on_road') return DELIVERY_OPTION_META.on_road.label;
  if (deliveryType === 'house') return DELIVERY_OPTION_META.house.label;
  if (deliveryType === 'call_out') return DELIVERY_OPTION_META.call_out.label;
  return 'Delivery to Address';
}

/**
 * Calculates the customer checkout platform fee based on total item quantity.
 * Flat R4 + R1 per item, capped at R10.
 * 
 * @param totalQuantity Total number of items in the cart
 * @returns number The fee in ZAR (Rands)
 */
export function calculatePlatformFee(totalQuantity: number): number {
  if (totalQuantity <= 0) return 0;
  const rawFee = MALL_FEES.FLAT_FEE + (totalQuantity * MALL_FEES.PER_ITEM_FEE);
  return Math.min(MALL_FEES.FEE_CAP, rawFee);
}

/**
 * Resolves the recorded delivery fee on an order without inventing a fake fee if zero or unset.
 */
export function resolveDeliveryFee(fee?: number | null): number {
  if (typeof fee === 'number' && Number.isFinite(fee) && fee >= 0) {
    return fee;
  }
  return 0;
}

/**
 * Breakdown of phone number lookup collection fee.
 */
export function getPhoneLookupFeeSplit() {
  return {
    totalFee: MALL_FEES.PHONE_LOOKUP_TOTAL,
    storeOwnerShare: MALL_FEES.PHONE_LOOKUP_STORE_SHARE,
    platformShare: MALL_FEES.PHONE_LOOKUP_PLATFORM_SHARE,
  };
}
