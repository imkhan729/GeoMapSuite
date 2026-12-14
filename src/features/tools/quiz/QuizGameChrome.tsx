'use client';

import React, { useEffect, useState } from 'react';
import { US_MAP_VIEW_BOX, US_STATE_PATHS } from '@/lib/geo/us-state-paths';
import {
  challengeQuery,
  challengeText,
  parseChallenge,
  type ChallengeScore,
  type QuizMode,
} from '@/lib/tools/quiz';

/**
 * Shared game layer for the states + capitals quizzes: progress bar,
 * prominent score, streak, Quiz/Learn mode toggle, optional region
 * practice, challenge banner, and the end-screen share card.
 * Animation CSS lives here (not globals) and honors reduced motion.
 */
export function QuizAnimationStyles() {
  return (
    <style>{`
      .quiz-path { transition: fill 0.45s ease; }
      .quiz-shake { animation: quiz-shake 0.35s ease; }
      @keyframes quiz-shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-3px); }
        75% { transform: translateX(3px); }
      }
      @media (prefers-reduced-motion: reduce) {
        .quiz-path { transition: none; }
        .quiz-shake { animation: none; }
      }
    `}</style>
  );
}

/** Challenge score from ?score=&total=, read after mount (no SSR mismatch). */
export function useChallenge(): ChallengeScore | null {
  const [challenge, setChallenge] = useState<ChallengeScore | null>(null);
  useEffect(() => {
    setChallenge(parseChallenge(window.location.search));
  }, []);
  return challenge;
}

export function ChallengeBanner({ challenge }: { challenge: ChallengeScore | null }) {
  if (!challenge) return null;
  return (
    <p className="rounded-xl border border-[#e8c48a] bg-[#fdf6e9] px-4 py-3 text-sm font-medium text-[#1a1a18]" role="status">
      Challenge: someone scored{' '}
      <strong className="tabular-nums">{challenge.score}/{challenge.total}</strong> on this quiz.
      Beat it!
    </p>
  );
}

interface QuizHudProps {
  mode: QuizMode;
  onModeChange: (mode: QuizMode) => void;
  /** Questions answered so far. */
  answered: number;
  total: number;
  firstTryCorrect: number;
  streak: number;
  bestStreak: number;
  finished: boolean;
  /** Optional region-practice picker (states quiz). */
  region?: string;
  regions?: { id: string; label: string; count: number }[];
  onRegionChange?: (region: string) => void;
}

export function QuizHud({
  mode,
  onModeChange,
  answered,
  total,
  firstTryCorrect,
  streak,
  bestStreak,
  finished,
  region,
  regions,
  onRegionChange,
}: QuizHudProps) {
  const progress = total > 0 ? Math.round((Math.min(answered, total) / total) * 100) : 0;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex rounded-xl border border-[#e0ddd6] bg-white p-1"
          role="group"
          aria-label="Quiz mode"
        >
          {(['quiz', 'learn'] as QuizMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onModeChange(m)}
              aria-pressed={mode === m}
              className={`min-h-[44px] rounded-lg px-4 text-sm font-semibold capitalize transition-colors ${
                mode === m ? 'bg-[#0b5c3f] text-white' : 'text-[#43564c] hover:bg-[#e7f1e9]'
              }`}
            >
              {m === 'quiz' ? 'Quiz' : 'Learn'}
            </button>
          ))}
        </div>

        {regions && onRegionChange && (
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#43564c]">
            Practice
            <select
              value={region ?? 'all'}
              onChange={(e) => onRegionChange(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#e0ddd6] bg-white px-3 text-sm font-semibold text-[#1a1a18] focus:border-[#0b5c3f] focus:outline-none"
              aria-label="Practice region"
            >
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label} ({r.count})
                </option>
              ))}
            </select>
          </label>
        )}

        {mode === 'quiz' && (
          <div className="ml-auto flex flex-wrap items-center gap-2" aria-live="polite">
            <span className="rounded-xl bg-[#e7f1e9] px-3 py-2 text-sm font-semibold text-[#06301f]">
              Score{' '}
              <span className="text-xl font-bold tabular-nums">{firstTryCorrect}</span>
              <span className="tabular-nums text-[#43564c]"> / {total}</span>
            </span>
            <span
              className="rounded-xl bg-[#fdf6e9] px-3 py-2 text-sm font-semibold text-[#7a4a06]"
              title={`Best streak this run: ${bestStreak}`}
            >
              Streak <span className="tabular-nums">{streak}</span>
              <span className="font-normal text-[#a06a1c]"> · best {bestStreak}</span>
            </span>
          </div>
        )}
      </div>

      {mode === 'quiz' && (
        <div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-[#e7f1e9]"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={Math.min(answered, total)}
            aria-valuetext={`${Math.min(answered, total)} of ${total} answered`}
          >
            <div
              className="h-full rounded-full bg-[#0b5c3f] transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-xs tabular-nums text-[#61756a]">
            {finished ? 'Complete' : `${Math.min(answered + 1, total)} of ${total}`} · {progress}%
          </p>
        </div>
      )}
    </div>
  );
}

