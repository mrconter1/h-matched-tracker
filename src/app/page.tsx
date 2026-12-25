import React from 'react';
import { benchmarkData } from '@/data/benchmarks';
import { rejectedBenchmarks } from '@/data/rejected';
import { ABOUT_SECTIONS, SITE_TITLE, SITE_URL } from '@/data/siteCopy';
import { calculateGlobalStats, formatDate } from '@/lib/benchmarkStats';
import { formatDurationLong } from '@/lib/timeline';
import { SiteHeader } from '@/components/site/SiteHeader';
import { Hero } from '@/components/site/Hero';
import { Section } from '@/components/site/Section';
import { SurvivalChart } from '@/components/charts/SurvivalChart';
import { TimeToSolveChart } from '@/components/charts/TimeToSolveChart';
import { Explorer } from '@/components/Explorer';
import { Excluded } from '@/components/Excluded';
import { MarkdownExport } from '@/components/MarkdownExport';

/**
 * Open benchmarks are counted up to today, so the page is rebuilt once a day.
 * The server decides what "today" is and hands it to every chart, which keeps
 * the server and browser renders identical.
 */
export const revalidate = 86400;

export default function Home() {
  const now = new Date();
  const nowIso = now.toISOString();
  const stats = calculateGlobalStats(benchmarkData, now);
  const modelScores = rejectedBenchmarks.filter(item => item.reason === 'model-score').length;

  const percent = (share: number) => `${Math.round(share * 100)}%`;

  const figures = [
    {
      value: stats.survivalMedianYears === null ? 'Not reached' : formatDurationLong(stats.survivalMedianYears),
      label: 'Median over all benchmarks',
      note: `This is the figure to quote. It counts the ones that are still open.${
        stats.survivalMedianRange === null
          ? ''
          : ` The likely range is ${stats.survivalMedianRange.map(years => years.toFixed(1)).join(' to ')} years.`
      }`,
    },
    {
      value: formatDurationLong(stats.medianTimeToSolveYears),
      label: 'Median of the h-matched only',
      note: 'This is too low, because it leaves out everything AI has not reached yet.',
    },
    {
      value: formatDurationLong(stats.avgTimeToSolveYears),
      label: 'Mean of the h-matched only',
      note: 'This is too low for the same reason.',
    },
    {
      value: stats.avgTimeToSolveLast3Years === null ? 'None yet' : formatDurationLong(stats.avgTimeToSolveLast3Years),
      label: 'Mean for the last three years',
      note: 'This is quoted most often and is the least reliable, since most slow ones are still missing.',
    },
    {
      value: `${percent(stats.solvedWithin1yFraction)}, ${percent(stats.solvedWithin2yFraction)}, ${percent(stats.solvedWithin3yFraction)}`,
      label: 'Matched within one, two and three years',
      note: 'These are shares of the h-matched benchmarks only.',
    },
    {
      value: formatDurationLong(stats.maxTimeToSolveYears),
      label: 'Longest time taken',
      note: `${
        stats.minTimeToSolveYears < 0
          ? 'Some were matched on release, by a model that already existed.'
          : `The shortest was ${formatDurationLong(stats.minTimeToSolveYears)}.`
      }${
        stats.longestOpenYears === null ? '' : ` The oldest one still open has waited ${formatDurationLong(stats.longestOpenYears)}.`
      }`,
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: SITE_TITLE,
    description: 'Release dates, human baselines and h-match dates for AI benchmarks with a measured human baseline.',
    url: SITE_URL,
    creator: { '@type': 'Person', name: 'Rasmus Lindahl', url: 'https://lindahl.works' },
  };

  return (
    <div id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#main" className="sr-only z-50 rounded bg-bg px-4 py-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero data={benchmarkData} stats={stats} nowIso={nowIso} />

        <Section
          id="trend"
          title="How long each generation of benchmarks lasts"
          intro={
            <p>
              Each curve shows how many benchmarks from one release period had still not been matched at a given age. A
              curve that drops faster means AI caught up sooner.
            </p>
          }
        >
          <SurvivalChart data={benchmarkData} nowIso={nowIso} />
          <p className="mt-5 max-w-[72ch] text-soft">
            This is a Kaplan-Meier estimate. Open benchmarks count up to today, and unmeasured ones up to their last
            published score, so each curve stops where the evidence stops.
          </p>
        </Section>

        <Section
          id="intervals"
          title="Release year against years to human level"
          tinted
          intro={<p>
              Only h-matched benchmarks can appear here. Hollow circles are contested h-matches. Points below zero were
              matched by a model that is older than the benchmark.
            </p>}
        >
          <div className="rounded-lg bg-bg p-3 sm:p-6">
            <TimeToSolveChart data={benchmarkData} nowIso={nowIso} />
          </div>
          <p className="mt-5 max-w-[72ch] text-soft">
            The dashed line is a simple least-squares fit through these points. Do not read it as the trend: it cannot
            see the benchmarks that are still open, so recent years look faster than they are.
          </p>
        </Section>

        <Section id="stats" title="Which number to quote">
          <dl className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {figures.map(figure => (
              <div key={figure.label} className="flex flex-col border-t py-6">
                <dt className="font-medium">{figure.label}</dt>
                <dd className="order-first mb-1 font-display text-[26px] font-bold leading-tight">{figure.value}</dd>
                <dd className="mt-1 text-soft">{figure.note}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          id="benchmarks"
          title="All benchmarks"
          tinted
          intro={<p>Open a row to read how the date was decided and where the numbers come from.</p>}
        >
          <Explorer nowIso={nowIso} />
        </Section>

        <Section
          id="excluded"
          title="Benchmarks we left out, and why"
          intro={
            <p>
              A benchmark needs a human score measured on the same metric and split as the models. These did not have
              one. In {modelScores} cases the number passed around as the human baseline is a model&apos;s own score, and
              one of those was on this page until it was checked.
            </p>
          }
        >
          <Excluded />
        </Section>

        <Section id="method" title="How the tracker works" tinted>
          <div className="gap-x-14 md:columns-2">
            {ABOUT_SECTIONS.map(section => (
              <div key={section.heading} className="mb-8 break-inside-avoid">
                <h3 className="text-xl font-semibold">{section.heading}</h3>
                <p className="mt-1.5 text-soft">{section.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="data" title="Take the data, or correct it">
          <div className="grid gap-10 md:grid-cols-2">
            <MarkdownExport nowIso={nowIso} />
            <div>
              <h3 className="text-xl font-semibold">Send a correction</h3>
              <p className="mt-1.5 text-soft">
                If a benchmark is missing, a newer score exists or a human baseline is mislabelled, open an issue with a
                source and it will be fixed.
              </p>
              <p className="mt-4 flex flex-wrap gap-3">
                <a className="btn" href="https://github.com/mrconter1/h-matched-tracker/issues">Open an issue</a>
                <a className="btn" href="mailto:rasmus.lindahl1996@gmail.com">Email</a>
              </p>
            </div>
          </div>
        </Section>
      </main>
      <footer className="on-field bg-field text-field-soft">
        <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 py-8">
          <p>Open benchmarks are counted up to {formatDate(nowIso)}.</p>
          <p>
            Compiled by{' '}
            <a href="https://lindahl.works" className="text-field-ink underline underline-offset-4">Rasmus Lindahl</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
