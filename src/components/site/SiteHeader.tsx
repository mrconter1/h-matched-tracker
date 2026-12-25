import React from 'react';
import { Github } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

const SECTIONS = [
  { id: 'trend', label: 'Trend' },
  { id: 'benchmarks', label: 'Benchmarks' },
  { id: 'excluded', label: 'Excluded' },
  { id: 'method', label: 'Method' },
];

export function SiteHeader() {
  return (
    <header className="on-field no-print z-40 bg-field text-field-ink md:sticky md:top-0">
      <div className="wrap flex flex-wrap items-center gap-x-8 py-2">
        <a href="#top" className="inline-flex min-h-11 items-center font-display text-xl font-bold tracking-tight">
          h-matched
        </a>
        <nav aria-label="Sections" className="order-last -mx-2 flex w-full md:order-none md:mx-0 md:w-auto">
          {SECTIONS.map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="inline-flex min-h-11 items-center px-2 text-base text-field-soft hover:text-field-ink sm:px-3"
            >
              {section.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center">
          <a
            href="https://github.com/mrconter1/h-matched-tracker"
            aria-label="Source on GitHub"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-field-line"
          >
            <Github aria-hidden className="h-5 w-5" />
          </a>
          <ThemeToggle />
        </div>
      </div>
      <div aria-hidden className="progress h-0.5 bg-field-matched" />
    </header>
  );
}
