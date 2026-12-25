"use client"

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { benchmarkData } from '@/data/benchmarks';
import { calculateGlobalStats } from '@/lib/benchmarkStats';
import { buildBenchmarksMarkdown } from '@/lib/markdown';

type CopyState = 'idle' | 'copied' | 'error';

/** Clipboard fallback for browsers (or insecure origins) without the async API. */
const legacyCopy = (text: string) => {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    if (!document.execCommand('copy')) {
      throw new Error('copy command rejected');
    }
  } finally {
    textarea.remove();
  }
};

export function MarkdownExport({ nowIso, fileName = 'h-matched-tracker.md' }: { nowIso: string; fileName?: string }) {
  // Built only when a button is pressed.
  const getMarkdown = () => {
    const now = new Date(nowIso);
    return buildBenchmarksMarkdown(benchmarkData, calculateGlobalStats(benchmarkData, now), now);
  };
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const resetTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
  }, []);

  const flash = (state: CopyState) => {
    setCopyState(state);
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopyState('idle'), 2000);
  };

  const handleCopy = async () => {
    const markdown = getMarkdown();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown);
      } else {
        legacyCopy(markdown);
      }
      flash('copied');
    } catch {
      try {
        legacyCopy(markdown);
        flash('copied');
      } catch {
        flash('error');
      }
    }
  };

  const handleDownload = () => {
    const blob = new Blob([getMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const CopyIcon = copyState === 'copied' ? Check : copyState === 'error' ? X : Copy;
  return (
    <div>
      <h3 className="text-xl font-semibold">Export everything</h3>
      <p className="mt-1.5 text-soft">
        You get one Markdown document with the statistics, both benchmark lists, and every note with its references.
      </p>
      <p className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={handleCopy} className="btn">
          <CopyIcon aria-hidden className="h-4 w-4" />
          <span aria-live="polite">
            {copyState === 'copied' ? 'Copied' : copyState === 'error' ? 'Copy failed' : 'Copy as Markdown'}
          </span>
        </button>
        <button type="button" onClick={handleDownload} className="btn">
          <Download aria-hidden className="h-4 w-4" /> Download file
        </button>
      </p>
    </div>
  );
}
