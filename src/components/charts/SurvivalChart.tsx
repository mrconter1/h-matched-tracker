"use client"

import React, { useMemo, useState } from 'react';
import type { Benchmark } from '@/data/benchmarks';
import { survivalByCohort, type SurvivalPoint } from '@/lib/survival';
import { useWidth } from '@/lib/useWidth';

const COLORS = ['var(--cohort-1)', 'var(--cohort-2)', 'var(--cohort-3)', 'var(--cohort-4)'];

/** Share still open at age t, or null once the cohort has no evidence that far out. */
const shareAt = (points: SurvivalPoint[], t: number) => {
  if (t > points[points.length - 1].t) return null;
  return points.reduce((share, point) => (point.t <= t ? point.s : share), 1);
};
const percent = (share: number | null) => (share === null ? 'no data yet' : `${Math.round(share * 100)}%`);
const plainYears = (t: number) => `${t.toFixed(1)} ${t === 1 ? 'year' : 'years'}`;

export function SurvivalChart({ data, nowIso }: { data: Benchmark[]; nowIso: string }) {
  const [ref, width] = useWidth<HTMLDivElement>(1176);
  const [age, setAge] = useState(2);
  const cohorts = useMemo(() => survivalByCohort(data, new Date(nowIso)), [data, nowIso]);

  const horizon = Math.ceil(Math.max(...cohorts.map(c => c.curve.points[c.curve.points.length - 1].t)));
  const height = width < 700 ? 340 : 440;
  const pad = { left: 48, right: 12, top: 14, bottom: 48 };
  const x = (t: number) => pad.left + (t / horizon) * (width - pad.left - pad.right);
  const y = (s: number) => pad.top + (1 - s) * (height - pad.top - pad.bottom);

  const path = (points: SurvivalPoint[]) =>
    points.map((p, i) => (i === 0 ? `M${x(p.t)} ${y(p.s)}` : `H${x(p.t)}V${y(p.s)}`)).join('');

  const pick = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    const t = ((event.clientX - box.left - pad.left) / (width - pad.left - pad.right)) * horizon;
    setAge(Math.min(horizon, Math.max(0, Math.round(t * 10) / 10)));
  };

  return (
    <div>
      <div ref={ref}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full touch-pan-y"
          role="img"
          aria-label="Share of benchmarks not yet h-matched, by years since release, one step line per release period. The table below gives the values and the slider moves through the years."
          onPointerMove={pick}
          onPointerDown={pick}
        >
          {[0, 0.25, 0.5, 0.75, 1].map(s => (
            <g key={s}>
              <line x1={pad.left} x2={width - pad.right} y1={y(s)} y2={y(s)} stroke="var(--line)" />
              <text x={pad.left - 8} y={y(s) + 5} textAnchor="end" fontSize={14} fill="var(--soft)">
                {s * 100}%
              </text>
            </g>
          ))}
          <line x1={pad.left} x2={width - pad.right} y1={y(0.5)} y2={y(0.5)} stroke="var(--soft)" strokeWidth={1.5} strokeDasharray="6 4" />
          <text x={width - pad.right} y={y(0.5) - 8} textAnchor="end" fontSize={14} fill="var(--soft)">
            Half matched
          </text>
          {Array.from({ length: horizon + 1 }, (_, t) => t).filter(t => width >= 700 || t % 2 === 0).map(t => (
            <text key={t} x={x(t)} y={height - pad.bottom + 22} textAnchor="middle" fontSize={14} fill="var(--soft)">
              {t}
            </text>
          ))}
          <text x={(pad.left + width - pad.right) / 2} y={height - 4} textAnchor="middle" fontSize={14} fill="var(--soft)">
            Years since release
          </text>
          <line x1={x(age)} x2={x(age)} y1={pad.top} y2={y(0)} stroke="var(--soft)" />
          {cohorts.map((cohort, i) => (
            <path key={cohort.key} d={path(cohort.curve.points)} fill="none" stroke={COLORS[i]} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {cohorts.map((cohort, i) => {
            const share = shareAt(cohort.curve.points, age);
            return share === null ? null : (
              <circle key={cohort.key} cx={x(age)} cy={y(share)} r={5.5} fill={COLORS[i]} stroke="var(--bg)" strokeWidth={2} />
            );
          })}
        </svg>
      </div>
      <label className="mt-3 flex flex-col gap-x-6 gap-y-1 md:flex-row md:items-center">
        <span className="shrink-0 font-medium">{plainYears(age)} after release</span>
        <input
          type="range"
          className="stepper md:max-w-80"
          min={0}
          max={horizon}
          step={0.1}
          value={age}
          onChange={event => setAge(Number(event.target.value))}
          aria-label="Years after release"
          aria-valuetext={`${plainYears(age)} after release. ${cohorts
            .map(c => `Released ${c.label}: ${percent(shareAt(c.curve.points, age))} not yet matched`)
            .join('. ')}`}
        />
      </label>
      <table className="mt-4 w-full text-left max-md:text-[15px]">
        <caption className="sr-only">Values for each release period at the chosen age</caption>
        <thead className="text-[15px] text-soft">
          <tr className="border-b">
            <th scope="col" className="py-2 pr-3 font-medium">Released</th>
            <th scope="col" className="py-2 pr-3 font-medium">Matched</th>
            <th scope="col" className="py-2 pr-3 font-medium">Not yet<span className="max-md:sr-only"> at this age</span></th>
            <th scope="col" className="py-2 font-medium">Median</th>
          </tr>
        </thead>
        <tbody>
          {cohorts.map((cohort, i) => (
            <tr key={cohort.key} className="border-b">
              <th scope="row" className="whitespace-nowrap py-2.5 pr-3 font-medium">
                <span className="mr-2 inline-block h-1 w-3 rounded-full align-middle md:w-5" style={{ background: COLORS[i] }} />
                {cohort.label}
              </th>
              <td className="whitespace-nowrap py-2.5 pr-3">
                {cohort.curve.events} of {cohort.curve.n}
              </td>
              <td className="py-2.5 pr-3 font-semibold">{percent(shareAt(cohort.curve.points, age))}</td>
              <td className="py-2.5">{cohort.curve.median === null ? 'not reached' : plainYears(cohort.curve.median)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
