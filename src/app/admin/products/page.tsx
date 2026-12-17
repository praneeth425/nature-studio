import Link from "next/link";
import { listProducts } from "@/lib/catalog";
import { formatMoney } from "@/lib/config";
import ProductVisual from "@/components/ProductVisual";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { q } = await searchParams;
  const products = await listProducts({ q, sort: "name" }, { includeInactive: true });
  return (
    <>
      <div className="section-head">
        <h1 style={{ fontSize: "2.2rem", margin: 0 }}>Products</h1>
        <div className="row-actions">
          <form><input name="q" defaultValue={q} placeholder="Search…" style={{ borderRadius: 999, padding: "0.45rem 0.9rem" }} /></form>
          <Link href="/admin/products/new" className="btn btn-leaf btn-sm">Add product</Link>
        </div>
      </div>
      <div className="panel table-wrap">
        <table className="table">
          <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><div className="admin-thumb"><ProductVisual name={p.name} art={p.art} potColor={p.pot_color} accent={p.accent} imageUrl={p.image_url} /></div></td>
                <td><Link className="link" href={`/admin/products/${p.id}`}>{p.name}</Link></td>
                <td>{p.category_name}</td>
                <td>{formatMoney(p.price)}</td>
                <td><span className={`status-pill ${p.stock === 0 ? "s-cancelled" : p.stock <= 5 ? "s-unpaid" : ""}`}>{p.stock}</span></td>
                <td>{p.active ? (p.featured ? "Live · Featured" : "Live") : <span className="muted">Hidden</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
