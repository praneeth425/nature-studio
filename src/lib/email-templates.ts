import { METHOD_LABELS, STATUS_LABELS, STORE, formatMoney } from "./config";
import type { Order, OrderItem } from "./types";

/*
 * Order emails. Email clients ignore most modern CSS, so these use tables and
 * inline styles. Everything a customer typed is escaped before it goes in.
 */

const C = { forest: "#1f3d2b", leaf: "#4f8a4b", cream: "#f6f1e7", paper: "#fbf8f1", mist: "#e6eedc", muted: "#5d6b60", line: "#dcd3bf", clay: "#c8693f" };

const esc = (s: string | null | undefined) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(opts: { preheader: string; heading: string; intro: string; body: string; cta?: { label: string; url: string } }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(opts.heading)}</title></head>
<body style="margin:0;padding:0;background:${C.cream};font-family:Georgia,'Times New Roman',serif;color:${C.forest}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.cream}">
<tr><td align="center" style="padding:28px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
    <tr><td style="background:${C.forest};border-radius:20px 20px 0 0;padding:26px 32px">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="width:40px;height:40px;background:#2f5d3a;border-radius:50%;text-align:center;font-size:22px;line-height:40px">🌿</td>
        <td style="padding-left:12px">
          <div style="font-size:22px;color:${C.cream};font-weight:bold;line-height:1">${esc(STORE.name)}</div>
          <div style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:3px;color:#a7c98a;text-transform:uppercase;margin-top:4px">plant nursery</div>
        </td>
      </tr></table>
    </td></tr>
    <tr><td style="background:${C.paper};padding:32px;border-radius:0 0 20px 20px">
      <h1 style="margin:0 0 12px;font-size:28px;line-height:1.2;color:${C.forest}">${esc(opts.heading)}</h1>
      <p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:${C.muted}">${opts.intro}</p>
      ${opts.body}
      ${opts.cta ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 8px"><tr><td style="background:${C.forest};border-radius:999px">
        <a href="${esc(opts.cta.url)}" style="display:inline-block;padding:14px 28px;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(opts.cta.label)}</a>
      </td></tr></table>` : ""}
    </td></tr>
    <tr><td style="padding:22px 32px;text-align:center;font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:${C.muted}">
      🌱 ${esc(STORE.tagline)}<br>Reply to this email if you have any questions about your plants.
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

function itemsTable(order: Order, items: OrderItem[]) {
  const rows = items
    .map(
      (i) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid ${C.line};font-family:Arial,sans-serif;font-size:14px;color:${C.forest}">🪴 ${esc(i.name)} <span style="color:${C.muted}">× ${i.qty}</span></td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid ${C.line};font-family:Arial,sans-serif;font-size:14px;color:${C.forest}">${formatMoney(i.price * i.qty)}</td>
      </tr>`,
    )
    .join("");
  const line = (label: string, value: string, bold = false, color: string = C.muted) => `<tr>
      <td style="padding:5px 0;font-family:Arial,sans-serif;font-size:${bold ? 16 : 14}px;color:${bold ? C.forest : color};${bold ? "font-weight:bold" : ""}">${label}</td>
      <td align="right" style="padding:5px 0;font-family:Arial,sans-serif;font-size:${bold ? 16 : 14}px;color:${bold ? C.forest : color};${bold ? "font-weight:bold" : ""}">${value}</td>
    </tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px">
      ${line("Subtotal", formatMoney(order.subtotal))}
      ${order.discount > 0 ? line(`Discount (${esc(order.coupon)})`, "−" + formatMoney(order.discount), false, C.leaf) : ""}
      ${line("Delivery", order.shipping ? formatMoney(order.shipping) : "Free")}
      ${line("Total", formatMoney(order.total), true)}
    </table>`;
}

