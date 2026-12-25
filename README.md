# h-matched Tracker

A website that tracks how long it takes AI to reach human-level performance on a benchmark after the benchmark is released.

Live site: https://h-matched.vercel.app

## What it is

A benchmark becomes "h-matched" when an AI system reaches its published human baseline. The tracker records, for each benchmark, its release date, the human baseline, and the date of the first model known to reach it, then charts how that gap has changed over time. If the gap keeps shrinking toward zero, it gets hard to build any benchmark where humans still beat AI.

The site shows solved benchmarks, ones still open, and ones excluded from the tracker (for example because the "human baseline" turned out to be a model score). Two rules from the site:

- The h-match date is the release date of the first model known to reach the human baseline, not the date someone published the score. It is an upper bound and can move earlier as older models are tested.
- A human baseline must be a published number measured on humans, on the same metric and split that models are scored on.

## Eval harness

Some benchmarks are marked "unreported": no frontier score has been published for them in a long time. The `eval/` folder is a Python harness that runs current models on six of them (BoolQ, PIQA, WinoGrande, SocialIQA, RACE, DROP) zero-shot, through OpenRouter or the Anthropic API. Results files are committed under `eval/results/` so every measured number on the site can be reproduced. See [eval/README.md](eval/README.md) for method, commands and findings.

## Run the site locally

Requires Node.js.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Layout

| Path | What |
|---|---|
| `src/data/benchmarks.ts` | the benchmark data: release dates, human baselines, h-match dates and sources |
| `src/data/rejected.ts` | benchmarks left out, with the reason |
| `src/app/`, `src/components/` | the Next.js page, charts and tables |
| `src/lib/` | statistics and chart helpers |
| `eval/` | the eval harness and its results |

## Built with

Next.js 15, React, TypeScript, and Tailwind CSS. The charts are plain SVG components with no chart library.

## Contact

Suggestions and corrections: [open an issue](https://github.com/mrconter1/h-matched-tracker/issues), or see [lindahl.works](https://lindahl.works).
