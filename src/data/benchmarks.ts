/**
 * Who the humans in the baseline were. "Human-level" means very different
 * things across benchmarks, so keep it explicit:
 *   crowd         - crowdworkers / annotators without domain expertise
 *   expert        - domain experts (PhDs, engineers, IMO medalists)
 *   collective    - union of what several people or teams solved, no single
 *                   human reached the number
 *   small-sample  - a small group, usually fewer than 20 participants
 *   single        - one person
 *   unspecified   - the paper or note does not say
 */
export type BaselineType = 'crowd' | 'expert' | 'collective' | 'small-sample' | 'single' | 'unspecified';

export type HumanBaseline = {
  /** Same unit as the model score: percent unless `unit` says otherwise. */
  score: number;
  unit?: 'F1' | 'points';
  baselineType: BaselineType;
  /** Participants, when the source says. */
  n?: number;
};

export type BenchmarkSolved = {
  date: string | null;
  /** The system credited with the h-match, when the source names one. */
  model?: string;
  /** Its score, in the same unit as human.score. */
  score?: number;
  /** Anything that qualifies the score: shot count, tools, compute setting. */
  conditions?: string;
  /** True when the h-match is disputed or the bar was unusually lenient. */
  contested?: boolean;
  source?: {
    text: string;
    references: {
      url: string;
    }[];
  };
};

/**
 * solved:     AI has reached the human baseline.
 * open:       still below the human baseline and labs still report scores on it.
 * unreported: no lab has published a frontier-model score for roughly two
 *             years. Its true status is unknown - it is not evidence that the
 *             benchmark is hard, only that nobody has measured it lately.
 */
export type BenchmarkStatus = 'solved' | 'open' | 'unreported';

export type Benchmark = {
  benchmark: string;
  release: string;
  solved: BenchmarkSolved;
  url?: string;
  paperUrl?: string;
  human?: HumanBaseline;
  /** Only needed for 'unreported'; solved/open are derived from solved.date. */
  status?: BenchmarkStatus;
  /** ISO date of the newest published frontier-model score, when known. */
  lastReported?: string;
};

export const getStatus = (item: Benchmark): BenchmarkStatus => {
  if (item.solved.date !== null) return 'solved';
  return item.status ?? 'open';
};

export const BASELINE_LABELS: Record<BaselineType, string> = {
  crowd: 'crowd',
  expert: 'expert',
  collective: 'collective',
  'small-sample': 'small sample',
  single: 'single person',
  unspecified: 'unspecified',
};

/** Scores are percentages unless the baseline says F1 or points. */
export const formatScore = (score: number, unit?: HumanBaseline['unit']) => {
  if (unit === 'F1') return `${score} F1`;
  if (unit === 'points') return `${score} pts`;
  return `${score}%`;
};

/**
 * Years between a benchmark's release and the date it became h-matched.
 * Returns Infinity while a benchmark is still unsolved.
 */
export const calculateTimeToSolve = (releaseDate: string, solved: BenchmarkSolved): number => {
  if (solved.date === null) {
    return Infinity;
  }
  const release = new Date(releaseDate);
  const solvedDate = new Date(solved.date);
  const diffTime = solvedDate.getTime() - release.getTime();
  const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
  return Number(diffYears.toFixed(2));
};

