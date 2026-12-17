import { all, get, run } from "./db";
import type { Review } from "./types";

// Only people who actually received (or are receiving) the plant can review it.
const BOUGHT_STATUSES = "('confirmed','packed','shipped','delivered')";

/** Shown publicly as "Asha R." rather than a full name. */
const AUTHOR = `TRIM(SUBSTR(u.name, 1, INSTR(u.name || ' ', ' ') - 1)) ||
  CASE WHEN INSTR(u.name, ' ') > 0 THEN ' ' || UPPER(SUBSTR(TRIM(SUBSTR(u.name, INSTR(u.name, ' '))), 1, 1)) || '.' ELSE '' END`;

export async function listReviews(productId: number, limit = 50): Promise<Review[]> {
  return all<Review>(
    `SELECT r.*, ${AUTHOR} AS author FROM reviews r JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ? AND r.status = 'published' ORDER BY r.created_at DESC LIMIT ?`,
    productId, limit,
  );
}

export interface RatingSummary {
  average: number | null;
  count: number;
  /** counts[5] = number of 5-star reviews, etc. */
  counts: Record<1 | 2 | 3 | 4 | 5, number>;
}

export async function ratingSummary(productId: number): Promise<RatingSummary> {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  let sum = 0;
  for (const r of await all<{ rating: 1 | 2 | 3 | 4 | 5; n: number }>(
    "SELECT rating, COUNT(*) AS n FROM reviews WHERE product_id = ? AND status = 'published' GROUP BY rating",
    productId,
  )) {
    counts[r.rating] = r.n;
    total += r.n;
    sum += r.rating * r.n;
  }
  return { average: total ? Math.round((sum / total) * 10) / 10 : null, count: total, counts };
}

export async function hasBought(userId: number, productId: number): Promise<boolean> {
  return !!(await get(
    `SELECT 1 FROM order_items oi JOIN orders o ON o.id = oi.order_id
     WHERE o.user_id = ? AND oi.product_id = ? AND o.status IN ${BOUGHT_STATUSES} LIMIT 1`,
    userId, productId,
  ));
}

export async function getUserReview(userId: number, productId: number): Promise<Review | undefined> {
  return get<Review>(
    `SELECT r.*, ${AUTHOR} AS author FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.user_id = ? AND r.product_id = ?`,
    userId, productId,
  );
}

/** One review per person per product; writing again updates it. */
export async function saveReview(userId: number, productId: number, rating: number, title: string, body: string) {
  await run(
    `INSERT INTO reviews (product_id, user_id, rating, title, body) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (product_id, user_id) DO UPDATE SET rating = excluded.rating, title = excluded.title,
       body = excluded.body, updated_at = datetime('now')`,
    productId, userId, rating, title, body,
  );
}

export async function deleteOwnReview(userId: number, productId: number) {
  await run("DELETE FROM reviews WHERE user_id = ? AND product_id = ?", userId, productId);
}

export type AdminReview = Review & { product_name: string; product_slug: string; email: string };

export async function listAllReviews(status?: string): Promise<AdminReview[]> {
  return all<AdminReview>(
    `SELECT r.*, u.name AS author, u.email, p.name AS product_name, p.slug AS product_slug
     FROM reviews r JOIN users u ON u.id = r.user_id JOIN products p ON p.id = r.product_id
     ${status ? "WHERE r.status = ?" : ""} ORDER BY r.created_at DESC LIMIT 500`,
    ...(status ? [status] : []),
  );
}
