"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { notifyOrderStatus } from "@/lib/notifications";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { get, run } from "@/lib/db";
import { cancelOrder } from "@/lib/orders";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/config";

export type FormState = { error?: string; ok?: string } | undefined;

const ART = ["monstera", "snake", "fern", "succulent", "aloe", "cactus", "palm", "flower", "trailing", "herb", "tree", "seeds", "pot", "soil", "can", "bottle"];

const toMinor = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").trim());
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
};
const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const orNull = (s: string) => (s ? s : null);

export async function saveProduct(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(f.get("id")) || null;
  const name = str(f, "name", 120);
  const slug = (str(f, "slug", 120) || name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const price = toMinor(f.get("price"));
  const compareRaw = str(f, "compare_at");
  const compare = compareRaw ? toMinor(compareRaw) : null;
  const stock = Math.floor(Number(f.get("stock")));
  const categoryId = Number(f.get("category_id"));
  const art = str(f, "art");
  const imageUrl = str(f, "image_url", 500);

  if (!name) return { error: "Name is required." };
  if (!slug) return { error: "Slug is required." };
  if (Number.isNaN(price)) return { error: "Enter a valid price." };
  if (compare !== null && Number.isNaN(compare)) return { error: "Enter a valid compare-at price." };
  if (!Number.isInteger(stock) || stock < 0) return { error: "Stock must be 0 or more." };
  if (!(await get("SELECT id FROM categories WHERE id = ?", categoryId))) return { error: "Pick a category." };
  if (!ART.includes(art)) return { error: "Pick an illustration." };
  if (imageUrl && !/^(https?:\/\/|\/)/.test(imageUrl)) return { error: "Image URL must start with https:// or /." };
  const clash = await get<{ id: number }>("SELECT id FROM products WHERE slug = ?", slug);
  if (clash && clash.id !== id) return { error: "Another product already uses that slug." };

  const values = [
    slug, name, orNull(str(f, "botanical", 120)), categoryId, price, compare, stock,
    str(f, "short", 300), str(f, "description"), orNull(str(f, "light")), orNull(str(f, "water")), orNull(str(f, "care_level")),
    f.get("pet_friendly") ? 1 : 0, orNull(str(f, "size", 80)), art, str(f, "pot_color", 9) || "#c8693f",
    orNull(str(f, "accent", 9)), orNull(imageUrl), f.get("featured") ? 1 : 0, f.get("active") ? 1 : 0,
  ] as const;

  let newId = id;
  if (id) {
    await run(
      `UPDATE products SET slug=?, name=?, botanical=?, category_id=?, price=?, compare_at=?, stock=?, short=?, description=?,
        light=?, water=?, care_level=?, pet_friendly=?, size=?, art=?, pot_color=?, accent=?, image_url=?, featured=?, active=?
       WHERE id = ?`,
      ...values, id,
    );
  } else {
    newId = (await run(
      `INSERT INTO products (slug, name, botanical, category_id, price, compare_at, stock, short, description, light, water,
        care_level, pet_friendly, size, art, pot_color, accent, image_url, featured, active)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ...values,
    )).lastInsertRowid;
  }
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/products/${newId}?saved=1`);
  return { ok: "Saved." };
}

export async function moderateReview(f: FormData) {
  await requireAdmin();
  const id = Number(f.get("id"));
  const op = String(f.get("op"));
  const review = await get<{ slug: string }>("SELECT p.slug FROM reviews r JOIN products p ON p.id = r.product_id WHERE r.id = ?", id);
  if (!review) return;
  if (op === "delete") await run("DELETE FROM reviews WHERE id = ?", id);
  else if (op === "hide" || op === "show") await run("UPDATE reviews SET status = ? WHERE id = ?", op === "hide" ? "hidden" : "published", id);
  revalidatePath("/admin/reviews");
  revalidatePath(`/product/${review.slug}`);
}

export async function updateOrder(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(f, "id", 40);
  const status = str(f, "status");
  const payment = str(f, "payment_status");
  const order = await get<{ status: string }>("SELECT status FROM orders WHERE id = ?", id);
  if (!order) return { error: "Order not found." };
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return { error: "Unknown status." };
  if (!(PAYMENT_STATUSES as readonly string[]).includes(payment)) return { error: "Unknown payment status." };
  if (order.status === "cancelled" && status !== "cancelled") return { error: "Cancelled orders can't be reopened (their stock was released)." };

  if (status === "cancelled" && order.status !== "cancelled") await cancelOrder(id);
  await run(
    "UPDATE orders SET status = ?, payment_status = ?, updated_at = datetime('now') WHERE id = ?",
    status, payment, id,
  );
  revalidatePath(`/admin/orders/${id}`);

  const emailed = ["shipped", "delivered", "cancelled"].includes(status) && status !== order.status;
  if (emailed) {
    const h = await headers();
    const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
    after(() => notifyOrderStatus(id, origin));
  }
  return { ok: emailed ? "Order updated. The customer has been emailed." : "Order updated." };
}