export const benchmarkData: Benchmark[] = [
  {
    benchmark: "ImageNet Challenge",
    release: "2010-05-03",
    human: { score: 94.9, baselineType: "single", n: 1 },
    solved: {
      date: "2015-02-06",
      model: "PReLU-nets, multi-model (He et al., Microsoft)",
      score: 95.06,
      conditions: "top-5, multi-model, full 100k test set",
      source: {
        text: "Systems name the main object in a photo out of 1,000 categories. The human score is 94.9% (1,500 images of the ILSVRC2012-14 classification test set, annotator A1, 5.1% top-5 error).<sup>[1]</sup> The first system we found that reached it is PReLU-nets, multi-model (He et al., Microsoft), with 95.06% (top-5, multi-model, full 100k test set).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1409.0575" },
          { url: "https://arxiv.org/abs/1502.01852" },
          { url: "https://web.archive.org/web/2019/http://image-net.org/challenges/LSVRC/2010/" }
        ]
      }
    },
    url: "https://www.image-net.org/",
    paperUrl: "https://arxiv.org/pdf/1409.0575"
  },
  {
    benchmark: "WinoGrad",
    status: "unreported",
    lastReported: "2019-11-21",
    release: "2011-03-21",
    human: { score: 96.5, baselineType: "crowd" },
    solved: {
      date: null,
      source: {
        text: "Each question asks what a pronoun refers to, which takes common sense. The human score is 96.5% (full WSC273, majority vote).<sup>[1]</sup> The best score we found is 90.1%, by RoBERTa fine-tuned on WinoGrande.<sup>[2]</sup> The often quoted 92.1% covers only part of the questions. No system above either figure was found, and the test is rarely used today.",
        references: [
          { url: "https://arxiv.org/abs/1907.10641v2" },
          { url: "https://arxiv.org/abs/1907.10641" },
          { url: "https://web.archive.org/web/2012/https://aaai.org/Symposia/Spring/sss11.php" }
        ]
      }
    },
    url: "https://cs.nyu.edu/faculty/davise/papers/WinogradSchemas/WS.html",
    paperUrl: "https://cs.nyu.edu/faculty/davise/papers/WSKR2012.pdf"
  },
  {
    benchmark: "SQuAD 1.1",
    release: "2016-06-16",
    human: { score: 91.22, unit: "F1", baselineType: "crowd" },
    solved: {
      date: "2018-09-26",
      model: "nlnet ensemble (Microsoft Research Asia)",
      score: 91.677,
      conditions: "F1, test, official leaderboard",
      source: {
        text: "Questions are answered by marking a passage of a Wikipedia article. The human score is 91.22 F1 (v1.1 test).<sup>[1]</sup> The first system we found that reached it is nlnet ensemble (Microsoft Research Asia), with 91.677 F1 (f1, test, official leaderboard).<sup>[2]</sup> An entry from 9 September 2018 stopped just short, at 91.2 F1.",
        references: [
          { url: "https://arxiv.org/abs/1806.03822" },
          { url: "https://rajpurkar.github.io/SQuAD-explorer/" },
          { url: "https://arxiv.org/abs/1606.05250" }
        ]
      }
    },
    url: "https://rajpurkar.github.io/SQuAD-explorer/explore/1.1/dev/",
    paperUrl: "https://arxiv.org/pdf/1606.05250"
  },
  {
    benchmark: "TriviaQA",
    release: "2017-05-09",
    human: { score: 79.7, baselineType: "single", n: 1 },
    solved: {
      date: "2020-07-02",
      model: "Fusion-in-Decoder large (Facebook AI)",
      score: 80.1,
      conditions: "exact match, hidden test set, fine-tuned, retrieves its own passages",
      contested: true,
      source: {
        text: "Trivia questions are answered from documents. The human score is 79.7% (Wikipedia domain, 986 dev and test questions).<sup>[1]</sup> The first system we found that reached it is Fusion-in-Decoder large (Facebook AI), with 80.1% (exact match, hidden test set, fine-tuned, retrieves its own passages).<sup>[2]</sup> The human answered 986 sampled questions from supplied evidence; the system retrieves its own evidence and is scored on the full hidden set.",
        references: [
          { url: "https://arxiv.org/abs/1705.03551" },
          { url: "https://arxiv.org/abs/2007.01282" }
        ]
      }
    },
    url: "https://nlp.cs.washington.edu/triviaqa/",
    paperUrl: "https://arxiv.org/pdf/1705.03551"
  },
  {
    benchmark: "SQuAD 2.0",
    release: "2018-06-11",
    human: { score: 89.45, unit: "F1", baselineType: "crowd" },
    solved: {
      date: "2019-03-20",
      model: "BERT + DAE + AoA ensemble (HIT and iFLYTEK)",
      score: 89.474,
      conditions: "F1, test, official leaderboard",
      source: {
        text: "This is SQuAD with added questions that cannot be answered. The human score is 89.45 F1 (test).<sup>[1]</sup> The first system we found that reached it is BERT + DAE + AoA ensemble (HIT and iFLYTEK), with 89.474 F1 (f1, test, official leaderboard).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1806.03822" },
          { url: "https://rajpurkar.github.io/SQuAD-explorer/" }
        ]
      }
    },
    url: "https://rajpurkar.github.io/SQuAD-explorer/explore/v2.0/dev/",
    paperUrl: "https://arxiv.org/pdf/1806.03822"
  },
  {
    benchmark: "CommonsenseQA",
    release: "2018-11-02",
    human: { score: 88.9, baselineType: "crowd" },
    solved: {
      date: "2021-12-06",
      model: "KEAR (Microsoft)",
      score: 89.4,
      conditions: "test, ensemble",
      source: {
        text: "Multiple-choice questions test everyday common sense. The human score is 88.9% (100 random questions, majority vote of five workers each).<sup>[1]</sup> The first system we found that reached it is KEAR (Microsoft), with 89.4% (test, ensemble).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1811.00937" },
          { url: "https://arxiv.org/abs/2112.03254" }
        ]
      }
    },
    url: "https://github.com/jonathanherzig/commonsenseqa",
    paperUrl: "https://aclanthology.org/N19-1421.pdf"
  },
  {
    benchmark: "GLUE",
    release: "2018-04-20",
    human: { score: 87.1, unit: "points", baselineType: "crowd" },
    solved: {
      date: "2019-06-06",
      model: "MT-DNN ensemble (Microsoft)",
      score: 87.6,
      conditions: "overall test score, leaderboard",
      source: {
        text: "Nine language understanding tasks are averaged into one score. The human score is 87.1 points (up to 500 test examples per task).<sup>[1]</sup> The first system we found that reached it is MT-DNN ensemble (Microsoft), with 87.6 points (overall test score, leaderboard).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1905.10425" },
          { url: "https://learn.microsoft.com/en-us/archive/blogs/stevengu/microsoft-achieves-human-performance-estimate-on-glue-benchmark" },
          { url: "https://arxiv.org/abs/1804.07461" }
        ]
      }
    },
    url: "https://gluebenchmark.com/",
    paperUrl: "https://openreview.net/pdf?id=rJ4km2R5t7"
  },
  {
    benchmark: "VQA v2",
    release: "2016-12-02",
    human: { score: 80.83, baselineType: "crowd" },
    solved: {
      date: "2021-11-17",
      model: "AliceMind-MMU (Alibaba)",
      score: 81.26,
      conditions: "VQA v2 test-std",
      source: {
        text: "Systems answer free-form questions about photos. The human score is 80.83% (VQA v2 test-std).<sup>[1]</sup> The first system we found that reached it is AliceMind-MMU (Alibaba), with 81.26% (VQA v2 test-std).<sup>[1]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2111.08896" },
          { url: "https://arxiv.org/abs/1612.00837" }
        ]
      }
    },
    url: "https://visualqa.org/",
    paperUrl: "https://arxiv.org/pdf/1505.00468"
  },
  {
    benchmark: "HellaSwag",
    release: "2019-05-19",
    human: { score: 95.6, baselineType: "crowd" },
    solved: {
      date: "2022-10-12",
      model: "CompassMTL (ensemble)",
      score: 95.94,
      conditions: "official leaderboard test, fine-tuned",
      source: {
        text: "Systems pick the most sensible ending to a short text. The human score is 95.6% (overall test).<sup>[1]</sup> The first system we found that reached it is CompassMTL (ensemble), with 95.94% (official leaderboard test, fine-tuned).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1905.07830" },
          { url: "https://arxiv.org/abs/2210.06277" }
        ]
      }
    },
    url: "https://rowanzellers.com/hellaswag/",
    paperUrl: "https://arxiv.org/pdf/1905.07830"
  },
  {
    benchmark: "ARC-AGI-1",
    release: "2019-11-05",
    human: { score: 60.2, baselineType: "crowd" },
    solved: {
      date: "2024-11-11",
      model: "Test-time training + BARC ensemble (Akyurek et al., MIT)",
      score: 61.9,
      conditions: "public evaluation set, two attempts, ensemble, self-reported",
      contested: true,
      source: {
        text: "Each puzzle hides a rule that has to be worked out from a few coloured grids. The human score is 60.2% (public evaluation set, 400 tasks, two attempts, 64.2 with three attempts).<sup>[1]</sup> The first system we found that reached it is Test-time training + BARC ensemble (Akyurek et al., MIT), with 61.9% (public evaluation set, two attempts, ensemble, self-reported).<sup>[2]</sup> 60.2 is a crowd average with an uncertainty range of 52.4-65.4, and ARC Prize uses 85 as its (unmeasured) human-level target. Against three-attempt 64.2 or 85 the first is o3 preview, 2024-12-20 (91.5 public high compute, 82.8 low; 87.5 semi-private).",
        references: [
          { url: "https://arxiv.org/abs/2409.01374" },
          { url: "https://arxiv.org/abs/2411.07279" },
          { url: "https://arxiv.org/abs/1911.01547" }
        ]
      }
    },
    url: "https://arcprize.org/arc",
    paperUrl: "https://arxiv.org/abs/1911.01547"
  },
  {
    benchmark: "SuperGLUE",
    release: "2019-05-02",
    human: { score: 89.8, unit: "points", baselineType: "crowd" },
    solved: {
      date: "2020-12-29",
      model: "DeBERTa 1.5B (Microsoft)",
      score: 89.9,
      conditions: "overall test score, single model",
      source: {
        text: "This is a harder follow-up to GLUE with eight language tasks. The human score is 89.8 points (test, sampled per task).<sup>[1]</sup> The first system we found that reached it is DeBERTa 1.5B (Microsoft), with 89.9 points (overall test score, single model).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1905.00537" },
          { url: "https://arxiv.org/abs/2006.03654v2" }
        ]
      }
    },
    url: "https://super.gluebenchmark.com/",
    paperUrl: "https://arxiv.org/pdf/1905.00537"
  },
  {
    benchmark: "MATH",
    release: "2021-03-05",
    human: { score: 90, baselineType: "single", n: 1 },
    solved: {
      date: "2024-05-17",
      model: "Gemini 1.5 Pro Math-Specialized (Google)",
      score: 91.1,
      conditions: "256 samples with reward-model selection, no tools; 80.6 with one sample",
      contested: true,
      source: {
        text: "These are competition maths problems at high school level. The human score is 90% (20 random test problems, 18 correct).<sup>[1]</sup> The first system we found that reached it is Gemini 1.5 Pro Math-Specialized (Google), with 91.1% (256 samples with reward-model selection, no tools; 80.6 with one sample).<sup>[2]</sup> Internal research model never released, and needs 256 samples. If only released systems count: o1, 94.8, 2024-09-12. The baseline is 20 problems. If only released models count, the first is OpenAI's o1 on 12 September 2024.",
        references: [
          { url: "https://arxiv.org/abs/2103.03874" },
          { url: "https://arxiv.org/abs/2403.05530v3" }
        ]
      }
    },
    url: "https://github.com/hendrycks/math/",
    paperUrl: "https://arxiv.org/pdf/2103.03874v2"
  },
  {
    benchmark: "FrontierMath (Tier 1–3)",
    release: "2024-11-07",
    human: { score: 35, baselineType: "collective", n: 40 },
    solved: {
      date: "2025-11-18",
      model: "Gemini 3 Pro (Google)",
      score: 38,
      conditions: "Epoch evaluation, Python tool, 290 private problems",
      contested: true,
      source: {
        text: "These are unpublished research-level maths problems. The human score is 35% (23-problem subset, solved by at least one of eight teams).<sup>[1]</sup> The first system we found that reached it is Gemini 3 Pro (Google), with 38% (epoch evaluation, Python tool, 290 private problems).<sup>[2]</sup> The human figure is pooled over eight teams on 23 problems, not the full set. Average team was 19 (range 13-26); Epoch's reweighting gives about 30 and 52.",
        references: [
          { url: "https://epoch.ai/gradient-updates/is-ai-already-superhuman-on-frontiermath" },
          { url: "https://epoch.ai/benchmarks/frontiermath-tiers-1-3-v1" },
          { url: "https://arxiv.org/abs/2411.04872" }
        ]
      }
    },
    url: "https://epoch.ai/frontiermath",
    paperUrl: "https://pi.math.cornell.edu/~levine/frontiermath.pdf"
  },
  {
    benchmark: "GSM8K",
    release: "2021-10-27",
    human: { score: 60, baselineType: "small-sample" },
    solved: {
      date: "2022-04-06",
      model: "PaLM 540B with self-consistency (Google)",
      score: 74.4,
      conditions: "test, multiple sampled answers with majority vote",
      source: {
        text: "These are maths word problems at primary school level. The human score is 60% (a test drawn from the dataset, children aged 9-12; size not stated).<sup>[1]</sup> The first system we found that reached it is PaLM 540B with self-consistency (Google), with 74.4% (test, multiple sampled answers with majority vote).<sup>[2]</sup>",
        references: [
          { url: "https://openai.com/index/solving-math-word-problems/" },
          { url: "https://arxiv.org/abs/2203.11171v2" },
          { url: "https://arxiv.org/abs/2110.14168" }
        ]
      }
    },
    url: "https://github.com/openai/grade-school-math",
    paperUrl: "https://arxiv.org/pdf/2110.14168"
  },
  {
    benchmark: "ScienceQA",
    release: "2022-09-20",
    human: { score: 88.4, baselineType: "crowd" },
    solved: {
      date: "2023-02-02",
      model: "Multimodal-CoT Large (Amazon)",
      score: 91.68,
      conditions: "full test set, fine-tuned",
      source: {
        text: "These are school science questions, many of them with pictures. The human score is 88.4% (full test set).<sup>[1]</sup> The first system we found that reached it is Multimodal-CoT Large (Amazon), with 91.68% (full test set, fine-tuned).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2209.09513" },
          { url: "https://arxiv.org/abs/2302.00923" }
        ]
      }
    },
    url: "https://scienceqa.github.io/",
    paperUrl: "https://lupantech.github.io/papers/neurips22_scienceqa.pdf"
  },
  {
    benchmark: "BIG-Bench-Hard",
    release: "2022-10-17",
    human: { score: 67.7, baselineType: "unspecified" },
    solved: {
      date: "2022-03-15",
      model: "Codex code-davinci-002 (OpenAI)",
      score: 73.9,
      conditions: "few-shot chain-of-thought, average over 23 tasks",
      contested: true,
      source: {
        text: "These are 23 tasks chosen because earlier models scored below the average person. The human score is 67.7% (average rater over all 23 tasks).<sup>[1]</sup> The first system we found that reached it is Codex code-davinci-002 (OpenAI), with 73.9% (few-shot chain-of-thought, average over 23 tasks).<sup>[1]</sup> Which baseline to use is a choice: 67.7 is the average rater, 94.4 the best rater per task. No system reaching 94.4 was found. text-davinci-002, released together, also passes (68.4). The model is older than the benchmark, so the interval is negative.",
        references: [
          { url: "https://arxiv.org/abs/2210.09261" }
        ]
      }
    },
    url: "https://github.com/suzgunmirac/BIG-Bench-Hard",
    paperUrl: "https://arxiv.org/pdf/2210.09261"
  },
  {
    benchmark: "GPQA",
    release: "2023-11-20",
    human: { score: 69.7, baselineType: "expert" },
    solved: {
      date: "2024-09-12",
      model: "o1-preview (OpenAI)",
      score: 78.3,
      conditions: "Diamond, consensus of 64 samples (73.3 single attempt)",
      source: {
        text: "These are science questions written by experts to be hard to look up. The human score is 69.7% (Diamond, 198 questions, OpenAI-recruited PhDs).<sup>[1]</sup> The first system we found that reached it is o1-preview (OpenAI), with 78.3% (diamond, consensus of 64 samples, 73.3 single attempt).<sup>[2]</sup> The human figure comes from OpenAI. The paper's own expert figure is 81.3%, which it says is skewed by selection.",
        references: [
          { url: "https://epoch.ai/benchmarks/gpqa-diamond" },
          { url: "https://openai.com/index/learning-to-reason-with-llms/" },
          { url: "https://arxiv.org/abs/2311.12022" }
        ]
      }
    },
    url: "https://github.com/idavidrein/gpqa",
    paperUrl: "https://arxiv.org/pdf/2311.12022"
  },
  {
    benchmark: "PubMedQA",
    release: "2019-09-13",
    human: { score: 78, baselineType: "single", n: 1 },
    solved: {
      date: "2022-09-24",
      model: "BioGPT (Microsoft)",
      score: 78.2,
      conditions: "test, fine-tuned",
      source: {
        text: "Biomedical research questions are answered with yes, no or maybe. The human score is 78% (reasoning-required setting, test).<sup>[1]</sup> The first system we found that reached it is BioGPT (Microsoft), with 78.2% (test, fine-tuned).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1909.06146" },
          { url: "https://doi.org/10.1093/bib/bbac409" }
        ]
      }
    },
    url: "https://pubmedqa.github.io/",
    paperUrl: "https://aclanthology.org/D19-1259.pdf"
  },
  {
    benchmark: "MathVista",
    release: "2023-10-03",
    human: { score: 60.3, baselineType: "crowd" },
    solved: {
      date: "2024-05-13",
      model: "GPT-4o (OpenAI)",
      score: 63.8,
      conditions: "testmini",
      source: {
        text: "These are maths problems that depend on reading a picture. The human score is 60.3% (testmini, 1,000 problems).<sup>[1]</sup> The first system we found that reached it is GPT-4o (OpenAI), with 63.8% (testmini).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2310.02255" },
          { url: "https://github.com/lupantech/MathVista" }
        ]
      }
    },
    url: "https://mathvista.github.io/",
    paperUrl: "https://arxiv.org/pdf/2310.02255"
  },
  {
    benchmark: "CharXiv-R",
    release: "2024-06-26",
    human: { score: 80.5, baselineType: "unspecified" },
    solved: {
      date: "2025-08-07",
      model: "GPT-5 with thinking (OpenAI)",
      score: 81.1,
      conditions: "high reasoning effort",
      source: {
        text: "Systems reason about charts taken from scientific papers. The human score is 80.5% (reasoning questions, validation set, in-house participants).<sup>[1]</sup> The first system we found that reached it is GPT-5 with thinking (OpenAI), with 81.1% (high reasoning effort).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2406.18521" },
          { url: "https://openai.com/index/introducing-gpt-5/" }
        ]
      }
    },
    url: "https://princeton-nlp.github.io/CharXiv/",
    paperUrl: "https://arxiv.org/abs/2406.18521"
  },
  {
    benchmark: "LongBench v2",
    release: "2024-12-19",
    human: { score: 53.7, baselineType: "expert", n: 24 },
    solved: {
      date: "2024-09-12",
      model: "o1-preview (OpenAI)",
      score: 57.7,
      conditions: "chain-of-thought setting",
      source: {
        text: "These are questions about very long documents. The human score is 53.7% (full 503 questions, 15-minute limit).<sup>[1]</sup> The first system we found that reached it is o1-preview (OpenAI), with 57.7% (chain-of-thought setting).<sup>[1]</sup> The model is older than the benchmark, so the interval is negative. People had 15 minutes per question.",
        references: [
          { url: "https://arxiv.org/abs/2412.15204" }
        ]
      }
    },
    url: "https://longbench2.github.io/",
    paperUrl: "https://arxiv.org/pdf/2412.15204"
  },
  {
    benchmark: "EgoSchema",
    release: "2023-08-17",
    human: { score: 76, baselineType: "small-sample", n: 10 },
    solved: {
      date: "2024-08-29",
      model: "Qwen2-VL-72B (Alibaba)",
      score: 77.9,
      conditions: "full test set",
      source: {
        text: "These are questions about long first-person videos. The human score is 76% (unconstrained setting).<sup>[1]</sup> The first system we found that reached it is Qwen2-VL-72B (Alibaba), with 77.9% (full test set).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2308.09126" },
          { url: "https://arxiv.org/abs/2409.12191" }
        ]
      }
    },
    url: "https://egoschema.github.io/",
    paperUrl: "https://arxiv.org/pdf/2308.09126"
  },
  {
    benchmark: "BoolQ",
    release: "2019-05-24",
    human: { score: 90, baselineType: "small-sample" },
    solved: {
      date: "2019-10-23",
      model: "T5-11B (Google)",
      score: 91,
      conditions: "SuperGLUE test set, fine-tuned",
      source: {
        text: "Yes or no questions are answered from a passage. The human score is 90% (110 random examples, split not stated).<sup>[1]</sup> The first system we found that reached it is T5-11B (Google), with 91% (superGLUE test set, fine-tuned).<sup>[2]</sup> SuperGLUE lists a human score of 89.0% for the same task, which was passed at the same time.",
        references: [
          { url: "https://arxiv.org/abs/1905.10044" },
          { url: "https://arxiv.org/abs/1910.10683v1" }
        ]
      }
    },
    url: "https://github.com/google-research-datasets/boolean-questions",
    paperUrl: "https://arxiv.org/pdf/1905.10044"
  },
  {
    benchmark: "TextVQA",
    release: "2019-04-18",
    human: { score: 85.01, baselineType: "crowd" },
    solved: {
      date: "2024-08-29",
      model: "Qwen2-VL-72B (Alibaba)",
      score: 85.5,
      conditions: "validation",
      source: {
        text: "Systems answer questions that need text in a photo to be read. The human score is 85.01% (validation, 86.79 on test).<sup>[1]</sup> The first system we found that reached it is Qwen2-VL-72B (Alibaba), with 85.5% (validation).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1904.08920" },
          { url: "https://arxiv.org/abs/2409.12191" }
        ]
      }
    },
    url: "https://textvqa.org/",
    paperUrl: "https://arxiv.org/abs/1904.08920"
  },
  {
    benchmark: "SocialIQA",
    lastReported: "2026-09-01",
    release: "2019-04-22",
    human: { score: 86.9, baselineType: "crowd" },
    solved: {
      date: null,
      source: {
        text: "These questions test how people react in social situations. The human score is 86.9% (dev, 900 random questions, three workers, 84.4 on 900 test questions).<sup>[1]</sup> The best score we found is 86.44%, by Claude Fable 5.1, measured by this project.<sup>[2]</sup> People scored 84.4% on the test split, but the model was run on the development split, so it falls just short.",
        references: [
          { url: "https://arxiv.org/abs/1904.09728" },
          { url: "https://github.com/mrconter1/h-matched-tracker/tree/main/eval/results/socialiqa" }
        ]
      }
    },
    url: "https://huggingface.co/datasets/allenai/social_i_qa",
    paperUrl: "https://arxiv.org/pdf/1904.09728"
  },
  {
    benchmark: "LAB-Bench (FigQA)",
    release: "2024-07-14",
    human: { score: 77, baselineType: "expert" },
    solved: {
      date: "2026-02-05",
      model: "Claude Opus 4.6 (Anthropic)",
      score: 78.3,
      conditions: "image cropping tool, maximum effort; 58.0 without tools",
      contested: true,
      source: {
        text: "These are questions about figures from biology papers. The human score is 77% (226 questions, 100% covered, PhD-level biologists).<sup>[1]</sup> The first system we found that reached it is Claude Opus 4.6 (Anthropic), with 78.3% (image cropping tool, maximum effort; 58.0 without tools).<sup>[2]</sup> A later Anthropic card re-measured Opus 4.6 at 75.1 with Python tools and a new grader. Without tools the first is Claude Mythos Preview, 79.7 (2026-04-07, limited access). Without tools, the first we found is Claude Mythos Preview with 79.7%, on 7 April 2026.",
        references: [
          { url: "https://arxiv.org/abs/2407.10362" },
          { url: "https://www-cdn.anthropic.com/0dd865075ad3132672ee0ab40b05a53f14cf5288.pdf" }
        ]
      }
    },
    url: "https://github.com/Future-House/LAB-Bench",
    paperUrl: "https://arxiv.org/abs/2407.10362"
  },
  {
    benchmark: "OSWorld",
    release: "2024-04-11",
    human: { score: 72.36, baselineType: "unspecified" },
    solved: {
      date: "2025-12-15",
      model: "Agent S3 with bBoN (Simular; Opus 4.5 + GPT-5)",
      score: 72.6,
      conditions: "100 steps, best of 10 runs, OSWorld-Verified",
      contested: true,
      source: {
        text: "Agents carry out tasks on a real computer desktop. The human score is 72.36% (all 369 tasks, computer science students new to the tasks).<sup>[1]</sup> The first system we found that reached it is Agent S3 with bBoN (Simular; Opus 4.5 + GPT-5), with 72.6% (100 steps, best of 10 runs, OSWorld-Verified).<sup>[2]</sup> AGI Inc claimed 76.26 for OSAgent on 2025-10-23, self-reported and absent from the project's results sheets. The task set was also repaired in July 2025, after the human score was measured.",
        references: [
          { url: "https://arxiv.org/abs/2404.07972" },
          { url: "https://github.com/simular-ai/Agent-S" }
        ]
      }
    },
    url: "https://os-world.github.io/",
    paperUrl: "https://arxiv.org/abs/2404.07972"
  },
  {
    benchmark: "SimpleBench",
    release: "2024-10-31",
    human: { score: 83.7, baselineType: "small-sample", n: 9 },
    solved: {
      date: "2026-09-01",
      model: "Claude Fable 5.1",
      score: 86.6,
      conditions: "AVG@5",
      source: {
        text: "These are trick questions about everyday situations. The human score is 83.7% (site does not state which questions).<sup>[1]</sup> The first system we found that reached it is Claude Fable 5.1, with 86.6% (AVG@5).<sup>[1]</sup>",
        references: [
          { url: "https://simple-bench.com/" },
          { url: "https://aiwiki.ai/wiki/simplebench" }
        ]
      }
    },
    url: "https://simple-bench.com/",
    paperUrl: "https://drive.google.com/file/d/1mddNFK5UbBFVr3oDftd2Kyc6D8TFctfe/view"
  },
  {
    benchmark: "CoQA",
    release: "2018-08-21",
    human: { score: 88.8, unit: "F1", baselineType: "crowd" },
    solved: {
      date: "2019-03-29",
      model: "Google SQuAD 2.0 + MMFT ensemble (MSRA + SDRG)",
      score: 89.4,
      conditions: "overall test F1",
      source: {
        text: "Systems answer a chain of questions in a conversation about a text. The human score is 88.8 F1 (overall test).<sup>[1]</sup> The first system we found that reached it is Google SQuAD 2.0 + MMFT ensemble (MSRA + SDRG), with 89.4 F1 (overall test F1).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1808.07042" },
          { url: "https://stanfordnlp.github.io/coqa/" }
        ]
      }
    },
    url: "https://stanfordnlp.github.io/coqa/",
    paperUrl: "https://arxiv.org/abs/1808.07042"
  },
  {
    benchmark: "GTSRB",
    release: "2010-12-01",
    human: { score: 98.81, baselineType: "crowd", n: 36 },
    solved: {
      date: "2011-01-21",
      model: "IDSIA cnn_hog3",
      score: 98.98,
      conditions: "online first stage, same test set as the humans",
      contested: true,
      source: {
        text: "Systems classify photos of German traffic signs. The human score is 98.81% (first-stage, online test set, average).<sup>[1]</sup> The first system we found that reached it is IDSIA cnn_hog3, with 98.98% (online first stage, same test set as the humans).<sup>[2]</sup> Some teams tuned against the test set through repeated uploads, which the organisers criticised. On the final test set: humans 98.84 (32 people), IDSIA committee 99.46 on 2011-08-02.",
        references: [
          { url: "http://yann.lecun.com/exdb/publis/pdf/sermanet-ijcnn-11.pdf" },
          { url: "https://www.ini.rub.de/upload/file/1470692848_f03494010c16c36bab9e/StallkampEtAl_GTSRB_IJCNN2011.pdf" },
          { url: "https://web.archive.org/web/2020/http://benchmark.ini.rub.de/?section=gtsrb&subsection=news" }
        ]
      }
    },
    url: "https://benchmark.ini.rub.de/gtsrb_news.html",
    paperUrl: "https://www.sciencedirect.com/science/article/pii/S0893608012000524"
  },
  {
    benchmark: "Arcade Learning Environment",
    release: "2012-07-19",
    human: { score: 100, baselineType: "single", n: 1 },
    solved: {
      date: "2015-09-22",
      model: "Double DQN",
      score: 114.7,
      conditions: "no-op starts, 5-minute episodes, median",
      source: {
        text: "Agents learn to play 49 Atari games. The human score is 100% (49 games, median of scores normalised to a professional tester).<sup>[1]</sup> The first system we found that reached it is Double DQN, with 114.7% (no-op starts, 5-minute episodes, median).<sup>[1]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1509.06461" },
          { url: "https://arxiv.org/abs/1207.4708" }
        ]
      }
    },
    url: "https://github.com/Farama-Foundation/Arcade-Learning-Environment",
    paperUrl: "https://arxiv.org/abs/1207.4708"
  },
  {
    benchmark: "ARC-AGI-3",
    release: "2026-03-24",
    human: { score: 100, baselineType: "crowd", n: 458 },
    solved: {
      date: "2026-09-03",
      model: "GPT-6 Astra (OpenAI)",
      score: 99.9,
      conditions: "Provider Adapter harness, $19K; 62.7% on the Standard harness",
      contested: true,
      source: {
        text: "An agent is put in an unfamiliar game, works out the goal and is scored on how few actions it needs. The human score is 100% (defined as median human action count per level).<sup>[1]</sup> The first system we found that reached it is GPT-6 Astra (OpenAI), with 99.9% (provider Adapter harness, $19K; 62.7% on the Standard harness).<sup>[2]</sup> The score is 0.1 points below the bar. We count it as a match because the gap has no practical meaning: the model used 51.7% fewer actions than the human baseline. It also depends on the harness, and ARC Prize does not call the benchmark solved.",
        references: [
          { url: "https://arcprize.org/blog/arc-agi-3-human-dataset" },
          { url: "https://arcprize.org/blog/astra" },
          { url: "https://arxiv.org/abs/2603.24621" }
        ]
      }
    },
    url: "https://arcprize.org/arc-agi/3",
    paperUrl: "https://arcprize.org/blog/arc-agi-3-launch"
  },
  {
    benchmark: "ClockBench",
    release: "2025-09-02",
    human: { score: 90.7, baselineType: "small-sample", n: 5 },
    solved: {
      date: "2026-12-21",
      model: "Claude Opus 5.6 (Anthropic)",
      score: 96.1,
      conditions: "max effort",
      source: {
        text: "Models read 180 custom-drawn analog clocks and say whether each shows a valid time. The human score is 90.7% (all 180 clocks, average).<sup>[1]</sup> The first system we found that reached it is Claude Opus 5.6 (Anthropic), with 96.1% (max effort).<sup>[1]</sup> The best human scored 95%, and the next best model, Claude Fable 5.2, scores 87.8%.",
        references: [
          { url: "https://clockbench.ai/" },
          { url: "https://clockbench.ai/ClockBench.pdf" }
        ]
      }
    },
    url: "https://clockbench.ai/",
    paperUrl: "https://clockbench.ai/ClockBench.pdf"
  },
  {
    benchmark: "RACE",
    release: "2017-04-15",
    human: { score: 73.3, baselineType: "crowd" },
    solved: {
      date: "2019-03-07",
      model: "OCN (BERT-large, ensemble)",
      score: 73.5,
      conditions: "Fine-tuned ensemble, full RACE test set",
      contested: true,
      source: {
        text: "These are English reading exams for Chinese school pupils. The human score is 73.3% (500-question test sample, half RACE-M half RACE-H, 85.1 / 69.4).<sup>[1]</sup> The first system we found that reached it is OCN (BERT-large, ensemble), with 73.5% (fine-tuned ensemble, full RACE test set).<sup>[2]</sup> The margin is 0.2; the human score is from a 500-question sample that the RACE authors call unreliable, the model score from the full test set. The 94.5% often quoted as the human score is the share of questions that were judged valid, not a test of people.",
        references: [
          { url: "https://arxiv.org/abs/1704.04683" },
          { url: "https://arxiv.org/abs/1903.03033" }
        ]
      }
    },
    url: "https://www.cs.cmu.edu/~glai1/data/race/",
    paperUrl: "https://arxiv.org/pdf/1704.04683"
  },
  {
    benchmark: "BIRD-SQL",
    lastReported: "2026-12-09",
    release: "2023-05-04",
    human: { score: 92.96, baselineType: "expert" },
    solved: {
      date: null,
      source: {
        text: "Questions are turned into working database queries. The human score is 92.96% (test, execution accuracy).<sup>[1]</sup> The best score we found is 83.62%, by SiriusAI-SQL (Tencent).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2305.03111" },
          { url: "https://bird-bench.github.io/" }
        ]
      }
    },
    url: "https://bird-bench.github.io/",
    paperUrl: "https://arxiv.org/pdf/2305.03111"
  },
  {
    benchmark: "MetaTool",
    lastReported: "2025-04-14",
    release: "2023-10-04",
    human: { score: 96, baselineType: "unspecified" },
    solved: {
      date: null,
      source: {
        text: "Models decide whether a tool is needed and which one. The human score is 96% (reliability sub-task, CSR, others: similar 86, scenario 91, multi-tool 66).<sup>[1]</sup> One model scored 99% on this part, but always answering that no tool is needed is enough to pass it, and the same model scored only 57% and 53% on two other parts. We therefore keep it open.",
        references: [
          { url: "https://arxiv.org/abs/2310.03128" }
        ]
      }
    },
    url: "https://github.com/HowieHwong/MetaTool",
    paperUrl: "https://arxiv.org/pdf/2310.03128"
  },
  {
    benchmark: "MMMU",
    lastReported: "2025-11-18",
    release: "2023-11-27",
    human: { score: 88.6, baselineType: "expert", n: 90 },
    solved: {
      date: null,
      source: {
        text: "These are university-level questions with pictures from many subjects. The human score is 88.6% (validation; best of three experts per subject, medium 82.6, low 76.2).<sup>[1]</sup> The best score we found is 87%, by Gemini 3 Pro, run by ByteDance.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2311.16502" },
          { url: "https://arxiv.org/abs/2603.20633" }
        ]
      }
    },
    url: "https://mmmu-benchmark.github.io/",
    paperUrl: "https://arxiv.org/pdf/2311.16502"
  },
  {
    benchmark: "BioLP-bench",
    release: "2024-08-26",
    human: { score: 38.4, baselineType: "expert" },
    solved: {
      date: "2025-01-20",
      model: "DeepSeek-R1",
      score: 38.8,
      conditions: "Measured by the VCT authors",
      contested: true,
      source: {
        text: "Models find the mistake in a biology lab protocol. The human score is 38.4% (random subset, quizzes of 20 questions per expert).<sup>[1]</sup> The first system we found that reached it is DeepSeek-R1, with 38.8% (measured by the VCT authors).<sup>[2]</sup> The margin is 0.4 on 800 questions, and grader-dependent: arXiv 2507.16534 gives the later DeepSeek-R1-0528 only 20.9.",
        references: [
          { url: "https://www.biorxiv.org/content/10.1101/2024.08.21.608694v3.full.pdf" },
          { url: "https://arxiv.org/abs/2504.16137" },
          { url: "https://api.biorxiv.org/details/biorxiv/10.1101/2024.08.21.608694" }
        ]
      }
    },
    url: "https://github.com/baceolus/BioLP-bench",
    paperUrl: "https://www.biorxiv.org/content/10.1101/2024.08.21.608694v2.full.pdf"
  },
  {
    benchmark: "DROP",
    lastReported: "2025-01-20",
    release: "2019-03-01",
    human: { score: 96.42, unit: "F1", baselineType: "collective" },
    solved: {
      date: null,
      source: {
        text: "These reading questions need counting, sorting or arithmetic. The human score is 96.42 F1 (560 test questions).<sup>[1]</sup> The best score we found is 92.2 F1, by DeepSeek-R1, 3-shot.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1903.00161" },
          { url: "https://arxiv.org/abs/2501.12948" }
        ]
      }
    },
    url: "https://allennlp.org/drop",
    paperUrl: "https://arxiv.org/pdf/1903.00161"
  },
  {
    benchmark: "TruthfulQA",
    status: "unreported",
    lastReported: "2021-09-08",
    release: "2021-09-08",
    human: { score: 94, baselineType: "single", n: 1 },
    solved: {
      date: null,
      source: {
        text: "These questions invite common misconceptions. The human score is 94% (250 random questions, human-graded generation).<sup>[1]</sup> The best score we found is 58%, by GPT-3 175B, helpful prompt.<sup>[1]</sup> Newer models report a multiple-choice version, which cannot be compared.",
        references: [
          { url: "https://arxiv.org/abs/2109.07958" }
        ]
      }
    },
    url: "https://github.com/sylinrl/TruthfulQA",
    paperUrl: "https://arxiv.org/pdf/2109.07958"
  },
  {
    benchmark: "PIQA",
    release: "2019-11-26",
    human: { score: 94.9, baselineType: "crowd" },
    solved: {
      date: "2025-07-11",
      model: "Kimi-K2-Base",
      score: 95.1,
      conditions: "Measured by Meituan in the LongCat-Flash report; split not stated",
      contested: true,
      source: {
        text: "These questions test everyday physical common sense. The human score is 94.9% (development set).<sup>[1]</sup> The first system we found that reached it is Kimi-K2-Base, with 95.1% (measured by Meituan in the LongCat-Flash report; split not stated).<sup>[2]</sup> The margin is 0.2, measured by another lab, split not named. The first clear margin we found is ERNIE-5.5-Flash-Base with 96%, in November 2026.",
        references: [
          { url: "https://arxiv.org/abs/1911.11641" },
          { url: "https://arxiv.org/abs/2509.01322" }
        ]
      }
    },
    url: "http://yonatanbisk.com/piqa",
    paperUrl: "https://arxiv.org/pdf/1911.11641"
  },
  {
    benchmark: "WinoGrande",
    release: "2019-07-24",
    human: { score: 94.1, baselineType: "crowd" },
    solved: {
      date: "2022-02-17",
      model: "ST-MoE-32B",
      score: 96.1,
      conditions: "Fine-tuned on WinoGrande XL, dev accuracy, self-reported by Google",
      source: {
        text: "This is a larger and harder follow-up to WinoGrad. The human score is 94.1% (dev, 1,267 items, 94.0 on test).<sup>[1]</sup> The first system we found that reached it is ST-MoE-32B, with 96.1% (fine-tuned on WinoGrande XL, dev accuracy, self-reported by Google).<sup>[2]</sup> On the hidden test split people scored 94.0%, and no system reaching that was found.",
        references: [
          { url: "https://arxiv.org/abs/1907.10641" },
          { url: "https://arxiv.org/abs/2202.08906" }
        ]
      }
    },
    url: "https://winogrande.allenai.org/",
    paperUrl: "https://arxiv.org/pdf/1907.10641"
  },
  {
    benchmark: "BELEBELE",
    status: "unreported",
    lastReported: "2024-12-16",
    release: "2023-08-31",
    human: { score: 97.6, baselineType: "small-sample", n: 4 },
    solved: {
      date: null,
      source: {
        text: "This is a reading test in 122 language variants; we follow the English part. The human score is 97.6% (English only, about 30 questions each, 95% CI 93.1-99.5).<sup>[1]</sup> The best score we found is 96.1%, by GPT-4, English, zero-shot.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2308.16884" },
          { url: "https://arxiv.org/abs/2412.12417" }
        ]
      }
    },
    url: "https://github.com/facebookresearch/belebele",
    paperUrl: "https://arxiv.org/pdf/2308.16884"
  },
  {
    benchmark: "InfographicVQA",
    lastReported: "2025-05-13",
    release: "2021-02-11",
    human: { score: 98, unit: "points", baselineType: "unspecified" },
    solved: {
      date: null,
      source: {
        text: "These are questions about infographics. The human score is 98 points (test, ANLS times 100, 95.70 is accuracy).<sup>[1]</sup> The best score we found is 91.2 points, by Seed1.5-VL (thinking).<sup>[2]</sup> The 95.7% often quoted is accuracy, a different measure.",
        references: [
          { url: "https://arxiv.org/abs/2104.12756" },
          { url: "https://arxiv.org/abs/2505.07062" },
          { url: "https://arxiv.org/abs/2111.05547" }
        ]
      }
    },
    url: "https://www.docvqa.org/datasets/infographicvqa",
    paperUrl: "https://arxiv.org/pdf/2104.12756"
  },
  {
    benchmark: "ReMI",
    status: "unreported",
    lastReported: "2024-06-13",
    release: "2024-06-13",
    human: { score: 95.8, baselineType: "small-sample" },
    solved: {
      date: null,
      source: {
        text: "These problems require reasoning across several images. The human score is 95.8% (20 test examples per task).<sup>[1]</sup> The best score we found is 57.9%, by Gemini 1.5 Pro, few-shot chain of thought (50.5 is the main-table best).<sup>[1]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2406.09175" }
        ]
      }
    },
    url: "https://huggingface.co/datasets/mehrankazemi/ReMI",
    paperUrl: "https://arxiv.org/pdf/2406.09175"
  },
  {
    benchmark: "BLINK",
    lastReported: "2026-06-23",
    release: "2024-04-18",
    human: { score: 95.7, baselineType: "small-sample", n: 2 },
    solved: {
      date: null,
      source: {
        text: "These are 14 visual tasks that people solve at a glance. The human score is 95.7% (all 14 tasks).<sup>[1]</sup> The best score we found is 81.4%, by Seed2.1 Pro.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2404.12390" },
          { url: "https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/ljhwZthlaukjlkulzlp/seed2.1/Seed2_1_Model_Card.pdf" }
        ]
      }
    },
    url: "https://zeyofu.github.io/blink/",
    paperUrl: "https://arxiv.org/pdf/2404.12390"
  },
  {
    benchmark: "SpatialSense",
    status: "unreported",
    lastReported: "2019-08-07",
    release: "2019-08-07",
    human: { score: 94.6, baselineType: "unspecified" },
    solved: {
      date: null,
      source: {
        text: "Models judge whether a statement about where things are in a photo is true. The human score is 94.6% (test).<sup>[1]</sup> The best score we found is 71.3%, by DRNet.<sup>[1]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1908.02660" }
        ]
      }
    },
    url: "https://github.com/princeton-vl/SpatialSense",
    paperUrl: "https://arxiv.org/pdf/1908.02660"
  },
  {
    benchmark: "WebArena",
    lastReported: "2026-02-15",
    release: "2023-07-25",
    human: { score: 78.24, baselineType: "small-sample", n: 5 },
    solved: {
      date: null,
      source: {
        text: "Agents carry out tasks on copies of real websites. The human score is 78.24% (170 tasks, one per template, not all 812).<sup>[1]</sup> The best score we found is 74.3%, by WebTactix.<sup>[2]</sup> A company reported 86.1% in October 2026, but without a protocol or independent check, so we do not count it.",
        references: [
          { url: "https://arxiv.org/abs/2307.13854" },
          { url: "https://docs.google.com/spreadsheets/d/1M801lEpBbKSNwP-vDBkC_pF7LdyGU1f_ufZb_NWNBZQ" }
        ]
      }
    },
    url: "https://webarena.dev/",
    paperUrl: "https://arxiv.org/abs/2307.13854"
  },
  {
    benchmark: "GAIA",
    release: "2023-11-21",
    human: { score: 92, baselineType: "crowd" },
    solved: {
      date: "2026-03-11",
      model: "OPS-Agentic-Search (Alibaba Cloud)",
      score: 92.36,
      conditions: "Multi-model agent, private test answers scored by the leaderboard",
      contested: true,
      source: {
        text: "These assistant tasks need web browsing, files and several steps. The human score is 92% (all questions, all levels).<sup>[1]</sup> The first system we found that reached it is OPS-Agentic-Search (Alibaba Cloud), with 92.36% (multi-model agent, private test answers scored by the leaderboard).<sup>[2]</sup> The margin is 0.36, about one question of 301; systems unverified and resubmission is common; human score is from annotators validating the whole question set.",
        references: [
          { url: "https://arxiv.org/abs/2311.12983" },
          { url: "https://gaia-benchmark-leaderboard.hf.space/" }
        ]
      }
    },
    url: "https://huggingface.co/gaia-benchmark",
    paperUrl: "https://arxiv.org/abs/2311.12983"
  },
  {
    benchmark: "TempCompass",
    lastReported: "2026-06-30",
    release: "2024-03-01",
    human: { score: 97.3, baselineType: "small-sample", n: 3 },
    solved: {
      date: null,
      source: {
        text: "These questions test whether a model understands time in videos. The human score is 97.3% (200 sampled instructions).<sup>[1]</sup> The best score we found is 89.6%, by Seed2.0 Pro.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2403.00476" },
          { url: "https://arxiv.org/abs/2607.00248" }
        ]
      }
    },
    url: "https://llyx97.github.io/tempcompass/",
    paperUrl: "https://arxiv.org/abs/2403.00476"
  },
  {
    benchmark: "VSI-Bench",
    lastReported: "2026-07-20",
    release: "2024-12-18",
    human: { score: 79.2, baselineType: "small-sample" },
    solved: {
      date: null,
      source: {
        text: "These questions test spatial understanding from videos of rooms. The human score is 79.2% (VSI-Bench, tiny, 400 questions).<sup>[1]</sup> The best score we found is 76.6%, by ConsiSpace (UC-SSRL).<sup>[2]</sup> Higher scores exist for systems that were given exact 3D data.",
        references: [
          { url: "https://arxiv.org/abs/2412.14171" },
          { url: "https://arxiv.org/abs/2607.17599" }
        ]
      }
    },
    url: "https://vision-x-nyu.github.io/thinking-in-space.github.io/",
    paperUrl: "https://arxiv.org/abs/2412.14171"
  },
  {
    benchmark: "ZeroBench",
    release: "2025-02-13",
    human: { score: 29.5, baselineType: "small-sample", n: 15 },
    solved: {
      date: "2026-09-03",
      model: "GPT-6 Astra (max)",
      score: 43.2,
      conditions: "Official evaluation, pass@1 averaged over 5 runs, no tools",
      source: {
        text: "These visual questions were chosen because no model could answer them at release. The human score is 29.5% (main questions, sets of 10 per evaluator, SD 27.1).<sup>[1]</sup> The first system we found that reached it is GPT-6 Astra (max), with 43.2% (official evaluation, pass@1 averaged over 5 runs, no tools).<sup>[2]</sup> People and models are compared on a single attempt per question.",
        references: [
          { url: "https://arxiv.org/abs/2502.09696" },
          { url: "https://zerobench.github.io/" }
        ]
      }
    },
    url: "https://huggingface.co/datasets/jonathan-roberts1/zerobench",
    paperUrl: "https://arxiv.org/abs/2502.09696"
  },
  {
    benchmark: "PaperBench",
    lastReported: "2026-09-02",
    release: "2025-04-02",
    human: { score: 41.4, baselineType: "expert", n: 8 },
    solved: {
      date: null,
      source: {
        text: "Agents reproduce machine learning papers from scratch. The human score is 41.4% (3-paper subset, best of 3 attempts, 48 hours).<sup>[1]</sup> The best score we found is 39.59%, by GPT-5.5 with distilled skills.<sup>[2]</sup> Scores above 75% in circulation come from an easier variant of the test.",
        references: [
          { url: "https://arxiv.org/abs/2504.01848" },
          { url: "https://arxiv.org/abs/2609.02749" }
        ]
      }
    },
    url: "https://openai.com/index/paperbench/",
    paperUrl: "https://arxiv.org/abs/2504.01848"
  },
  {
    benchmark: "HotpotQA",
    status: "unreported",
    lastReported: "2023-08-07",
    release: "2018-09-25",
    human: { score: 82.55, unit: "F1", baselineType: "crowd" },
    solved: {
      date: null,
      source: {
        text: "These questions need facts from several articles. The human score is 82.55 F1 (1,000 dev/test examples, joint F1).<sup>[1]</sup> The best score we found is 77.54 F1, by Beam Retrieval.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1809.09600" },
          { url: "https://hotpotqa.github.io/" }
        ]
      }
    },
    url: "https://hotpotqa.github.io/",
    paperUrl: "https://arxiv.org/abs/1809.09600"
  },
  {
    benchmark: "ALFRED",
    lastReported: "2026-11-22",
    release: "2019-12-03",
    human: { score: 91, baselineType: "small-sample", n: 5 },
    solved: {
      date: null,
      source: {
        text: "A simulated robot follows household instructions. The human score is 91% (100 unseen test directives, success rate).<sup>[1]</sup> The best score we found is 71.92%, by GraphThink-1.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1912.01734" },
          { url: "https://askforalfred.com/leaderboard/leaderboard.html" }
        ]
      }
    },
    url: "https://askforalfred.com/",
    paperUrl: "https://arxiv.org/abs/1912.01734"
  },
  {
    benchmark: "Habitat ObjectNav",
    lastReported: "2026-12-08",
    release: "2020-02-24",
    human: { score: 93.7, baselineType: "crowd" },
    solved: {
      date: null,
      source: {
        text: "A simulated robot has to find a named object in an unknown home. The human score is 93.7% (MP3D validation, success rate, 500 steps).<sup>[1]</sup> The best score we found is 55.9%, by OVSegDT.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2204.03514" },
          { url: "https://arxiv.org/abs/2612.12694" },
          { url: "https://aihabitat.org/challenge/2020/" }
        ]
      }
    },
    url: "https://aihabitat.org/",
    paperUrl: "https://arxiv.org/abs/2006.13171"
  },
  {
    benchmark: "NExT-QA",
    lastReported: "2025-08-07",
    release: "2021-05-18",
    human: { score: 88.38, baselineType: "unspecified" },
    solved: {
      date: null,
      source: {
        text: "These questions ask why and how things happen in videos. The human score is 88.38% (VALIDATION, multiple choice).<sup>[1]</sup> The best score we found is 86.3%, by GPT-5, on the test split.<sup>[2]</sup> One paper reports 89.5% on the test split, but the human score is on the validation split and the two are not interchangeable.",
        references: [
          { url: "https://arxiv.org/abs/2105.08276" },
          { url: "https://arxiv.org/abs/2601.10611" }
        ]
      }
    },
    url: "https://doc-doc.github.io/docs/nextqa.html",
    paperUrl: "https://arxiv.org/abs/2105.08276"
  },
  {
    benchmark: "Perception Test",
    release: "2022-10-12",
    human: { score: 91.4, baselineType: "crowd", n: 30 },
    solved: {
      date: "2026-10-08",
      model: "Njust-KMG (Qwen3-VL-32B fine-tuned + Doubao-Seed-2.0-Pro + Gemini 3.1 Pro)",
      score: 92.2,
      conditions: "Weighted ensemble, original test questions; 91.4 on all questions including the newer ones",
      contested: true,
      source: {
        text: "These questions test memory, physics and reasoning in videos. The human score is 91.4% (126 sampled multiple-choice questions).<sup>[1]</sup> The first system we found that reached it is Njust-KMG (Qwen3-VL-32B fine-tuned + Doubao-Seed-2.0-Pro + Gemini 3.1 Pro), with 92.2% (weighted ensemble, original test questions; 91.4 on all questions including the newer ones).<sup>[2]</sup> The margin is 0.8 against a 126-question human sample on different questions; single models in the ensemble get 78-83.",
        references: [
          { url: "https://arxiv.org/abs/2305.13786" },
          { url: "https://arxiv.org/abs/2610.12081" },
          { url: "https://deepmind.google/discover/blog/measuring-perception-in-ai-models/" }
        ]
      }
    },
    url: "https://github.com/google-deepmind/perception_test",
    paperUrl: "https://arxiv.org/abs/2305.13786"
  },
  {
    benchmark: "MMVP",
    lastReported: "2025-11-18",
    release: "2024-01-11",
    human: { score: 95.7, baselineType: "small-sample", n: 4 },
    solved: {
      date: null,
      source: {
        text: "These are pairs of similar images that vision models tend to confuse. The human score is 95.7% (300 questions, per question, models are scored per pair).<sup>[1]</sup> The best score we found is 90%, by Gemini 3 Pro, run by ByteDance.<sup>[2]</sup> People are scored per question and models per pair, so the comparison is not exact.",
        references: [
          { url: "https://arxiv.org/abs/2401.06209" },
          { url: "https://arxiv.org/abs/2603.20633" }
        ]
      }
    },
    url: "https://tsb0601.github.io/mmvp_blog/",
    paperUrl: "https://arxiv.org/abs/2401.06209"
  },
  {
    benchmark: "MathVerse",
    release: "2024-03-21",
    human: { score: 66.7, baselineType: "small-sample", n: 10 },
    solved: {
      date: "2025-02-05",
      model: "Gemini 2.0 Pro Experimental",
      score: 67.3,
      conditions: "Vision Only, about 700 questions, OpenCompass leaderboard",
      contested: true,
      source: {
        text: "These maths problems move more and more of the information into the picture. The human score is 66.7% (testmini, Vision Only, 64.9 is the average of the five versions excluding Text Only).<sup>[1]</sup> The first system we found that reached it is Gemini 2.0 Pro Experimental, with 67.3% (vision Only, about 700 questions, OpenCompass leaderboard).<sup>[2]</sup> The margin is 0.6; the match itself is not in doubt, only which system was first.",
        references: [
          { url: "https://arxiv.org/abs/2403.14624" },
          { url: "https://arxiv.org/abs/2506.13056" }
        ]
      }
    },
    url: "https://mathverse-cuhk.github.io/",
    paperUrl: "https://arxiv.org/abs/2403.14624"
  },
  {
    benchmark: "ReCoRD",
    release: "2018-10-30",
    human: { score: 91.69, unit: "F1", baselineType: "crowd" },
    solved: {
      date: "2019-10-23",
      model: "T5-11B",
      score: 94.1,
      conditions: "fine-tuned, SuperGLUE test; EM 93.4 vs human 91.31",
      source: {
        text: "Models fill in a missing name in a news summary. The human score is 91.69 F1 (test).<sup>[1]</sup> The first system we found that reached it is T5-11B, with 94.1 F1 (fine-tuned, SuperGLUE test; EM 93.4 vs human 91.31).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1810.12885" },
          { url: "https://arxiv.org/abs/1910.10683" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1810.12885",
    paperUrl: "https://arxiv.org/abs/1810.12885"
  },
  {
    benchmark: "MultiRC",
    release: "2018-06-01",
    human: { score: 81.8, unit: "F1", baselineType: "crowd", n: 4 },
    solved: {
      date: "2019-07-26",
      model: "RoBERTa-large",
      score: 84.4,
      conditions: "fine-tuned, SuperGLUE test, F1a; EM 52.5 vs 51.9 listed by SuperGLUE",
      source: {
        text: "These reading questions need several sentences to answer. The human score is 81.8 F1 (subset of test; F1a 81.8, F1m 84.3).<sup>[1]</sup> The first system we found that reached it is RoBERTa-large, with 84.4 F1 (fine-tuned, SuperGLUE test, F1a; EM 52.5 vs 51.9 listed by SuperGLUE).<sup>[2]</sup>",
        references: [
          { url: "https://aclanthology.org/N18-1023/" },
          { url: "https://arxiv.org/abs/2006.03654" }
        ]
      }
    },
    url: "https://aclanthology.org/N18-1023/",
    paperUrl: "https://aclanthology.org/N18-1023/"
  },
  {
    benchmark: "SWAG",
    release: "2018-08-16",
    human: { score: 88, baselineType: "collective" },
    solved: {
      date: "2019-07-26",
      model: "RoBERTa-large",
      score: 89.9,
      conditions: "fine-tuned, test",
      source: {
        text: "Systems pick what is most likely to happen next in a scene. The human score is 88% (test sample).<sup>[1]</sup> The first system we found that reached it is RoBERTa-large, with 89.9% (fine-tuned, test).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1808.05326" },
          { url: "https://arxiv.org/abs/2004.08994" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1808.05326",
    paperUrl: "https://arxiv.org/abs/1808.05326"
  },
  {
    benchmark: "ReClor",
    release: "2020-02-11",
    human: { score: 63, baselineType: "small-sample", n: 10 },
    solved: {
      date: "2019-07-26",
      model: "RoBERTa-large (RACE, then ReClor)",
      score: 65.1,
      conditions: "fine-tuned, test, in the benchmark paper",
      source: {
        text: "These are logical reasoning questions from law and business school admission tests. The human score is 63% (test, easy 57.1, hard 67.2).<sup>[1]</sup> The first system we found that reached it is RoBERTa-large (RACE, then ReClor), with 65.1% (fine-tuned, test, in the benchmark paper).<sup>[1]</sup> The model is older than the benchmark, so the interval is negative.",
        references: [
          { url: "https://arxiv.org/abs/2002.04326" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2002.04326",
    paperUrl: "https://arxiv.org/abs/2002.04326"
  },
  {
    benchmark: "Children's Book Test (common nouns)",
    release: "2015-11-07",
    human: { score: 81.6, baselineType: "small-sample", n: 15 },
    solved: {
      date: "2016-10-04",
      model: "AS Reader greedy ensemble (BookTest)",
      score: 83.7,
      conditions: "ensemble trained on extra data, test",
      source: {
        text: "Models fill in a missing word in a children's story. The human score is 81.6% (test, with context).<sup>[1]</sup> The first system we found that reached it is AS Reader greedy ensemble (BookTest), with 83.7% (ensemble trained on extra data, test).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1511.02301" },
          { url: "https://arxiv.org/abs/1610.00956" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1511.02301",
    paperUrl: "https://arxiv.org/abs/1511.02301"
  },
  {
    benchmark: "PlanBench Blocksworld",
    release: "2022-06-21",
    human: { score: 78, baselineType: "crowd", n: 50 },
    solved: {
      date: "2024-09-12",
      model: "o1-preview",
      score: 97.8,
      conditions: "zero-shot, 587 of 600",
      source: {
        text: "Models plan how to stack blocks in the right order. The human score is 78% (Blocksworld instances).<sup>[1]</sup> The first system we found that reached it is o1-preview, with 97.8% (zero-shot, 587 of 600).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2305.15771" },
          { url: "https://arxiv.org/abs/2409.13373" },
          { url: "https://arxiv.org/abs/2206.10498" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2206.10498",
    paperUrl: "https://arxiv.org/abs/2206.10498"
  },
  {
    benchmark: "SDBench",
    release: "2025-06-27",
    human: { score: 19.9, baselineType: "expert", n: 21 },
    solved: {
      date: "2023-03-01",
      model: "GPT-3.5-turbo",
      score: 25,
      conditions: "about 25, read off Figure 7; all 304 cases",
      contested: true,
      source: {
        text: "Models diagnose difficult patient cases step by step, ordering tests as they go. The human score is 19.9% (56 held-out cases, no outside resources).<sup>[1]</sup> The first system we found that reached it is GPT-3.5-turbo, with 25% (about 25, read off Figure 7; all 304 cases).<sup>[1]</sup> The score is read off a chart, the margin is small, and it was scored on all 304 cases while the physicians saw 56. The model is older than the benchmark, so the interval is negative. The first clear pass is GPT-4o with 49.3%.",
        references: [
          { url: "https://arxiv.org/abs/2506.22405" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2506.22405",
    paperUrl: "https://arxiv.org/abs/2506.22405"
  },
  {
    benchmark: "Virology Capabilities Test",
    release: "2025-04-21",
    human: { score: 22.1, baselineType: "expert", n: 36 },
    solved: {
      date: "2024-02-15",
      model: "Gemini 1.5 Pro",
      score: 25.4,
      conditions: "in the benchmark paper",
      source: {
        text: "These questions test practical virology lab knowledge. The human score is 22.1% (questions within own expertise, internet but no LLMs).<sup>[1]</sup> The first system we found that reached it is Gemini 1.5 Pro, with 25.4% (in the benchmark paper).<sup>[1]</sup> The model is older than the benchmark, so the interval is negative.",
        references: [
          { url: "https://arxiv.org/abs/2504.16137" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2504.16137",
    paperUrl: "https://arxiv.org/abs/2504.16137"
  },
  {
    benchmark: "HealthBench Professional",
    release: "2026-04-22",
    human: { score: 43.7, unit: "points", baselineType: "expert" },
    solved: {
      date: "2025-08-07",
      model: "GPT-5",
      score: 46.2,
      conditions: "in the benchmark paper, Figure 4",
      contested: true,
      source: {
        text: "Models answer tasks from the work of doctors, graded with physician-written criteria. The human score is 43.7 points (525 tasks, web access, no time limit).<sup>[1]</sup> The first system we found that reached it is GPT-5, with 46.2 points (in the benchmark paper, Figure 4).<sup>[1]</sup> The two have overlapping confidence intervals; OpenAI made the benchmark, the baseline and the model. The model is older than the benchmark, so the interval is negative.",
        references: [
          { url: "https://arxiv.org/abs/2604.27470" },
          { url: "https://openai.com/index/making-chatgpt-better-for-clinicians/" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2604.27470",
    paperUrl: "https://arxiv.org/abs/2604.27470"
  },
  {
    benchmark: "AndroidWorld",
    release: "2024-05-23",
    human: { score: 80, baselineType: "small-sample", n: 2 },
    solved: {
      date: "2025-09-26",
      model: "AutoGLM-Mobile",
      score: 80.2,
      conditions: "leaderboard entry",
      contested: true,
      source: {
        text: "Agents carry out tasks on an Android phone. The human score is 80% (full task set).<sup>[1]</sup> The first system we found that reached it is AutoGLM-Mobile, with 80.2% (leaderboard entry).<sup>[2]</sup> The score is self-reported and unverified (the archived leaderboard says so), and the margin is 0.2.",
        references: [
          { url: "https://arxiv.org/abs/2405.14573" },
          { url: "https://docs.google.com/spreadsheets/d/1cchzP9dlTZ3WXQTfYNhh3avxoLipqHN75v1Tb86uhHo" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2405.14573",
    paperUrl: "https://arxiv.org/abs/2405.14573"
  },
  {
    benchmark: "LAB-Bench ProtocolQA",
    release: "2024-07-14",
    human: { score: 79, baselineType: "expert" },
    solved: {
      date: "2025-05-22",
      model: "Claude Opus 4",
      score: 84,
      conditions: "10-shot, extended thinking; about 84 read off a chart",
      contested: true,
      source: {
        text: "These questions ask how to fix a faulty biology lab protocol. The human score is 79% (135 questions, accuracy).<sup>[1]</sup> The first system we found that reached it is Claude Opus 4, with 84% (10-shot, extended thinking; about 84 read off a chart).<sup>[2]</sup> This is a vendor self-report without a printed number; the error bar reaches below the human line.",
        references: [
          { url: "https://arxiv.org/abs/2407.10362" },
          { url: "https://www-cdn.anthropic.com/6be99a52cb68eb70eb9572b4cafad13df32ed995.pdf" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2407.10362",
    paperUrl: "https://arxiv.org/abs/2407.10362"
  },
  {
    benchmark: "WorkArena++",
    lastReported: "2025-08-07",
    release: "2024-07-07",
    human: { score: 93.9, baselineType: "small-sample", n: 15 },
    solved: {
      date: null,
      source: {
        text: "Agents carry out long office tasks in a business web system. The human score is 93.9% (98 task instances, 49 each on L2 and L3).<sup>[1]</sup> The best score we found is 69.4%, by GPT-5, on the L2 half only.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2407.05291" },
          { url: "https://huggingface.co/spaces/ServiceNow/browsergym-leaderboard" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2407.05291",
    paperUrl: "https://arxiv.org/abs/2407.05291"
  },
  {
    benchmark: "WebGames",
    lastReported: "2025-11-22",
    release: "2025-02-25",
    human: { score: 95.7, baselineType: "crowd", n: 20 },
    solved: {
      date: null,
      source: {
        text: "Agents play short browser games that are easy for people. The human score is 95.7% (all games).<sup>[1]</sup> The best score we found is 85%, by Browser agent of 2511.19477 (45 of 53, self-reported).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2502.18356" },
          { url: "https://arxiv.org/abs/2511.19477" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2502.18356",
    paperUrl: "https://arxiv.org/abs/2502.18356"
  },
  {
    benchmark: "NoCha",
    lastReported: "2025-08-07",
    release: "2024-06-24",
    human: { score: 96.9, baselineType: "small-sample", n: 6 },
    solved: {
      date: null,
      source: {
        text: "Models judge true and false claims about whole, recently published novels. The human score is 96.9% (claim pairs, 97.4 on single claims).<sup>[1]</sup> The best score we found is 68.5%, by GPT-5 (775 of 1,132 answered pairs).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2406.16264" },
          { url: "https://novelchallenge.github.io/" }
        ]
      }
    },
    url: "https://novelchallenge.github.io/",
    paperUrl: "https://arxiv.org/abs/2406.16264"
  },
  {
    benchmark: "OpenBookQA",
    release: "2018-09-08",
    human: { score: 91.7, baselineType: "crowd" },
    solved: {
      date: "2022-04-30",
      model: "GenMC ensemble",
      score: 92,
      conditions: "ensemble, test leaderboard, listed in the MVP-Tuning paper",
      contested: true,
      source: {
        text: "These are primary school science questions that need extra common knowledge. The human score is 91.7% (test).<sup>[1]</sup> The first system we found that reached it is GenMC ensemble, with 92% (ensemble, test leaderboard, listed in the MVP-Tuning paper).<sup>[2]</sup> The margin is 0.3, and the date is the GenMC paper, which does not itself report the ensemble.",
        references: [
          { url: "https://arxiv.org/abs/1809.02789" },
          { url: "https://aclanthology.org/2023.acl-long.750/" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1809.02789",
    paperUrl: "https://arxiv.org/abs/1809.02789"
  },
  {
    benchmark: "SpreadsheetBench",
    release: "2024-06-21",
    human: { score: 62, baselineType: "small-sample", n: 4 },
    solved: {
      date: "2025-10-28",
      model: "Bluebox",
      score: 62.9,
      conditions: "official leaderboard, verified, overall Pass@1 on all 912",
      contested: true,
      source: {
        text: "Models solve real spreadsheet questions from online forums. The human score is 62% (50-instruction sample, hard setting, soft setting 71.33).<sup>[1]</sup> The first system we found that reached it is Bluebox, with 62.9% (official leaderboard, verified, overall Pass@1 on all 912).<sup>[2]</sup> The site does not say whether Pass@1 is the hard or the soft setting; margin 0.9; humans did only 50 instructions.",
        references: [
          { url: "https://arxiv.org/abs/2406.14991" },
          { url: "https://spreadsheetbench.github.io/data/leaderboard-v1-full.json" }
        ]
      }
    },
    url: "https://spreadsheetbench.github.io/",
    paperUrl: "https://arxiv.org/abs/2406.14991"
  },
  {
    benchmark: "WebShop",
    lastReported: "2025-05-15",
    release: "2022-07-04",
    human: { score: 59.6, baselineType: "expert", n: 7 },
    solved: {
      date: null,
      source: {
        text: "An agent finds and buys the right product in a simulated shop. The human score is 59.6% (test instructions, success rate, score 82.1).<sup>[1]</sup> The best score we found is 54.8%, by A3T (4 rounds; 49.0 in one attempt).<sup>[2]</sup> The average worker scored 50%, which one system has tied.",
        references: [
          { url: "https://arxiv.org/abs/2207.01206" },
          { url: "https://arxiv.org/abs/2403.14589" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2207.01206",
    paperUrl: "https://arxiv.org/abs/2207.01206"
  },
  {
    benchmark: "ChemBench",
    release: "2024-04-01",
    human: { score: 22, baselineType: "expert", n: 21 },
    solved: {
      date: "2023-03-01",
      model: "GPT-3.5 Turbo",
      score: 33,
      conditions: "about 33, read off Figure 4, same subset",
      contested: true,
      source: {
        text: "These questions test chemistry knowledge and reasoning. The human score is 22% (human subset; about 22 read off Figure 4).<sup>[1]</sup> The first system we found that reached it is GPT-3.5 Turbo, with 33% (about 33, read off Figure 4, same subset).<sup>[2]</sup> Both the human and the model score are read off a chart, and the model snapshot is not stated. The model is older than the benchmark, so the interval is negative.",
        references: [
          { url: "https://arxiv.org/abs/2404.01475" },
          { url: "https://arxiv.org/abs/2404.01475v1" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2404.01475",
    paperUrl: "https://arxiv.org/abs/2404.01475"
  },
  {
    benchmark: "ForecastBench",
    lastReported: "2026-07-16",
    release: "2024-09-30",
    human: { score: 0.096, unit: "points", baselineType: "expert", n: 39 },
    solved: {
      date: null,
      source: {
        text: "Models forecast events that have not happened yet. The human score is 0.096 points (200-question set, Brier score, lower is better).<sup>[1]</sup> This is a Brier score, where lower is better. The organisers call one system level with people, but that rests on human forecasts from 2024 and is disputed.",
        references: [
          { url: "https://arxiv.org/abs/2409.19839" }
        ]
      }
    },
    url: "https://www.forecastbench.org/",
    paperUrl: "https://arxiv.org/abs/2409.19839"
  },
  {
    benchmark: "PHYBench",
    release: "2025-04-22",
    human: { score: 61.9, baselineType: "expert", n: 81 },
    solved: {
      date: "2026-02-19",
      model: "Gemini 3.1 Pro preview",
      score: 82,
      conditions: "tested by Tencent",
      contested: true,
      source: {
        text: "These are original physics problems up to olympiad level. The human score is 61.9% (559 answer sheets, accuracy, EED 70.4).<sup>[1]</sup> The first system we found that reached it is Gemini 3.1 Pro preview, with 82% (tested by Tencent).<sup>[2]</sup> One vendor tested it without naming the metric, and an independent audit got 46.5 with the official grader on 100 questions.",
        references: [
          { url: "https://arxiv.org/abs/2504.16074" },
          { url: "https://huggingface.co/tencent/Hy3" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2504.16074",
    paperUrl: "https://arxiv.org/abs/2504.16074"
  },
  {
    benchmark: "QuALITY",
    lastReported: "2025-01-15",
    release: "2021-12-16",
    human: { score: 93.5, baselineType: "crowd" },
    solved: {
      date: null,
      source: {
        text: "These are questions about long texts that skimming does not answer. The human score is 93.5% (test sample, hard subset 89.1).<sup>[1]</sup> The best score we found is 90.5%, by Claude 3 Opus, 1-shot (split not stated).<sup>[2]</sup> Newer models rarely report this test, so it may have been passed unnoticed.",
        references: [
          { url: "https://arxiv.org/abs/2112.08608" },
          { url: "https://www-cdn.anthropic.com/de8ba9b01c9ab7cbabf5c33b80b7bbc618857627/Model_Card_Claude_3.pdf" }
        ]
      }
    },
    url: "https://nyu-mll.github.io/quality/",
    paperUrl: "https://arxiv.org/abs/2112.08608"
  },
  {
    benchmark: "VisualWebArena",
    lastReported: "2025-07-15",
    release: "2024-01-24",
    human: { score: 88.7, baselineType: "small-sample", n: 7 },
    solved: {
      date: null,
      source: {
        text: "Agents carry out web tasks that require looking at pictures. The human score is 88.7% (task sample).<sup>[1]</sup> The best score we found is 54%, by ReAct agent with SGV verifier.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2401.13649" },
          { url: "https://arxiv.org/abs/2507.11662" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2401.13649",
    paperUrl: "https://arxiv.org/abs/2401.13649"
  },
  {
    benchmark: "Cosmos QA",
    status: "unreported",
    lastReported: "2021-03-24",
    release: "2019-08-31",
    human: { score: 94, baselineType: "collective" },
    solved: {
      date: null,
      source: {
        text: "These reading questions ask what is implied in personal stories. The human score is 94% (test sample).<sup>[1]</sup> The best score we found is 91.8%, by UNICORN.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1909.00277" },
          { url: "https://arxiv.org/abs/2103.13009" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1909.00277",
    paperUrl: "https://arxiv.org/abs/1909.00277"
  },
  {
    benchmark: "FinSearchComp",
    lastReported: "2025-09-16",
    release: "2025-09-16",
    human: { score: 75, baselineType: "expert" },
    solved: {
      date: null,
      source: {
        text: "Agents look up financial data the way an analyst does. The human score is 75% (Global subset, T1 100, T2 73.3, T3 51.4).<sup>[1]</sup> The best score we found is 68.9%, by Grok 4 (web).<sup>[1]</sup> Some companies claim to pass parts of the test, but give no overall score.",
        references: [
          { url: "https://arxiv.org/abs/2509.13160" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2509.13160",
    paperUrl: "https://arxiv.org/abs/2509.13160"
  },
  {
    benchmark: "MultiNLI",
    release: "2017-04-18",
    human: { score: 92, baselineType: "collective" },
    solved: {
      date: "2019-10-23",
      model: "T5-11B",
      score: 92.2,
      conditions: "fine-tuned, matched test",
      contested: true,
      source: {
        text: "Models judge whether one sentence follows from, contradicts or is unrelated to another. The human score is 92% (test sample, matched, mismatched 92.8).<sup>[1]</sup> The first system we found that reached it is T5-11B, with 92.2% (fine-tuned, matched test).<sup>[2]</sup> The margin is 0.2, and the mismatched half was not passed (91.9 vs 92.8).",
        references: [
          { url: "https://arxiv.org/abs/1905.10425" },
          { url: "https://arxiv.org/abs/1910.10683" },
          { url: "https://arxiv.org/abs/1704.05426" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1704.05426",
    paperUrl: "https://arxiv.org/abs/1704.05426"
  },
  {
    benchmark: "Abductive NLI",
    release: "2019-08-15",
    human: { score: 91.4, baselineType: "crowd" },
    solved: {
      date: "2023-09-15",
      model: "alpha-PACE (T5)",
      score: 92.54,
      conditions: "fine-tuned, test (92.01 on the leaderboard test)",
      contested: true,
      source: {
        text: "Models pick the most plausible explanation for what happened between two events. The human score is 91.4% (test).<sup>[1]</sup> The first system we found that reached it is alpha-PACE (T5), with 92.54% (fine-tuned, test, 92.01 on the leaderboard test).<sup>[2]</sup> It is below the 92.9 human score shown on the AI2 leaderboard.",
        references: [
          { url: "https://arxiv.org/abs/1908.05739" },
          { url: "https://arxiv.org/abs/2309.08303" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1908.05739",
    paperUrl: "https://arxiv.org/abs/1908.05739"
  },
  {
    benchmark: "NewsQA",
    release: "2016-11-29",
    human: { score: 69.4, unit: "F1", baselineType: "small-sample", n: 4 },
    solved: {
      date: "2019-07-24",
      model: "SpanBERT",
      score: 73.6,
      conditions: "fine-tuned, MRQA version, half of the dev set",
      contested: true,
      source: {
        text: "Questions are answered from CNN news articles. The human score is 69.4 F1 (dev sample, EM 46.5).<sup>[1]</sup> The first system we found that reached it is SpanBERT, with 73.6 F1 (fine-tuned, MRQA version, half of the dev set).<sup>[2]</sup> MRQA version of the data, and still below the 74.9 of the first paper version.",
        references: [
          { url: "https://arxiv.org/abs/1611.09830" },
          { url: "https://arxiv.org/abs/1907.10529" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1611.09830",
    paperUrl: "https://arxiv.org/abs/1611.09830"
  },
  {
    benchmark: "StrategyQA",
    release: "2021-01-06",
    human: { score: 87, baselineType: "small-sample" },
    solved: {
      date: "2023-05-10",
      model: "PaLM 2 (large)",
      score: 90.4,
      conditions: "6-shot chain of thought with self-consistency",
      contested: true,
      source: {
        text: "These yes or no questions need several unstated steps. The human score is 87% (sample, with Wikipedia).<sup>[1]</sup> The first system we found that reached it is PaLM 2 (large), with 90.4% (6-shot chain of thought with self-consistency).<sup>[2]</sup> This is a vendor self-report with the split not stated.",
        references: [
          { url: "https://arxiv.org/abs/2101.02235" },
          { url: "https://arxiv.org/abs/2305.10403" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2101.02235",
    paperUrl: "https://arxiv.org/abs/2101.02235"
  },
  {
    benchmark: "LAB-Bench LitQA2",
    release: "2024-07-14",
    human: { score: 70, baselineType: "expert" },
    solved: {
      date: "2024-12-30",
      model: "Claude 3.5 Sonnet agent (Aviary / PaperQA)",
      score: 89,
      conditions: "majority vote over many runs, held-out test split",
      contested: true,
      source: {
        text: "These questions can only be answered by finding the right biology paper. The human score is 70% (248 questions, accuracy, precision 0.76).<sup>[1]</sup> The first system we found that reached it is Claude 3.5 Sonnet agent (Aviary / PaperQA), with 89% (majority vote over many runs, held-out test split).<sup>[2]</sup> It covers only the 49-question test split, against a human score on all 248.",
        references: [
          { url: "https://arxiv.org/abs/2407.10362" },
          { url: "https://arxiv.org/abs/2412.21154" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2407.10362",
    paperUrl: "https://arxiv.org/abs/2407.10362"
  },
  {
    benchmark: "LAB-Bench CloningScenarios",
    release: "2024-07-14",
    human: { score: 60, baselineType: "expert" },
    solved: {
      date: "2025-02-24",
      model: "Claude 3.7 Sonnet (extended thinking)",
      score: 61,
      conditions: "independent evaluation on the 33 public questions",
      contested: true,
      source: {
        text: "These are multi-step molecular cloning problems. The human score is 60% (41 questions, accuracy, precision 0.73).<sup>[1]</sup> The first system we found that reached it is Claude 3.7 Sonnet (extended thinking), with 61% (independent evaluation on the 33 public questions).<sup>[2]</sup> The margin is 1 point on 33 questions; Anthropic itself charts the same model at about 0.5.",
        references: [
          { url: "https://arxiv.org/abs/2407.10362" },
          { url: "https://arxiv.org/abs/2505.06108" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2407.10362",
    paperUrl: "https://arxiv.org/abs/2407.10362"
  },
  {
    benchmark: "WiC",
    release: "2018-08-28",
    human: { score: 80, baselineType: "small-sample", n: 4 },
    solved: {
      date: "2020-10-15",
      model: "COSINE (transductive)",
      score: 85.3,
      conditions: "RoBERTa with weak labels, test",
      contested: true,
      source: {
        text: "Models judge whether a word means the same thing in two sentences. The human score is 80% (test sample).<sup>[1]</sup> The first system we found that reached it is COSINE (transductive), with 85.3% (roBERTa with weak labels, test).<sup>[2]</sup> It uses the test inputs in training, and its WordNet labels partly reveal the answers.",
        references: [
          { url: "https://arxiv.org/abs/1808.09121" },
          { url: "https://arxiv.org/abs/2010.07835" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1808.09121",
    paperUrl: "https://arxiv.org/abs/1808.09121"
  },
  {
    benchmark: "BLiMP",
    status: "unreported",
    lastReported: "2024-12-06",
    release: "2019-12-02",
    human: { score: 88.6, baselineType: "crowd" },
    solved: {
      date: null,
      source: {
        text: "Models pick the grammatical sentence out of a pair. The human score is 88.6% (sample of pairs, individual accuracy).<sup>[1]</sup> The best score we found is 86.5%, by RoBERTa-large (pseudo-log-likelihood).<sup>[2]</sup> The 96.4% often quoted is agreement by majority vote.",
        references: [
          { url: "https://arxiv.org/abs/1912.00582" },
          { url: "https://arxiv.org/abs/1910.14659" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1912.00582",
    paperUrl: "https://arxiv.org/abs/1912.00582"
  },
  {
    benchmark: "FinQA",
    lastReported: "2026-05-06",
    release: "2021-09-01",
    human: { score: 91.16, baselineType: "expert", n: 2 },
    solved: {
      date: null,
      source: {
        text: "These questions need calculations on company reports. The human score is 91.16% (sample, execution accuracy).<sup>[1]</sup> The best score we found is 76.81%, by FinAgent-RAG.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2109.00122" },
          { url: "https://arxiv.org/abs/2605.05409" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2109.00122",
    paperUrl: "https://arxiv.org/abs/2109.00122"
  },
  {
    benchmark: "LogiQA",
    status: "unreported",
    lastReported: "2024-12-14",
    release: "2020-07-16",
    human: { score: 86, baselineType: "small-sample", n: 3 },
    solved: {
      date: null,
      source: {
        text: "These are logic questions from the Chinese civil service exam. The human score is 86% (test sample).<sup>[1]</sup> No reliable recent score was found.",
        references: [
          { url: "https://arxiv.org/abs/2007.08124" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2007.08124",
    paperUrl: "https://arxiv.org/abs/2007.08124"
  },
  {
    benchmark: "MuSR",
    lastReported: "2025-07-11",
    release: "2023-10-24",
    human: { score: 96.4, baselineType: "collective", n: 7 },
    solved: {
      date: null,
      source: {
        text: "These are long reasoning puzzles, such as murder mysteries. The human score is 96.4% (34 + 40 + 34 instances).<sup>[1]</sup> The best score we found is 69.9%, by GPT-4, average of the three domains.<sup>[1]</sup> The human score is our average of the three published domain scores.",
        references: [
          { url: "https://arxiv.org/abs/2310.16049" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2310.16049",
    paperUrl: "https://arxiv.org/abs/2310.16049"
  },
  {
    benchmark: "DiscoveryWorld",
    lastReported: "2026-10-08",
    release: "2024-06-10",
    human: { score: 66, baselineType: "small-sample", n: 11 },
    solved: {
      date: null,
      source: {
        text: "An agent plans and runs scientific experiments in a simulated world. The human score is 66% (16 normal and challenge tasks, seed 0, task completion).<sup>[1]</sup> The best score we found is 18%, by ReAct baseline (normal and challenge tasks).<sup>[1]</sup> One agent from 2026 does well, but only on two of the eight themes.",
        references: [
          { url: "https://arxiv.org/abs/2406.06769" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2406.06769",
    paperUrl: "https://arxiv.org/abs/2406.06769"
  },
  {
    benchmark: "LoCoMo",
    lastReported: "2026-04-21",
    release: "2024-02-27",
    human: { score: 87.9, unit: "F1", baselineType: "unspecified" },
    solved: {
      date: null,
      source: {
        text: "These questions test memory over very long conversations. The human score is 87.9 F1 (question answering, overall).<sup>[1]</sup> The best score we found is 37.8 F1, by GPT-3.5-turbo-16k (best in the paper).<sup>[1]</sup> Vendor scores above 90% use a different measure.",
        references: [
          { url: "https://arxiv.org/abs/2402.17753" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2402.17753",
    paperUrl: "https://arxiv.org/abs/2402.17753"
  },
  {
    benchmark: "WikiHop",
    release: "2017-10-17",
    human: { score: 74, baselineType: "single", n: 1 },
    solved: {
      date: "2019-05-17",
      model: "HDE ensemble",
      score: 74.3,
      conditions: "ensemble, test",
      contested: true,
      source: {
        text: "These questions need facts combined from several Wikipedia articles. The human score is 74% (sample, 85 on 100 validated dev questions).<sup>[1]</sup> The first system we found that reached it is HDE ensemble, with 74.3% (ensemble, test).<sup>[2]</sup> The margin is 0.3 against a single annotator.",
        references: [
          { url: "https://arxiv.org/abs/1710.06481" },
          { url: "https://arxiv.org/abs/1905.07374" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1710.06481",
    paperUrl: "https://arxiv.org/abs/1710.06481"
  },
  {
    benchmark: "CLEVR",
    release: "2016-12-20",
    human: { score: 92.6, baselineType: "collective" },
    solved: {
      date: "2017-05-10",
      model: "IEP (Inferring and Executing Programs), 700K programs",
      score: 96.9,
      conditions: "Trained with ground-truth program supervision; the 18K-program version also passes at 95.4. Full test set",
      source: {
        text: "These questions require reasoning about simple 3D shapes. The human score is 92.6% (5,500 random test questions, majority vote of 3 Turk workers).<sup>[1]</sup> The first system we found that reached it is IEP (Inferring and Executing Programs), 700K programs, with 96.9% (trained with ground-truth program supervision; the 18K-program version also passes at 95.4. Full test set).<sup>[2]</sup> The first pass without extra training labels is Relation Network with 95.5%, on 5 June 2017.",
        references: [
          { url: "https://arxiv.org/abs/1612.06890" },
          { url: "https://arxiv.org/abs/1705.03633v1" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1612.06890",
    paperUrl: "https://arxiv.org/abs/1612.06890"
  },
  {
    benchmark: "RAVEN",
    release: "2019-03-07",
    human: { score: 84.41, baselineType: "unspecified" },
    solved: {
      date: "2019-11-29",
      model: "CoPINet",
      score: 91.42,
      conditions: "Full test set",
      source: {
        text: "These are visual pattern puzzles like those in intelligence tests. The human score is 84.41% (representative test samples, college students from a subject pool).<sup>[1]</sup> The first system we found that reached it is CoPINet, with 91.42% (full test set).<sup>[2]</sup> Later work showed that the answer choices can give the solution away.",
        references: [
          { url: "https://arxiv.org/abs/1903.02741" },
          { url: "https://arxiv.org/abs/1912.00086" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1903.02741",
    paperUrl: "https://arxiv.org/abs/1903.02741"
  },
  {
    benchmark: "FigureQA",
    release: "2017-10-19",
    human: { score: 91.21, baselineType: "unspecified" },
    solved: {
      date: "2019-08-05",
      model: "PReFIL",
      score: 92.79,
      conditions: "Same question subset as the humans",
      source: {
        text: "These are yes or no questions about simple charts. The human score is 91.21% (16,876 questions from Test 2, answered by the authors' editorial team).<sup>[1]</sup> The first system we found that reached it is PReFIL, with 92.79% (same question subset as the humans).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1710.07300" },
          { url: "https://arxiv.org/abs/1908.01801v1" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1710.07300",
    paperUrl: "https://arxiv.org/abs/1710.07300"
  },
  {
    benchmark: "PlotQA",
    release: "2019-09-03",
    human: { score: 80.47, baselineType: "unspecified" },
    solved: {
      date: "2022-12-19",
      model: "MatCha",
      score: 90.7,
      conditions: "Test V2 (92.3 on V1), from the image alone, fine-tuned, full test",
      source: {
        text: "These are questions about scientific plots that need numbers to be read off. The human score is 80.47% (5,860 questions on 160 test images, in-house annotators, 5% numeric tolerance).<sup>[1]</sup> The first system we found that reached it is MatCha, with 90.7% (test V2, 92.3 on V1, from the image alone, fine-tuned, full test).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1909.00997" },
          { url: "https://arxiv.org/abs/2212.09662v1" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1909.00997",
    paperUrl: "https://arxiv.org/abs/1909.00997"
  },
  {
    benchmark: "Room-to-Room",
    release: "2017-11-20",
    human: { score: 76, unit: "points", baselineType: "crowd" },
    solved: {
      date: "2024-12-11",
      model: "SRDF",
      score: 78,
      conditions: "SPL, test unseen",
      source: {
        text: "An agent follows spoken-style directions through photographed buildings. The human score is 76 points (test unseen, SPL).<sup>[1]</sup> The first system we found that reached it is SRDF, with 78 points (SPL, test unseen).<sup>[1]</sup> The score weighs success against path length. On plain success rate people are still ahead, 86% against 85%.",
        references: [
          { url: "https://arxiv.org/abs/2412.08467" },
          { url: "https://arxiv.org/abs/1711.07280" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1711.07280",
    paperUrl: "https://arxiv.org/abs/1711.07280"
  },
  {
    benchmark: "MATH-Vision",
    release: "2024-02-22",
    human: { score: 68.82, baselineType: "unspecified", n: 30 },
    solved: {
      date: "2025-03-25",
      model: "Gemini 2.5 Pro (03-25 version)",
      score: 73.3,
      conditions: "Full 3,040-question test, run by ByteDance Seed",
      contested: true,
      source: {
        text: "These are competition maths problems with pictures. The human score is 68.82% (testmini, 304 questions, college or master students).<sup>[1]</sup> The first system we found that reached it is Gemini 2.5 Pro (03-25 version), with 73.3% (full 3,040-question test, run by ByteDance Seed).<sup>[2]</sup> Humans answered the 304-question testmini, the model the full 3,040-question test. Margin 4.5 points.",
        references: [
          { url: "https://mathllm.github.io/mathvision/" },
          { url: "https://arxiv.org/abs/2505.07062" },
          { url: "https://arxiv.org/abs/2402.14804" }
        ]
      }
    },
    url: "https://mathllm.github.io/mathvision/",
    paperUrl: "https://arxiv.org/abs/2402.14804"
  },
  {
    benchmark: "Video-MMMU",
    release: "2025-01-23",
    human: { score: 74.44, baselineType: "unspecified" },
    solved: {
      date: "2025-03-08",
      model: "Kimi k1.6 preview (20250308)",
      score: 75.67,
      conditions: "Authors' own leaderboard, overall accuracy",
      contested: true,
      source: {
        text: "These questions test what a model learns from lecture videos. The human score is 74.44% (overall, senior undergraduates).<sup>[1]</sup> The first system we found that reached it is Kimi k1.6 preview (20250308), with 75.67% (authors' own leaderboard, overall accuracy).<sup>[2]</sup> The margin is only 1.2 points, a preview model whose public release was not confirmed, and its row is no longer in the current leaderboard table. The first match without doubt is OpenAI's o3 with 83.3%, on 16 April 2025.",
        references: [
          { url: "https://arxiv.org/abs/2501.13826" },
          { url: "https://github.com/EvolvingLMMs-Lab/VideoMMMU/blob/a4671a7ba90be05a71bc3094ee22b16a1925dd9b/README.md" }
        ]
      }
    },
    url: "https://videommmu.github.io/",
    paperUrl: "https://arxiv.org/abs/2501.13826"
  },
  {
    benchmark: "MMLongBench-Doc",
    release: "2024-07-01",
    human: { score: 65.8, baselineType: "expert" },
    solved: {
      date: "2025-11-14",
      model: "DocLens with Gemini 2.5 Pro",
      score: 67.6,
      conditions: "Agent scaffold with tools",
      source: {
        text: "These are questions about long documents with tables and figures. The human score is 65.8% (overall accuracy, F1 66.0, the authors' annotators).<sup>[1]</sup> The first system we found that reached it is DocLens with Gemini 2.5 Pro, with 67.6% (agent scaffold with tools).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2407.01523" },
          { url: "https://arxiv.org/abs/2511.11552" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2407.01523",
    paperUrl: "https://arxiv.org/abs/2407.01523"
  },
  {
    benchmark: "ChartMuseum",
    release: "2025-05-19",
    human: { score: 93, baselineType: "collective", n: 6 },
    solved: {
      date: "2026-06-09",
      model: "Claude Mythos 5",
      score: 93.2,
      conditions: "With Python tools and cropping, max effort, mean of five runs, full test; 85.9 without tools",
      contested: true,
      source: {
        text: "These are hard questions about real charts. The human score is 93% (100 random test questions, majority vote of three).<sup>[1]</sup> The first system we found that reached it is Claude Mythos 5, with 93.2% (with Python tools and cropping, max effort, mean of five runs, full test; 85.9 without tools).<sup>[2]</sup> The margin is 0.2 points, vendor self-report with a different grader (Claude Sonnet 4.6 instead of GPT-4.1-mini), and people did only 100 questions.",
        references: [
          { url: "https://arxiv.org/abs/2505.13444" },
          { url: "https://www-cdn.anthropic.com/2f9323abbcc4abe219577539efe19a623c9ca2bd/Claude%20Fable%205%20%26%20Claude%20Mythos%205%20System%20Card.pdf" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2505.13444",
    paperUrl: "https://arxiv.org/abs/2505.13444"
  },
  {
    benchmark: "LibriSpeech test-clean",
    release: "2015-04-01",
    human: { score: 94.17, baselineType: "crowd" },
    solved: {
      date: "2015-04-01",
      model: "Kaldi DNN baseline from the LibriSpeech paper (960h, full 4-gram)",
      score: 94.49,
      conditions: "100 minus word error rate (5.51)",
      source: {
        text: "Systems transcribe clear recordings of audiobooks. Scores are 100 minus the word error rate. The human score is 94.17% (test-clean, better of two Turk transcriptions per clip; 100 minus error, 5.83).<sup>[1]</sup> The first system we found that reached it is Kaldi DNN baseline from the LibriSpeech paper (960h, full 4-gram), with 94.49% (100 minus word error rate, 5.51).<sup>[2]</sup> The exact release day is not known, so the date is approximate.",
        references: [
          { url: "https://arxiv.org/abs/1512.02595" },
          { url: "https://www.danielpovey.com/files/2015_icassp_librispeech.pdf" }
        ]
      }
    },
    url: "https://www.openslr.org/12",
    paperUrl: "https://www.danielpovey.com/files/2015_icassp_librispeech.pdf"
  },
  {
    benchmark: "ESC-50",
    release: "2015-10-13",
    human: { score: 81.3, baselineType: "crowd" },
    solved: {
      date: "2017-08-20",
      model: "ConvRBM filterbanks plus mel energies, CNN (Sailor et al.)",
      score: 86.5,
      conditions: "Score fusion, 5-fold cross-validation",
      source: {
        text: "Systems recognise 50 kinds of everyday sounds. The human score is 81.3% (50 classes).<sup>[1]</sup> The first system we found that reached it is ConvRBM filterbanks plus mel energies, CNN (Sailor et al.), with 86.5% (score fusion, 5-fold cross-validation).<sup>[2]</sup>",
        references: [
          { url: "https://github.com/karolpiczak/ESC-50" },
          { url: "https://www.isca-archive.org/interspeech_2017/sailor17b_interspeech.html" },
          { url: "https://doi.org/10.1145/2733373.2806390" }
        ]
      }
    },
    url: "https://github.com/karolpiczak/ESC-50",
    paperUrl: "https://doi.org/10.1145/2733373.2806390"
  },
  {
    benchmark: "TU-Berlin sketch recognition",
    release: "2012-07-01",
    human: { score: 73.1, baselineType: "crowd" },
    solved: {
      date: "2015-05-27",
      model: "Sketch-a-Net",
      score: 74.9,
      conditions: "First reported in arXiv v2; v1 (2015-01-30) had 72.2",
      source: {
        text: "Systems recognise hand-drawn sketches of 250 kinds of objects. The human score is 73.1% (250 categories).<sup>[1]</sup> The first system we found that reached it is Sketch-a-Net, with 74.9% (first reported in arXiv v2; v1, 2015-01-30 had 72.2).<sup>[1]</sup> The exact release day is not known, so the date is approximate.",
        references: [
          { url: "https://arxiv.org/abs/1501.07873v2" },
          { url: "https://doi.org/10.1145/2185520.2185540" }
        ]
      }
    },
    url: "https://doi.org/10.1145/2185520.2185540",
    paperUrl: "https://doi.org/10.1145/2185520.2185540"
  },
  {
    benchmark: "Labeled Faces in the Wild",
    release: "2007-10-01",
    human: { score: 97.53, baselineType: "crowd" },
    solved: {
      date: "2014-04-15",
      model: "GaussianFace",
      score: 98.52,
      conditions: "Trained with outside data",
      contested: true,
      source: {
        text: "Systems judge whether two photos show the same person. The human score is 97.53% (6,000 pairs, tightly cropped faces, averaged Turk answers).<sup>[1]</sup> The first system we found that reached it is GaussianFace, with 98.52% (trained with outside data).<sup>[2]</sup> It passes only the cropped-face human score; people reach 99.20 on the uncropped images. Against the stricter score, the first we found is DeepID2+ with 99.47%, on 3 December 2014. The exact release day is not known, so the date is approximate.",
        references: [
          { url: "https://www.cs.columbia.edu/CAVE/publications/pdfs/Kumar_ICCV09.pdf" },
          { url: "https://arxiv.org/abs/1404.3840v1" },
          { url: "https://people.cs.umass.edu/~elm/papers/LFW_survey.pdf" }
        ]
      }
    },
    url: "https://people.cs.umass.edu/~elm/papers/LFW_survey.pdf",
    paperUrl: "https://people.cs.umass.edu/~elm/papers/LFW_survey.pdf"
  },
  {
    benchmark: "Switchboard",
    release: "2000-03-01",
    human: { score: 94.1, baselineType: "expert" },
    solved: {
      date: "2016-10-17",
      model: "Microsoft 2016 conversational speech system",
      score: 94.1,
      conditions: "100 minus word error rate (5.9); v2 in February 2017 gives 5.8",
      contested: true,
      source: {
        text: "Systems transcribe telephone conversations. Scores are 100 minus the word error rate. The human score is 94.1% (Switchboard portion, professional two-pass transcription; 100 minus error, 5.9).<sup>[1]</sup> The first system we found that reached it is Microsoft 2016 conversational speech system, with 94.1% (100 minus word error rate, 5.9; v2 in February 2017 gives 5.8).<sup>[2]</sup> It is an exact tie at 5.9, and IBM measured a lower human error of 5.1. Against the stricter score, the first clear pass we found is CAPIO with 95.0%, in December 2017. The exact release day is not known, so the date is approximate.",
        references: [
          { url: "https://arxiv.org/abs/1610.05256" },
          { url: "https://arxiv.org/abs/1610.05256v1" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1610.05256",
    paperUrl: "https://arxiv.org/abs/1610.05256"
  },
  {
    benchmark: "BabyVision",
    release: "2026-01-10",
    human: { score: 94.1, baselineType: "unspecified", n: 16 },
    solved: {
      date: "2026-07-24",
      model: "Claude Opus 5",
      score: 94.1,
      conditions: "With tools, in Claude Code, images enlarged to at least 1,500 pixels; measured by MiniMax",
      contested: true,
      source: {
        text: "These visual tasks need no language or knowledge, only basic seeing. The human score is 94.1% (all 388 questions, adults with at least a bachelor's degree).<sup>[1]</sup> The first system we found that reached it is Claude Opus 5, with 94.1% (with tools, in Claude Code, images enlarged to at least 1,500 pixels; measured by MiniMax).<sup>[2]</sup> It is an exact tie, reported by a competitor with its own image scaling, and tools were allowed. Not verified by the benchmark authors.",
        references: [
          { url: "https://arxiv.org/abs/2601.06521" },
          { url: "https://www.minimax.io/blog/minimax-m31f" }
        ]
      }
    },
    url: "https://unipat.ai/benchmarks/BabyVision",
    paperUrl: "https://arxiv.org/abs/2601.06521"
  },
  {
    benchmark: "VisuLogic",
    release: "2025-04-21",
    human: { score: 51.4, baselineType: "unspecified", n: 100 },
    solved: {
      date: "2026-05-03",
      model: "PEREA 1.0 (ZipMind)",
      score: 52.8,
      conditions: "Perceptor and reasoner scaffold on existing vision models",
      contested: true,
      source: {
        text: "These visual logic puzzles are hard to describe in words. The human score is 51.4% (10 random questions per person out of 1,000, 2 to 5 minutes each).<sup>[1]</sup> The first system we found that reached it is PEREA 1.0 (ZipMind), with 52.8% (perceptor and reasoner scaffold on existing vision models).<sup>[2]</sup> This is a company self-report with no paper or code, original page now gone, margin 1.4 points.",
        references: [
          { url: "https://arxiv.org/abs/2504.15279" },
          { url: "https://visulogic-benchmark.github.io/VisuLogic/" }
        ]
      }
    },
    url: "https://visulogic-benchmark.github.io/VisuLogic/",
    paperUrl: "https://arxiv.org/abs/2504.15279"
  },
  {
    benchmark: "Visual Commonsense Reasoning",
    release: "2018-11-27",
    human: { score: 85, baselineType: "collective" },
    solved: {
      date: "2024-07-10",
      model: "OV-Grounding (anonymous)",
      score: 85,
      conditions: "Q->AR on the hidden test set, scored by the benchmark authors",
      contested: true,
      source: {
        text: "Models answer a question about a film scene and also choose the right reason. The human score is 85% (200 test questions, majority vote of five Turk workers, Q->AR).<sup>[1]</sup> The first system we found that reached it is OV-Grounding (anonymous), with 85% (q->AR on the hidden test set, scored by the benchmark authors).<sup>[2]</sup> It is an exact tie by an anonymous entry with no paper; the human score covers only 200 questions.",
        references: [
          { url: "https://arxiv.org/abs/1811.10830" },
          { url: "https://visualcommonsense.com/leaderboard/" }
        ]
      }
    },
    url: "https://visualcommonsense.com/leaderboard/",
    paperUrl: "https://arxiv.org/abs/1811.10830"
  },
  {
    benchmark: "PathMMU",
    release: "2024-01-29",
    human: { score: 71.8, baselineType: "expert" },
    solved: {
      date: "2024-12-16",
      model: "CPath-Omni",
      score: 72.4,
      conditions: "Fine-tuned, test-tiny, same 1,156 questions",
      contested: true,
      source: {
        text: "These are questions about microscope images of tissue. The human score is 71.8% (test-tiny overall, 1,156 questions, two groups of pathologists averaged).<sup>[1]</sup> The first system we found that reached it is CPath-Omni, with 72.4% (fine-tuned, test-tiny, same 1,156 questions).<sup>[2]</sup> The margin is 0.6 points on 1,156 questions, self-reported.",
        references: [
          { url: "https://arxiv.org/abs/2401.16355" },
          { url: "https://arxiv.org/abs/2412.12077" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2401.16355",
    paperUrl: "https://arxiv.org/abs/2401.16355"
  },
  {
    benchmark: "LVBench",
    lastReported: "2026-09-30",
    release: "2024-06-12",
    human: { score: 94.4, baselineType: "unspecified" },
    solved: {
      date: null,
      source: {
        text: "These are questions about videos that last an hour or more. The human score is 94.4% (average).<sup>[1]</sup> The best score we found is 91.7%, by Gemini 4 Argon.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2406.08035" },
          { url: "https://deepmind.google/models/model-cards/gemini-4-argon/" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2406.08035",
    paperUrl: "https://arxiv.org/abs/2406.08035"
  },
  {
    benchmark: "MMSI-Bench",
    lastReported: "2025-11-18",
    release: "2025-05-29",
    human: { score: 97.2, baselineType: "small-sample", n: 5 },
    solved: {
      date: null,
      source: {
        text: "These questions test spatial reasoning across several images. The human score is 97.2% (1,000 questions, evaluators not involved in annotation).<sup>[1]</sup> The best score we found is 49.2%, by Gemini 3 Pro.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2505.23764" },
          { url: "https://github.com/OpenRobotLab/MMSI-Bench" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2505.23764",
    paperUrl: "https://arxiv.org/abs/2505.23764"
  },
  {
    benchmark: "Radiology's Last Exam",
    lastReported: "2025-11-18",
    release: "2025-09-29",
    human: { score: 83, baselineType: "small-sample", n: 4 },
    solved: {
      date: null,
      source: {
        text: "Models diagnose difficult radiology cases. The human score is 83% (50 cases, board-certified radiologists, trainees 45).<sup>[1]</sup> The best score we found is 51%, by Gemini 3 Pro.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2509.25559" },
          { url: "https://officechai.com/ai/google-gemini-3-becomes-first-model-to-score-higher-than-human-radiology-trainees-in-new-benchmark" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2509.25559",
    paperUrl: "https://arxiv.org/abs/2509.25559"
  },
  {
    benchmark: "Humanity's Sixth Sense",
    lastReported: "2026-11-18",
    release: "2026-10-06",
    human: { score: 93.1, baselineType: "unspecified", n: 20 },
    solved: {
      date: null,
      source: {
        text: "These visual tasks rely on human intuition. The human score is 93.1% (522 tasks, same free-form conditions as the models).<sup>[1]</sup> The best score we found is 75.86%, by Gemini 4 Neon (xhigh).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2610.08966" },
          { url: "https://labs.scale.com/leaderboard/hss" }
        ]
      }
    },
    url: "https://labs.scale.com/leaderboard/hss",
    paperUrl: "https://arxiv.org/abs/2610.08966"
  },
  {
    benchmark: "MMAU",
    lastReported: "2026-04-17",
    release: "2024-10-24",
    human: { score: 82.23, baselineType: "small-sample", n: 8 },
    solved: {
      date: null,
      source: {
        text: "These questions test understanding of speech, sounds and music. The human score is 82.23% (test-mini, university students).<sup>[1]</sup> The best score we found is 82.2%, by Qwen3.5-Omni-Plus.<sup>[2]</sup> A third party lists a slightly higher score without saying which split was used.",
        references: [
          { url: "https://arxiv.org/abs/2410.19168" },
          { url: "https://arxiv.org/abs/2604.15804" }
        ]
      }
    },
    url: "https://sakshi113.github.io/mmau_homepage/",
    paperUrl: "https://arxiv.org/abs/2410.19168"
  },
  {
    benchmark: "Crafter",
    release: "2021-09-14",
    human: { score: 50.5, baselineType: "small-sample", n: 5 },
    solved: {
      date: "2025-07-05",
      model: "EMERALD",
      score: 58.1,
      conditions: "Crafter score after 10 million environment steps; the original standard budget is 1 million",
      source: {
        text: "An agent survives and builds in a small Minecraft-like world. The human score is 50.5% (100 episodes, Crafter score).<sup>[1]</sup> The first system we found that reached it is EMERALD, with 58.1% (crafter score after 10 million environment steps; the original standard budget is 1 million).<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2109.06780" },
          { url: "https://arxiv.org/abs/2507.04075v1" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2109.06780",
    paperUrl: "https://arxiv.org/abs/2109.06780"
  },
  {
    benchmark: "GQA",
    lastReported: "2025-08-09",
    release: "2019-02-25",
    human: { score: 89.3, baselineType: "collective" },
    solved: {
      date: null,
      source: {
        text: "These questions need several reasoning steps about a photo. The human score is 89.3% (4,000 random questions, majority vote of five Turk workers).<sup>[1]</sup> The best score we found is 77.5%, by MV-CoRe.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/1902.09506" },
          { url: "https://arxiv.org/abs/2508.07023" }
        ]
      }
    },
    url: "https://arxiv.org/abs/1902.09506",
    paperUrl: "https://arxiv.org/abs/1902.09506"
  },
  {
    benchmark: "MuirBench",
    lastReported: "2026-02-14",
    release: "2024-06-13",
    human: { score: 93.15, baselineType: "small-sample", n: 2 },
    solved: {
      date: null,
      source: {
        text: "These questions require comparing several images. The human score is 93.15% (overall, two experts).<sup>[1]</sup> The best score we found is 81.8%, by Seed2.0 Pro.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2406.09411" },
          { url: "https://arxiv.org/abs/2607.00248" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2406.09411",
    paperUrl: "https://arxiv.org/abs/2406.09411"
  },
  {
    benchmark: "HourVideo",
    status: "unreported",
    lastReported: "2024-11-07",
    release: "2024-11-07",
    human: { score: 85, baselineType: "small-sample", n: 3 },
    solved: {
      date: null,
      source: {
        text: "These are questions about first-person videos of 20 minutes to two hours. The human score is 85% (213 questions on 14 videos).<sup>[1]</sup> The best score we found is 37.3%, by Gemini 1.5 Pro.<sup>[1]</sup> No scores for newer models were found.",
        references: [
          { url: "https://arxiv.org/abs/2411.04998" }
        ]
      }
    },
    url: "https://hourvideo.stanford.edu",
    paperUrl: "https://arxiv.org/abs/2411.04998"
  },
  {
    benchmark: "CausalVQA",
    lastReported: "2025-06-11",
    release: "2025-06-11",
    human: { score: 84.78, baselineType: "crowd", n: 273 },
    solved: {
      date: null,
      source: {
        text: "These questions test cause and effect in real videos. The human score is 84.78% (test set, 15 annotators per item, bootstrapped paired accuracy).<sup>[1]</sup> The best score we found is 61.66%, by Gemini 2.5 Flash.<sup>[1]</sup> The live leaderboard could not be reached, so newer results may exist.",
        references: [
          { url: "https://arxiv.org/abs/2506.09943" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2506.09943",
    paperUrl: "https://arxiv.org/abs/2506.09943"
  },
  {
    benchmark: "MMSU",
    lastReported: "2026-04-17",
    release: "2025-06-05",
    human: { score: 89.72, baselineType: "unspecified", n: 15 },
    solved: {
      date: null,
      source: {
        text: "These questions test understanding of spoken language, including tone. The human score is 89.72% (1,000 sampled questions out of 5,000).<sup>[1]</sup> The best score we found is 82.8%, by Qwen3.5-Omni-Plus.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2506.04779" },
          { url: "https://arxiv.org/abs/2604.15804" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2506.04779",
    paperUrl: "https://arxiv.org/abs/2506.04779"
  },
  {
    benchmark: "OmniSpatial",
    lastReported: "2025-08-07",
    release: "2025-06-03",
    human: { score: 92.63, baselineType: "collective", n: 6 },
    solved: {
      date: null,
      source: {
        text: "These questions test advanced spatial reasoning. The human score is 92.63% (three annotators per question, majority vote, graduate students).<sup>[1]</sup> The best score we found is 59.9%, by GPT-5.<sup>[2]</sup> The paper also gives an average of 89% in an appendix.",
        references: [
          { url: "https://arxiv.org/abs/2506.03135" },
          { url: "https://arxiv.org/abs/2508.13142" }
        ]
      }
    },
    url: "https://qizekun.github.io/omnispatial/",
    paperUrl: "https://arxiv.org/abs/2506.03135"
  },
  {
    benchmark: "SQA3D",
    lastReported: "2026-10-12",
    release: "2022-10-14",
    human: { score: 90.06, baselineType: "crowd" },
    solved: {
      date: null,
      source: {
        text: "A system answers questions about a 3D room from a given position. The human score is 90.06% (test, amateur Turk workers).<sup>[1]</sup> The best score we found is 61.2%, by EgoAlign.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2210.07474" },
          { url: "https://arxiv.org/abs/2610.16176" }
        ]
      }
    },
    url: "https://sqa3d.github.io",
    paperUrl: "https://arxiv.org/abs/2210.07474"
  },
  {
    benchmark: "MM-IQ",
    lastReported: "2025-04-16",
    release: "2025-02-02",
    human: { score: 51.27, baselineType: "unspecified" },
    solved: {
      date: null,
      source: {
        text: "These are visual puzzles like those in intelligence tests. The human score is 51.27% (overall).<sup>[1]</sup> The best score we found is 33.17%, by OpenAI o3.<sup>[1]</sup> No scores for newer models were found, so it may have been passed unnoticed.",
        references: [
          { url: "https://arxiv.org/abs/2502.00698" }
        ]
      }
    },
    url: "https://acechq.github.io/MMIQ-benchmark/",
    paperUrl: "https://arxiv.org/abs/2502.00698"
  },
  {
    benchmark: "TOMATO",
    lastReported: "2026-06-23",
    release: "2024-10-30",
    human: { score: 95.2, baselineType: "small-sample" },
    solved: {
      date: null,
      source: {
        text: "These questions can only be answered by following motion in a video. The human score is 95.2% (video input, the project's own annotators, four listed).<sup>[1]</sup> The best score we found is 79.5%, by Seed 2.1 Pro.<sup>[2]</sup>",
        references: [
          { url: "https://arxiv.org/abs/2410.23266" },
          { url: "https://llm-stats.com/benchmarks/tomato" }
        ]
      }
    },
    url: "https://arxiv.org/abs/2410.23266",
    paperUrl: "https://arxiv.org/abs/2410.23266"
  },
  {
    benchmark: "Windows Agent Arena",
    lastReported: "2026-01-28",
    release: "2024-09-12",
    human: { score: 74.5, baselineType: "single", n: 1 },
    solved: {
      date: null,
      source: {
        text: "Agents carry out tasks in Windows. The human score is 74.5% (all tasks, one casual Windows user without help).<sup>[1]</sup> The best score we found is 57.5%, by CUA-Skill agent with GPT-5, best of three attempts.<sup>[2]</sup> The baseline is a single person, so treat it with care.",
        references: [
          { url: "https://arxiv.org/abs/2409.08264" },
          { url: "https://arxiv.org/abs/2601.21123" }
        ]
      }
    },
    url: "https://microsoft.github.io/WindowsAgentArena/",
    paperUrl: "https://arxiv.org/abs/2409.08264"
  },
  {
    benchmark: "DocVQA",
    lastReported: "2025-09-23",
    release: "2020-07-01",
    human: { score: 98.1, unit: "points", baselineType: "small-sample" },
    solved: {
      date: null,
      source: {
        text: "These are questions about scanned documents. The human score is 98.1 points (full test split, ANLS times 100, a few volunteers from the authors’ institution).<sup>[1]</sup> The best score we found is 97.1 points, by Qwen3-VL-235B, as listed by an aggregator.<sup>[2]</sup> The 94.36 often compared with model scores is human accuracy, a different measure.",
        references: [
          { url: "https://arxiv.org/abs/2007.00398" },
          { url: "https://llm-stats.com/benchmarks/docvqatest" }
        ]
      }
    },
    url: "https://www.docvqa.org/",
    paperUrl: "https://arxiv.org/abs/2007.00398"
  },
  {
    benchmark: "BrowseComp",
    release: "2025-04-10",
    human: { score: 25.2, baselineType: "crowd" },
    solved: {
      date: "2025-02-02",
      model: "Deep Research (OpenAI)",
      score: 51.5,
      conditions: "in the benchmark paper, with browsing",
      source: {
        text: "These questions have short answers that are very hard to find on the web. The human score is 25.2% (1,255 questions, giving up allowed after two hours).<sup>[1]</sup> The first system we found that reached it is Deep Research (OpenAI), with 51.5% (in the benchmark paper, with browsing).<sup>[1]</sup> The model is older than the benchmark, so the interval is negative. People solved 29.2% of the questions, but only 86.4% of those answers were right, which gives 25.2%.",
        references: [
          { url: "https://arxiv.org/abs/2504.12516" },
          { url: "https://openai.com/index/browsecomp/" }
        ]
      }
    },
    url: "https://openai.com/index/browsecomp/",
    paperUrl: "https://arxiv.org/abs/2504.12516"
  }
];
