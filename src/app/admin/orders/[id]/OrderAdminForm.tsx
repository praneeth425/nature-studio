"use client";

import { useActionState } from "react";
import { updateOrder, type FormState } from "../../actions";
import { ORDER_STATUSES, PAYMENT_STATUSES, STATUS_LABELS } from "@/lib/config";

export default function OrderAdminForm({ id, status, payment }: { id: string; status: string; payment: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateOrder, undefined);
  return (
    <form action={action}>
      {state?.error && <div className="alert alert-error">{state.error}</div>}
      {state?.ok && <div className="alert alert-ok">{state.ok}</div>}
      <input type="hidden" name="id" value={id} />
      <div className="field">
        <label>Order status</label>
        <select name="status" defaultValue={status}>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </div>
      <div className="field">
        <label>Payment status</label>
        <select name="payment_status" defaultValue={payment}>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </div>
      <p className="muted" style={{ fontSize: "0.8rem" }}>Cancelling an order puts its items back in stock. Refunds must be issued in your payment provider&apos;s dashboard.</p>
      <button className="btn btn-leaf btn-block" disabled={pending}>{pending ? "Saving…" : "Update order"}</button>
    </form>
  );
}
