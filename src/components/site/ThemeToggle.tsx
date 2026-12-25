"use client"

import { flushSync } from 'react-dom';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { useMounted } from '@/lib/useMounted';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = useMounted() && resolvedTheme === 'dark';

  const toggle = () => {
    const apply = () => flushSync(() => setTheme(isDark ? 'light' : 'dark'));
    // Cross-fade between themes where the browser supports view transitions.
    if ('startViewTransition' in document) document.startViewTransition(apply);
    else apply();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-field-line"
    >
      {/* Both render and CSS picks, so the first paint never shows the wrong icon. */}
      <Sun aria-hidden className="h-5 w-5 dark:hidden" />
      <Moon aria-hidden className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
