import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listOrdersForUser } from "@/lib/orders";
import { STATUS_LABELS, formatMoney } from "@/lib/config";
import { logout } from "../actions/auth";
import { FernSprig } from "@/components/Botanicals";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const orders = await listOrdersForUser(user.id);
  return (
    <>
      <div className="page-head">
        <FernSprig className="decor" />
        <div className="container">
          <span className="eyebrow">Your garden</span>
          <h1>Hello, {user.name.split(" ")[0]}</h1>
          <p className="muted">{user.email}</p>
          <div className="row-actions">
            {user.role === "admin" && <Link href="/admin" className="btn btn-sm btn-leaf">Open admin</Link>}
            <Link href="/wishlist" className="btn btn-sm btn-ghost">♡ Your wishlist</Link>
            <form action={logout}><button className="btn btn-sm btn-ghost">Sign out</button></form>
          </div>
        </div>
      </div>
      <div className="container" style={{ paddingBottom: "4rem" }}>
        <div className="panel">
          <h3>Your orders</h3>
          {orders.length === 0 ? (
            <p className="muted">No orders yet. <Link href="/shop" className="link">Start shopping</Link></p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><Link className="link" href={`/order/${o.id}`}>{o.id}</Link></td>
                      <td>{new Date(o.created_at + "Z").toLocaleDateString()}</td>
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
      </div>
    </>
  );
}
