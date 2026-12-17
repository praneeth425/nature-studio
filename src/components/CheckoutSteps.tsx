const STEPS = [
  { label: "Cart", icon: "🛒" },
  { label: "Details & payment", icon: "📝" },
  { label: "Confirmed", icon: "🌿" },
];

/** "Cart → Details & payment → Confirmed" progress bar. `current` is 1-based. */
export default function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="steps" aria-label="Checkout progress">
      {STEPS.map((s, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "current" : "todo";
        return (
          <li key={s.label} className={`step-${state}`} aria-current={state === "current" ? "step" : undefined}>
            <span className="step-dot">{state === "done" ? "✓" : s.icon}</span>
            <span className="step-label">{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
