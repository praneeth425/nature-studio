import crypto from "node:crypto";
import { all, get, run, tx, type Queries } from "./db";
import { STORE, formatMoney } from "./config";
import type { ArtVariant, Order, OrderItem } from "./types";

export interface LineInput {
  productId: number;
  qty: number;
}

export interface QuoteLine {
  productId: number;
  slug: string;
  name: string;
  price: number;
  qty: number;
  lineTotal: number;
  stock: number;
  art: ArtVariant;
  potColor: string;
  accent: string | null;
  imageUrl: string | null;
}

export interface Quote {
  lines: QuoteLine[];
  issues: string[];
  subtotal: number;
  discount: number;
  coupon: { code: string; description: string } | null;
  couponError: string | null;
  shipping: number;
  total: number;
}

interface CouponRow {
  code: string;
  kind: "percent" | "flat";
  value: number;
  min_subtotal: number;
  description: string;
}

interface PriceRow {
  id: number;
  slug: string;
  name: string;
  price: number;
  stock: number;
  active: number;
  art: ArtVariant;
  pot_color: string;
  accent: string | null;
  image_url: string | null;
}

export function sanitizeLines(input: unknown): LineInput[] {
  if (!Array.isArray(input)) return [];
  const merged = new Map<number, number>();
  for (const raw of input.slice(0, 100)) {
    const productId = Number((raw as LineInput)?.productId);
    const qty = Math.floor(Number((raw as LineInput)?.qty));
    if (!Number.isInteger(productId) || productId <= 0 || !Number.isFinite(qty) || qty <= 0) continue;
    merged.set(productId, Math.min(STORE.maxQtyPerItem, (merged.get(productId) ?? 0) + qty));
  }
  return [...merged].map(([productId, qty]) => ({ productId, qty }));
}

