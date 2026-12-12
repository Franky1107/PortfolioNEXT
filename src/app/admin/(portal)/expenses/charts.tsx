// Small hand-drawn SVG charts for the expense dashboard (no chart library).

export const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const short = (n: number) => (n >= 1000 ? `₹${+(n / 1000).toFixed(1)}k` : `₹${Math.round(n)}`);

/** Round an axis maximum up to 1 / 2 / 5 × 10ⁿ */
function niceMax(v: number) {
  if (v <= 0) return 100;
  const p = 10 ** Math.floor(Math.log10(v));
  return ([1, 2, 5, 10].find((f) => f * p >= v) ?? 10) * p;
}

const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

function arc(cx: number, cy: number, r: number, r0: number, from: number, to: number) {
  const sweep = Math.min(to - from, 359.99); // a single 360° arc draws nothing
  const end = from + sweep;
  const large = sweep > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, end);
  const [x3, y3] = polar(cx, cy, r0, end);
  const [x4, y4] = polar(cx, cy, r0, from);
  return `M${x1} ${y1}A${r} ${r} 0 ${large} 1 ${x2} ${y2}L${x3} ${y3}A${r0} ${r0} 0 ${large} 0 ${x4} ${y4}Z`;
}

export type Slice = { label: string; value: number; color: string };

/** Donut with outside labels on leader lines (labels hidden for slivers under 4%). */
export function Donut({ slices }: { slices: Slice[] }) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const W = 420, H = 300, cx = W / 2, cy = H / 2, R = 105, R0 = 58;
  const parts = slices.map((s, i) => {
    const from = (slices.slice(0, i).reduce((a, x) => a + x.value, 0) / total) * 360;
    return { ...s, from, to: from + (s.value / total) * 360 };
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={slices.map((s) => `${s.label} ${inr(s.value)}`).join(", ")}>
      {parts.map((p) => (
        <path key={p.label} d={arc(cx, cy, R, R0, p.from, p.to)} fill={p.color} stroke="#fff" strokeWidth={1.5}>
          <title>{`${p.label}: ${inr(p.value)}`}</title>
        </path>
      ))}
      {parts
        .filter((p) => p.value / total >= 0.04)
        .map((p) => {
          const mid = (p.from + p.to) / 2;
          const [x1, y1] = polar(cx, cy, R + 4, mid);
          const [x2, y2] = polar(cx, cy, R + 18, mid);
          const right = x2 >= cx;
          const x3 = x2 + (right ? 14 : -14);
          return (
            <g key={p.label}>
              <polyline points={`${x1},${y1} ${x2},${y2} ${x3},${y2}`} fill="none" stroke="#94a3b8" strokeWidth={1} />
              <text x={x3 + (right ? 4 : -4)} y={y2 + 4} textAnchor={right ? "start" : "end"} className="fill-slate-600 text-[15px]">
                {p.label}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

const CW = 560, CH = 230, PL = 62, PR = 12, PT = 12, PB = 28;

function Grid({ max }: { max: number }) {
  return (
    <>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const y = PT + (1 - f) * (CH - PT - PB);
        return (
          <g key={f}>
            <line x1={PL} x2={CW - PR} y1={y} y2={y} stroke="#e5e9ef" />
            <text x={PL - 8} y={y + 4} textAnchor="end" className="fill-slate-400 text-[14px]">
              {short(max * f)}
            </text>
          </g>
        );
      })}
    </>
  );
}

/** Vertical bars, one per day; today in blue. */
export function DailyBars({ days }: { days: { day: number; total: number; isToday: boolean }[] }) {
  const max = niceMax(Math.max(...days.map((d) => d.total)));
  const step = (CW - PL - PR) / days.length;
  const h = CH - PT - PB;
  return (
    <svg viewBox={`0 0 ${CW} ${CH}`} className="h-auto w-full" role="img" aria-label="Spending per day">
      <Grid max={max} />
      {days.map((d, i) => {
        const bh = (d.total / max) * h;
        const x = PL + i * step + step * 0.18;
        return (
          <g key={d.day}>
            <rect x={x} y={PT + h - bh} width={step * 0.64} height={bh} rx={2} fill={d.isToday ? "#4a8fe7" : "#9a6ee0"}>
              <title>{`${d.day}: ${inr(d.total)}`}</title>
            </rect>
            {(d.day === 1 || d.day % 5 === 0) && (
              <text x={x + step * 0.32} y={CH - 8} textAnchor="middle" className="fill-slate-400 text-[14px]">
                {d.day}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Area line of monthly totals. */
export function TrendLine({ points }: { points: { label: string; total: number }[] }) {
  const max = niceMax(Math.max(...points.map((p) => p.total)));
  const h = CH - PT - PB;
  const xy = points.map((p, i) => [PL + 16 + (i * (CW - PL - PR - 32)) / (points.length - 1), PT + h - (p.total / max) * h]);
  const line = xy.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <svg viewBox={`0 0 ${CW} ${CH}`} className="h-auto w-full" role="img" aria-label="Spending per month">
      <Grid max={max} />
      <polygon points={`${xy[0][0]},${PT + h} ${line} ${xy.at(-1)![0]},${PT + h}`} fill="#bcd9f5" opacity={0.7} />
      <polyline points={line} fill="none" stroke="#6aa7e8" strokeWidth={2} />
      {xy.map(([x, y], i) => (
        <g key={points[i].label}>
          <circle cx={x} cy={y} r={4.5} fill="#fff" stroke="#4a8fe7" strokeWidth={2}>
            <title>{`${points[i].label}: ${inr(points[i].total)}`}</title>
          </circle>
          <text x={x} y={CH - 8} textAnchor="middle" className="fill-slate-400 text-[14px]">
            {points[i].label}
          </text>
        </g>
      ))}
    </svg>
  );
}
