"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { useQuote } from "@/components/useQuote";
import ProductVisual from "@/components/ProductVisual";
import { formatMoney } from "@/lib/config";
import type { PaymentMethod } from "@/lib/payments";

const COUPON_KEY = "ns_coupon";

type RazorpayOptions = Record<string, unknown> & { handler?: (r: Record<string, string>) => void; modal?: { ondismiss?: () => void } };
declare global {
  interface Window {
    Razorpay?: new (opts: RazorpayOptions) => { open: () => void; on: (ev: string, cb: () => void) => void };
  }
}

function loadRazorpay(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load Razorpay"));
    document.body.appendChild(s);
  });
}

export default function CheckoutForm({
  methods,
  user,
  cancelled,
}: {
  methods: PaymentMethod[];
  user: { name: string; email: string; phone: string | null } | null;
  cancelled: boolean;
}) {
  const router = useRouter();
  const { items, ready } = useCart();
  const [coupon, setCoupon] = useState<string | null>(null);
  const { quote, loading } = useQuote(coupon);
  const [method, setMethod] = useState(methods[0]?.id ?? "");
  const [error, setError] = useState<string | null>(cancelled ? "Payment was cancelled. Your cart is still here whenever you're ready." : null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCoupon(localStorage.getItem(COUPON_KEY));
  }, []);

  if (ready && items.length === 0) {
    return (
      <div className="empty">
        <h2>Your cart is empty</h2>
        <Link href="/shop" className="btn btn-leaf">Find some plants</Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const customer = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, qty: i.qty })), coupon, customer, method }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

      if (data.redirect) {
        if (data.redirect.startsWith("http")) window.location.href = data.redirect;
        else router.push(data.redirect);
        return;
      }

      if (data.razorpay) {
        await loadRazorpay();
        const rz = new window.Razorpay!({
          ...data.razorpay,
          theme: { color: "#2f5d3a" },
          handler: async (resp: Record<string, string>) => {
            const v = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: data.orderId, token: data.token, ...resp }),
            }).then((r) => r.json());
            if (v.redirect) router.push(v.redirect);
            else {
              setError(v.error ?? "Payment verification failed.");
              setBusy(false);
            }
          },
          modal: {
            ondismiss: async () => {
              await fetch("/api/payments/cancel", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId: data.orderId, token: data.token }),
              });
              setError("Payment was cancelled. Your cart is still here whenever you're ready.");
              setBusy(false);
            },
          },
        });
        rz.open();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  };

  return (
    <form className="cart-layout" onSubmit={submit}>
      <div className="panel">
        {error && <div className="alert alert-error">{error}</div>}
        <h3>Contact</h3>
        <div className="grid-2">
          <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" required defaultValue={user?.name} autoComplete="name" /></div>
          <div className="field"><label htmlFor="phone">Phone</label><input id="phone" name="phone" required defaultValue={user?.phone ?? ""} autoComplete="tel" inputMode="tel" /></div>
        </div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required defaultValue={user?.email} autoComplete="email" /></div>

        <h3 style={{ marginTop: "1.5rem" }}>Delivery address</h3>
        <div className="field"><label htmlFor="address1">Address</label><input id="address1" name="address1" required placeholder="House no., street" autoComplete="address-line1" /></div>
        <div className="field"><label htmlFor="address2">Landmark / area (optional)</label><input id="address2" name="address2" autoComplete="address-line2" /></div>
        <div className="grid-3">
          <div className="field"><label htmlFor="city">City</label><input id="city" name="city" required autoComplete="address-level2" /></div>
          <div className="field"><label htmlFor="state">State</label><input id="state" name="state" required autoComplete="address-level1" /></div>
          <div className="field"><label htmlFor="postal">PIN code</label><input id="postal" name="postal" required autoComplete="postal-code" inputMode="numeric" /></div>
        </div>
        <div className="field"><label htmlFor="notes">Delivery notes (optional)</label><textarea id="notes" name="notes" rows={2} placeholder="Gate code, best time to deliver…" /></div>

        <h3 style={{ marginTop: "1.5rem" }}>Payment</h3>
        <div className="pay-methods">
          {methods.map((m) => (
            <label key={m.id} className="pay-method">
              <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} />
              <div><b>{m.label}</b><span>{m.description}</span></div>
            </label>
          ))}
        </div>
      </div>

      <aside className="panel">
        <h3>Your order</h3>
        {quote?.lines.map((l) => (
          <div className="mini-line" key={l.productId}>
            <div className="cart-thumb"><ProductVisual name={l.name} art={l.art} potColor={l.potColor} accent={l.accent} imageUrl={l.imageUrl} /></div>
            <div className="grow">{l.name} <span className="muted">× {l.qty}</span></div>
            <b>{formatMoney(l.lineTotal)}</b>
          </div>
        ))}
        {quote?.issues.map((m, i) => <div className="alert alert-warn" key={i}>{m}</div>)}
        <div style={{ opacity: loading ? 0.5 : 1, marginTop: "0.8rem" }}>
          <div className="summary-row"><span>Subtotal</span><span>{quote ? formatMoney(quote.subtotal) : "…"}</span></div>
          {quote && quote.discount > 0 && (
            <div className="summary-row discount"><span>Discount ({quote.coupon?.code})</span><span>−{formatMoney(quote.discount)}</span></div>
          )}
          <div className="summary-row"><span>Delivery</span><span>{quote ? (quote.shipping ? formatMoney(quote.shipping) : "Free") : "…"}</span></div>
          <div className="summary-row summary-total"><span>Total</span><span>{quote ? formatMoney(quote.total) : "…"}</span></div>
        </div>
        <button className="btn btn-lg btn-clay btn-block" style={{ marginTop: "1rem" }} disabled={busy || loading || !quote?.lines.length}>
          {busy ? "Placing order…" : method === "cod" ? "Place order" : `Pay ${quote ? formatMoney(quote.total) : ""}`}
        </button>
        <p className="muted" style={{ fontSize: "0.8rem", marginTop: "0.8rem", textAlign: "center" }}>
          🔒 Payments are processed securely. We never see your card details.
        </p>
      </aside>
    </form>
  );
}
