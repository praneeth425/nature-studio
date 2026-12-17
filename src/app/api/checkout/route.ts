import { NextResponse, after } from "next/server";
import { notifyOrderConfirmed } from "@/lib/notifications";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutError, cancelOrder, placeOrder, sanitizeLines, setProviderOrderId, validateCustomer } from "@/lib/orders";
import { createRazorpayOrder, createStripeSession, isMethodAvailable } from "@/lib/payments";
import { STORE } from "@/lib/config";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const items = sanitizeLines(body.items);
  const method = String(body.method ?? "");
  if (!isMethodAvailable(method)) return NextResponse.json({ error: "Please choose a payment method." }, { status: 400 });

  const customer = validateCustomer(body.customer);
  if (!customer.ok) return NextResponse.json({ error: customer.error }, { status: 400 });

  const user = await getCurrentUser();

  let order;
  try {
    order = await placeOrder({ items, coupon: body.coupon || null, customer: customer.value, userId: user?.id ?? null, method });
  } catch (err) {
    if (err instanceof CheckoutError) return NextResponse.json({ error: err.message }, { status: 409 });
    throw err;
  }

  const view = `/order/${order.id}?t=${order.access_token}`;

  try {
    switch (method) {
      case "cod":
        after(() => notifyOrderConfirmed(order.id, new URL(req.url).origin));
        return NextResponse.json({ redirect: view });

      case "demo":
        return NextResponse.json({ redirect: `/pay/demo/${order.id}?t=${order.access_token}` });

      case "stripe": {
        const session = await createStripeSession(order, new URL(req.url).origin);
        await setProviderOrderId(order.id, session.id);
        return NextResponse.json({ redirect: session.url });
      }

      case "razorpay": {
        const rz = await createRazorpayOrder(order);
        await setProviderOrderId(order.id, rz.providerOrderId);
        return NextResponse.json({
          razorpay: {
            key: rz.keyId,
            order_id: rz.providerOrderId,
            amount: order.total,
            currency: STORE.currency,
            name: STORE.name,
            description: `Order ${order.id}`,
            prefill: { name: order.name, email: order.email, contact: order.phone },
          },
          orderId: order.id,
          token: order.access_token,
        });
      }
    }
  } catch (err) {
    // The payment provider failed: release the reserved stock.
    console.error(err);
    await cancelOrder(order.id, { onlyIfAwaitingPayment: true, paymentFailed: true });
    return NextResponse.json({ error: "We couldn't reach the payment provider. Please try again." }, { status: 502 });
  }
  return NextResponse.json({ error: "Unsupported payment method." }, { status: 400 });
}
