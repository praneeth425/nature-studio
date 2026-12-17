import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="container admin">
      <nav className="admin-nav" aria-label="Admin">
        <span className="eyebrow">Nursery admin</span>
        <Link href="/admin">🌿 Dashboard</Link>
        <Link href="/admin/orders">📦 Orders</Link>
        <Link href="/admin/products">🪴 Products</Link>
        <Link href="/admin/products/new">➕ Add product</Link>
        <Link href="/admin/reviews">⭐ Reviews</Link>
        <Link href="/">← Back to store</Link>
      </nav>
      <div>{children}</div>
    </div>
  );
}
