/** Read-only star rating; supports fractions (4.5 → four and a half stars). */
export default function Stars({ value, size = 16, label }: { value: number; size?: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className="stars" style={{ fontSize: size }} role="img" aria-label={label ?? `${value} out of 5 stars`}>
      <span className="stars-base" aria-hidden="true">★★★★★</span>
      <span className="stars-fill" style={{ width: `${pct}%` }} aria-hidden="true">★★★★★</span>
    </span>
  );
}
