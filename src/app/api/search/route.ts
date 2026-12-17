import { NextResponse } from "next/server";
import { listProducts } from "@/lib/catalog";

// GET /api/search?q=fern → up to 6 quick suggestions for the header search
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ results: [], total: 0 });
  const all = await listProducts({ q });
  return NextResponse.json({
    total: all.length,
    results: all.slice(0, 6).map((p) => ({
      id: p.id, slug: p.slug, name: p.name, botanical: p.botanical, category: p.category_name, price: p.price,
      art: p.art, potColor: p.pot_color, accent: p.accent, imageUrl: p.image_url, stock: p.stock,
    })),
  });
}
