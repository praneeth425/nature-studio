import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { listCategories } from "@/lib/catalog";
import { STORE, formatMoney } from "@/lib/config";
import { CartButton } from "./CartBits";
import { WishlistLink } from "./WishlistBits";
import SearchBox from "./SearchBox";
import { EucalyptusBranch, FernSprig, LogoMark, Wave } from "./Botanicals";

export async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="site-header">
      <div className="announce">🌱 Free delivery on orders over {formatMoney(STORE.freeShippingOver)} · Every plant is nursery-grown and hand-packed</div>
      <div className="header-inner container">
        <Link href="/" className="brand">
          <LogoMark className="brand-mark" />
          <span>
            <strong>Nature Studio</strong>
            <small>plant nursery</small>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Main">
          <Link href="/shop">Shop await all</Link>
          <Link href="/shop?category=indoor-plants">Indoor</Link>
          <Link href="/shop?category=flowering-outdoor">Outdoor</Link>
          <Link href="/shop?category=succulents-cacti">Succulents</Link>
          <Link href="/shop?category=pots-planters">Pots</Link>
          <Link href="/care">Care guide</Link>
        </nav>
        <SearchBox />
        <div className="header-actions">
          {user?.role === "admin" && <Link href="/admin" className="pill">Admin</Link>}
          <Link href={user ? "/account" : "/login"} className="icon-link" aria-label={user ? "Your account" : "Sign in"}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <circle cx="12" cy="8.5" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.7" />
              <path d="M4.5 20c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <span className="hide-sm">{user ? user.name.split(" ")[0] : "Sign in"}</span>
          </Link>
          <WishlistLink />
          <CartButton />
        </div>
      </div>
    </header>
  );
}

export async function Footer() {
  const categories = await listCategories();
  return (
    <footer className="site-footer">
      <Wave className="footer-wave" color="#1f3d2b" />
      <div className="footer-body">
        <FernSprig className="footer-fern" color="#2f5d3a" />
        <EucalyptusBranch className="footer-euc" color="#3f6b4a" />
        <div className="container footer-grid">
          <div>
            <Link href="/" className="brand brand-light">
              <LogoMark className="brand-mark" />
              <span>
                <strong>Nature Studio</strong>
                <small>plant nursery</small>
              </span>
            </Link>
            <p className="footer-note">
              {STORE.tagline}. Grown with care in our nursery and delivered to your door, roots and all.
            </p>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              {categories.map((c) => (
                <li key={c.id}><Link href={`/shop?category=${c.slug}`}>{c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Help</h4>
            <ul>
              <li><Link href="/care">Plant care guide</Link></li>
              <li><Link href="/shipping">Shipping & returns</Link></li>
              <li><Link href="/account">Track your order</Link></li>
              <li><Link href="/contact">Contact us</Link></li>
            </ul>
          </div>
          <div>
            <h4>Visit the nursery</h4>
            <p className="footer-note">Open every day, 8 am – 7 pm.<br />Come walk the greenhouse rows.</p>
          </div>
        </div>
        <div className="container footer-bottom">© {new Date().getFullYear()} Nature Studio · Grown, not manufactured.</div>
      </div>
    </footer>
  );
}
