"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { get } from "@/lib/db";
import { deleteOwnReview, hasBought, saveReview } from "@/lib/reviews";

export type ReviewState = { error?: string; ok?: string } | undefined;

export async function submitReview(_: ReviewState, f: FormData): Promise<ReviewState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to write a review." };
  const productId = Number(f.get("productId"));
  const product = await get<{ slug: string }>("SELECT slug FROM products WHERE id = ?", productId);
  if (!product) return { error: "Product not found." };
  if (!await hasBought(user.id, productId)) return { error: "Only customers who bought this plant can review it." };

  const rating = Number(f.get("rating"));
  const title = String(f.get("title") ?? "").trim().slice(0, 120);
  const body = String(f.get("body") ?? "").trim().slice(0, 2000);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Please choose a star rating." };
  if (body.length < 10) return { error: "Tell us a little more (at least 10 characters)." };

  await saveReview(user.id, productId, rating, title, body);
  revalidatePath(`/product/${product.slug}`);
  return { ok: "Thank you! Your review is live." };
}

export async function removeReview(f: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  const productId = Number(f.get("productId"));
  await deleteOwnReview(user.id, productId);
  const p = await get<{ slug: string }>("SELECT slug FROM products WHERE id = ?", productId);
  if (p) revalidatePath(`/product/${p.slug}`);
}
