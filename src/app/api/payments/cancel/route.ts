import { NextResponse } from "next/server";
import { cancelOrder, getOrderForViewer } from "@/lib/orders";

// Called when a shopper closes the Razorpay window or backs out of Stripe:
// the unpaid order is cancelled and its stock goes back on the shelf.

export async function GET(req: Request) {
  const url = new URL(req.url);
  const order = await getOrderForViewer(url.searchParams.get("order") ?? "", url.searchParams.get("t"), null);
  if (order) await cancelOrder(order.id, { onlyIfAwaitingPayment: true });
  return NextResponse.redirect(new URL("/checkout?cancelled=1", url));
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const order = await getOrderForViewer(String(b.orderId ?? ""), String(b.token ?? ""), null);
  if (order) await cancelOrder(order.id, { onlyIfAwaitingPayment: true });
  return NextResponse.json({ ok: true });
}
