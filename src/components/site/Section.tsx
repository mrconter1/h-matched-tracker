import React from 'react';
import { cn } from '@/lib/utils';

type SectionProps = {
  id: string;
  title: string;
  intro?: React.ReactNode;
  /** Sets the section on a tinted band. */
  tinted?: boolean;
  children: React.ReactNode;
};

export function Section({ id, title, intro, tinted, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('py-14 md:py-20', tinted && 'bg-panel')}>
      <div className="wrap">
        <h2 id={`${id}-title`} className="max-w-3xl text-3xl font-bold leading-tight tracking-tight md:text-[40px]">
          {title}
        </h2>
        {intro && <div className="mt-3 max-w-2xl text-soft">{intro}</div>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
