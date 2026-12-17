import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getWishlistIds, mergeWishlist, setSaved } from "@/lib/wishlist";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ ids: user ? await getWishlistIds(user.id) : [], signedIn: !!user });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to save your wishlist." }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (Array.isArray(b.merge)) await mergeWishlist(user.id, b.merge.map(Number));
  else {
    const productId = Number(b.productId);
    if (!Number.isInteger(productId) || productId <= 0) return NextResponse.json({ error: "Bad product." }, { status: 400 });
    await setSaved(user.id, productId, !!b.saved);
  }
  return NextResponse.json({ ids: await getWishlistIds(user.id) });
}
