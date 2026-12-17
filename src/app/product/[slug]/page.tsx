import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductVisual from "@/components/ProductVisual";
import ProductCard from "@/components/ProductCard";
import { AddToCart } from "@/components/CartBits";
import { WishlistButton } from "@/components/WishlistBits";
import Stars from "@/components/Stars";
import Reviews from "@/components/Reviews";
import { EucalyptusBranch } from "@/components/Botanicals";
import { getProductBySlug, relatedProducts } from "@/lib/catalog";
import { CARE_LABELS, LIGHT_LABELS, STORE, WATER_LABELS, formatMoney } from "@/lib/config";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.short } : { title: "Not found" };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const related = await relatedProducts(p);
  const onSale = p.compare_at && p.compare_at > p.price;

  const care = [
    p.light && { ic: "☀️", k: "Light", v: LIGHT_LABELS[p.light] },
    p.water && { ic: "💧", k: "Water", v: WATER_LABELS[p.water] },
    p.care_level && { ic: "🌿", k: "Care", v: CARE_LABELS[p.care_level] },
    p.size && { ic: "📏", k: "Size", v: p.size },
    (p.light || p.water) && { ic: "🐾", k: "Pets", v: p.pet_friendly ? "Pet-safe" : "Keep away from pets" },
  ].filter(Boolean) as { ic: string; k: string; v: string }[];

  return (
    <div className="container">
      <div className="pdp">
        <div className="pdp-media">
          <EucalyptusBranch className="leaf-corner" />
          <ProductVisual name={p.name} art={p.art} potColor={p.pot_color} accent={p.accent} imageUrl={p.image_url} className="pdp-img" bg="transparent" />
        </div>
        <div>
          <nav className="crumbs">
            <Link href="/shop">Shop</Link> / <Link href={`/shop?category=${p.category_slug}`}>{p.category_name}</Link>
          </nav>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>{p.name}</h1>
          {p.botanical && <p className="pdp-botanical">{p.botanical}</p>}
          {p.review_count > 0 && p.avg_rating != null && (
            <a href="#reviews" className="pdp-rating">
              <Stars value={p.avg_rating} size={18} /> <b>{p.avg_rating.toFixed(1)}</b>
              <span className="muted">· {p.review_count} review{p.review_count > 1 ? "s" : ""}</span>
            </a>
          )}
          <div className="price pdp-price">
            <span>{formatMoney(p.price)}</span>
            {onSale && <s>{formatMoney(p.compare_at!)}</s>}
            {onSale && <span className="badge badge-sale">Save {formatMoney(p.compare_at! - p.price)}</span>}
          </div>
          <p className="pdp-short">{p.short}</p>
          <p className="muted">{p.description}</p>

          {care.length > 0 && (
            <div className="care-grid">
              {care.map((c) => (
                <div className="care-item" key={c.k}>
                  <span className="ic">{c.ic}</span>
                  <div><small>{c.k}</small><b>{c.v}</b></div>
                </div>
              ))}
            </div>
          )}

          <AddToCart
            stock={p.stock}
            productId={p.id}
            slug={p.slug}
            name={p.name}
            price={p.price}
            art={p.art}
            potColor={p.pot_color}
            accent={p.accent}
            imageUrl={p.image_url}
          />
          <div style={{ marginTop: "0.8rem" }}>
            <WishlistButton productId={p.id} name={p.name} variant="page" />
          </div>
          {p.stock > 0 && (
            <p className={`stock-note ${p.stock <= 5 ? "low" : ""}`}>
              {p.stock <= 5 ? `Only ${p.stock} left in the nursery` : "In stock, ready to ship in 1–2 days"}
            </p>
          )}

          <div className="promise">
            <span>🚚 Free delivery on orders over {formatMoney(STORE.freeShippingOver)}</span>
            <span>💚 7-day healthy-plant promise</span>
            <span>🧑‍🌾 Free care support from our gardeners</span>
          </div>
        </div>
      </div>

      <Reviews productId={p.id} slug={p.slug} />

      {related.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="section-head">
            <div>
              <span className="eyebrow">From the same bed</span>
              <h2>You might also like</h2>
            </div>
          </div>
          <div className="grid-products">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
