"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const KEY = "ns_wishlist_v1";

interface WishlistCtx {
  ids: number[];
  ready: boolean;
  has: (id: number) => boolean;
  toggle: (id: number) => void;
}

const Ctx = createContext<WishlistCtx | null>(null);

function readLocal(): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((n) => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}
function writeLocal(ids: number[]) {
  try {
    if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked */
  }
}

/**
 * Guests keep their wishlist in this browser. Signed-in customers keep it in
 * their account; anything saved as a guest is moved over when they sign in.
 */
export function WishlistProvider({ signedIn, initialIds, children }: { signedIn: boolean; initialIds: number[]; children: React.ReactNode }) {
  const [ids, setIds] = useState<number[]>(signedIn ? initialIds : []);
  const [ready, setReady] = useState(signedIn);

  useEffect(() => {
    if (!signedIn) {
      setIds(readLocal());
      setReady(true);
      return;
    }
    setIds(initialIds);
    setReady(true);
    const guest = readLocal();
    if (guest.length) {
      fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ merge: guest }) })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.ids) {
            setIds(d.ids);
            writeLocal([]);
          }
        })
        .catch(() => {});
    }
    // initialIds is a fresh array on every render; only react to sign-in changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn]);

  const toggle = useCallback(
    (id: number) => {
      setIds((prev) => {
        const saved = !prev.includes(id);
        const next = saved ? [id, ...prev] : prev.filter((x) => x !== id);
        if (signedIn) {
          fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: id, saved }),
          }).catch(() => {});
        } else {
          writeLocal(next);
        }
        return next;
      });
    },
    [signedIn],
  );

  const value = useMemo(() => ({ ids, ready, has: (id: number) => ids.includes(id), toggle }), [ids, ready, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWishlist() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
