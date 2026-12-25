import { ImageResponse } from 'next/og';
import { benchmarkData, getStatus } from '@/data/benchmarks';
import { calculateGlobalStats } from '@/lib/benchmarkStats';
import { yearOf } from '@/lib/timeline';

export const alt = 'Timeline of AI benchmarks from release to human-level performance';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 86400;

const COLORS = { solved: '#b9dd4e', open: '#ff7a64', unreported: '#86aaa2' };

/** The link preview is the hero chart itself, drawn from the same data. */
export default function OpengraphImage() {
  const now = new Date();
  const median = calculateGlobalStats(benchmarkData, now).survivalMedianYears;
  const today = yearOf(now);
  const x = (year: number) => 40 + ((Math.max(year, 2007) - 2007) / (today - 2007)) * 1120;
  const items = [...benchmarkData].sort((a, b) => a.release.localeCompare(b.release));
  const row = 570 / items.length;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#00463c', color: '#fff', position: 'relative' }}>
        {items.map((item, i) => {
          const start = x(yearOf(item.release));
          const end = item.solved.date ? x(yearOf(item.solved.date)) : x(today);
          return (
            <div
              key={item.benchmark}
              style={{
                position: 'absolute',
                left: Math.min(start, end),
                top: 30 + i * row,
                width: Math.max(4, Math.abs(end - start)),
                height: Math.min(4, row * 0.6),
                borderRadius: 2,
                background: COLORS[getStatus(item)],
              }}
            />
          );
        })}
        <div style={{ position: 'absolute', left: 40, top: 170, width: 470, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 58, lineHeight: 1.08, letterSpacing: -1.5 }}>
            {median === null ? 'How long AI benchmarks hold out' : `The typical AI benchmark holds out for ${median.toFixed(1)} years`}
          </div>
          <div style={{ fontSize: 28, marginTop: 28, color: '#bcd6cf' }}>h-matched tracker</div>
        </div>
      </div>
    ),
    size
  );
}
