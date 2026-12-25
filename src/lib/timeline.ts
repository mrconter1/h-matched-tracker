import { calculateTimeToSolve, getStatus, type Benchmark, type BenchmarkStatus } from '@/data/benchmarks';
import { formatDate, toDuration } from '@/lib/benchmarkStats';

const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;

export const STATUS_LABELS: Record<BenchmarkStatus, string> = {
  solved: 'H-matched',
  open: 'Still open',
  unreported: 'Not measured lately',
};

/** Stable anchor for a benchmark, so a single row can be linked to. */
export const benchmarkId = (name: string) =>
  `b-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

/** Fractional calendar year, e.g. 2026.5 for early July 2026. */
export const yearOf = (iso: string | Date) => {
  const date = new Date(iso);
  const year = date.getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  return year + (date.getTime() - start) / (Date.UTC(year + 1, 0, 1) - start);
};

/** Years from release to the h-match, or to today while there is none. */
export const elapsedYears = (item: Benchmark, now: Date) =>
  item.solved.date !== null
    ? calculateTimeToSolve(item.release, item.solved)
    : (now.getTime() - new Date(item.release).getTime()) / YEAR_MS;

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

/** "1 year 3 months": written out, because abbreviations read badly aloud. */
export const formatDurationLong = (years: number) => {
  const d = toDuration(years);
  if (d.isUnsolved) return 'not yet';
  const parts: string[] = [];
  if (d.wholeYears > 0) parts.push(plural(d.wholeYears, 'year'));
  if (d.months > 0) parts.push(plural(d.months, 'month'));
  if (parts.length === 0) parts.push(plural(d.days, 'day'));
  return parts.join(' ') + (d.isNegative ? ' before release' : '');
};

/** One sentence that says everything a benchmark's line shows. */
export const describeBenchmark = (item: Benchmark, now: Date) => {
  const released = `${item.benchmark}, released ${formatDate(item.release)}`;
  const status = getStatus(item);
  const length = formatDurationLong(elapsedYears(item, now));
  if (status === 'solved') {
    const by = item.solved.model ? ` by ${item.solved.model}` : '';
    const when = elapsedYears(item, now) < 0 ? length : `after ${length}`;
    return `${released}, h-matched ${when}${by}${item.solved.contested ? ', contested' : ''}.`;
  }
  if (status === 'open') return `${released}, still open after ${length}.`;
  return `${released}, ${item.lastReported ? `last measured ${formatDate(item.lastReported)}` : 'with no recent score known'}.`;
};