interface QuizEndCardProps {
  quizTitle: string;
  score: number;
  total: number;
  bestStreak: number;
  /** Postal codes missed at least once (colored as missed on the card). */
  missedCodes: ReadonlySet<string>;
  /** Postal codes that were in this run (others render pale). */
  includedCodes: ReadonlySet<string>;
  onPlayAgain: () => void;
  children?: React.ReactNode;
}

/** End screen: share-card map (found vs missed), challenge copy link, replay. */
export function QuizEndCard({
  quizTitle,
  score,
  total,
  bestStreak,
  missedCodes,
  includedCodes,
  onPlayAgain,
  children,
}: QuizEndCardProps) {
  const [copied, setCopied] = useState(false);
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;

  const copyChallenge = async () => {
    const url = `${window.location.origin}${window.location.pathname}${challengeQuery(score, total)}`;
    const text = `${challengeText(quizTitle, score, total)} ${url}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-[#c7ded2] bg-[#f4f8f5] p-5" aria-live="polite">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="font-serif text-2xl font-semibold text-[#1a1a18]">
          Score: <span className="tabular-nums">{score} / {total}</span> ({percent}%)
        </h2>
        <span className="text-sm font-medium text-[#7a4a06]">
          Best streak: <span className="tabular-nums">{bestStreak}</span>
        </span>
      </div>

      <figure className="rounded-2xl border border-[#dfe6dc] bg-white p-3">
        <svg
          viewBox={US_MAP_VIEW_BOX}
          className="block w-full"
          role="img"
          aria-label={`Result map: ${score} of ${total} answered correctly on the first try; missed states are shown in rust.`}
        >
          {US_STATE_PATHS.filter((s) => s.code !== 'DC' && s.code !== 'PR').map((state) => (
            <path
              key={state.code}
              d={state.d}
              className="quiz-path"
              fill={
                !includedCodes.has(state.code)
                  ? '#eef2ee'
                  : missedCodes.has(state.code)
                    ? '#c65d3b'
                    : '#0b5c3f'
              }
              stroke="#ffffff"
              strokeWidth={0.7}
            >
              <title>{state.name}{includedCodes.has(state.code) ? (missedCodes.has(state.code) ? ' — missed' : ' — first try') : ''}</title>
            </path>
          ))}
        </svg>
        <figcaption className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs text-[#43564c]">
          <span><span aria-hidden="true" className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#0b5c3f]" />First try</span>
          <span><span aria-hidden="true" className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#c65d3b]" />Missed</span>
          {includedCodes.size < 50 && (
            <span><span aria-hidden="true" className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#eef2ee] ring-1 ring-[#dfe6dc]" />Not in this run</span>
          )}
        </figcaption>
      </figure>

      {children}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copyChallenge}
          className="min-h-[44px] rounded-xl bg-[#0b5c3f] px-4 text-sm font-semibold text-white hover:bg-[#084a33]"
        >
          {copied ? 'Challenge link copied' : 'Copy challenge link'}
        </button>
        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-[44px] rounded-xl border border-[#0b5c3f] px-4 text-sm font-semibold text-[#084a33] hover:bg-[#e7f1e9]"
        >
          Play again (reshuffled)
        </button>
      </div>
      <p className="text-xs text-[#61756a]">
        The challenge link carries your score ({score}/{total}) so a friend sees the target before
        they start. No account, nothing uploaded.
      </p>
    </section>
  );
}
