import { notFound, redirect } from "next/navigation";
import DemoPay from "./DemoPay";
import CheckoutSteps from "@/components/CheckoutSteps";
import { getOrderForViewer } from "@/lib/orders";
import { formatMoney } from "@/lib/config";
import { MonsteraLeaf } from "@/components/Botanicals";

export default async function DemoPayPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const { t } = await searchParams;
  const order = await getOrderForViewer(id, t ?? null, null);
  if (!order || order.payment_method !== "demo") notFound();
  if (order.status !== "awaiting_payment") redirect(`/order/${order.id}?t=${order.access_token}`);

  return (
    <div className="auth-wrap">
      <MonsteraLeaf className="auth-decor" style={{ right: "-60px", top: "10px", transform: "rotate(-30deg)" }} color="#cfe0c3" />
      <div className="panel auth-card">
        <CheckoutSteps current={2} />
        <span className="eyebrow">Test payment</span>
        <h1>Demo checkout</h1>
        <p className="muted">
          No real payment provider is connected yet, so this page stands in for one. Add Razorpay or Stripe keys in
          <code> .env.local</code> to take real payments.
        </p>
        <div className="summary-row"><span>Order</span><b>{order.id}</b></div>
        <div className="summary-row summary-total" style={{ marginBottom: "1.2rem" }}><span>Amount</span><span>{formatMoney(order.total)}</span></div>
        <DemoPay orderId={order.id} token={order.access_token} amount={formatMoney(order.total)} />
      </div>
    </div>
  );
}
