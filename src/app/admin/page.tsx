import Link from "next/link";
import { all, get } from "@/lib/db";
import { STATUS_LABELS, formatMoney } from "@/lib/config";
import type { Order, Product } from "@/lib/types";

export default async function AdminDashboard() {
  const revenue = (await get<{ v: number }>("SELECT COALESCE(SUM(total),0) v FROM orders WHERE payment_status = 'paid'"))!.v;
  const today = (await get<{ v: number }>("SELECT COUNT(*) v FROM orders WHERE date(created_at) = date('now') AND status != 'cancelled'"))!.v;
  const toShip = (await get<{ v: number }>("SELECT COUNT(*) v FROM orders WHERE status IN ('confirmed','packed')"))!.v;
  const codDue = (await get<{ v: number }>("SELECT COALESCE(SUM(total),0) v FROM orders WHERE payment_method = 'cod' AND payment_status = 'unpaid' AND status != 'cancelled'"))!.v;
  const recent = await all<Order>("SELECT * FROM orders ORDER BY created_at DESC LIMIT 8");
  const low = await all<Product>("SELECT * FROM products WHERE active = 1 AND stock <= 5 ORDER BY stock ASC LIMIT 8");

  return (
    <>
      <h1 style={{ fontSize: "2.2rem" }}>Good day in the greenhouse</h1>
      <div className="stats">
        <div className="stat"><small>Paid revenue</small><strong>{formatMoney(revenue)}</strong></div>
        <div className="stat"><small>Orders today</small><strong>{today}</strong></div>
        <div className="stat"><small>To pack & ship</small><strong>{toShip}</strong></div>
        <div className="stat"><small>COD to collect</small><strong>{formatMoney(codDue)}</strong></div>
      </div>

      <div className="panel" style={{ marginBottom: "1.5rem" }}>
        <div className="section-head" style={{ marginBottom: "0.5rem" }}>
          <h3>Recent orders</h3>
          <Link href="/admin/orders" className="link">All orders →</Link>
        </div>
        {recent.length === 0 ? <p className="muted">No orders yet.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td><Link className="link" href={`/admin/orders/${o.id}`}>{o.id}</Link></td>
                    <td>{o.name}</td>
                    <td><span className={`status-pill s-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                    <td><span className={`status-pill s-${o.payment_status}`}>{STATUS_LABELS[o.payment_status]}</span></td>
                    <td>{formatMoney(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h3>Running low</h3>
        {low.length === 0 ? <p className="muted">Everything is well stocked. 🌱</p> : (
          <table className="table">
            <tbody>
              {low.map((p) => (
                <tr key={p.id}>
                  <td><Link className="link" href={`/admin/products/${p.id}`}>{p.name}</Link></td>
                  <td style={{ textAlign: "right" }}><span className={`status-pill ${p.stock === 0 ? "s-cancelled" : "s-unpaid"}`}>{p.stock} left</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
