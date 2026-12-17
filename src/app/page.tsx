import Link from "next/link";
import PlantArt from "@/components/PlantArt";
import ProductCard from "@/components/ProductCard";
import { EucalyptusBranch, FernSprig, MonsteraLeaf, Wave } from "@/components/Botanicals";
import { featuredProducts, listCategories, listProducts } from "@/lib/catalog";

export default async function Home() {
  const categories = await listCategories();
  const featured = await featuredProducts(8);
  const productCount = (await listProducts()).length;

  return (
    <>
      <section className="hero">
        <MonsteraLeaf className="hero-decor monstera-1" color="#2f5d3a" />
        <FernSprig className="hero-decor fern-1" />
        <EucalyptusBranch className="hero-decor euc-1" />
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Fresh from our nursery</span>
            <h1>
              Bring the <em>forest</em> home, one leaf at a time.
            </h1>
            <p className="hero-lead">
              Healthy, nursery-grown plants, hand-thrown pots and organic care essentials, packed with love and delivered to your door.
            </p>
            <div className="hero-ctas">
              <Link href="/shop" className="btn btn-lg btn-leaf">Shop plants</Link>
              <Link href="/shop?care=easy" className="btn btn-lg btn-ghost">Easy-care picks</Link>
            </div>
            <div className="hero-stats">
              <div><strong>{productCount}</strong><span>plants & goods</span></div>
              <div><strong>{categories.length}</strong><span>collections</span></div>
              <div><strong>7-day</strong><span>healthy-plant promise</span></div>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-blob" />
            <PlantArt variant="monstera" pot="#c8693f" className="hero-plant" bg="transparent" title="Monstera in a terracotta pot" />
            <div className="hero-chip hero-chip-1">🌿<span><b>Nursery-grown</b>Not mass-produced</span></div>
            <div className="hero-chip hero-chip-2">🚚<span><b>Safe delivery</b>Roots and await all</span></div>
          </div>
        </div>
      </section>

      <Wave className="wave" color="#e6eedc" />
      <section className="section section-tint" style={{ paddingTop: "2rem" }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Browse the greenhouse</span>
              <h2>Shop by category</h2>
            </div>
            <Link href="/shop" className="link">See everything →</Link>
          </div>
          <div className="cat-grid">
            {categories.map((c) => (
              <Link key={c.id} href={`/shop?category=${c.slug}`} className="cat-card">
                <PlantArt variant={c.art} bg="#eef4e7" title={c.name} />
                <strong>{c.name}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Wave className="wave wave-bottom" color="#e6eedc" flip />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Loved this season</span>
              <h2>Bestselling plants</h2>
            </div>
            <p>Our growers' favourites: hardy, beautiful and ready to settle into their new home.</p>
          </div>
          <div className="grid-products">
            {featured.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container values">
          <div className="value">
            <div className="value-icon">🌱</div>
            <h3>Grown in our nursery</h3>
            <p>Every plant is raised by our gardeners, not trucked in from a warehouse.</p>
          </div>
          <div className="value">
            <div className="value-icon">📦</div>
            <h3>Packed to survive</h3>
            <p>Breathable, plastic-light packaging that keeps soil in and leaves safe.</p>
          </div>
          <div className="value">
            <div className="value-icon">💚</div>
            <h3>7-day plant promise</h3>
            <p>If your plant arrives unhappy, we'll replace it. No fuss.</p>
          </div>
          <div className="value">
            <div className="value-icon">🧑‍🌾</div>
            <h3>Care help for life</h3>
            <p>Message our gardeners any time with photos of your plant.</p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="care-banner">
            <MonsteraLeaf className="leaf-a" color="#a7c98a" />
            <div>
              <span className="eyebrow" style={{ color: "#a7c98a" }}>New to plants?</span>
              <h2>Start with ones that forgive you.</h2>
              <p>Snake plants, pothos and aloe shrug off low light and missed waterings. Perfect first friends.</p>
              <Link href="/care" className="btn btn-clay">Read the care guide</Link>
            </div>
            <div className="care-tips">
              <div className="care-tip">💧<div><b>Water less than you think</b>Most indoor plants die from too much love. Check the soil first.</div></div>
              <div className="care-tip">☀️<div><b>Light is food</b>Bright, indirect light suits most leafy houseplants.</div></div>
              <div className="care-tip">🪴<div><b>Drainage matters</b>Always use a pot with a hole, or a nursery pot inside.</div></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
