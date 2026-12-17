"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { useQuote } from "@/components/useQuote";
import ProductVisual from "@/components/ProductVisual";
import PlantArt from "@/components/PlantArt";
import { STORE, formatMoney } from "@/lib/config";

export const COUPON_KEY = "ns_coupon";

export default function CartView() {
  const { items, setQty, remove, replace, ready } = useCart();
  const [coupon, setCoupon] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const { quote, loading } = useQuote(coupon);

  useEffect(() => {
    const saved = localStorage.getItem(COUPON_KEY);
    if (saved) {
      setCoupon(saved);
      setCouponInput(saved);
    }
  }, []);

  // Keep the stored cart in step with what the server says is available.
  useEffect(() => {
    if (!quote) return;
    const byId = new Map(quote.lines.map((l) => [l.productId, l]));
    const next = items
      .filter((i) => byId.has(i.productId))
      .map((i) => {
        const l = byId.get(i.productId)!;
        return { ...i, qty: l.qty, price: l.price, name: l.name };
      });
    const changed = next.length !== items.length || next.some((n, k) => n.qty !== items[k].qty || n.price !== items[k].price);
    if (changed) replace(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote]);

  const applyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase() || null;
    setCoupon(code);
    if (code) localStorage.setItem(COUPON_KEY, code);
    else localStorage.removeItem(COUPON_KEY);
  };

  if (ready && items.length === 0) {
    return (
      <div className="empty">
        <PlantArt variant="succulent" pot="#dba79a" accent="#9fc2b5" />
        <h2>Your cart is looking a little bare</h2>
        <p className="muted">Let&apos;s find something green to fill it.</p>
        <Link href="/shop" className="btn btn-lg btn-leaf">Browse plants</Link>
      </div>
    );
  }

  const remaining = quote ? Math.max(0, STORE.freeShippingOver - (quote.subtotal - quote.discount)) : 0;
  const progress = quote ? Math.min(100, ((quote.subtotal - quote.discount) / STORE.freeShippingOver) * 100) : 0;

  return (
    <div className="cart-layout">
      <div className="panel">
        {quote?.issues.map((m, i) => (
          <div className="alert alert-warn" key={i}>{m}</div>
        ))}
        {items.map((i) => (
          <div className="cart-line" key={i.productId}>
            <Link href={`/product/${i.slug}`} className="cart-thumb">
              <ProductVisual name={i.name} art={i.art} potColor={i.potColor} accent={i.accent} imageUrl={i.imageUrl} />
            </Link>
            <div>
              <h3><Link href={`/product/${i.slug}`}>{i.name}</Link></h3>
              <div className="muted" style={{ fontSize: "0.88rem", marginBottom: "0.5rem" }}>{formatMoney(i.price)} each</div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <div className="qty">
                  <button onClick={() => setQty(i.productId, i.qty - 1)} aria-label="Decrease">−</button>
                  <span>{i.qty}</span>
                  <button onClick={() => setQty(i.productId, i.qty + 1)} aria-label="Increase">+</button>
                </div>
                <button className="remove" onClick={() => remove(i.productId)}>Remove</button>
              </div>
            </div>
            <strong style={{ color: "var(--forest)" }}>{formatMoney(i.price * i.qty)}</strong>
          </div>
        ))}
      </div>

      <aside className="panel">
        <h3>Order summary</h3>
        {quote && (
          <>
            {remaining > 0 ? (
              <p className="muted" style={{ fontSize: "0.88rem", marginBottom: 0 }}>
                Add <b>{formatMoney(remaining)}</b> more for free delivery 🌱
              </p>
            ) : (
              <p style={{ fontSize: "0.88rem", marginBottom: 0, color: "var(--leaf)", fontWeight: 700 }}>You&apos;ve unlocked free delivery 🎉</p>
            )}
            <div className="ship-meter"><div style={{ width: `${progress}%` }} /></div>
          </>
        )}

        <form className="coupon" onSubmit={applyCoupon}>
          <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" />
          <button className="btn btn-sm btn-ghost" type="submit">Apply</button>
        </form>
        {quote?.couponError && <div className="alert alert-error">{quote.couponError}</div>}
        {quote?.coupon && <div className="alert alert-ok">✓ {quote.coupon.code}: {quote.coupon.description}</div>}

        <div style={{ opacity: loading ? 0.5 : 1 }}>
          <div className="summary-row"><span>Subtotal</span><span>{quote ? formatMoney(quote.subtotal) : "…"}</span></div>
          {quote && quote.discount > 0 && (
            <div className="summary-row discount"><span>Discount</span><span>−{formatMoney(quote.discount)}</span></div>
          )}
          <div className="summary-row"><span>Delivery</span><span>{quote ? (quote.shipping ? formatMoney(quote.shipping) : "Free") : "…"}</span></div>
          <div className="summary-row summary-total"><span>Total</span><span>{quote ? formatMoney(quote.total) : "…"}</span></div>
        </div>
        <Link href="/checkout" className="btn btn-lg btn-clay btn-block" style={{ marginTop: "1rem" }} aria-disabled={!quote?.lines.length}>
          Checkout
        </Link>
        <Link href="/shop" className="link" style={{ display: "block", textAlign: "center", marginTop: "1rem", fontSize: "0.9rem" }}>
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