/** Prices the cart from the database. The browser's prices are never trusted. */
export async function quote(items: LineInput[], couponCode?: string | null, q: Queries = { all, get, run }): Promise<Quote> {
  const issues: string[] = [];
  const lines: QuoteLine[] = [];

  for (const item of items) {
    const p = await q.get<PriceRow>(
      "SELECT id, slug, name, price, stock, active, art, pot_color, accent, image_url FROM products WHERE id = ?",
      item.productId,
    );
    if (!p || !p.active) {
      issues.push("An item in your cart is no longer available and was removed.");
      continue;
    }
    let qty = item.qty;
    if (p.stock <= 0) {
      issues.push(`${p.name} is out of stock.`);
      continue;
    }
    if (qty > p.stock) {
      issues.push(`Only ${p.stock} × ${p.name} left, so we adjusted your quantity.`);
      qty = p.stock;
    }
    lines.push({
      productId: p.id, slug: p.slug, name: p.name, price: p.price, qty, lineTotal: p.price * qty, stock: p.stock,
      art: p.art, potColor: p.pot_color, accent: p.accent, imageUrl: p.image_url,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);

  let discount = 0;
  let coupon: Quote["coupon"] = null;
  let couponError: string | null = null;
  const code = couponCode?.trim();
  if (code) {
    const c = await q.get<CouponRow>("SELECT * FROM coupons WHERE code = ? AND active = 1", code);
    if (!c) couponError = "That code isn't valid.";
    else if (subtotal < c.min_subtotal) couponError = `This code needs a subtotal of at least ${formatMoney(c.min_subtotal)}.`;
    else {
      discount = c.kind === "percent" ? Math.round((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
      coupon = { code: c.code, description: c.description };
    }
  }

  const afterDiscount = subtotal - discount;
  const shipping = lines.length === 0 || afterDiscount >= STORE.freeShippingOver ? 0 : STORE.shippingFee;

  return { lines, issues, subtotal, discount, coupon, couponError, shipping, total: afterDiscount + shipping };
}

export interface CustomerInput {
  name: string;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  postal: string;
  notes?: string;
}

export function validateCustomer(raw: unknown): { ok: true; value: CustomerInput } | { ok: false; error: string } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const s = (k: string, max = 200) => String(r[k] ?? "").trim().slice(0, max);
  const value: CustomerInput = {
    name: s("name", 100), email: s("email", 200).toLowerCase(), phone: s("phone", 20), address1: s("address1"),
    address2: s("address2"), city: s("city", 100), state: s("state", 100), postal: s("postal", 12), notes: s("notes", 500),
  };
  if (!value.name) return { ok: false, error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) return { ok: false, error: "Please enter a valid email." };
  if (value.phone.replace(/\D/g, "").length < 7) return { ok: false, error: "Please enter a valid phone number." };
  if (!value.address1 || !value.city || !value.state || !value.postal) return { ok: false, error: "Please complete your delivery address." };
  return { ok: true, value };
}

function newOrderId(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  return "NS-" + [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
}

export class CheckoutError extends Error {}

/**
 * Creates the order and reserves stock in one transaction: either everything
 * is written or nothing is.
 */
export async function placeOrder(args: {
  items: LineInput[];
  coupon?: string | null;
  customer: CustomerInput;
  userId: number | null;
  method: string;
}): Promise<Order> {
  const id = newOrderId();
  await tx(async (q) => {
    const quoted = await quote(args.items, args.coupon, q);
    if (quoted.lines.length === 0) throw new CheckoutError("Your cart is empty.");
    if (quoted.issues.length) throw new CheckoutError(quoted.issues.join(" "));
    if (args.coupon && quoted.couponError) throw new CheckoutError(quoted.couponError);

    const token = crypto.randomBytes(24).toString("hex");
    const online = args.method !== "cod";
    const c = args.customer;

    await q.run(
      `INSERT INTO orders (id, access_token, user_id, email, name, phone, address1, address2, city, state, postal,
        subtotal, discount, shipping, total, coupon, payment_method, payment_status, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', ?, ?)`,
      id, token, args.userId, c.email, c.name, c.phone, c.address1, c.address2 || null, c.city, c.state, c.postal,
      quoted.subtotal, quoted.discount, quoted.shipping, quoted.total, quoted.coupon?.code ?? null, args.method,
      online ? "awaiting_payment" : "confirmed", c.notes || null,
    );

    for (const line of quoted.lines) {
      const res = await q.run("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?", line.qty, line.productId, line.qty);
      if (res.changes !== 1) throw new CheckoutError(`${line.name} just sold out. Please update your cart.`);
      await q.run(
        "INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)",
        id, line.productId, line.name, line.price, line.qty,
      );
    }
  });
  return (await getOrder(id))!;
}

export async function getOrder(id: string): Promise<Order | undefined> {
  return get<Order>("SELECT * FROM orders WHERE id = ?", id);
}

/** Returns the order only if the token matches (guest access) or it belongs to the user. */
export async function getOrderForViewer(id: string, token: string | null, userId: number | null, isAdmin = false): Promise<Order | undefined> {
  const o = await getOrder(id);
  if (!o) return undefined;
  if (isAdmin) return o;
  if (userId && o.user_id === userId) return o;
  if (token && token.length === o.access_token.length && crypto.timingSafeEqual(Buffer.from(token), Buffer.from(o.access_token))) return o;
  return undefined;
}

export async function getOrderItems(orderId: string): Promise<OrderItem[]> {
  return all<OrderItem>(
    `SELECT oi.*, p.art, p.pot_color, p.accent, p.image_url, p.slug FROM order_items oi
     JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ? ORDER BY oi.id`,
    orderId,
  );
}

export async function listOrdersForUser(userId: number): Promise<Order[]> {
  return all<Order>("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", userId);
}

export async function setProviderOrderId(orderId: string, providerOrderId: string) {
  await run("UPDATE orders SET provider_order_id = ?, updated_at = datetime('now') WHERE id = ?", providerOrderId, orderId);
}

/**
 * Idempotent: marking an already-paid order paid again does nothing.
 * Returns true only the first time, so confirmation emails go out once.
 */
export async function markPaid(orderId: string, paymentRef: string): Promise<boolean> {
  // A payment that lands after an order was cancelled is still recorded (so the
  // admin sees "Cancelled + Paid" and can refund), but no confirmation is sent.
  const wasCancelled = (await getOrder(orderId))?.status === "cancelled";
  const { changes } = await run(
    `UPDATE orders SET payment_status = 'paid', payment_ref = ?,
       status = CASE WHEN status = 'awaiting_payment' THEN 'confirmed' ELSE status END,
       updated_at = datetime('now')
     WHERE id = ? AND payment_status != 'paid'`,
    paymentRef, orderId,
  );
  return changes === 1 && !wasCancelled;
}

/** Cancels an order and puts its items back in stock (only once). */
export async function cancelOrder(orderId: string, opts: { onlyIfAwaitingPayment?: boolean; paymentFailed?: boolean } = {}) {
  return tx(async (q) => {
    const o = await q.get<Order>("SELECT * FROM orders WHERE id = ?", orderId);
    if (!o || o.status === "cancelled") return false;
    if (opts.onlyIfAwaitingPayment && (o.status !== "awaiting_payment" || o.payment_status === "paid")) return false;
    for (const item of await q.all<{ product_id: number; qty: number }>("SELECT product_id, qty FROM order_items WHERE order_id = ?", orderId)) {
      await q.run("UPDATE products SET stock = stock + ? WHERE id = ?", item.qty, item.product_id);
    }
    await q.run(
      `UPDATE orders SET status = 'cancelled',
         payment_status = CASE WHEN ? AND payment_status = 'unpaid' THEN 'failed' ELSE payment_status END,
         updated_at = datetime('now') WHERE id = ?`,
      opts.paymentFailed ? 1 : 0, orderId,
    );
    return true;
  });
}
