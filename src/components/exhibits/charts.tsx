// Small SVG charts for numerical reasoning exhibits. Every value is labelled,
// because candidates need exact figures to calculate with. Native <title>
// tooltips repeat each value on hover.

import { num } from '../../lib/format';
import type { Series } from '../../types';

export const SERIES_COLORS = ['var(--color-series-1)', 'var(--color-series-2)', 'var(--color-series-3)', 'var(--color-series-4)', 'var(--color-series-5)'];

const AXIS = '#686d76';
const GRID = '#e4e6e9';
const TEXT = '#17191e';

function niceScale(max: number, ticks = 5) {
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const top = Math.ceil(max / step) * step;
  return { top: top === max ? top + step : top, step };
}

/** Like niceScale, but allows values below zero (e.g. percentage changes). */
function niceRange(min: number, max: number, ticks = 5) {
  if (min >= 0) return { bottom: 0, ...niceScale(max, ticks) };
  const raw = (Math.max(max, 0) - min) / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  let top = Math.ceil(Math.max(max, 0) / step) * step;
  let bottom = Math.floor(min / step) * step;
  if (top === max) top += step;
  if (bottom === min) bottom -= step;
  return { bottom, top, step };
}

const fmt = (v: number, suffix = '') => `${num(v, 2)}${suffix}`;

/** Bar with rounded data end and square baseline. */
function barPath(x: number, y: number, w: number, h: number, horizontal = false) {
  const r = Math.min(4, (horizontal ? h : w) / 2, horizontal ? w : h);
  if (horizontal) return `M${x},${y} h${w - r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 -${r},${r} h-${w - r} Z`;
  return `M${x},${y + h} v-${h - r} a${r},${r} 0 0 1 ${r},-${r} h${w - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${h - r} Z`;
}

export function Legend({ names }: { names: string[] }) {
  if (names.length < 2) return null;
  return (
    <ul className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-soft">
      {names.map((n, i) => (
        <li key={n} className="flex items-center gap-2">
          <span className="inline-block size-3 rounded-[3px]" style={{ background: SERIES_COLORS[i] }} aria-hidden />
          {n}
        </li>
      ))}
    </ul>
  );
}

interface BarProps {
  categories: string[];
  series: Series[];
  unit: string;
  valueSuffix?: string;
}

