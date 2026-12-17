"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import type { CartItem } from "@/lib/types";

export function CartButton() {
  const { count, ready } = useCart();
  return (
    <Link href="/cart" className="cart-btn" aria-label={`Cart, ${count} items`}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 17c0-2.5 1.2-4 3-4.5-.2 2.3-1.3 3.9-3 4.5Z" fill="currentColor" />
      </svg>
      {ready && count > 0 && <span className="cart-count">{count}</span>}
    </Link>
  );
}

type AddProps = Omit<CartItem, "qty"> & { stock: number; compact?: boolean };

export function AddToCart({ stock, compact, ...item }: AddProps) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  if (stock <= 0) {
    return <button className={compact ? "btn btn-sm btn-ghost" : "btn btn-lg btn-ghost"} disabled>Sold out</button>;
  }

  const onAdd = () => {
    add(item, compact ? 1 : qty);
    setAdded(true);
  };

  if (compact) {
    return (
      <button className="btn btn-sm btn-leaf" onClick={onAdd} aria-label={`Add ${item.name} to cart`}>
        {added ? "Added ✓" : "Add to cart"}
      </button>
    );
  }

  return (
    <div className="add-row">
      <div className="qty" role="group" aria-label="Quantity">
        <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button>
        <span>{qty}</span>
        <button type="button" onClick={() => setQty((q) => Math.min(stock, 20, q + 1))} aria-label="Increase">+</button>
      </div>
      <button className="btn btn-lg btn-leaf" onClick={onAdd}>
        {added ? "Added to cart ✓" : "Add to cart"}
      </button>
    </div>
  );
}

/** Small toast that appears when something is added to the cart. */
export function CartToast() {
  const { lastAdded } = useCart();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!lastAdded) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(t);
  }, [lastAdded]);
  if (!lastAdded) return null;
  return (
    <div className={`toast ${visible ? "toast-in" : ""}`} role="status" aria-live="polite">
      <span className="toast-leaf">🌿</span>
      <span><strong>{lastAdded.name}</strong> added to your cart</span>
      <Link href="/cart" className="toast-link">View cart</Link>
    </div>
  );
}

/** Empties the cart once an order has gone through. */
export function ClearCart() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);
  return null;
}
