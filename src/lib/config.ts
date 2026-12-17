// Client-safe store settings (no secrets here).

export const STORE = {
  name: "Nature Studio",
  tagline: "Plants, pots & everything green",
  currency: process.env.NEXT_PUBLIC_CURRENCY || "INR",
  locale: process.env.NEXT_PUBLIC_LOCALE || "en-IN",
  /** Amounts are stored in minor units (paise / cents). */
  freeShippingOver: 99900,
  shippingFee: 7900,
  maxQtyPerItem: 20,
};

export function formatMoney(minor: number): string {
  const whole = minor % 100 === 0;
  return new Intl.NumberFormat(STORE.locale, {
    style: "currency",
    currency: STORE.currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(minor / 100);
}

export const LIGHT_LABELS: Record<string, string> = {
  low: "Low light",
  indirect: "Bright, indirect",
  bright: "Bright light",
  sun: "Full sun",
};

export const WATER_LABELS: Record<string, string> = {
  low: "Every 2–3 weeks",
  moderate: "Weekly",
  high: "Keep soil moist",
};

export const CARE_LABELS: Record<string, string> = {
  easy: "Easy care",
  moderate: "Some experience",
  expert: "For plant pros",
};

export const ORDER_STATUSES = [
  "awaiting_payment",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const PAYMENT_STATUSES = ["unpaid", "paid", "failed", "refunded"] as const;

export const STATUS_LABELS: Record<string, string> = {
  awaiting_payment: "Awaiting payment",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

export const METHOD_LABELS: Record<string, string> = {
  razorpay: "Razorpay (UPI / Card / Netbanking)",
  stripe: "Card (Stripe)",
  cod: "Cash on delivery",
  demo: "Online payment (demo)",
};
