import { notFound } from "next/navigation";
import Link from "next/link";
import OrderAdminForm from "./OrderAdminForm";
import { getOrder, getOrderItems } from "@/lib/orders";
import { METHOD_LABELS, STATUS_LABELS, formatMoney } from "@/lib/config";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();
  const items = await getOrderItems(id);
  return (
    <>
      <div className="section-head">
        <div>
          <h1 style={{ fontSize: "2.2rem", margin: 0 }}>{order.id}</h1>
          <p className="muted">Placed {new Date(order.created_at + "Z").toLocaleString()}</p>
        </div>
        <div className="row-actions">
          <span className={`status-pill s-${order.status}`}>{STATUS_LABELS[order.status]}</span>
          <span className={`status-pill s-${order.payment_status}`}>{STATUS_LABELS[order.payment_status]}</span>
        </div>
      </div>
      <div className="cart-layout" style={{ gridTemplateColumns: "1fr 320px" }}>
        <div>
          <div className="panel" style={{ marginBottom: "1.5rem" }}>
            <h3>Items</h3>
            <table className="table">
              <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id}>
                    <td><Link className="link" href={`/admin/products/${i.product_id}`}>{i.name}</Link></td>
                    <td>{formatMoney(i.price)}</td><td>{i.qty}</td><td>{formatMoney(i.price * i.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ maxWidth: 320, marginLeft: "auto", marginTop: "1rem" }}>
              <div className="summary-row"><span>Subtotal</span><span>{formatMoney(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="summary-row discount"><span>Discount ({order.coupon})</span><span>−{formatMoney(order.discount)}</span></div>}
              <div className="summary-row"><span>Delivery</span><span>{order.shipping ? formatMoney(order.shipping) : "Free"}</span></div>
              <div className="summary-row summary-total"><span>Total</span><span>{formatMoney(order.total)}</span></div>
            </div>
          </div>
          <div className="panel grid-2">
            <div>
              <h3>Customer</h3>
              <p>{order.name}<br />{order.email}<br />{order.phone}</p>
              {order.notes && <p className="muted"><b>Delivery notes:</b> {order.notes}</p>}
            </div>
            <div>
              <h3>Ship to</h3>
              <p>{order.address1}{order.address2 ? <><br />{order.address2}</> : null}<br />{order.city}, {order.state} {order.postal}</p>
              <p className="muted" style={{ fontSize: "0.88rem" }}>
                {METHOD_LABELS[order.payment_method]}
                {order.payment_ref && <><br />Ref: {order.payment_ref}</>}
              </p>
            </div>
          </div>
        </div>
        <aside className="panel">
          <h3>Manage</h3>
          <OrderAdminForm id={order.id} status={order.status} payment={order.payment_status} />
        </aside>
      </div>
    </>
  );
}
