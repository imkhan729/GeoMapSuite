/**
 * Pure quiz logic shared by /tools/us-states-map-quiz/ and
 * /tools/us-state-capitals-quiz/. Deterministic for a given seed so the
 * server-rendered first question matches hydration; "restart" reseeds
 * with Math.random() on the client.
 */

/** Small deterministic PRNG (mulberry32). Seed 0 is allowed. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates shuffle copy; never mutates the input. */
export function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface QuizState<T> {
  /** Question order. */
  order: T[];
  /** Index of the current question; === order.length when finished. */
  index: number;
  /** Questions answered correctly on the first try. */
  firstTryCorrect: number;
  /** Total wrong attempts across the quiz. */
  mistakes: number;
  /** Whether the current question already had a wrong attempt. */
  currentHadMistake: boolean;
  /** Items missed at least once (for the review list). */
  missed: T[];
  /** Consecutive first-try correct answers right now. */
  streak: number;
  /** Longest first-try streak this run. */
  bestStreak: number;
}

/** Quiz = scored questions; Learn = unscored study (answers revealed). */
export type QuizMode = 'quiz' | 'learn';

export function createQuiz<T>(items: readonly T[], seed: number): QuizState<T> {
  return {
    order: shuffled(items, mulberry32(seed)),
    index: 0,
    firstTryCorrect: 0,
    mistakes: 0,
    currentHadMistake: false,
    missed: [],
    streak: 0,
    bestStreak: 0,
  };
}

export function currentQuestion<T>(state: QuizState<T>): T | null {
  return state.index < state.order.length ? state.order[state.index] : null;
}

export function isFinished<T>(state: QuizState<T>): boolean {
  return state.index >= state.order.length;
}

/**
 * Record an attempt at the current question. A correct answer advances;
 * a wrong answer stays on the same question and records a mistake
 * (the item joins the review list once).
 */
export function answerQuestion<T>(
  state: QuizState<T>,
  correct: boolean,
  keyOf: (item: T) => string,
): QuizState<T> {
  const current = currentQuestion(state);
  if (!current) return state;
  if (!correct) {
    const alreadyMissed = state.missed.some((m) => keyOf(m) === keyOf(current));
    return {
      ...state,
      mistakes: state.mistakes + 1,
      currentHadMistake: true,
      missed: alreadyMissed ? state.missed : [...state.missed, current],
      streak: 0,
    };
  }
  const streak = state.currentHadMistake ? 0 : state.streak + 1;
  return {
    ...state,
    index: state.index + 1,
    firstTryCorrect: state.currentHadMistake
      ? state.firstTryCorrect
      : state.firstTryCorrect + 1,
    currentHadMistake: false,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
  };
}

/** First-try score as a whole-number percentage; 0 for an empty quiz. */
export function scorePercent<T>(state: QuizState<T>): number {
  if (state.order.length === 0) return 0;
  return Math.round((state.firstTryCorrect / state.order.length) * 100);
}

export function gradeMessage(percent: number): string {
  if (percent >= 100) return 'Perfect score — every answer right on the first try.';
  if (percent >= 90) return 'Excellent — near-perfect geography knowledge.';
  if (percent >= 75) return 'Strong score. Review the missed items below and try again.';
  if (percent >= 50) return 'Good start. The review list below shows what to practice.';
  return 'Keep practicing — use the review list below, then restart the quiz.';
}

/**
 * Build `count` multiple-choice options containing the correct item plus
 * distinct distractors, shuffled. Distractors never repeat the correct
 * item's key or each other.
 */
export function buildOptions<T>(
  correct: T,
  pool: readonly T[],
  count: number,
  rng: () => number,
  keyOf: (item: T) => string,
): T[] {
  const seen = new Set([keyOf(correct)]);
  const distractors: T[] = [];
  for (const candidate of shuffled(pool, rng)) {
    if (distractors.length >= count - 1) break;
    const key = keyOf(candidate);
    if (seen.has(key)) continue;
    seen.add(key);
    distractors.push(candidate);
  }
  return shuffled([correct, ...distractors], rng);
}

/** Answered share of the quiz as a whole-number percentage (progress bar). */
export function progressPercent<T>(state: QuizState<T>): number {
  if (state.order.length === 0) return 0;
  return Math.round((Math.min(state.index, state.order.length) / state.order.length) * 100);
}

/** Analytics score band for a percentage; bands unchanged since launch. */
export function scoreBand(percent: number): '90-100' | '75-89' | '50-74' | '0-49' {
  if (percent >= 90) return '90-100';
  if (percent >= 75) return '75-89';
  if (percent >= 50) return '50-74';
  return '0-49';
}

/**
 * Region-practice subset: items whose region matches, or every item for
 * 'all'/unknown regions. Order is preserved; createQuiz shuffles.
 */
export function itemsForRegion<T>(
  items: readonly T[],
  region: string,
  regionOf: (item: T) => string,
): T[] {
  if (!region || region === 'all') return [...items];
  const subset = items.filter((item) => regionOf(item) === region);
  return subset.length > 0 ? subset : [...items];
}

export interface ChallengeScore {
  score: number;
  total: number;
}

/** `?score=42&total=50` challenge-link query for a finished run. */
export function challengeQuery(score: number, total: number): string {
  return `?score=${Math.max(0, Math.trunc(score))}&total=${Math.max(0, Math.trunc(total))}`;
}

/**
 * Parse a challenge score from a query string. Returns null unless both
 * params are integers with 0 <= score <= total and 1 <= total <= 500, so
 * hand-edited links can never render nonsense challenges.
 */
export function parseChallenge(search: string): ChallengeScore | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const scoreRaw = params.get('score');
  const totalRaw = params.get('total');
  if (scoreRaw === null || totalRaw === null) return null;
  if (!/^\d+$/.test(scoreRaw) || !/^\d+$/.test(totalRaw)) return null;
  const score = Number(scoreRaw);
  const total = Number(totalRaw);
  if (total < 1 || total > 500 || score > total) return null;
  return { score, total };
}

/** Share/challenge copy paired with the challenge link. */
export function challengeText(quizTitle: string, score: number, total: number): string {
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  return `I scored ${score}/${total} (${percent}%) on the ${quizTitle}. Can you beat it?`;
}
