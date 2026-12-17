"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DemoPay({ orderId, token, amount }: { orderId: string; token: string; amount: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const go = async (outcome: "success" | "fail") => {
    setBusy(true);
    const r = await fetch("/api/payments/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, token, outcome }),
    }).then((x) => x.json());
    if (r.redirect) router.push(r.redirect);
    else setBusy(false);
  };
  return (
    <div style={{ display: "grid", gap: "0.7rem" }}>
      <button className="btn btn-lg btn-leaf" disabled={busy} onClick={() => go("success")}>Pay {amount} (simulate success)</button>
      <button className="btn btn-ghost" disabled={busy} onClick={() => go("fail")}>Simulate a failed payment</button>
    </div>
  );
}
