"use client";

import { useActionState, useState } from "react";
import { submitReview, type ReviewState } from "@/app/actions/reviews";

const WORDS = ["", "Disappointing", "Not great", "Good", "Very good", "Love it"];

export default function ReviewForm({ productId, existing }: { productId: number; existing?: { rating: number; title: string; body: string } }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, undefined);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const shown = hover || rating;

  return (
    <form action={action} className="review-form">
      {state?.error && <div className="alert alert-error">{state.error}</div>}
      {state?.ok && <div className="alert alert-ok">{state.ok}</div>}
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <label id="rating-label">Your rating</label>
      <div className="star-picker" role="radiogroup" aria-labelledby="rating-label" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className={n <= shown ? "on" : ""}
            onMouseEnter={() => setHover(n)}
            onClick={() => setRating(n)}
          >
            ★
          </button>
        ))}
        <span className="muted star-word">{WORDS[shown]}</span>
      </div>
      <div className="field">
        <label htmlFor="rv-title">Headline (optional)</label>
        <input id="rv-title" name="title" maxLength={120} defaultValue={existing?.title} placeholder="e.g. Arrived healthy and already growing" />
      </div>
      <div className="field">
        <label htmlFor="rv-body">Your review</label>
        <textarea id="rv-body" name="body" rows={4} maxLength={2000} required defaultValue={existing?.body} placeholder="How did it arrive? How is it doing in your home?" />
      </div>
      <button className="btn btn-leaf" disabled={pending || rating === 0}>
        {pending ? "Posting…" : existing ? "Update review" : "Post review"}
      </button>
    </form>
  );
}
