"use client";

import Link from "next/link";
import { useWishlist } from "./WishlistProvider";

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Heart toggle shown on product cards and the product page. */
export function WishlistButton({ productId, name, variant = "card" }: { productId: number; name: string; variant?: "card" | "page" }) {
  const { has, toggle, ready } = useWishlist();
  const saved = ready && has(productId);
  const label = saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`;
  if (variant === "page") {
    return (
      <button type="button" className={`btn btn-lg btn-ghost wish-page ${saved ? "is-saved" : ""}`} onClick={() => toggle(productId)} aria-pressed={saved} aria-label={label}>
        <Heart filled={saved} /> {saved ? "Saved" : "Save"}
      </button>
    );
  }
  return (
    <button
      type="button"
      className={`wish-btn ${saved ? "is-saved" : ""}`}
      onClick={(e) => {
        e.preventDefault();
        toggle(productId);
      }}
      aria-pressed={saved}
      aria-label={label}
      title={saved ? "Saved to wishlist" : "Save to wishlist"}
    >
      <Heart filled={saved} />
    </button>
  );
}

export function WishlistLink() {
  const { ids, ready } = useWishlist();
  return (
    <Link href="/wishlist" className="cart-btn wish-link" aria-label={`Wishlist, ${ids.length} saved`}>
      <Heart filled={false} />
      {ready && ids.length > 0 && <span className="cart-count">{ids.length}</span>}
    </Link>
  );
}