export function BarChart({ categories, series, unit, valueSuffix = '' }: BarProps) {
  const W = 600;
  const H = 300;
  const m = { l: 52, r: 12, t: 22, b: 34 };
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;
  const max = Math.max(...series.flatMap((s) => s.values));
  const { top, step } = niceScale(max);
  const y = (v: number) => m.t + ph - (v / top) * ph;
  const groupW = pw / categories.length;
  const barW = Math.min(34, (groupW * 0.72) / series.length);
  const gap = 2;
  const groupInner = series.length * barW + (series.length - 1) * gap;

  return (
    <figure>
      <Legend names={series.map((s) => s.name)} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Bar chart. ${unit}.`}>
        {Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={m.l - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize="11" fill={AXIS} className="tabular">
              {num(t, 2)}
            </text>
          </g>
        ))}
        <text x={14} y={m.t + ph / 2} transform={`rotate(-90 14 ${m.t + ph / 2})`} textAnchor="middle" fontSize="11" fill={AXIS}>
          {unit}
        </text>
        {categories.map((c, ci) => {
          const gx = m.l + ci * groupW + (groupW - groupInner) / 2;
          return (
            <g key={c}>
              {series.map((s, si) => {
                const v = s.values[ci];
                const x = gx + si * (barW + gap);
                const h = Math.max(0.5, m.t + ph - y(v));
                return (
                  <g key={s.name}>
                    <path d={barPath(x, y(v), barW, h)} fill={SERIES_COLORS[si]}>
                      <title>{`${s.name}, ${c}: ${fmt(v, valueSuffix)}`}</title>
                    </path>
                    <text x={x + barW / 2} y={y(v) - 5} textAnchor="middle" fontSize="11" fontWeight="600" fill={TEXT} className="tabular">
                      {fmt(v, valueSuffix)}
                    </text>
                  </g>
                );
              })}
              <text x={m.l + ci * groupW + groupW / 2} y={H - m.b + 18} textAnchor="middle" fontSize="12" fill={TEXT}>
                {c}
              </text>
            </g>
          );
        })}
        <line x1={m.l} x2={W - m.r} y1={m.t + ph} y2={m.t + ph} stroke={AXIS} />
      </svg>
    </figure>
  );
}

export function HorizontalBarChart({ categories, series, unit, valueSuffix = '' }: BarProps) {
  const W = 600;
  const rowH = 34;
  const m = { l: 150, r: 56, t: 8, b: 30 };
  const H = m.t + m.b + categories.length * rowH;
  const pw = W - m.l - m.r;
  const max = Math.max(...series.flatMap((s) => s.values));
  const { top, step } = niceScale(max, 4);
  const x = (v: number) => m.l + (v / top) * pw;
  const barH = Math.min(18, (rowH * 0.7) / series.length);

  return (
    <figure>
      <Legend names={series.map((s) => s.name)} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Horizontal bar chart. ${unit}.`}>
        {Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={m.t} y2={H - m.b} stroke={GRID} />
            <text x={x(t)} y={H - m.b + 16} textAnchor="middle" fontSize="11" fill={AXIS} className="tabular">
              {num(t, 2)}
            </text>
          </g>
        ))}
        {categories.map((c, ci) => (
          <g key={c}>
            <text x={m.l - 10} y={m.t + ci * rowH + rowH / 2} textAnchor="end" dominantBaseline="middle" fontSize="12" fill={TEXT}>
              {c}
            </text>
            {series.map((s, si) => {
              const v = s.values[ci];
              const by = m.t + ci * rowH + (rowH - series.length * barH) / 2 + si * (barH + 2);
              return (
                <g key={s.name}>
                  <path d={barPath(m.l, by, Math.max(0.5, x(v) - m.l), barH, true)} fill={SERIES_COLORS[si]}>
                    <title>{`${s.name}, ${c}: ${fmt(v, valueSuffix)}`}</title>
                  </path>
                  <text x={x(v) + 6} y={by + barH / 2} dominantBaseline="middle" fontSize="11" fontWeight="600" fill={TEXT} className="tabular">
                    {fmt(v, valueSuffix)}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
        <line x1={m.l} x2={m.l} y1={m.t} y2={H - m.b} stroke={AXIS} />
      </svg>
      <figcaption className="mt-1 text-center text-[12px] text-muted">{unit}</figcaption>
    </figure>
  );
}

export function LineChart({ categories, series, unit, valueSuffix = '' }: BarProps) {
  const W = 600;
  const H = 300;
  // Leave room for a long last label such as "2025 (forecast)".
  const lastLen = categories[categories.length - 1]?.length ?? 0;
  const m = { l: 52, r: Math.max(20, lastLen * 3.6), t: 24, b: 34 };
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;
  const all = series.flatMap((s) => s.values);
  const { bottom, top, step } = niceRange(Math.min(...all), Math.max(...all));
  const y = (v: number) => m.t + ph - ((v - bottom) / (top - bottom)) * ph;
  // Inset the first and last points so their labels clear the axis numbers.
  const inset = 22;
  const x = (i: number) => m.l + inset + ((pw - 2 * inset) / (categories.length - 1 || 1)) * i;
  const ticks = Array.from({ length: Math.round((top - bottom) / step) + 1 }, (_, i) => Math.round((bottom + i * step) * 1e6) / 1e6);

  return (
    <figure>
      <Legend names={series.map((s) => s.name)} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Line chart. ${unit}.`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke={t === 0 && bottom < 0 ? AXIS : GRID} />
            <text x={m.l - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize="11" fill={AXIS} className="tabular">
              {num(t, 2)}
            </text>
          </g>
        ))}
        <text x={14} y={m.t + ph / 2} transform={`rotate(-90 14 ${m.t + ph / 2})`} textAnchor="middle" fontSize="11" fill={AXIS}>
          {unit}
        </text>
        {categories.map((c, i) => (
          <text key={c} x={x(i)} y={H - m.b + 18} textAnchor="middle" fontSize="12" fill={TEXT}>
            {c}
          </text>
        ))}
        <line x1={m.l} x2={W - m.r} y1={m.t + ph} y2={m.t + ph} stroke={AXIS} />
        {series.map((s, si) => (
          <g key={s.name}>
            <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={SERIES_COLORS[si]} strokeWidth="2" strokeLinejoin="round" />
            {s.values.map((v, i) => {
              // With two series, the higher value is labelled above and the lower below. With
              // one, labels go above, except at a low point, where the line would cross them.
              const other = series.length > 1 ? series[1 - si]?.values[i] : undefined;
              const [before, after] = [s.values[i - 1] ?? v, s.values[i + 1] ?? v];
              const low = Math.min(before, after) >= v && Math.max(before, after) > v && y(v) + 20 < m.t + ph;
              const above = other === undefined ? !low : v >= other;
              return (
                <g key={i}>
                  <circle cx={x(i)} cy={y(v)} r="4.5" fill={SERIES_COLORS[si]} stroke="#fff" strokeWidth="2">
                    <title>{`${s.name}, ${categories[i]}: ${fmt(v, valueSuffix)}`}</title>
                  </circle>
                  <text x={x(i)} y={above ? y(v) - 10 : y(v) + 18} textAnchor="middle" fontSize="11" fontWeight="600" fill={TEXT} stroke="#fff" strokeWidth="3" paintOrder="stroke" className="tabular">
                    {fmt(v, valueSuffix)}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </figure>
  );
}

export function PieChart({ slices }: { slices: { label: string; value: number }[] }) {
  const cx = 130;
  const cy = 130;
  const r = 104;
  const total = slices.reduce((s, x) => s + x.value, 0);
  let angle = -90;
  const arcs = slices.map((s, i) => {
    const sweep = (s.value / total) * 360;
    const a0 = (angle * Math.PI) / 180;
    const a1 = ((angle + sweep) * Math.PI) / 180;
    const mid = ((angle + sweep / 2) * Math.PI) / 180;
    angle += sweep;
    const large = sweep > 180 ? 1 : 0;
    return {
      ...s,
      color: SERIES_COLORS[i % SERIES_COLORS.length],
      d: `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`,
      lx: cx + r * 0.68 * Math.cos(mid),
      ly: cy + r * 0.68 * Math.sin(mid),
    };
  });
  return (
    <figure className="flex flex-col items-center gap-4 min-[420px]:flex-row min-[420px]:gap-6">
      <svg viewBox="0 0 260 260" className="w-[70%] max-w-[260px] shrink-0 min-[420px]:w-[46%]" role="img" aria-label="Pie chart">
        {arcs.map((a) => (
          <path key={a.label} d={a.d} fill={a.color} stroke="#fff" strokeWidth="2">
            <title>{`${a.label}: ${a.value}%`}</title>
          </path>
        ))}
        {arcs.map((a) => (
          <g key={`${a.label}-l`}>
            <rect x={a.lx - 17} y={a.ly - 10} width="34" height="20" rx="4" fill="#fff" opacity="0.92" />
            <text x={a.lx} y={a.ly} textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="700" fill={TEXT} className="tabular">
              {a.value}%
            </text>
          </g>
        ))}
      </svg>
      <ul className="w-full flex-1 space-y-2 text-[14px]">
        {arcs.map((a) => (
          <li key={a.label} className="flex items-center gap-3 border-b border-line pb-2 last:border-0">
            <span className="inline-block size-3.5 shrink-0 rounded-[3px]" style={{ background: a.color }} aria-hidden />
            <span className="flex-1">{a.label}</span>
            <span className="tabular font-semibold">{a.value}%</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
