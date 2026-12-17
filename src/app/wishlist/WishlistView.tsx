"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWishlist } from "@/components/WishlistProvider";
import ProductCard from "@/components/ProductCard";
import PlantArt from "@/components/PlantArt";
import type { Product } from "@/lib/types";

export default function WishlistView({ signedIn }: { signedIn: boolean }) {
  const { ids, ready } = useWishlist();
  const [products, setProducts] = useState<Product[] | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (!ready) return;
    if (!key) {
      setProducts([]);
      return;
    }
    const ctrl = new AbortController();
    fetch(`/api/products?ids=${key}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => {});
    return () => ctrl.abort();
  }, [key, ready]);

  if (!ready || products === null) return <p className="muted">Gathering your plants…</p>;

  // Keep the order of `ids`, and drop anything just removed.
  const shown = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);

  if (shown.length === 0) {
    return (
      <div className="empty">
        <PlantArt variant="trailing" pot="#9cb59a" />
        <h2>Nothing saved yet</h2>
        <p className="muted">Tap the ♡ on any plant to keep it here for later.</p>
        <Link href="/shop" className="btn btn-lg btn-leaf">Browse plants</Link>
      </div>
    );
  }

  return (
    <>
      {!signedIn && (
        <div className="alert alert-ok">
          Your wishlist is saved in this browser. <Link className="link" href="/login?next=/wishlist">Sign in</Link> to keep it on every device.
        </div>
      )}
      <div className="grid-products">
        {shown.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </>
  );
}
