import React from 'react';
import { REJECTION_LABELS, REJECTION_ORDER, rejectedBenchmarks } from '@/data/rejected';

const capitalise = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Rejected benchmarks grouped by what their "human baseline" really was. */
export function Excluded() {
  return (
    <div className="border-t">
      {REJECTION_ORDER.map(reason => {
        const items = rejectedBenchmarks.filter(item => item.reason === reason);
        if (items.length === 0) return null;
        return (
          <div key={reason} className="grid gap-x-10 gap-y-4 border-b py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
            <h3 className="text-xl font-semibold leading-snug">{capitalise(REJECTION_LABELS[reason])}</h3>
            <dl className="space-y-5">
              {items.map(item => (
                <div key={item.benchmark}>
                  <dt>
                    <span className="font-semibold">{item.benchmark}</span>
                    {item.quoted && <span className="text-soft">, quoted as {item.quoted}</span>}
                  </dt>
                  <dd className="max-w-[72ch] text-soft">
                    {item.detail}{' '}
                    {item.sourceUrl && (
                      <a href={item.sourceUrl} className="link">
                        Source<span className="sr-only"> for {item.benchmark}</span>
                      </a>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
    </div>
  );
}
