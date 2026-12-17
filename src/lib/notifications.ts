import { getOrder, getOrderItems } from "./orders";
import { sendEmail } from "./email";
import { adminNewOrderEmail, orderConfirmationEmail, orderStatusEmail } from "./email-templates";

/*
 * Which email goes out when. Call these through Next's after() so the shopper
 * never waits for the mail server, and a failed email never breaks an order.
 */

function siteUrl(origin: string) {
  return (process.env.SITE_URL || origin).replace(/\/$/, "");
}

/** Customer confirmation + a heads-up to the shop. Sent once an order is confirmed. */
export async function notifyOrderConfirmed(orderId: string, origin: string) {
  const order = await getOrder(orderId);
  if (!order) return;
  const items = await getOrderItems(order.id);
  const base = siteUrl(origin);

  const customer = orderConfirmationEmail(order, items, `${base}/order/${order.id}?t=${order.access_token}`);
  try {
    await sendEmail({ to: order.email, ...customer, replyTo: process.env.SHOP_EMAIL || undefined });
  } catch (err) {
    console.error(`[email] confirmation for ${order.id} failed`, err);
  }

  const shop = process.env.SHOP_EMAIL;
  if (shop) {
    try {
      await sendEmail({ to: shop, ...adminNewOrderEmail(order, items, `${base}/admin/orders/${order.id}`), replyTo: order.email });
    } catch (err) {
      console.error(`[email] shop alert for ${order.id} failed`, err);
    }
  }
}

/** Shipped / delivered / cancelled updates to the customer. */
export async function notifyOrderStatus(orderId: string, origin: string) {
  const order = await getOrder(orderId);
  if (!order) return;
  const email = orderStatusEmail(order, await getOrderItems(order.id), `${siteUrl(origin)}/order/${order.id}?t=${order.access_token}`);
  if (!email) return;
  try {
    await sendEmail({ to: order.email, ...email, replyTo: process.env.SHOP_EMAIL || undefined });
  } catch (err) {
    console.error(`[email] status update for ${order.id} failed`, err);
  }
}
