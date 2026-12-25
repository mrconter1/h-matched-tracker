import React from 'react';
import type { Benchmark } from '@/data/benchmarks';
import type { GlobalStats } from '@/lib/benchmarkStats';
import { Lifelines } from '@/components/charts/Lifelines';

export function Hero({ data, stats, nowIso }: { data: Benchmark[]; stats: GlobalStats; nowIso: string }) {
  const median = stats.survivalMedianYears;
  const range = stats.survivalMedianRange;
  // The legend and the headline counts are the same thing, so they are one list.
  const key = [
    { count: stats.solvedCount, label: 'reached by AI', color: 'var(--field-matched)', dot: true },
    { count: stats.openCount, label: 'still open', color: 'var(--field-open)' },
    { count: stats.unreportedCount, label: 'not measured lately', color: 'var(--field-unknown)', dash: true },
  ];

  return (
    <div className="on-field bg-field text-field-ink">
      <div className="wrap relative pb-8 pt-6 lg:pt-4">
        {/* Oldest lines are at the top, which leaves this corner of the chart empty. */}
        <div className="pointer-events-none mb-8 lg:absolute lg:left-8 lg:top-[150px] lg:z-10 lg:mb-0 lg:w-[42%]">
          <h1 className="text-[38px] font-bold leading-[1.05] tracking-tight sm:text-5xl xl:text-[56px]">
            {median !== null
              ? `The typical AI benchmark holds out for ${median.toFixed(1)} years`
              : 'Most AI benchmarks are still holding out'}
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-field-soft">
            Each line is one benchmark. It starts at release and ends on the day an AI system first reached the score
            people were measured at. We call that day the h-match.
            {range && ` The headline is an estimate, and the true figure is likely between ${range[0].toFixed(1)} and ${range[1].toFixed(1)} years.`}
          </p>
          <ul className="mt-6 space-y-1.5 text-lg">
            {key.map(item => (
              <li key={item.label} className="flex items-center gap-3">
                <svg aria-hidden width="38" height="12" className="shrink-0">
                  <line x1="2" x2={item.dot ? 30 : 36} y1="6" y2="6" stroke={item.color} strokeWidth="3" strokeDasharray={item.dash ? '2 6' : undefined} />
                  {item.dot && <circle cx="31" cy="6" r="5" fill={item.color} />}
                </svg>
                <span>
                  <strong className="font-semibold">{item.count}</strong> {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <Lifelines data={data} nowIso={nowIso} />
      </div>
    </div>
  );
}
