import { NextResponse, after } from "next/server";
import { notifyOrderConfirmed } from "@/lib/notifications";
import { cancelOrder, getOrderForViewer, markPaid } from "@/lib/orders";
import { availableMethods } from "@/lib/payments";

export async function POST(req: Request) {
  if (!availableMethods().some((m) => m.id === "demo")) {
    return NextResponse.json({ error: "Demo payments are switched off." }, { status: 403 });
  }
  const b = await req.json().catch(() => ({}));
  const order = await getOrderForViewer(String(b.orderId ?? ""), String(b.token ?? ""), null);
  if (!order || order.payment_method !== "demo") return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (b.outcome === "success") {
    if (await markPaid(order.id, `demo_${Date.now()}`)) after(() => notifyOrderConfirmed(order.id, new URL(req.url).origin));
  }
  else await cancelOrder(order.id, { onlyIfAwaitingPayment: true, paymentFailed: true });

  return NextResponse.json({ redirect: `/order/${order.id}?t=${order.access_token}` });
}
