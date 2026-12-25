"use client"

import React, { useMemo, useState } from 'react';
import type { Benchmark } from '@/data/benchmarks';
import { calculateTrendLine, prepareScatterData } from '@/lib/benchmarkStats';
import { formatDurationLong, yearOf } from '@/lib/timeline';
import { useWidth } from '@/lib/useWidth';

type Anchor = 'start' | 'middle' | 'end';
type Box = { x0: number; y0: number; x1: number; y1: number };
const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

export function TimeToSolveChart({ data, nowIso }: { data: Benchmark[]; nowIso: string }) {
  const [ref, width] = useWidth<HTMLDivElement>(1176);
  const [active, setActive] = useState<number | null>(null);
  const points = useMemo(() => prepareScatterData(data), [data]);

  const compact = width < 700;
  const height = compact ? 380 : 520;
  const pad = { left: 36, right: compact ? 14 : 34, top: 20, bottom: 48 };
  const bounds = {
    minX: Math.floor((Math.min(...points.map(p => p.released)) - 0.5) / 2) * 2,
    maxX: Math.ceil(yearOf(nowIso)),
    minY: Math.min(-1, Math.floor(Math.min(...points.map(p => p.timeToSolve))) - 0.5),
    maxY: Math.ceil(Math.max(...points.map(p => p.timeToSolve))) + 1,
  };
  const x = (v: number) => pad.left + ((v - bounds.minX) / (bounds.maxX - bounds.minX)) * (width - pad.left - pad.right);
  const y = (v: number) => pad.top + ((bounds.maxY - v) / (bounds.maxY - bounds.minY)) * (height - pad.top - pad.bottom);
  const trend = calculateTrendLine(points, bounds);

  // Names are placed only where they fit: each tries four spots around its dot
  // and is dropped if all are taken. Dropped names are one hover away.
  const dots: Box[] = points.map(p => ({ x0: x(p.released) - 7, x1: x(p.released) + 7, y0: y(p.timeToSolve) - 7, y1: y(p.timeToSolve) + 7 }));
  const taken: Box[] = [];
  const labels = points
    .map((p, i) => ({ p, i }))
    .sort((a, b) => Number(b.p.isLatest) - Number(a.p.isLatest) || b.p.timeToSolve - a.p.timeToSolve)
    .flatMap(({ p, i }) => {
      const w = p.name.length * 8.2;
      const cx = x(p.released);
      const cy = y(p.timeToSolve);
      const spots: [number, number, Anchor][] = [[cx + 10, cy - 9, 'start'], [cx - 10, cy - 9, 'end'], [cx, cy - 27, 'middle'], [cx, cy + 9, 'middle']];
      for (const [lx, ly, anchor] of spots) {
        const x0 = anchor === 'start' ? lx : anchor === 'end' ? lx - w : lx - w / 2;
        const box = { x0, x1: x0 + w, y0: ly, y1: ly + 18 };
        const inside = box.x0 > pad.left && box.x1 < width && box.y0 > 0 && box.y1 < height - pad.bottom;
        if (inside && !taken.some(t => overlaps(t, box)) && !dots.some((d, k) => k !== i && overlaps(d, box))) {
          taken.push(box);
          return [{ i, name: p.name, x: lx, y: ly + 14, anchor }];
        }
      }
      return [];
    });

  const pick = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - box.left;
    const py = event.clientY - box.top;
    const distance = (p: (typeof points)[number]) => Math.hypot(x(p.released) - px, y(p.timeToSolve) - py);
    const nearest = points.reduce((best, p, i) => (distance(p) < distance(points[best]) ? i : best), 0);
    setActive(distance(points[nearest]) < 44 ? nearest : null);
  };

  const shown = active ?? Math.max(0, points.findIndex(p => p.isLatest));
  const point = points[shown];
  const sentence = `${point.name}, released ${point.releaseDate}, ${
    point.timeToSolve < 0 ? formatDurationLong(point.timeToSolve) : formatDurationLong(point.timeToSolve) + ' to human level'
  }${point.model ? `, by ${point.model}` : ''}${point.contested ? ' (contested)' : ''}`;

  const step = compact ? 4 : 2;
  const years: number[] = [];
  for (let v = bounds.minX; v <= bounds.maxX; v += step) years.push(v);

  return (
    <div>
      <div ref={ref}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full touch-pan-y"
          role="img"
          aria-label={`Scatter plot of ${points.length} h-matched benchmarks: release year against years until h-matched. The slider below reads them one by one.`}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setActive(null)}
        >
          {Array.from({ length: Math.floor(bounds.maxY / 2) + 2 }, (_, i) => i * 2 - 2).filter(v => v > bounds.minY).map(v => (
            <g key={v}>
              <line x1={pad.left} x2={width - pad.right} y1={y(v)} y2={y(v)} stroke="var(--line)" />
              <text x={pad.left - 10} y={y(v) + 5} textAnchor="end" fontSize={14} fill="var(--soft)">{v}</text>
            </g>
          ))}
          {years.map(v => (
            <text key={v} x={x(v)} y={height - pad.bottom + 24} textAnchor="middle" fontSize={14} fill="var(--soft)">{v}</text>
          ))}
          <text x={(pad.left + width) / 2} y={height - 4} textAnchor="middle" fontSize={14} fill="var(--soft)">Benchmark release year</text>
          {trend.length === 2 && (
            <line x1={x(trend[0].released)} y1={y(trend[0].trend)} x2={x(trend[1].released)} y2={y(trend[1].trend)} stroke="var(--soft)" strokeWidth={1.5} strokeDasharray="6 4" />
          )}
          {points.map((p, i) => (
            <circle
              key={p.name}
              cx={x(p.released)}
              cy={y(p.timeToSolve)}
              r={i === shown ? 8 : 5}
              fill={p.contested ? 'var(--bg)' : 'var(--matched)'}
              stroke={p.contested ? 'var(--matched)' : 'var(--bg)'}
              strokeWidth={2}
            />
          ))}
          {labels.map(l => (
            <text key={l.name} x={l.x} y={l.y} textAnchor={l.anchor} stroke="var(--bg)" strokeWidth={4} paintOrder="stroke" fontSize={14} fill="var(--ink)" fontWeight={l.i === shown ? 700 : 400}>{l.name}</text>
          ))}
        </svg>
      </div>
      <div className="mt-3 flex flex-col gap-x-8 gap-y-2 border-t pt-4 md:flex-row md:items-center">
        <input
          type="range"
          className="stepper md:max-w-60"
          min={0}
          max={points.length - 1}
          value={shown}
          onChange={event => setActive(Number(event.target.value))}
          aria-label="Step through the h-matched benchmarks, oldest first"
          aria-valuetext={sentence}
        />
        <p className="min-h-[3.4em] flex-1 md:min-h-0">{sentence}.</p>
      </div>
    </div>
  );
}
