import type { ArtVariant } from "@/lib/types";

/*
 * Hand-built SVG plant illustrations used until real product photos are
 * uploaded. Everything is drawn in a 200 × 200 box; pots sit at y = 142–190.
 */

const G = { deep: "#24492f", dark: "#2f5d3a", mid: "#4f8a4b", light: "#7fb069", pale: "#b8d4a3" };

const rad = (d: number) => (d * Math.PI) / 180;

function leafPath(len: number, w: number) {
  return `M0 0 C ${w} ${-len * 0.25} ${w * 0.9} ${-len * 0.75} 0 ${-len} C ${-w * 0.9} ${-len * 0.75} ${-w} ${-len * 0.25} 0 0 Z`;
}

function isLight(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

function Leaf({ x, y, len, w, rot, fill, vein = true, stroke }: {
  x: number; y: number; len: number; w: number; rot: number; fill: string; vein?: boolean; stroke?: string;
}) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
      <path d={leafPath(len, w)} fill={fill} stroke={stroke} strokeWidth={stroke ? 1 : 0} />
      {vein && <path d={`M0 -1 L0 ${-len * 0.9}`} stroke="rgba(255,255,255,.35)" strokeWidth={1.1} fill="none" />}
    </g>
  );
}

function Pot({ color, top = 142, w = 72, h = 48 }: { color: string; top?: number; w?: number; h?: number }) {
  const x = 100;
  const rim = Math.round(h * 0.22);
  const l = x - w / 2;
  const r = x + w / 2;
  const speckle = isLight(color);
  return (
    <g>
      <path d={`M${l + 4} ${top + rim} L${r - 4} ${top + rim} L${r - 12} ${top + h} Q${x} ${top + h + 3} ${l + 12} ${top + h} Z`} fill={color} />
      <path d={`M${x + 6} ${top + rim} L${r - 4} ${top + rim} L${r - 12} ${top + h} L${x + 2} ${top + h + 1} Z`} fill="rgba(0,0,0,.08)" />
      <rect x={l} y={top} width={w} height={rim} rx={3} fill={color} />
      <rect x={l} y={top} width={w} height={rim / 2} rx={2} fill="rgba(255,255,255,.2)" />
      <rect x={l + 4} y={top + rim} width={w - 8} height={2.5} fill="rgba(0,0,0,.12)" />
      {speckle &&
        [[-20, 0.45], [-8, 0.7], [6, 0.5], [18, 0.75], [-14, 0.85], [12, 0.35], [24, 0.55], [-24, 0.65]].map(([dx, t], i) => (
          <circle key={i} cx={x + dx * (1 - t * 0.2)} cy={top + rim + (h - rim) * t} r={0.9} fill="rgba(60,50,40,.35)" />
        ))}
    </g>
  );
}

// ---------- plants ----------

function Monstera({ bg }: { bg: string }) {
  const leaves = [
    { bx: 70, by: 98, rot: -52, len: 52, w: 30, c: G.mid },
    { bx: 133, by: 92, rot: 48, len: 56, w: 32, c: G.dark },
    { bx: 99, by: 82, rot: -4, len: 60, w: 34, c: G.mid },
    { bx: 78, by: 124, rot: -82, len: 44, w: 26, c: G.light },
    { bx: 124, by: 122, rot: 80, len: 44, w: 25, c: G.mid },
  ];
  return (
    <g>
      {leaves.map((l, i) => (
        <path key={`s${i}`} d={`M100 150 Q${100 + (l.bx - 100) * 0.15} ${l.by + 30} ${l.bx} ${l.by}`} stroke={G.dark} strokeWidth={3} fill="none" />
      ))}
      {leaves.map((l, i) => (
        <g key={i} transform={`translate(${l.bx} ${l.by}) rotate(${l.rot})`}>
          <path d={leafPath(l.len, l.w)} fill={l.c} />
          <path d={`M0 -1 L0 ${-l.len * 0.9}`} stroke="rgba(255,255,255,.3)" strokeWidth={1.2} />
          {[0.3, 0.5, 0.7].map((t) =>
            [1, -1].map((s) => (
              <path key={`${t}${s}`} d={`M${s * l.w * 0.35} ${-l.len * t} L${s * l.w * 1.05} ${-l.len * (t - 0.1)}`} stroke={bg} strokeWidth={2.6} strokeLinecap="round" />
            )),
          )}
        </g>
      ))}
    </g>
  );
}

