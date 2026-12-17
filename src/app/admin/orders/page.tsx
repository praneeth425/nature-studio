import Link from "next/link";
import { all } from "@/lib/db";
import { METHOD_LABELS, ORDER_STATUSES, STATUS_LABELS, formatMoney } from "@/lib/config";
import type { Order } from "@/lib/types";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { status } = await searchParams;
  const orders = status
    ? await all<Order>("SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC", status)
    : await all<Order>("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200");
  return (
    <>
      <h1 style={{ fontSize: "2.2rem" }}>Orders</h1>
      <div className="chips" style={{ marginBottom: "1rem" }}>
        <Link href="/admin/orders" className="chip" style={!status ? { background: "var(--forest-2)", color: "#fff" } : undefined}>All</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className="chip" style={status === s ? { background: "var(--forest-2)", color: "#fff" } : undefined}>
            {STATUS_LABELS[s]}
          </Link>
        ))}
      </div>
      <div className="panel table-wrap">
        {orders.length === 0 ? <p className="muted">No orders here.</p> : (
          <table className="table">
            <thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th>Method</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link className="link" href={`/admin/orders/${o.id}`}>{o.id}</Link></td>
                  <td>{new Date(o.created_at + "Z").toLocaleString()}</td>
                  <td>{o.name}<br /><small className="muted">{o.city}</small></td>
                  <td><small>{METHOD_LABELS[o.payment_method]}</small></td>
                  <td><span className={`status-pill s-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                  <td><span className={`status-pill s-${o.payment_status}`}>{STATUS_LABELS[o.payment_status]}</span></td>
                  <td>{formatMoney(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
