import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import PlantArt from "@/components/PlantArt";
import { FernSprig } from "@/components/Botanicals";
import { SORTS, getCategory, listCategories, listProducts } from "@/lib/catalog";
import { CARE_LABELS, LIGHT_LABELS } from "@/lib/config";

export const metadata: Metadata = { title: "Shop" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filters = {
    q: one(sp.q),
    category: one(sp.category),
    light: one(sp.light),
    care: one(sp.care),
    pet: one(sp.pet) === "1",
    inStock: one(sp.instock) === "1",
    sort: one(sp.sort),
  };
  const products = await listProducts(filters);
  const categories = await listCategories();
  const category = filters.category ? await getCategory(filters.category) : undefined;

  const href = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { ...Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, one(v)])), ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  return (
    <>
      <div className="page-head">
        <FernSprig className="decor" />
        <div className="container">
          <span className="eyebrow">{category ? "Category" : "The greenhouse"}</span>
          <h1>{filters.q ? `Results for “${filters.q}”` : category?.name ?? "All plants & goods"}</h1>
          <p className="muted">{category?.description ?? "Everything we grow and make, ready to ship."}</p>
        </div>
      </div>

      <div className="container shop-layout">
        <aside className="filters" aria-label="Filters">
          <h4>Category</h4>
          <ul className="filter-list">
            <li><Link href={href({ category: undefined })} className={!filters.category ? "active" : ""}>All</Link></li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={href({ category: c.slug })} className={filters.category === c.slug ? "active" : ""}>{c.name}</Link>
              </li>
            ))}
          </ul>

          <h4>Light</h4>
          <ul className="filter-list">
            {Object.entries(LIGHT_LABELS).map(([k, label]) => (
              <li key={k}>
                <Link href={href({ light: filters.light === k ? undefined : k })} className={filters.light === k ? "active" : ""}>{label}</Link>
              </li>
            ))}
          </ul>

          <h4>Care level</h4>
          <ul className="filter-list">
            {Object.entries(CARE_LABELS).map(([k, label]) => (
              <li key={k}>
                <Link href={href({ care: filters.care === k ? undefined : k })} className={filters.care === k ? "active" : ""}>{label}</Link>
              </li>
            ))}
          </ul>

          <h4>More</h4>
          <ul className="filter-list">
            <li><Link href={href({ pet: filters.pet ? undefined : "1" })} className={filters.pet ? "active" : ""}>🐾 Pet-safe only</Link></li>
            <li><Link href={href({ instock: filters.inStock ? undefined : "1" })} className={filters.inStock ? "active" : ""}>In stock only</Link></li>
          </ul>
        </aside>

        <section>
          <div className="toolbar">
            <span className="muted">{products.length} {products.length === 1 ? "item" : "items"}</span>
            <form action="/shop" className="row-actions">
              {Object.entries(sp).map(([k, v]) => (k !== "sort" && one(v) ? <input key={k} type="hidden" name={k} value={one(v)} /> : null))}
              <label htmlFor="sort" style={{ margin: 0 }}>Sort</label>
              <select id="sort" name="sort" defaultValue={filters.sort ?? "featured"}>
                {Object.entries(SORTS).map(([k, s]) => (
                  <option key={k} value={k}>{s.label}</option>
                ))}
              </select>
              <button className="btn btn-sm btn-ghost" type="submit">Apply</button>
            </form>
          </div>

          {products.length === 0 ? (
            <div className="empty">
              <PlantArt variant="cactus" accent="#e0607e" />
              <h3>Nothing growing here yet</h3>
              <p className="muted">Try removing a filter or searching for something else.</p>
              <Link href="/shop" className="btn btn-leaf">Clear filters</Link>
            </div>
          ) : (
            <div className="grid-products">
              {products.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
