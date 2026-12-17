import Link from "next/link";
import ProductVisual from "./ProductVisual";
import { AddToCart } from "./CartBits";
import { WishlistButton } from "./WishlistBits";
import Stars from "./Stars";
import { formatMoney, CARE_LABELS } from "@/lib/config";
import type { Product } from "@/lib/types";

export default function ProductCard({ p }: { p: Product }) {
  const onSale = p.compare_at && p.compare_at > p.price;
  return (
    <article className="card">
      <Link href={`/product/${p.slug}`} className="card-media" aria-label={p.name}>
        <ProductVisual name={p.name} art={p.art} potColor={p.pot_color} accent={p.accent} imageUrl={p.image_url} className="card-img" />
        <div className="card-badges">
          {onSale && <span className="badge badge-sale">Sale</span>}
          {p.pet_friendly ? <span className="badge badge-pet">Pet-safe</span> : null}
          {p.stock > 0 && p.stock <= 5 && <span className="badge badge-low">Only {p.stock} left</span>}
          {p.stock <= 0 && <span className="badge badge-out">Sold out</span>}
        </div>
      </Link>
      <WishlistButton productId={p.id} name={p.name} />
      <div className="card-body">
        <Link href={`/product/${p.slug}`} className="card-title">{p.name}</Link>
        {p.botanical ? <p className="card-botanical">{p.botanical}</p> : <p className="card-botanical">{p.category_name}</p>}
        {p.review_count > 0 && p.avg_rating != null && (
          <p className="card-rating">
            <Stars value={p.avg_rating} size={14} /> <span>{p.avg_rating.toFixed(1)} ({p.review_count})</span>
          </p>
        )}
        {p.care_level && <p className="card-care">{CARE_LABELS[p.care_level]}</p>}
        <div className="card-foot">
          <div className="price">
            <span>{formatMoney(p.price)}</span>
            {onSale && <s>{formatMoney(p.compare_at!)}</s>}
          </div>
          <AddToCart
            compact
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
        </div>
      </div>
    </article>
  );
}
