import crypto from "node:crypto";
import { STORE, METHOD_LABELS } from "./config";
import type { Order } from "./types";

/*
 * Payment providers. Each one switches on when its keys are in .env.local.
 * With no online provider configured, a DEMO provider stands in so the full
 * checkout flow can be tested locally.
 */

export type MethodId = "razorpay" | "stripe" | "cod" | "demo";

export interface PaymentMethod {
  id: MethodId;
  label: string;
  description: string;
}

const razorpayEnabled = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
const stripeEnabled = () => !!process.env.STRIPE_SECRET_KEY;
const codEnabled = () => (process.env.COD_ENABLED ?? "true") !== "false";

export function availableMethods(): PaymentMethod[] {
  const methods: PaymentMethod[] = [];
  if (razorpayEnabled()) methods.push({ id: "razorpay", label: METHOD_LABELS.razorpay, description: "Pay securely with UPI, cards, netbanking or wallets." });
  if (stripeEnabled()) methods.push({ id: "stripe", label: METHOD_LABELS.stripe, description: "Pay by debit or credit card on Stripe's secure page." });
  if (methods.length === 0) methods.push({ id: "demo", label: METHOD_LABELS.demo, description: "Test mode: no real money moves. Add Razorpay or Stripe keys to go live." });
  if (codEnabled()) methods.push({ id: "cod", label: METHOD_LABELS.cod, description: "Pay in cash or UPI when your plants arrive." });
  return methods;
}

export function isMethodAvailable(id: string): id is MethodId {
  return availableMethods().some((m) => m.id === id);
}

// ---------- Razorpay ----------

export async function createRazorpayOrder(order: Order) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: order.total, currency: STORE.currency, receipt: order.id, notes: { order_id: order.id } }),
  });
  if (!res.ok) throw new Error(`Razorpay order failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { id: string };
  return { providerOrderId: data.id, keyId: process.env.RAZORPAY_KEY_ID! };
}

export function verifyRazorpaySignature(providerOrderId: string, paymentId: string, signature: string): boolean {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${providerOrderId}|${paymentId}`)
    .digest("hex");
  return expected.length === signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

// ---------- Stripe (Checkout Sessions via REST, no SDK needed) ----------

async function stripe(path: string, init: { method?: string; form?: Record<string, string> } = {}) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: init.method ?? (init.form ? "POST" : "GET"),
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: init.form ? new URLSearchParams(init.form).toString() : undefined,
  });
  if (!res.ok) throw new Error(`Stripe ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

export async function createStripeSession(order: Order, origin: string) {
  const q = `order=${order.id}&t=${order.access_token}`;
  const session = (await stripe("checkout/sessions", {
    form: {
      mode: "payment",
      customer_email: order.email,
      client_reference_id: order.id,
      "metadata[order_id]": order.id,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": STORE.currency.toLowerCase(),
      "line_items[0][price_data][unit_amount]": String(order.total),
      "line_items[0][price_data][product_data][name]": `${STORE.name} order ${order.id}`,
      success_url: `${origin}/api/payments/stripe/return?${q}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/api/payments/cancel?${q}`,
    },
  })) as { id: string; url: string };
  return session;
}

export async function getStripeSession(id: string) {
  return (await stripe(`checkout/sessions/${encodeURIComponent(id)}`)) as {
    id: string;
    payment_status: string;
    payment_intent: string | null;
    metadata: { order_id?: string };
  };
}
