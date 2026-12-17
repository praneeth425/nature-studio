import { NextResponse, after } from "next/server";
import { notifyOrderConfirmed } from "@/lib/notifications";
import { getOrderForViewer, markPaid } from "@/lib/orders";
import { getStripeSession } from "@/lib/payments";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const order = await getOrderForViewer(url.searchParams.get("order") ?? "", url.searchParams.get("t"), null);
  if (!order) return NextResponse.redirect(new URL("/", url));

  const sessionId = url.searchParams.get("session_id") ?? "";
  if (sessionId && sessionId === order.provider_order_id) {
    const session = await getStripeSession(sessionId);
    if (session.payment_status === "paid" && session.metadata.order_id === order.id) {
      if (await markPaid(order.id, session.payment_intent ?? session.id)) after(() => notifyOrderConfirmed(order.id, url.origin));
    }
  }
  return NextResponse.redirect(new URL(`/order/${order.id}?t=${order.access_token}`, url));
}
