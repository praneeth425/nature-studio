import { NextResponse, after } from "next/server";
import { notifyOrderConfirmed } from "@/lib/notifications";
import { getOrderForViewer, markPaid } from "@/lib/orders";
import { verifyRazorpaySignature } from "@/lib/payments";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const order = await getOrderForViewer(String(b.orderId ?? ""), String(b.token ?? ""), null);
  if (!order || !order.provider_order_id) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const paymentId = String(b.razorpay_payment_id ?? "");
  const signature = String(b.razorpay_signature ?? "");
  if (b.razorpay_order_id !== order.provider_order_id || !verifyRazorpaySignature(order.provider_order_id, paymentId, signature)) {
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }
  if (await markPaid(order.id, paymentId)) after(() => notifyOrderConfirmed(order.id, new URL(req.url).origin));
  return NextResponse.json({ redirect: `/order/${order.id}?t=${order.access_token}` });
}
