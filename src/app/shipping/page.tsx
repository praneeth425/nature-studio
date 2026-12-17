import type { Metadata } from "next";
import { STORE, formatMoney } from "@/lib/config";

export const metadata: Metadata = { title: "Shipping & returns" };

export default function ShippingPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <span className="eyebrow">Good to know</span>
          <h1>Shipping & returns</h1>
        </div>
      </div>
      <div className="container prose">
        <h2>Delivery</h2>
        <ul>
          <li>Free delivery on orders over {formatMoney(STORE.freeShippingOver)}; otherwise a flat {formatMoney(STORE.shippingFee)}.</li>
          <li>Orders are packed within 1–2 days. Plants ship Monday to Thursday so they never sit in a warehouse over a weekend.</li>
          <li>You can follow every order from your account or the link on your order page.</li>
        </ul>
        <h2>Healthy-plant promise</h2>
        <p>If a plant arrives damaged or unwell, send us a photo within 7 days of delivery and we&apos;ll replace it or refund you.</p>
        <h2>Cancellations</h2>
        <p>You can cancel any order that hasn&apos;t shipped yet. Contact us with your order number.</p>
      </div>
    </>
  );
}
