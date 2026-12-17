import Link from "next/link";
import Stars from "./Stars";
import ReviewForm from "./ReviewForm";
import { getCurrentUser } from "@/lib/auth";
import { getUserReview, hasBought, listReviews, ratingSummary } from "@/lib/reviews";
import { removeReview } from "@/app/actions/reviews";

export default async function Reviews({ productId, slug }: { productId: number; slug: string }) {
  const [user, reviews, summary] = [await getCurrentUser(), await listReviews(productId), await ratingSummary(productId)];
  const mine = user ? await getUserReview(user.id, productId) : undefined;
  const canReview = user ? await hasBought(user.id, productId) : false;

  return (
    <section className="section reviews" id="reviews" style={{ paddingTop: 0 }}>
      <div className="section-head">
        <div>
          <span className="eyebrow">From plant parents</span>
          <h2>Reviews</h2>
        </div>
      </div>

      <div className="reviews-grid">
        <aside className="panel review-summary">
          {summary.count === 0 ? (
            <>
              <h3>No reviews yet</h3>
              <p className="muted">Bought this plant? Be the first to tell others how it&apos;s doing.</p>
            </>
          ) : (
            <>
              <div className="review-avg">
                <strong>{summary.average!.toFixed(1)}</strong>
                <div>
                  <Stars value={summary.average!} size={20} />
                  <div className="muted">{summary.count} review{summary.count > 1 ? "s" : ""}</div>
                </div>
              </div>
              {([5, 4, 3, 2, 1] as const).map((n) => (
                <div className="bar-row" key={n}>
                  <span>{n}★</span>
                  <div className="bar"><div style={{ width: `${(summary.counts[n] / summary.count) * 100}%` }} /></div>
                  <span className="muted">{summary.counts[n]}</span>
                </div>
              ))}
            </>
          )}

          <div className="review-cta">
            {!user ? (
              <p className="muted">
                <Link className="link" href={`/login?next=${encodeURIComponent(`/product/${slug}#reviews`)}`}>Sign in</Link> to review a plant you&apos;ve bought.
              </p>
            ) : canReview ? (
              <>
                <h3>{mine ? "Your review" : "Write a review"}</h3>
                <ReviewForm productId={productId} existing={mine ? { rating: mine.rating, title: mine.title, body: mine.body } : undefined} />
                {mine && (
                  <form action={removeReview} style={{ marginTop: "0.6rem" }}>
                    <input type="hidden" name="productId" value={productId} />
                    <button className="remove">Delete my review</button>
                  </form>
                )}
                {mine?.status === "hidden" && <p className="muted" style={{ fontSize: "0.85rem" }}>The shop has hidden this review.</p>}
              </>
            ) : (
              <p className="muted">Reviews are open to customers who bought this plant, so every review comes from a real plant parent.</p>
            )}
          </div>
        </aside>

        <div className="review-list">
          {reviews.map((r) => (
            <article className="panel review" key={r.id}>
              <div className="review-head">
                <Stars value={r.rating} />
                <span className="badge badge-verified">✓ Verified buyer</span>
              </div>
              {r.title && <h3>{r.title}</h3>}
              <p>{r.body}</p>
              <p className="muted review-meta">
                {r.author} · {new Date(r.created_at + "Z").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
