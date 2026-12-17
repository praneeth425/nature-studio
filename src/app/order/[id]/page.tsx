import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getOrderForViewer, getOrderItems } from "@/lib/orders";
import { METHOD_LABELS, STATUS_LABELS, formatMoney } from "@/lib/config";
import ProductVisual from "@/components/ProductVisual";
import PlantArt from "@/components/PlantArt";
import { ClearCart } from "@/components/CartBits";
import CheckoutSteps from "@/components/CheckoutSteps";

export const metadata: Metadata = { title: "Your order" };

const STEPS = ["confirmed", "packed", "shipped", "delivered"];

export default async function OrderPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const { t } = await searchParams;
  const user = await getCurrentUser();
  const order = await getOrderForViewer(id, t ?? null, user?.id ?? null, user?.role === "admin");
  if (!order) notFound();
  const items = await getOrderItems(order.id);
  const placed = order.status !== "awaiting_payment" && order.status !== "cancelled";
  const stepIndex = STEPS.indexOf(order.status);

  return (
    <div className="container" style={{ maxWidth: 860, paddingBottom: "4rem" }}>
      {placed && <ClearCart />}
      {placed && order.status === "confirmed" && <div style={{ paddingTop: "2rem", display: "flex", justifyContent: "center" }}><CheckoutSteps current={3} /></div>}
      <div className="thanks">
        <PlantArt variant={order.status === "cancelled" ? "succulent" : "flower"} accent={order.status === "cancelled" ? "#b9c4b4" : "#f2c14e"} pot="#c8693f" />
        {order.status === "cancelled" ? (
          <>
            <h1>This order was cancelled</h1>
            <p className="muted">
              {order.payment_status === "failed" ? "The payment didn't go through, so nothing was charged." : "No further action is needed."}{" "}
              <Link href="/cart" className="link">Return to your cart</Link>
            </p>
          </>
        ) : order.status === "awaiting_payment" ? (
          <>
            <h1>Waiting for payment</h1>
            <p className="muted">We haven&apos;t received confirmation of your payment yet. This page will update once it arrives.</p>
          </>
        ) : (
          <>
            <h1>Thank you, {order.name.split(" ")[0]}! 🌿</h1>
            <p className="muted">Your order <b>{order.id}</b> is confirmed. Bookmark this page to track it{user ? "" : ", or create an account so future orders are saved in one place"}.</p>
          </>
        )}
      </div>

      {placed && (
        <div className="timeline" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <div key={s} className={`step ${i <= stepIndex ? "done" : ""}`}>{STATUS_LABELS[s]}</div>
          ))}
        </div>
      )}

      <div className="cart-layout" style={{ gridTemplateColumns: "1fr 300px" }}>
        <div className="panel">
          <h3>Items</h3>
          {items.map((i) => (
            <div className="mini-line" key={i.id}>
              <div className="cart-thumb"><ProductVisual name={i.name} art={i.art} potColor={i.pot_color} accent={i.accent} imageUrl={i.image_url} /></div>
              <div className="grow"><Link href={`/product/${i.slug}`}>{i.name}</Link> <span className="muted">× {i.qty}</span></div>
              <b>{formatMoney(i.price * i.qty)}</b>
            </div>
          ))}
          <div style={{ marginTop: "1rem" }}>
            <div className="summary-row"><span>Subtotal</span><span>{formatMoney(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="summary-row discount"><span>Discount ({order.coupon})</span><span>−{formatMoney(order.discount)}</span></div>}
            <div className="summary-row"><span>Delivery</span><span>{order.shipping ? formatMoney(order.shipping) : "Free"}</span></div>
            <div className="summary-row summary-total"><span>Total</span><span>{formatMoney(order.total)}</span></div>
          </div>
        </div>
        <aside className="panel">
          <h3>Details</h3>
          <p>
            <span className={`status-pill s-${order.status}`}>{STATUS_LABELS[order.status]}</span>{" "}
            <span className={`status-pill s-${order.payment_status}`}>{STATUS_LABELS[order.payment_status]}</span>
          </p>
          <p className="muted" style={{ fontSize: "0.9rem" }}>
            <b style={{ color: "var(--forest)" }}>Payment</b><br />{METHOD_LABELS[order.payment_method]}
          </p>
          <p className="muted" style={{ fontSize: "0.9rem" }}>
            <b style={{ color: "var(--forest)" }}>Delivering to</b><br />
            {order.name}<br />{order.address1}{order.address2 ? `, ${order.address2}` : ""}<br />
            {order.city}, {order.state} {order.postal}<br />{order.phone}
          </p>
          <Link href="/shop" className="btn btn-leaf btn-block">Keep shopping</Link>
        </aside>
      </div>
    </div>
  );
}
