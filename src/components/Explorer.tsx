"use client"

import React, { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowDown, ArrowUp, ChevronDown, Search } from 'lucide-react';
import { BASELINE_LABELS, benchmarkData, formatScore, getStatus, type Benchmark, type BenchmarkStatus } from '@/data/benchmarks';
import { formatDate } from '@/lib/benchmarkStats';
import { benchmarkId, elapsedYears, formatDurationLong, STATUS_LABELS } from '@/lib/timeline';
import { cn } from '@/lib/utils';

type Filter = 'all' | BenchmarkStatus;
type SortKey = 'name' | 'release' | 'matched' | 'time';
type Sort = { key: SortKey; desc: boolean };

const FILTERS: Filter[] = ['all', 'solved', 'open', 'unreported'];
const SORTS: Record<SortKey, string> = { name: 'Name', release: 'Release date', matched: 'H-match date', time: 'Time taken' };
/** Rows shown before "Show all"; the full list is very long on a phone. */
const FIRST_ROWS = 20;
const DEFAULT_SORT: Sort = { key: 'matched', desc: true };
const BAR: Record<BenchmarkStatus, string> = { solved: 'bg-matched', open: 'bg-open', unreported: 'bg-unknown' };

const isFilter = (v: string | null): v is Filter => FILTERS.includes(v as Filter);
const isSortKey = (v: string | null): v is SortKey => v !== null && v in SORTS;

function Baseline({ item }: { item: Benchmark }) {
  if (!item.human) return <>Not recorded</>;
  const { score, unit, baselineType, n } = item.human;
  return (
    <>
      {formatScore(score, unit)}{' '}
      <span className="text-soft">
        ({BASELINE_LABELS[baselineType]}
        {n ? `, ${n} ${n === 1 ? 'person' : 'people'}` : ''})
      </span>
    </>
  );
}

