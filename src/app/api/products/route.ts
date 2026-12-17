import { NextResponse } from "next/server";
import { productsByIds } from "@/lib/catalog";

// GET /api/products?ids=1,2,3  → those products (used by the wishlist page)
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").map(Number);
  return NextResponse.json(await productsByIds(ids));
}