function Snake() {
  const blades = [
    { x: 88, rot: -14, len: 78, w: 11 },
    { x: 112, rot: 15, len: 72, w: 11 },
    { x: 95, rot: -5, len: 100, w: 12 },
    { x: 106, rot: 6, len: 90, w: 12 },
    { x: 100, rot: 1, len: 66, w: 10 },
  ];
  return (
    <g>
      {blades.map((b, i) => (
        <g key={i} transform={`translate(${b.x} 150) rotate(${b.rot})`}>
          <path d={leafPath(b.len, b.w)} fill="#2e5e3a" stroke="#cfc561" strokeWidth={2.4} />
          <path d={leafPath(b.len * 0.92, b.w * 0.5)} fill="#4b8550" opacity={0.65} />
          {[0.25, 0.42, 0.58, 0.74].map((t) => (
            <path key={t} d={`M${-b.w * 0.6} ${-b.len * t} q${b.w * 0.6} -4 ${b.w * 1.2} 0`} stroke="#9cc28a" strokeWidth={1.2} fill="none" opacity={0.7} />
          ))}
        </g>
      ))}
    </g>
  );
}

function Frond({ angle, length, leaflet, leafW, spread, color, stem, droop = 0.35 }: {
  angle: number; length: number; leaflet: number; leafW: number; spread: number; color: string; stem: string; droop?: number;
}) {
  const p0 = { x: 100, y: 146 };
  const a = rad(angle);
  const p1 = { x: p0.x + Math.sin(a) * length * 0.55, y: p0.y - Math.cos(a) * length * 0.75 };
  const p2 = { x: p0.x + Math.sin(a) * length * 1.05, y: p0.y - Math.cos(a) * length * (1 - droop) + Math.abs(Math.sin(a)) * length * droop };
  const pts = [];
  for (let t = 0.14; t <= 0.96; t += 0.075) {
    const x = (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
    const y = (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
    const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
    const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
    const dir = (Math.atan2(dx, -dy) * 180) / Math.PI;
    pts.push({ x, y, dir, size: leaflet * (1 - t * 0.6) });
  }
  return (
    <g>
      <path d={`M${p0.x} ${p0.y} Q${p1.x.toFixed(1)} ${p1.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`} stroke={stem} strokeWidth={1.8} fill="none" />
      {pts.map((p, i) => (
        <g key={i}>
          <Leaf x={p.x} y={p.y} len={p.size} w={leafW} rot={p.dir - spread} fill={color} vein={false} />
          <Leaf x={p.x} y={p.y} len={p.size} w={leafW} rot={p.dir + spread} fill={color} vein={false} />
        </g>
      ))}
    </g>
  );
}

function Fern() {
  const fronds = [
    { angle: -72, length: 62, color: G.mid },
    { angle: 72, length: 62, color: G.mid },
    { angle: -46, length: 70, color: G.light },
    { angle: 46, length: 70, color: G.light },
    { angle: -20, length: 74, color: G.mid },
    { angle: 22, length: 74, color: G.mid },
    { angle: 0, length: 70, color: G.light },
  ];
  return (
    <g>
      {fronds.map((f, i) => (
        <Frond key={i} {...f} leaflet={13} leafW={4} spread={62} stem={G.dark} />
      ))}
    </g>
  );
}

function Palm() {
  const fronds = [-58, -32, -8, 14, 36, 60];
  return (
    <g>
      {fronds.map((angle, i) => (
        <Frond key={i} angle={angle} length={92 - Math.abs(angle) * 0.3} leaflet={20} leafW={2.4} spread={38} color={i % 2 ? G.light : G.mid} stem="#a5a04a" droop={0.45} />
      ))}
    </g>
  );
}

function Succulent({ accent }: { accent: string }) {
  const layers = [
    { n: 9, len: 42, w: 14, off: 0, op: 1 },
    { n: 8, len: 33, w: 12, off: 20, op: 1 },
    { n: 6, len: 22, w: 9, off: 8, op: 1 },
    { n: 4, len: 12, w: 6, off: 40, op: 1 },
  ];
  return (
    <g transform="translate(100 132) scale(1 0.62)">
      {layers.map((l, li) => (
        <g key={li}>
          {Array.from({ length: l.n }, (_, i) => (
            <g key={i} transform={`rotate(${(360 / l.n) * i + l.off})`}>
              <path d={leafPath(l.len, l.w)} fill={accent} stroke="rgba(30,50,35,.25)" strokeWidth={1} />
              <path d={leafPath(l.len * 0.95, l.w * 0.45)} fill="rgba(255,255,255,.18)" />
              <circle cx={0} cy={-l.len + 2} r={1.6} fill="#d98a8a" opacity={0.7} />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

function Aloe() {
  const angles = [-62, -40, -20, -4, 12, 30, 52, 68];
  return (
    <g>
      {angles.map((a, i) => (
        <g key={i} transform={`translate(${100 + a * 0.12} 148) rotate(${a})`}>
          <path d={leafPath(72 - Math.abs(a) * 0.25, 9)} fill={i % 2 ? "#6f9f66" : "#82b27a"} stroke="#4f7d4a" strokeWidth={1} />
          {[0.3, 0.45, 0.6, 0.75].map((t) => (
            <circle key={t} cx={(t * 7) % 3 - 1.5} cy={-(72 - Math.abs(a) * 0.25) * t} r={1.2} fill="#e8f0d8" opacity={0.8} />
          ))}
        </g>
      ))}
    </g>
  );
}

function Cactus({ accent }: { accent: string | null }) {
  return (
    <g>
      <ellipse cx={100} cy={118} rx={36} ry={32} fill="#5a9254" />
      {[-24, -12, 0, 12, 24].map((dx) => (
        <ellipse key={dx} cx={100 + dx * 0.5} cy={118} rx={Math.max(4, 34 - Math.abs(dx) * 1.1)} ry={31} fill="none" stroke="#467a41" strokeWidth={1.4} transform={`translate(${dx * 0.5} 0)`} />
      ))}
      <ellipse cx={88} cy={106} rx={10} ry={16} fill="rgba(255,255,255,.12)" />
      {Array.from({ length: 28 }, (_, i) => {
        const ang = (i / 28) * Math.PI * 2;
        const rr = 0.35 + ((i * 37) % 10) / 16;
        return <circle key={i} cx={100 + Math.cos(ang) * 30 * rr} cy={118 + Math.sin(ang) * 26 * rr} r={1.3} fill="#f0cf6a" />;
      })}
      <ellipse cx={100} cy={88} rx={10} ry={4} fill="#e9c75c" />
      {accent && (
        <g transform="translate(100 84)">
          {Array.from({ length: 6 }, (_, i) => (
            <ellipse key={i} cx={0} cy={-6} rx={3} ry={7} fill={accent} transform={`rotate(${i * 60})`} />
          ))}
          <circle r={3} fill="#f6d365" />
        </g>
      )}
    </g>
  );
}

function Flower({ accent }: { accent: string }) {
  const white = isLight(accent);
  const leaves = [
    { rot: -62, len: 44 }, { rot: -32, len: 52 }, { rot: -8, len: 46 },
    { rot: 18, len: 54 }, { rot: 44, len: 50 }, { rot: 70, len: 40 },
  ];
  const blooms = [
    { x: 74, y: 76, s: 1 }, { x: 120, y: 64, s: 1.1 }, { x: 100, y: 96, s: 0.85 }, { x: 138, y: 100, s: 0.8 }, { x: 64, y: 108, s: 0.75 },
  ];
  return (
    <g>
      {blooms.map((b, i) => (
        <path key={`st${i}`} d={`M100 146 Q${(100 + b.x) / 2} ${b.y + 30} ${b.x} ${b.y}`} stroke={G.dark} strokeWidth={2} fill="none" />
      ))}
      {leaves.map((l, i) => (
        <Leaf key={i} x={100} y={148} len={l.len} w={13} rot={l.rot} fill={i % 2 ? G.dark : G.mid} />
      ))}
      {blooms.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
          {Array.from({ length: 6 }, (_, k) => (
            <ellipse key={k} cx={0} cy={-8} rx={5.5} ry={9} fill={accent} stroke={white ? "#d9d4c4" : "rgba(0,0,0,.08)"} strokeWidth={0.8} transform={`rotate(${k * 60 + i * 12})`} />
          ))}
          <circle r={4} fill={white ? "#f2d56b" : "#f6d365"} />
        </g>
      ))}
    </g>
  );
}

function Trailing() {
  const top = [-70, -45, -20, 0, 22, 46, 70];
  const vines = [
    { d: "M64 150 C 50 160, 52 178, 44 196", pts: [[60, 156], [53, 168], [50, 180], [46, 192]] },
    { d: "M136 150 C 152 158, 150 172, 158 188", pts: [[141, 155], [148, 164], [151, 175], [156, 186]] },
    { d: "M84 152 C 80 168, 76 180, 74 194", pts: [[82, 162], [78, 176], [75, 189]] },
  ];
  return {
    back: (
      <g>
        {top.map((a, i) => (
          <Leaf key={i} x={100 + a * 0.3} y={146} len={34 - Math.abs(a) * 0.08} w={15} rot={a} fill={i % 2 ? G.mid : G.light} />
        ))}
      </g>
    ),
    front: (
      <g>
        {vines.map((v, i) => (
          <g key={i}>
            <path d={v.d} stroke={G.dark} strokeWidth={1.6} fill="none" />
            {v.pts.map(([x, y], k) => (
              <Leaf key={k} x={x} y={y} len={13} w={8} rot={(k % 2 ? 1 : -1) * 70 + (i === 1 ? 20 : -20) + 180} fill={k % 2 ? G.light : "#9cc46a"} />
            ))}
          </g>
        ))}
      </g>
    ),
  };
}

function Herb({ accent }: { accent: string }) {
  const stems = [
    { x: 76, y: 72 }, { x: 100, y: 58 }, { x: 124, y: 70 }, { x: 88, y: 96 }, { x: 114, y: 94 }, { x: 138, y: 100 }, { x: 62, y: 102 },
  ];
  return (
    <g>
      {stems.map((s, i) => {
        const dir = (Math.atan2(s.x - 100, -(s.y - 146)) * 180) / Math.PI;
        return (
          <g key={i}>
            <path d={`M100 146 L${s.x} ${s.y}`} stroke="#5e7d3c" strokeWidth={1.6} />
            {[0.35, 0.55, 0.75, 0.95].map((t, k) => {
              const x = 100 + (s.x - 100) * t;
              const y = 146 + (s.y - 146) * t;
              const size = 14 - k * 1.5;
              return (
                <g key={t}>
                  <Leaf x={x} y={y} len={size} w={size * 0.6} rot={dir - 55} fill={k % 2 ? accent : G.mid} />
                  <Leaf x={x} y={y} len={size} w={size * 0.6} rot={dir + 55} fill={k % 2 ? G.mid : accent} />
                </g>
              );
            })}
            <Leaf x={s.x} y={s.y} len={10} w={6} rot={dir} fill={accent} />
          </g>
        );
      })}
    </g>
  );
}

function Tree({ accent }: { accent: string | null }) {
  const fruit = accent && isLight(accent) ? accent : null;
  const leafColor = accent && !fruit ? accent : null;
  const crown = [
    [100, 50, 0], [80, 60, -40], [120, 58, 40], [70, 80, -70], [130, 78, 70], [88, 74, -20], [112, 72, 20],
    [100, 66, 5], [78, 98, -100], [122, 96, 100], [94, 88, -30], [108, 88, 30],
  ];
  return (
    <g>
      <path d="M100 148 C 98 130, 103 110, 100 80" stroke="#6b4f3a" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M101 112 C 92 104, 86 100, 80 96" stroke="#6b4f3a" strokeWidth={3} fill="none" />
      <path d="M100 100 C 110 92, 116 88, 122 86" stroke="#6b4f3a" strokeWidth={3} fill="none" />
      {crown.map(([x, y, r], i) => (
        <Leaf key={i} x={x} y={y + 22} len={30} w={17} rot={r} fill={leafColor ?? (i % 3 === 0 ? G.dark : i % 3 === 1 ? G.mid : "#3e7343")} />
      ))}
      {fruit &&
        [[76, 84], [124, 80], [96, 70], [112, 100], [86, 104]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={5.5} fill={fruit} />
            <circle cx={x - 1.8} cy={y - 1.8} r={1.6} fill="rgba(255,255,255,.5)" />
          </g>
        ))}
    </g>
  );
}

// ---------- non-plant products ----------

function Seeds({ accent }: { accent: string }) {
  return (
    <g>
      <g transform="rotate(-6 100 100)">
        <rect x={58} y={36} width={84} height={120} rx={5} fill="#f3ead7" stroke="#d9cba9" />
        <path d="M58 46 L142 46 L142 36 L58 36 Z" fill="#e4d6b6" />
        <path d={`M58 36 ${Array.from({ length: 14 }, (_, i) => `L${58 + i * 6 + 3} ${i % 2 ? 33 : 36}`).join(" ")} L142 36`} fill="#e4d6b6" />
        <circle cx={100} cy={86} r={26} fill="#e8f0dc" />
        <path d="M100 112 L100 92" stroke={G.dark} strokeWidth={2} />
        <Leaf x={100} y={106} len={14} w={6} rot={-50} fill={G.mid} />
        <Leaf x={100} y={102} len={14} w={6} rot={50} fill={G.mid} />
        <g transform="translate(100 82)">
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx={0} cy={-9} rx={4} ry={9} fill={accent} transform={`rotate(${i * 36})`} />
          ))}
          <circle r={6} fill="#6b4f3a" />
        </g>
        <rect x={70} y={124} width={60} height={6} rx={3} fill="#6b4f3a" opacity={0.7} />
        <rect x={76} y={135} width={48} height={4} rx={2} fill="#6b4f3a" opacity={0.35} />
        <rect x={80} y={143} width={40} height={4} rx={2} fill="#6b4f3a" opacity={0.35} />
      </g>
      {[[52, 176, 20], [64, 182, -30], [140, 172, 50], [150, 182, 10], [128, 184, -20]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={3.5} ry={2.2} fill="#8a6a48" transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </g>
  );
}

function BigPot({ color }: { color: string }) {
  return (
    <g>
      <path d="M100 112 C 100 100, 100 92, 100 84" stroke={G.dark} strokeWidth={2} fill="none" />
      <Leaf x={100} y={92} len={22} w={11} rot={-55} fill={G.mid} />
      <Leaf x={100} y={88} len={20} w={10} rot={50} fill={G.light} />
      <Pot color={color} top={110} w={104} h={80} />
    </g>
  );
}

function Soil({ accent }: { accent: string }) {
  return (
    <g>
      <path d="M62 64 Q100 56 138 64 L148 184 Q100 194 52 184 Z" fill="#d9c7a5" />
      <path d="M62 64 Q100 56 138 64 L139 78 Q100 70 61 78 Z" fill="#c8b48e" />
      <path d="M100 64 L148 184 Q124 190 104 191 Z" fill="rgba(0,0,0,.05)" />
      <circle cx={100} cy={122} r={26} fill="#f4ecdc" />
      <Leaf x={100} y={136} len={26} w={12} rot={-28} fill={G.mid} />
      <Leaf x={100} y={136} len={22} w={10} rot={30} fill={G.light} />
      <rect x={76} y={156} width={48} height={5} rx={2.5} fill="#6b4f3a" opacity={0.6} />
      <ellipse cx={150} cy={186} rx={22} ry={7} fill={accent} />
      <ellipse cx={146} cy={182} rx={12} ry={5} fill={accent} />
    </g>
  );
}

function Can({ accent }: { accent: string }) {
  return (
    <g>
      <path d="M128 150 L176 92" stroke={accent} strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={177} cy={90} rx={6} ry={9} fill={accent} transform="rotate(40 177 90)" />
      <path d="M78 104 C 60 104, 56 70, 82 66 L118 66 C 144 70, 140 104, 122 104" stroke={accent} strokeWidth={6} fill="none" />
      <rect x={66} y={100} width={70} height={86} rx={14} fill={accent} />
      <rect x={66} y={100} width={70} height={10} rx={5} fill="rgba(0,0,0,.15)" />
      <rect x={74} y={116} width={10} height={58} rx={5} fill="rgba(255,255,255,.35)" />
      <path d="M118 108 L136 108 L136 172 Q136 186 122 186 L118 186 Z" fill="rgba(0,0,0,.08)" />
      <g opacity={0.9}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${182 + i * 4} ${100 + i * 3} q 2 8 -1 14`} stroke="#8fbcd4" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        ))}
      </g>
    </g>
  );
}

function Bottle({ accent }: { accent: string }) {
  return (
    <g>
      <path d="M88 60 L124 60 L132 70 L124 78 L88 78 Z" fill="#2f3a33" />
      <path d="M124 64 L148 70 L146 76 L124 74 Z" fill="#2f3a33" />
      <path d="M96 78 L116 78 L118 92 L94 92 Z" fill="#3e4a42" />
      <rect x={78} y={92} width={56} height={96} rx={14} fill={accent} />
      <rect x={84} y={100} width={8} height={78} rx={4} fill="rgba(255,255,255,.3)" />
      <rect x={86} y={118} width={40} height={46} rx={6} fill="#f4ecdc" />
      <Leaf x={106} y={154} len={22} w={9} rot={-30} fill={G.mid} />
      <Leaf x={106} y={154} len={18} w={8} rot={32} fill={G.light} />
    </g>
  );
}

// ---------- public component ----------

export default function PlantArt({
  variant,
  pot = "#c8693f",
  accent,
  bg = "#e3eed9",
  className,
  title,
}: {
  variant: ArtVariant;
  pot?: string;
  accent?: string | null;
  bg?: string;
  className?: string;
  title?: string;
}) {
  let back: React.ReactNode = null;
  let front: React.ReactNode = null;
  let withPot = true;

  switch (variant) {
    case "monstera": back = <Monstera bg={bg === "transparent" ? "#dce8d2" : bg} />; break;
    case "snake": back = <Snake />; break;
    case "fern": back = <Fern />; break;
    case "palm": back = <Palm />; break;
    case "succulent": back = <Succulent accent={accent ?? "#8fbf9a"} />; break;
    case "aloe": back = <Aloe />; break;
    case "cactus": back = <Cactus accent={accent ?? null} />; break;
    case "flower": back = <Flower accent={accent ?? "#e0607e"} />; break;
    case "trailing": { const t = Trailing(); back = t.back; front = t.front; break; }
    case "herb": back = <Herb accent={accent ?? G.light} />; break;
    case "tree": back = <Tree accent={accent ?? null} />; break;
    case "seeds": back = <Seeds accent={accent ?? "#f0a020"} />; withPot = false; break;
    case "pot": back = <BigPot color={pot} />; withPot = false; break;
    case "soil": back = <Soil accent={accent ?? "#6b4f3a"} />; withPot = false; break;
    case "can": back = <Can accent={accent ?? "#c9a14a"} />; withPot = false; break;
    case "bottle": back = <Bottle accent={accent ?? "#8a9a3b"} />; withPot = false; break;
  }

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={title ?? variant} xmlns="http://www.w3.org/2000/svg">
      <circle cx={100} cy={104} r={84} fill={bg} />
      <ellipse cx={100} cy={192} rx={54} ry={5} fill="rgba(40,50,30,.12)" />
      {back}
      {withPot && <Pot color={pot} />}
      {front}
    </svg>
  );
}