function Details({ item }: { item: Benchmark }) {
  const { source, conditions, contested } = item.solved;
  return (
    <div className="grid gap-x-12 gap-y-5 pb-7 pt-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div>
        {contested && (
          <p className="mb-2 font-medium">This h-match is contested: it is disputed, or the bar was unusually lenient.</p>
        )}
        {/* Source notes are our own data file, stored with <sup> reference marks. */}
        {source ? (
          <div className="note max-w-[70ch]" dangerouslySetInnerHTML={{ __html: source.text }} />
        ) : (
          <p className="text-soft">There is no note for this benchmark.</p>
        )}
      </div>
      <div className="space-y-4">
        <dl className="space-y-1">
          <div className="md:hidden">
            <dt className="inline text-soft">Released: </dt>
            <dd className="inline">{formatDate(item.release)}</dd>
          </div>
          <div className="md:hidden">
            <dt className="inline text-soft">H-matched: </dt>
            <dd className="inline">{item.solved.date ? formatDate(item.solved.date) : 'Not yet'}</dd>
          </div>
          <div>
            <dt className="inline text-soft">Human baseline: </dt>
            <dd className="inline"><Baseline item={item} /></dd>
          </div>
          {conditions && (
            <div>
              <dt className="inline text-soft">Conditions: </dt>
              <dd className="inline">{conditions}</dd>
            </div>
          )}
          {item.lastReported && (
            <div>
              <dt className="inline text-soft">Last measured: </dt>
              <dd className="inline">{formatDate(item.lastReported)}</dd>
            </div>
          )}
        </dl>
        <p className="flex flex-wrap gap-x-5 gap-y-1">
          {item.url && <a className="link" href={item.url}>Website</a>}
          {item.paperUrl && <a className="link" href={item.paperUrl}>Paper</a>}
          <a className="link" href={`#${benchmarkId(item.benchmark)}`}>Link to this row</a>
        </p>
        {source && source.references.length > 0 && (
          <div>
            <h3 className="text-soft">Sources</h3>
            <ol>
              {source.references.map((ref, i) => (
                <li key={ref.url}>
                  {i + 1}. <a className="link" href={ref.url}>{new URL(ref.url).hostname.replace('www.', '')}</a>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

export function Explorer({ nowIso }: { nowIso: string }) {
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [openId, setOpenId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // The view lives in the address, so a filtered list can be shared.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');
    const key = params.get('sort');
    if (isFilter(status)) setFilter(status);
    if (isSortKey(key)) setSort({ key, desc: params.get('order') !== 'asc' });
    setQuery(params.get('q') ?? '');
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(window.location.search);
    const put = (name: string, value: string, initial: string) =>
      value === initial ? params.delete(name) : params.set(name, value);
    put('q', query.trim(), '');
    put('status', filter, 'all');
    put('sort', sort.key, DEFAULT_SORT.key);
    put('order', sort.desc ? 'desc' : 'asc', 'desc');
    const search = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`);
  }, [ready, query, filter, sort]);

  // A link to one benchmark (from the timeline, or from outside) clears any
  // filter that would hide it, opens its row and moves focus there.
  useEffect(() => {
    const reveal = () => {
      const id = window.location.hash.slice(1);
      if (!benchmarkData.some(item => benchmarkId(item.benchmark) === id)) return;
      setFilter('all');
      setQuery('');
      setShowAll(true);
      setOpenId(id);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const row = document.getElementById(id);
          row?.scrollIntoView({ block: 'start' });
          row?.querySelector('button')?.focus({ preventScroll: true });
        })
      );
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);

  const searched = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return benchmarkData.filter(item => `${item.benchmark} ${item.solved.model ?? ''}`.toLowerCase().includes(needle));
  }, [query]);
  const count = (f: Filter) => searched.filter(item => f === 'all' || getStatus(item) === f).length;

  const rows = useMemo(() => {
    const value = (item: Benchmark): string | number =>
      sort.key === 'name' ? item.benchmark.toLowerCase()
      : sort.key === 'release' ? item.release
      : sort.key === 'matched' ? item.solved.date ?? ''
      : elapsedYears(item, now);
    return searched
      .filter(item => filter === 'all' || getStatus(item) === filter)
      .sort((a, b) => {
        // Benchmarks without an h-match date always go last, newest release first.
        if (sort.key === 'matched' && (a.solved.date === null || b.solved.date === null)) {
          if (a.solved.date !== b.solved.date) return a.solved.date === null ? 1 : -1;
          return b.release.localeCompare(a.release);
        }
        const [va, vb] = [value(a), value(b)];
        const order = va < vb ? -1 : va > vb ? 1 : 0;
        return sort.desc ? -order : order;
      });
  }, [searched, filter, sort, now]);

  const visible = showAll ? rows : rows.slice(0, FIRST_ROWS);
  const expand = () => {
    const next = benchmarkId(rows[FIRST_ROWS].benchmark);
    flushSync(() => setShowAll(true));
    // The button is gone now, so focus continues at the first new row.
    document.getElementById(next)?.querySelector('button')?.focus({ preventScroll: true });
  };

  const longest = useMemo(() => Math.max(...benchmarkData.map(item => elapsedYears(item, now))), [now]);

  const header = (key: SortKey, label: string, className: string) => {
    const on = sort.key === key;
    const Arrow = sort.desc ? ArrowDown : ArrowUp;
    return (
      <th scope="col" aria-sort={on ? (sort.desc ? 'descending' : 'ascending') : undefined} className={cn('pr-4 font-medium', className)}>
        <button
          type="button"
          onClick={() => setSort({ key, desc: on ? !sort.desc : key !== 'name' })}
          className={cn('inline-flex min-h-11 items-center gap-1.5 hover:text-ink', on && 'text-ink')}
        >
          {label}
          {on && <Arrow aria-hidden className="h-4 w-4" />}
        </button>
      </th>
    );
  };

  return (
    <div>
      <div className="no-print flex flex-wrap items-center gap-3">
        <div className="relative w-full md:w-80">
          <Search aria-hidden className="pointer-events-none absolute left-4 top-3 h-5 w-5 text-soft" />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search benchmark or model"
            aria-label="Search benchmark or model"
            className="field-input w-full pl-11"
          />
        </div>
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {FILTERS.map(f => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn('btn px-4', filter === f && 'border-ink bg-ink text-bg')}
            >
              {f === 'all' ? 'All' : STATUS_LABELS[f]} <span className="opacity-70">{count(f)}</span>
            </button>
          ))}
        </div>
        <label className="flex w-full items-center gap-3 md:hidden">
          <span className="shrink-0 text-soft">Sort by</span>
          <select
            className="field-input min-w-0 flex-1"
            value={sort.key}
            onChange={event => setSort({ key: event.target.value as SortKey, desc: event.target.value !== 'name' })}
          >
            {Object.entries(SORTS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="sr-only" role="status">{ready ? `Showing ${visible.length} of ${rows.length} benchmarks` : ''}</p>

      <table className="stack mt-6 w-full table-fixed text-left">
        <caption className="sr-only">Benchmarks. Each name is a button that opens its note and sources.</caption>
        <thead className="text-[15px] text-soft">
          <tr className="border-b">
            {header('name', 'Benchmark', 'w-[27%]')}
            {header('time', 'Time to human level', 'w-[27%]')}
            <th scope="col" className="w-[22%] pr-4 font-medium">AI and human score</th>
            {header('release', 'Released', 'w-[12%]')}
            {header('matched', 'H-matched', 'w-[12%]')}
          </tr>
        </thead>
        {visible.map(item => {
          const id = benchmarkId(item.benchmark);
          const status = getStatus(item);
          const years = elapsedYears(item, now);
          const { model, score, contested } = item.solved;
          const isOpen = openId === id;
          return (
            <tbody key={id} id={id} className="scroll-mt-24 border-b">
              <tr className="align-top max-md:py-3">
                <th scope="row" className="pr-4 font-semibold md:py-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${id}-details`}
                    onClick={() => setOpenId(isOpen ? null : id)}
                    className="flex min-h-11 w-full items-center gap-2 text-left md:items-start hover:text-matched md:min-h-0 md:py-0"
                  >
                    <ChevronDown aria-hidden className={cn('h-5 w-5 shrink-0 md:mt-1 text-soft transition-transform', isOpen && 'rotate-180')} />
                    <span>{item.benchmark}</span>
                  </button>
                </th>
                <td className="max-md:pl-7 md:py-3 md:pr-6">
                  <div>
                    {status === 'solved' ? formatDurationLong(years)
                      : status === 'open' ? `Open for ${formatDurationLong(years)}`
                      : 'Not measured lately'}
                    {contested && <span className="text-soft"> (contested)</span>}
                    <div aria-hidden className="mt-1.5 h-1.5">
                      <div className={cn('h-full rounded-r', BAR[status])} style={{ width: `${Math.max(1, (years / longest) * 100)}%` }} />
                    </div>
                  </div>
                </td>
                <td className="max-md:mt-1 max-md:pl-7 md:py-3 md:pr-4">
                  <div>
                    {status === 'solved' && <div>{model ?? 'Model not named'}</div>}
                    <div className="text-soft">
                      {score !== undefined && <span className="text-ink">{formatScore(score, item.human?.unit)}</span>}
                      {score !== undefined && item.human && ' against '}
                      {item.human ? `${formatScore(item.human.score, item.human.unit)} human` : 'No human score recorded'}
                    </div>
                  </div>
                </td>
                <td className="max-md:!hidden md:py-3 md:pr-4">{formatDate(item.release)}</td>
                <td className="max-md:!hidden md:py-3">{item.solved.date ? formatDate(item.solved.date) : 'Not yet'}</td>
              </tr>
              <tr id={`${id}-details`} hidden={!isOpen} className={cn(!isOpen && '!hidden')}>
                <td colSpan={5} className="pl-7">{isOpen && <Details item={item} />}</td>
              </tr>
            </tbody>
          );
        })}
      </table>
      {visible.length < rows.length && (
        <button type="button" className="btn mt-6" onClick={expand}>
          Show all {rows.length} benchmarks
        </button>
      )}
      {rows.length === 0 && (
        <p className="py-12">
          Nothing matches this search.{' '}
          <button type="button" className="link" onClick={() => { setQuery(''); setFilter('all'); }}>
            Show all benchmarks
          </button>
        </p>
      )}
    </div>
  );
}
