"use client";

import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import type { Quote } from "@/lib/orders";

/** Asks the server to price the current cart (prices, stock, coupon, shipping). */
export function useQuote(coupon: string | null) {
  const { items, ready } = useCart();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify(items.map((i) => [i.productId, i.qty]));

  useEffect(() => {
    if (!ready) return;
    const ctrl = new AbortController();
    setLoading(true);
    fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, qty: i.qty })), coupon }),
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((q: Quote) => {
        setQuote(q);
        setLoading(false);
      })
      .catch(() => {});
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, coupon, ready]);

  return { quote, loading: loading || !ready };
}