function addressBlock(order: Order) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;background:${C.mist};border-radius:14px">
    <tr><td style="padding:16px 18px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:${C.forest}">
      <b>Delivering to</b><br>
      ${esc(order.name)}<br>${esc(order.address1)}${order.address2 ? ", " + esc(order.address2) : ""}<br>
      ${esc(order.city)}, ${esc(order.state)} ${esc(order.postal)}<br>${esc(order.phone)}
      <br><br><b>Payment</b><br>${esc(METHOD_LABELS[order.payment_method] ?? order.payment_method)} · ${esc(STATUS_LABELS[order.payment_status])}
    </td></tr></table>`;
}

function textItems(order: Order, items: OrderItem[]) {
  return [
    ...items.map((i) => `- ${i.name} x ${i.qty}: ${formatMoney(i.price * i.qty)}`),
    `Subtotal: ${formatMoney(order.subtotal)}`,
    ...(order.discount ? [`Discount (${order.coupon}): -${formatMoney(order.discount)}`] : []),
    `Delivery: ${order.shipping ? formatMoney(order.shipping) : "Free"}`,
    `Total: ${formatMoney(order.total)}`,
  ].join("\n");
}

export function orderConfirmationEmail(order: Order, items: OrderItem[], orderUrl: string) {
  const first = order.name.split(" ")[0];
  const cod = order.payment_method === "cod";
  const intro = cod
    ? `Thank you, ${esc(first)}! Your order <b>${esc(order.id)}</b> is confirmed. Please keep ${formatMoney(order.total)} ready (cash or UPI) when your plants arrive.`
    : `Thank you, ${esc(first)}! We've received your payment and your order <b>${esc(order.id)}</b> is confirmed.`;
  return {
    subject: `Your ${STORE.name} order ${order.id} is confirmed 🌿`,
    html: layout({
      preheader: `Order ${order.id} confirmed: ${formatMoney(order.total)}`,
      heading: "Your plants are getting ready",
      intro: `${intro} Our gardeners will pick, water and pack everything by hand, and we'll email you when it ships.`,
      body: itemsTable(order, items) + addressBlock(order),
      cta: { label: "View your order", url: orderUrl },
    }),
    text: `Thank you, ${first}! Your order ${order.id} is confirmed.\n\n${textItems(order, items)}\n\nDelivering to: ${order.name}, ${order.address1}${order.address2 ? ", " + order.address2 : ""}, ${order.city}, ${order.state} ${order.postal}\n\nView your order: ${orderUrl}`,
  };
}

const STATUS_COPY: Record<string, { subject: string; heading: string; intro: string }> = {
  shipped: {
    subject: "is on its way 🚚",
    heading: "Your plants are on their way",
    intro: "Good news! Your order has left the nursery. When it arrives, unbox your plants right away and give them a few days of bright, indirect light to settle in.",
  },
  delivered: {
    subject: "has been delivered 🪴",
    heading: "Your plants have arrived",
    intro: "Your order has been delivered. Welcome your new plants home! If anything arrived unhappy, reply to this email with a photo within 7 days.",
  },
  cancelled: {
    subject: "has been cancelled",
    heading: "Your order was cancelled",
    intro: "Your order has been cancelled. If you paid online, any refund will be returned to your original payment method. Reply to this email if this wasn't expected.",
  },
};

export function orderStatusEmail(order: Order, items: OrderItem[], orderUrl: string) {
  const copy = STATUS_COPY[order.status];
  if (!copy) return null;
  return {
    subject: `Your ${STORE.name} order ${order.id} ${copy.subject}`,
    html: layout({
      preheader: `Order ${order.id}: ${STATUS_LABELS[order.status]}`,
      heading: copy.heading,
      intro: `Hi ${esc(order.name.split(" ")[0])}, ${copy.intro}`,
      body: itemsTable(order, items),
      cta: { label: "View your order", url: orderUrl },
    }),
    text: `Hi ${order.name.split(" ")[0]}, ${copy.intro}\n\n${textItems(order, items)}\n\nView your order: ${orderUrl}`,
  };
}

export function adminNewOrderEmail(order: Order, items: OrderItem[], adminUrl: string) {
  return {
    subject: `New order ${order.id}: ${formatMoney(order.total)} (${METHOD_LABELS[order.payment_method] ?? order.payment_method})`,
    html: layout({
      preheader: `${order.name} ordered ${items.length} item(s)`,
      heading: "New order to pack 📦",
      intro: `<b>${esc(order.name)}</b> (${esc(order.email)}, ${esc(order.phone)}) placed order <b>${esc(order.id)}</b>.${order.notes ? `<br><br><b>Delivery notes:</b> ${esc(order.notes)}` : ""}`,
      body: itemsTable(order, items) + addressBlock(order),
      cta: { label: "Open in admin", url: adminUrl },
    }),
    text: `New order ${order.id} from ${order.name} (${order.email}, ${order.phone})\n\n${textItems(order, items)}\n\n${adminUrl}`,
  };
}
