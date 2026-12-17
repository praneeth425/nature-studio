import { all, run, tx } from "./db";

export async function getWishlistIds(userId: number): Promise<number[]> {
  const rows = await all<{ product_id: number }>("SELECT product_id FROM wishlist WHERE user_id = ? ORDER BY created_at DESC", userId);
  return rows.map((r) => r.product_id);
}

export async function setSaved(userId: number, productId: number, saved: boolean) {
  if (saved) {
    await run("INSERT OR IGNORE INTO wishlist (user_id, product_id) SELECT ?, id FROM products WHERE id = ?", userId, productId);
  } else {
    await run("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?", userId, productId);
  }
}

/** Adds plants saved as a guest to the account after signing in. */
export async function mergeWishlist(userId: number, productIds: number[]) {
  await tx(async (q) => {
    for (const id of productIds.slice(0, 200)) {
      if (Number.isInteger(id) && id > 0) {
        await q.run("INSERT OR IGNORE INTO wishlist (user_id, product_id) SELECT ?, id FROM products WHERE id = ?", userId, id);
      }
    }
  });
}
