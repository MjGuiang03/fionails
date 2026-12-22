"use client";

import { useEffect, useRef, useState } from "react";

const HEIGHT = 240;
const PAD = { top: 20, right: 8, bottom: 32, left: 40 };
const BAR = "#a8445e";
const BAR_ACTIVE = "#7d2c45";
const UNIT_TITLE = { day: "Bookings by day", week: "Bookings by week", month: "Bookings by month" };
const UNIT_NOUN = { day: "day", week: "week", month: "month" };

// Round the top of the axis to a tidy number and pick ~4 grid lines.
function niceScale(max) {
  if (max <= 4) return { top: Math.max(4, max), step: 1 };
  const raw = max / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw);
  return { top: Math.ceil(max / step) * step, step };
}

// Bar with a 4px rounded top, anchored flat on the baseline.
function barPath(x, y, w, h) {
  if (h <= 0) return "";
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

// Bookings over time, cancelled left out. The server picks the unit from today's date:
// days in January, weeks in February and March, months after that (see stats.service.js).
// One series, so no legend: the title names it.
export function BookingsChart({ stats, onYearChange }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(720);
  const [active, setActive] = useState(null);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A new range (other year, or the unit changed) must not keep a stale hovered bar.
  const unit = stats?.chart.unit ?? "month";
  const points = stats?.chart.points ?? [];
  const rangeKey = `${stats?.year}-${unit}-${points.length}`;
  useEffect(() => setActive(null), [rangeKey]);

  const year = stats?.year ?? new Date().getFullYear();
  const total = points.reduce((sum, p) => sum + p.count, 0);
  const best = points.reduce((a, b) => (b.count > a.count ? b : a), points[0]);
  const { top, step } = niceScale(Math.max(0, ...points.map((p) => p.count)));

  const plotW = width - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const band = plotW / Math.max(1, points.length);
  const barW = Math.max(3, Math.min(44, band * 0.6));
  const y = (value) => PAD.top + plotH - (value / top) * plotH;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);

  // Show every n-th axis label so they never overlap; hovered bar always shows its own.
  const labelWidth = unit === "week" ? 46 : unit === "day" ? 22 : 34;
  const every = Math.max(1, Math.ceil(labelWidth / band));
  const monthLetter = unit === "month" && band < 34;
  const point = active !== null ? points[active] : null;

  return (
    <section aria-labelledby="chart-title" className="admin-card p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="chart-title" className="text-[22px]">
            {UNIT_TITLE[unit]}
          </h2>
          <p className="mt-0.5 text-[14px] text-muted">
            {total} bookings, {stats?.chart.range ?? year}
            {total > 0 && best && ` · busiest ${UNIT_NOUN[unit]}: ${best.name} (${best.count})`}. Cancelled bookings are not
            counted.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="chart-year" className="text-[15px] text-muted">
            Year
          </label>
          <select
            id="chart-year"
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="min-h-9 rounded-full bg-tile px-3.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-rose"
          >
            {(stats?.years ?? [year]).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div ref={wrapRef} className="relative mt-4" onMouseLeave={() => setActive(null)}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Bar chart of bookings per ${UNIT_NOUN[unit]}, ${stats?.chart.range ?? year}. ${points
            .map((p) => `${p.name}: ${p.count}`)
            .join(", ")}.`}
          className="block max-w-full"
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? "#c7c7cc" : "#ececf0"} />
              <text x={PAD.left - 10} y={y(tick)} dy="0.32em" textAnchor="end" fontSize="13" fill="#6e6e73">
                {tick}
              </text>
            </g>
          ))}
          {points.map((p, i) => {
            const x = PAD.left + band * i + (band - barW) / 2;
            const isActive = active === i;
            const showLabel = isActive || (active === null && i % every === 0);
            return (
              <g
                key={p.name}
                tabIndex={0}
                role="button"
                aria-label={`${p.name}: ${p.count} bookings`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="outline-none"
              >
                <rect x={PAD.left + band * i} y={PAD.top} width={band} height={plotH} fill={isActive ? "#f5f5f7" : "transparent"} />
                <path d={barPath(x, y(p.count), barW, y(0) - y(p.count))} fill={isActive ? BAR_ACTIVE : BAR} />
                {showLabel && (
                  <text
                    x={PAD.left + band * i + band / 2}
                    y={HEIGHT - 10}
                    textAnchor="middle"
                    fontSize="13"
                    fill={isActive ? "#1d1d1f" : "#6e6e73"}
                    fontWeight={isActive ? 600 : 400}
                  >
                    {monthLetter ? p.label[0] : p.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {point && (
          <div
            role="status"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-ink px-3 py-2 text-center text-[14px] whitespace-nowrap text-white shadow-lg"
            style={{
              left: Math.min(Math.max(PAD.left + band * active + band / 2, 80), width - 80),
              top: y(point.count) - 10,
            }}
          >
            <span className="block font-semibold">{point.count} bookings</span>
            <span className="block text-white/70">{point.name}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setShowTable((v) => !v)}
        aria-expanded={showTable}
        className="mt-2 min-h-9 rounded-full px-1 text-[14px] text-rose hover:underline"
      >
        {showTable ? "Hide table" : "Show table"}
      </button>
      {showTable && (
        <table className="mt-2 w-full max-w-md text-left text-[15px]">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2 font-semibold capitalize">{UNIT_NOUN[unit]}</th>
              <th className="py-2 text-right font-semibold">Bookings</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.name} className="border-b border-line/60">
                <td className="py-2">{p.name}</td>
                <td className="py-2 text-right tabular-nums">{p.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
