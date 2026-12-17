import Link from "next/link";
import { listAllReviews } from "@/lib/reviews";
import Stars from "@/components/Stars";
import { moderateReview } from "../actions";

export default async function AdminReviews({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { status } = await searchParams;
  const reviews = await listAllReviews(status === "hidden" || status === "published" ? status : undefined);
  const tab = (s: string | undefined, label: string) => (
    <Link href={s ? `/admin/reviews?status=${s}` : "/admin/reviews"} className="chip" style={status === s ? { background: "var(--forest-2)", color: "#fff" } : undefined}>
      {label}
    </Link>
  );
  return (
    <>
      <h1 style={{ fontSize: "2.2rem" }}>Reviews</h1>
      <p className="muted">Only customers who bought a plant can review it. Hide a review to take it off the site without deleting it.</p>
      <div className="chips" style={{ marginBottom: "1rem" }}>
        {tab(undefined, "All")}
        {tab("published", "Live")}
        {tab("hidden", "Hidden")}
      </div>
      {reviews.length === 0 ? (
        <div className="panel"><p className="muted" style={{ margin: 0 }}>No reviews here yet.</p></div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {reviews.map((r) => (
            <article key={r.id} className="panel" style={r.status === "hidden" ? { opacity: 0.65 } : undefined}>
              <div className="review-head">
                <Stars value={r.rating} />
                <Link className="link" href={`/product/${r.product_slug}#reviews`}>{r.product_name}</Link>
                {r.status === "hidden" && <span className="status-pill s-cancelled">Hidden</span>}
              </div>
              {r.title && <h3 style={{ margin: "0.4rem 0" }}>{r.title}</h3>}
              <p>{r.body}</p>
              <p className="muted review-meta">{r.author} ({r.email}) · {new Date(r.created_at + "Z").toLocaleString()}</p>
              <div className="row-actions">
                <form action={moderateReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="op" value={r.status === "hidden" ? "show" : "hide"} />
                  <button className="btn btn-sm btn-ghost">{r.status === "hidden" ? "Show on site" : "Hide"}</button>
                </form>
                <form action={moderateReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="op" value="delete" />
                  <button className="btn btn-sm btn-danger">Delete</button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
