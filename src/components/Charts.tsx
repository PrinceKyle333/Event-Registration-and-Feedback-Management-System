import React, { useState } from 'react';

/**
 * Lightweight SVG charts used on the dashboards and report pages.
 * No chart library: a donut (part-to-whole) and a horizontal bar list (magnitude).
 * Every chart pairs color with a legend that carries the label, value and percent,
 * so identity never depends on color alone and the legend doubles as the table view.
 */

// Categorical slots, assigned in this fixed order (validated for color-vision deficiency)
export const SERIES_COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];

// Reserved state colors: always shown with a text label
export const STATUS_COLORS = {
  good: '#0aac23',
  warning: '#fbb315',
  critical: '#dc3c3d',
  neutral: '#a3a3a3',
};

// Ordered 1 → 5 rating ramp (one hue, light → dark)
export const RATING_COLORS = ['#84b9f3', '#519ced', '#257de0', '#1b64be', '#0f4a96'];

export interface ChartSlice {
  label: string;
  value: number;
  color: string;
}

const pct = (value: number, total: number) => (total > 0 ? Math.round((value / total) * 1000) / 10 : 0);

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-stone-200 shadow-xs p-5 ${className}`}>
    <h4 className="text-sm font-bold text-stone-900">{title}</h4>
    {subtitle && <p className="text-[11px] text-stone-500 mt-0.5">{subtitle}</p>}
    <div className="mt-4">{children}</div>
  </div>
);

const EmptyChart: React.FC<{ message: string }> = ({ message }) => (
  <div className="h-40 flex items-center justify-center text-xs text-stone-400 text-center px-4 border border-dashed border-stone-200 rounded-xl">
    {message}
  </div>
);

interface DonutChartProps {
  slices: ChartSlice[];
  centerLabel?: string;
  emptyMessage?: string;
  size?: number;
}

/** Donut chart with hover tooltip and a legend listing value and share for every slice. */
export const DonutChart: React.FC<DonutChartProps> = ({
  slices,
  centerLabel = 'Total',
  emptyMessage = 'No data yet.',
  size = 168,
}) => {
  const [hover, setHover] = useState<number | null>(null);
  const total = slices.reduce((acc, s) => acc + s.value, 0);
  if (total === 0) return <EmptyChart message={emptyMessage} />;

  const stroke = 26;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const visible = slices.filter((s) => s.value > 0);
  const gap = visible.length > 1 ? 2 : 0; // 2px surface gap between segments
  let offset = 0;

  const hovered = hover !== null ? slices[hover] : null;

  return (
    // Legend sits beside the donut in wide cards and below it in narrow ones (container query)
    <div className="@container">
    <div className="flex flex-col @sm:flex-row items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${centerLabel}: ${total}`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f5f5f4" strokeWidth={stroke} />
          {slices.map((s, idx) => {
            if (s.value <= 0) return null;
            const len = (s.value / total) * c;
            const dash = Math.max(len - gap, 0.5);
            const el = (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={hover === idx ? stroke + 4 : stroke}
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                onMouseEnter={() => setHover(idx)}
                onMouseLeave={() => setHover(null)}
                style={{ cursor: 'pointer', transition: 'stroke-width 120ms' }}
              >
                <title>{`${s.label}: ${s.value} (${pct(s.value, total)}%)`}</title>
              </circle>
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
          <span className="text-2xl font-black text-stone-900 leading-none">{hovered ? hovered.value : total}</span>
          <span className="text-[10px] font-semibold text-stone-500 mt-1 leading-tight">
            {hovered ? `${hovered.label} · ${pct(hovered.value, total)}%` : centerLabel}
          </span>
        </div>
      </div>

      <ul className="flex-1 min-w-0 w-full space-y-1.5 text-xs">
        {slices.map((s, idx) => (
          <li
            key={s.label}
            onMouseEnter={() => setHover(idx)}
            onMouseLeave={() => setHover(null)}
            className={`flex items-center gap-2 rounded-lg px-2 py-1 ${hover === idx ? 'bg-stone-100' : ''}`}
          >
            <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: s.color }} />
            <span className="flex-1 text-stone-700 truncate">{s.label}</span>
            <span className="font-bold text-stone-900 tabular-nums">{s.value}</span>
            <span className="w-12 text-right text-stone-500 tabular-nums">{pct(s.value, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
};

export interface BarRow {
  label: string;
  value: number;
  /** Text shown at the end of the bar; defaults to the value. */
  display?: string;
  /** Extra detail for the hover tooltip. */
  detail?: string;
}

interface BarListProps {
  rows: BarRow[];
  max?: number;
  color?: string;
  emptyMessage?: string;
}

/** Horizontal bar chart (single series). Bars share one scale starting at zero. */
export const BarList: React.FC<BarListProps> = ({ rows, max, color = SERIES_COLORS[0], emptyMessage = 'No data yet.' }) => {
  if (rows.length === 0) return <EmptyChart message={emptyMessage} />;
  const scaleMax = max ?? Math.max(...rows.map((r) => r.value), 1);

  return (
    <div className="space-y-2.5">
      {rows.map((row) => (
        <div key={row.label} className="group" title={row.detail ? `${row.label}: ${row.detail}` : `${row.label}: ${row.display ?? row.value}`}>
          <div className="flex items-baseline justify-between gap-3 text-xs mb-1">
            <span className="text-stone-700 truncate">{row.label}</span>
            <span className="font-bold text-stone-900 tabular-nums shrink-0">{row.display ?? row.value}</span>
          </div>
          <div className="h-2.5 bg-stone-100 rounded">
            <div
              className="h-full rounded transition-opacity group-hover:opacity-80"
              style={{
                width: `${Math.max((row.value / scaleMax) * 100, row.value > 0 ? 1.5 : 0)}%`,
                background: color,
                printColorAdjust: 'exact',
                WebkitPrintColorAdjust: 'exact',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

/** Sums the 1-5 rating counts of every question in an evaluation report. */
export const ratingDistribution = (sections: { questions: { rating_counts: Record<number, number> }[] }[]): ChartSlice[] => {
  const totals = [0, 0, 0, 0, 0];
  for (const sec of sections) {
    for (const q of sec.questions) {
      for (let r = 1; r <= 5; r++) totals[r - 1] += q.rating_counts[r] || 0;
    }
  }
  const names = ['1 · Very Poor', '2 · Poor', '3 · Fair', '4 · Good', '5 · Excellent'];
  return totals.map((value, i) => ({ label: names[i], value, color: RATING_COLORS[i] })).reverse();
};

/** Attended / absent / not yet marked, as status-colored slices. */
export const attendanceSlices = (registered: number, attended: number, absent: number): ChartSlice[] => [
  { label: 'Attended', value: attended, color: STATUS_COLORS.good },
  { label: 'Absent', value: absent, color: STATUS_COLORS.critical },
  { label: 'Not yet marked', value: Math.max(registered - attended - absent, 0), color: STATUS_COLORS.neutral },
];
