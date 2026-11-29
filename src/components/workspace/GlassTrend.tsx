"use client";

import { useId, useState, type PointerEvent } from "react";

export interface TrendPoint {
  label: string;
  value: number;
}

const W = 560;
const H = 190;
const PAD = { top: 22, right: 18, bottom: 30, left: 34 };

/** Smooth path through the points (Catmull-Rom converted to cubic béziers). */
function smooth(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
  }
  return d;
}

function niceMax(max: number) {
  if (max <= 0) return 4;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const n = max / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

const compact = (v: number) =>
  v >= 1_000_000 ? `${+(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${+(v / 1_000).toFixed(1)}k` : String(Math.round(v));

/** Gold line chart for the glass dashboard. Plain SVG, no dependency. */
export function GlassTrend({
  points,
  format,
  summary,
}: {
  points: TrendPoint[];
  format: (value: number) => string;
  /** Screen-reader description of the chart. */
  summary: string;
}) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const top = niceMax(Math.max(0, ...points.map((p) => p.value)));
  const x = (i: number) => PAD.left + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH;
  const xy = points.map((p, i) => ({ x: x(i), y: y(p.value) }));
  const line = smooth(xy);
  const area = xy.length > 1 ? `${line} L${xy[xy.length - 1].x},${PAD.top + innerH} L${xy[0].x},${PAD.top + innerH} Z` : "";
  const ticks = [0, 0.5, 1].map((t) => t * top);
  const every = Math.max(1, Math.ceil(points.length / 5));
  const active = hover ?? (points.length ? points.length - 1 : null);

  function onMove(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * W;
    const i = Math.round(((px - PAD.left) / innerW) * (points.length - 1));
    setHover(Math.min(points.length - 1, Math.max(0, i)));
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={summary}
      className="h-auto w-full touch-none select-none"
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#d9b045" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#d9b045" stopOpacity="0" />
        </linearGradient>
      </defs>

      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#fff" strokeOpacity={0.1} strokeDasharray="3 5" />
          <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#8aabd6">{compact(t)}</text>
        </g>
      ))}

      {points.map((p, i) =>
        i % every === 0 || i === points.length - 1 ? (
          <text key={`${p.label}-${i}`} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill="#8aabd6">{p.label}</text>
        ) : null,
      )}

      {area && <path d={area} fill={`url(#${id}-fill)`} />}
      <path d={line} fill="none" stroke="#e6c56b" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

      {active !== null && points[active] && (
        <g>
          <line x1={x(active)} x2={x(active)} y1={PAD.top - 6} y2={PAD.top + innerH} stroke="#fff" strokeOpacity={0.35} strokeWidth={1} />
          <circle cx={x(active)} cy={y(points[active].value)} r={5} fill="#0a1c38" stroke="#e6c56b" strokeWidth={2.5} />
          {(() => {
            const text = format(points[active].value);
            const w = Math.max(38, text.length * 7 + 18);
            const bx = Math.min(W - PAD.right - w / 2, Math.max(PAD.left + w / 2, x(active)));
            return (
              <g>
                <rect x={bx - w / 2} y={PAD.top - 20} width={w} height={20} rx={10} fill="#0a1c38" fillOpacity={0.92} stroke="#fff" strokeOpacity={0.2} />
                <text x={bx} y={PAD.top - 6} textAnchor="middle" fontSize={11} fontWeight={600} fill="#fff">{text}</text>
              </g>
            );
          })()}
        </g>
      )}
    </svg>
  );
}
