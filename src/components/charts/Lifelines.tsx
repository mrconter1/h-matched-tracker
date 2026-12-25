"use client"

import React, { useMemo, useState } from 'react';
import { getStatus, type Benchmark } from '@/data/benchmarks';
import { benchmarkId, describeBenchmark, yearOf } from '@/lib/timeline';
import { useWidth } from '@/lib/useWidth';

/**
 * Every benchmark as one line on a calendar: it starts at release and ends at
 * the h-match. Open ones run on to today, which is the part an average of the
 * solved ones cannot show. Oldest first, so the lower left corner stays empty
 * and the page title sits there on wide screens.
 */
export function Lifelines({ data, nowIso }: { data: Benchmark[]; nowIso: string }) {
  const [ref, width] = useWidth<HTMLDivElement>(1176);
  const [active, setActive] = useState<number | null>(null);
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const items = useMemo(() => [...data].sort((a, b) => a.release.localeCompare(b.release)), [data]);

  const compact = width < 700;
  const row = compact ? 4.6 : 5.6;
  const top = 34;
  const height = top + items.length * row + 12;
  const from = 2007;
  const today = yearOf(now);
  const right = compact ? 8 : 14;
  // The few benchmarks older than the axis start at its left edge.
  const x = (year: number) => 4 + ((Math.max(year, from) - from) / (today - from)) * (width - 4 - right);

  const ticks: number[] = [];
  for (let year = from + 1; year < today - (compact ? 3 : 0.7); year += compact ? 4 : 2) ticks.push(year);

  const pick = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor((event.clientY - box.top - top) / row);
    setActive(index >= 0 && index < items.length ? index : null);
  };
  const open = (index: number | null) => {
    if (index !== null) window.location.hash = benchmarkId(items[index].benchmark);
  };

  const latest = items.reduce(
    (best, item, i) => ((item.solved.date ?? '') > (items[best].solved.date ?? '') ? i : best),
    0
  );
  const shown = active ?? latest;

  return (
    <div>
      <div ref={ref}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full cursor-pointer touch-pan-y"
          role="img"
          aria-label={`Timeline of ${items.length} benchmarks from ${from} to today. Each line runs from release to the date AI reached the human score. Lines without an end dot are still open. The slider below reads them one by one.`}
          onPointerMove={pick}
          onPointerLeave={() => setActive(null)}
          onClick={() => open(active)}
        >
          {ticks.map(year => (
            <g key={year}>
              {/* Early grid lines stop above the page title that sits in the corner. */}
              <line x1={x(year)} x2={x(year)} y1={24} y2={!compact && x(year) < width * 0.47 ? top + row * 12 : height} stroke="var(--field-line)" />
              <text x={x(year)} y={14} fill="var(--field-soft)" fontSize={14} textAnchor="middle">
                {year}
              </text>
            </g>
          ))}
          <line x1={x(today)} x2={x(today)} y1={24} y2={height} stroke="var(--field-soft)" />
          <text x={width} y={14} fill="var(--field-ink)" fontSize={14} fontWeight={600} textAnchor="end">
            Today
          </text>
          <g className="draw">
            {items.map((item, i) => {
              const y = top + i * row + row / 2;
              const status = getStatus(item);
              const start = x(yearOf(item.release));
              const on = i === shown;
              const dim = active !== null && !on ? 0.4 : 1;
              const stroke = on ? 3.5 : compact ? 1.5 : 2;
              if (status === 'solved') {
                const end = x(yearOf(item.solved.date as string));
                return (
                  <g key={item.benchmark} opacity={dim}>
                    <line x1={start} x2={end} y1={y} y2={y} stroke="var(--field-matched)" strokeWidth={stroke} strokeLinecap="round" />
                    <circle cx={end} cy={y} r={on ? 5.5 : compact ? 2.1 : 2.7} fill="var(--field-matched)" />
                  </g>
                );
              }
              if (status === 'open') {
                return (
                  <line key={item.benchmark} x1={start} x2={x(today)} y1={y} y2={y} opacity={dim} stroke="var(--field-open)" strokeWidth={stroke} />
                );
              }
              const seen = x(yearOf(item.lastReported ?? item.release));
              return (
                <g key={item.benchmark} opacity={dim} stroke="var(--field-unknown)" strokeWidth={stroke}>
                  <line x1={start} x2={seen} y1={y} y2={y} />
                  <line x1={seen} x2={x(today)} y1={y} y2={y} strokeDasharray="2 6" />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <div className="relative z-10 mt-4 flex flex-col gap-x-8 gap-y-2 border-t border-field-line pt-4 md:flex-row md:items-center">
        <input
          type="range"
          className="stepper md:max-w-60"
          min={0}
          max={items.length - 1}
          value={shown}
          onChange={event => setActive(Number(event.target.value))}
          onKeyDown={event => event.key === 'Enter' && open(shown)}
          aria-label="Step through the benchmarks, oldest first"
          aria-valuetext={describeBenchmark(items[shown], now)}
        />
        <p className="min-h-[3.4em] flex-1 text-field-ink md:min-h-0">
          {active === null && <span className="text-field-soft">Most recent: </span>}
          {describeBenchmark(items[shown], now)}{' '}
          <a
            href={`#${benchmarkId(items[shown].benchmark)}`}
            className="whitespace-nowrap font-medium text-field-matched underline underline-offset-4"
          >
            See details<span className="sr-only"> for {items[shown].benchmark}</span>
          </a>
        </p>
      </div>
    </div>
  );
}
