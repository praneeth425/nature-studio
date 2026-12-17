/* Decorative botanical SVGs used around the site (hero, footer, section corners). */

type P = { className?: string; color?: string; style?: React.CSSProperties };

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#2f5d3a" />
      <path d="M20 31 C 20 24, 20 18, 21 11" stroke="#e9f0df" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M20.5 22 C 13 22, 10 16, 11 11 C 17 11, 21 15, 20.5 22 Z" fill="#a7c98a" />
      <path d="M20.8 18 C 27 18, 30 13, 29 8 C 24 8, 20.5 12, 20.8 18 Z" fill="#d7e6c4" />
    </svg>
  );
}

export function MonsteraLeaf({ className, color = "#2f5d3a", style }: P) {
  return (
    <svg viewBox="0 0 200 220" className={className} style={style} aria-hidden="true">
      <path
        d="M100 214 C 100 190, 100 175, 100 160
           C 40 168, 6 120, 10 78 C 14 36, 52 6, 100 6 C 148 6, 186 36, 190 78 C 194 120, 160 168, 100 160 Z"
        fill={color}
      />
      <g stroke="var(--leaf-cut, #f6f1e7)" strokeWidth="9" strokeLinecap="round">
        <path d="M100 150 L100 18" strokeWidth="3" stroke="rgba(255,255,255,.25)" />
        <path d="M88 132 L24 118" /> <path d="M86 104 L14 80" /> <path d="M88 76 L30 40" />
        <path d="M112 132 L176 118" /> <path d="M114 104 L186 80" /> <path d="M112 76 L170 40" />
      </g>
      <g fill="var(--leaf-cut, #f6f1e7)">
        <ellipse cx="62" cy="104" rx="6" ry="9" /> <ellipse cx="138" cy="104" rx="6" ry="9" />
        <ellipse cx="66" cy="62" rx="5" ry="8" /> <ellipse cx="134" cy="62" rx="5" ry="8" />
      </g>
    </svg>
  );
}

export function FernSprig({ className, color = "#4f8a4b", style }: P) {
  const leaflets = Array.from({ length: 14 }, (_, i) => {
    const t = i / 14;
    const y = 290 - t * 270;
    const x = 60 + Math.sin(t * 2.4) * 18;
    const len = 46 * (1 - t * 0.75);
    return { x, y, len };
  });
  return (
    <svg viewBox="0 0 120 300" className={className} style={style} aria-hidden="true">
      <path d="M60 300 C 72 220, 80 120, 58 20" stroke={color} strokeWidth="3" fill="none" />
      {leaflets.map((l, i) => (
        <g key={i} fill={color}>
          <path d={`M${l.x} ${l.y} q ${-l.len * 0.5} ${-l.len * 0.35} ${-l.len} ${-l.len * 0.15} q ${l.len * 0.5} ${l.len * 0.25} ${l.len} ${l.len * 0.15}`} />
          <path d={`M${l.x} ${l.y} q ${l.len * 0.5} ${-l.len * 0.35} ${l.len} ${-l.len * 0.15} q ${-l.len * 0.5} ${l.len * 0.25} ${-l.len} ${l.len * 0.15}`} />
        </g>
      ))}
    </svg>
  );
}

export function EucalyptusBranch({ className, color = "#8fb29a", style }: P) {
  const leaves = [
    [40, 250, 22], [70, 222, 20], [36, 196, 19], [72, 168, 18], [40, 142, 17], [70, 116, 15], [44, 90, 14], [64, 66, 12], [52, 44, 10],
  ];
  return (
    <svg viewBox="0 0 110 290" className={className} style={style} aria-hidden="true">
      <path d="M56 290 C 52 220, 62 140, 54 30" stroke="#7a6a55" strokeWidth="2.5" fill="none" />
      {leaves.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={color} opacity={0.9} />
          <path d={`M${x} ${y} L${x < 56 ? x + r : x - r} ${y + 2}`} stroke="rgba(255,255,255,.35)" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

export function SimpleLeaf({ className, color = "#6a994e", style }: P) {
  return (
    <svg viewBox="0 0 60 100" className={className} style={style} aria-hidden="true">
      <path d="M30 98 C 30 80, 30 70, 30 60 C 2 52, 0 20, 30 2 C 60 20, 58 52, 30 60" fill={color} />
      <path d="M30 96 L30 8" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
    </svg>
  );
}

/** Wavy divider between sections. */
export function Wave({ className, color = "#e6eedc", flip }: { className?: string; color?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={className} aria-hidden="true" style={flip ? { transform: "scaleY(-1)" } : undefined}>
      <path d="M0 40 C 180 80, 360 0, 540 30 C 720 60, 900 10, 1080 34 C 1260 58, 1350 30, 1440 40 L1440 80 L0 80 Z" fill={color} />
    </svg>
  );
}
