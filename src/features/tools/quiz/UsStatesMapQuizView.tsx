'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { US_MAP_VIEW_BOX, US_STATE_PATHS } from '@/lib/geo/us-state-paths';
import type { UsStatePath } from '@/lib/geo/us-state-paths';
import {
  answerQuestion,
  createQuiz,
  currentQuestion,
  gradeMessage,
  isFinished,
  itemsForRegion,
  scoreBand,
  scorePercent,
  type QuizMode,
} from '@/lib/tools/quiz';
import { trackQuizComplete } from '@/lib/analytics';
import {
  ChallengeBanner,
  QuizAnimationStyles,
  QuizEndCard,
  QuizHud,
  useChallenge,
} from './QuizGameChrome';

const STATES = US_STATE_PATHS.filter((s) => s.code !== 'DC' && s.code !== 'PR');
const INITIAL_SEED = 20261213;

/** Census regions by postal code (matches states-registry region field). */
const REGION_BY_CODE: Record<string, string> = Object.fromEntries(
  Object.entries({
    Northeast: ['CT', 'ME', 'MA', 'NH', 'NJ', 'NY', 'PA', 'RI', 'VT'],
    Midwest: ['IL', 'IN', 'IA', 'KS', 'MI', 'MN', 'MO', 'NE', 'ND', 'OH', 'SD', 'WI'],
    South: ['AL', 'AR', 'DE', 'FL', 'GA', 'KY', 'LA', 'MD', 'MS', 'NC', 'OK', 'SC', 'TN', 'TX', 'VA', 'WV'],
    West: ['AK', 'AZ', 'CA', 'CO', 'HI', 'ID', 'MT', 'NV', 'NM', 'OR', 'UT', 'WA', 'WY'],
  }).flatMap(([region, codes]) => codes.map((code) => [code, region])),
);
const REGIONS = [
  { id: 'all', label: 'All states', count: STATES.length },
  ...['Northeast', 'Midwest', 'South', 'West'].map((region) => ({
    id: region,
    label: region,
    count: STATES.filter((s) => REGION_BY_CODE[s.code] === region).length,
  })),
];

/**
 * /tools/us-states-map-quiz/ — click (or keyboard-select) the named
 * state on a real Census-derived state outline map. Game layer: progress,
 * score, streak, Quiz/Learn modes, region practice, challenge links.
 * The first question order is seeded so server HTML matches hydration;
 * restart/region changes reshuffle on the client.
 */
export function UsStatesMapQuizView() {
  const [mode, setMode] = useState<QuizMode>('quiz');
  const [region, setRegion] = useState('all');
  const [quiz, setQuiz] = useState(() => createQuiz(STATES, INITIAL_SEED));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wrongCode, setWrongCode] = useState<string | null>(null);
  const [selectValue, setSelectValue] = useState('');
  const [learned, setLearned] = useState<UsStatePath | null>(null);
  const challenge = useChallenge();

  const current = currentQuestion(quiz);
  const finished = isFinished(quiz);
  const quizCompleteTracked = useRef(false);
  useEffect(() => {
    if (finished && !quizCompleteTracked.current) {
      quizCompleteTracked.current = true;
      trackQuizComplete('us-states-map-quiz', scoreBand(scorePercent(quiz)));
    }
    if (!finished) quizCompleteTracked.current = false;
  }, [finished, quiz]);
  const foundCodes = useMemo(
    () => new Set(quiz.order.slice(0, quiz.index).map((s) => s.code)),
    [quiz],
  );
  const remaining = useMemo(
    () => quiz.order.filter((s) => !foundCodes.has(s.code)).sort((a, b) => a.name.localeCompare(b.name)),
    [quiz, foundCodes],
  );

  const startRun = (nextRegion: string) => {
    const items = itemsForRegion(STATES, nextRegion, (s) => REGION_BY_CODE[s.code] ?? '');
    setQuiz(createQuiz(items, Math.floor(Math.random() * 2 ** 31)));
    setFeedback(null);
    setWrongCode(null);
    setSelectValue('');
  };

  const attempt = (state: UsStatePath) => {
    if (mode === 'learn') {
      setLearned(state);
      return;
    }
    if (!current || finished) return;
    if (state.code === current.code) {
      setFeedback(
        quiz.currentHadMistake
          ? `Correct — that is ${current.name}.`
          : `Correct — ${current.name}, first try.`,
      );
      setWrongCode(null);
      setSelectValue('');
      setQuiz((q) => answerQuestion(q, true, (s) => s.code));
    } else {
      setFeedback(`That is ${state.name}. Find ${current.name}.`);
      setWrongCode(state.code);
      setQuiz((q) => answerQuestion(q, false, (s) => s.code));
    }
  };

  const restart = () => startRun(region);

  return (
    <div className="space-y-5">
      <QuizAnimationStyles />
      <ChallengeBanner challenge={challenge} />
      <QuizHud
        mode={mode}
        onModeChange={setMode}
        answered={quiz.index}
        total={quiz.order.length}
        firstTryCorrect={quiz.firstTryCorrect}
        streak={quiz.streak}
        bestStreak={quiz.bestStreak}
        finished={finished}
        region={region}
        regions={REGIONS}
        onRegionChange={(next) => {
          setRegion(next);
          setMode('quiz');
          startRun(next);
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-semibold text-[#1a1a18]" aria-live="polite">
          {mode === 'learn' ? (
            <>Learn: <span className="text-[#235c41]">tap any state to see its name</span></>
          ) : finished ? (
            <>Quiz complete: {quiz.firstTryCorrect} / {quiz.order.length} first-try ({scorePercent(quiz)}%)</>
          ) : (
            <>Find: <span className="text-[#235c41]">{current?.name}</span>
              <span className="ml-3 text-sm font-normal text-[#737067]">
                {quiz.mistakes} mistakes
              </span>
            </>
          )}
        </p>
        {mode === 'quiz' && (
          <button
            type="button"
            onClick={restart}
            className="min-h-[44px] rounded-xl bg-[#2a6e4e] px-4 text-sm font-semibold text-white hover:bg-[#235c41]"
          >
            {finished ? 'Play again (reshuffled)' : 'Restart quiz'}
          </button>
        )}
      </div>

      {mode === 'learn' && (
        <p aria-live="polite" className="rounded-xl border border-[#e8e6e1] bg-[#fcfbf9] px-4 py-3 text-sm text-[#1a1a18]">
          {learned
            ? <><strong>{learned.name}</strong> ({learned.code}) — {REGION_BY_CODE[learned.code]} region. Tap another state, or switch to Quiz when ready.</>
            : 'No scoring in Learn mode. Click or Tab to any state to reveal its name and region.'}
        </p>
      )}

      {mode === 'quiz' && feedback && !finished && (
        <p aria-live="polite" className="rounded-xl border border-[#e8e6e1] bg-[#fcfbf9] px-4 py-3 text-sm text-[#1a1a18]">
          {feedback}
        </p>
      )}

      <figure className="rounded-2xl border border-[#e8e6e1] bg-white p-3">
        <svg
          viewBox={US_MAP_VIEW_BOX}
          className="block w-full"
          role="group"
          aria-label={
            mode === 'learn'
              ? 'Map of the 50 US states. Click a state to learn its name, or use the select list below.'
              : 'Map of the 50 US states. Click the state named in the prompt, or use the select list below.'
          }
        >
          {STATES.map((state) => {
            const found = mode === 'quiz' && foundCodes.has(state.code);
            const wrong = mode === 'quiz' && wrongCode === state.code;
            const isLearned = mode === 'learn' && learned?.code === state.code;
            return (
              <path
                key={state.code}
                d={state.d}
                tabIndex={mode === 'quiz' && (finished || found) ? -1 : 0}
                role="button"
                aria-label={state.name}
                onClick={() => attempt(state)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    attempt(state);
                  }
                }}
                className={`quiz-path cursor-pointer focus:outline-none${wrong ? ' quiz-shake' : ''}`}
                fill={found ? '#2a6e4e' : wrong ? '#fca5a5' : isLearned ? '#e8a33d' : '#eef2ee'}
                stroke="#8a9a8e"
                strokeWidth={0.7}
              >
                <title>{state.name}</title>
              </path>
            );
          })}
        </svg>
        <figcaption className="pt-2 text-xs text-[#737067]">
          State outlines derived from US Census Bureau cartographic boundary files (via us-atlas);
          Alaska, Hawaii, and Puerto Rico insets are not to scale. DC and Puerto Rico are shown on
          some site maps but are not part of this 50-state quiz.
        </figcaption>
      </figure>

      {mode === 'learn' ? (
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-[#1a1a18]">
            Keyboard alternative: choose a state from this list
          </span>
          <select
            value={learned?.code ?? ''}
            onChange={(e) => {
              const state = STATES.find((s) => s.code === e.target.value);
              if (state) setLearned(state);
            }}
            className="min-h-[44px] rounded-xl border border-[#e0ddd6] bg-white px-4 text-base text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
          >
            <option value="">Select a state…</option>
            {[...STATES].sort((a, b) => a.name.localeCompare(b.name)).map((s) => (
              <option key={s.code} value={s.code}>{s.name}</option>
            ))}
          </select>
        </label>
      ) : !finished && (
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const state = STATES.find((s) => s.code === selectValue);
            if (state) attempt(state);
          }}
        >
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-[#1a1a18]">
              Keyboard alternative: choose the state from this list
            </span>
            <select
              value={selectValue}
              onChange={(e) => setSelectValue(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#e0ddd6] bg-white px-4 text-base text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
            >
              <option value="">Select a state…</option>
              {remaining.map((s) => (
                <option key={s.code} value={s.code}>{s.name}</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={!selectValue}
            className="min-h-[44px] rounded-xl border border-[#2a6e4e] px-4 text-sm font-semibold text-[#235c41] hover:bg-[#f4f8f5] disabled:opacity-50"
          >
            Answer
          </button>
          <p className="w-full text-xs text-[#737067]">
            You can also Tab to a state on the map and press Enter. Small northeastern states are
            easier to answer from the list.
          </p>
        </form>
      )}

      {mode === 'quiz' && finished && (
        <QuizEndCard
          quizTitle="US States Map Quiz"
          score={quiz.firstTryCorrect}
          total={quiz.order.length}
          bestStreak={quiz.bestStreak}
          missedCodes={new Set(quiz.missed.map((s) => s.code))}
          includedCodes={new Set(quiz.order.map((s) => s.code))}
          onPlayAgain={restart}
        >
          <p className="text-sm text-[#54524b]">{gradeMessage(scorePercent(quiz))}</p>
          {quiz.missed.length > 0 ? (
            <div className="text-sm text-[#54524b]">
              <strong className="text-[#1a1a18]">Review these states:</strong>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {quiz.missed.map((s) => (
                  <li key={s.code} className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#8a3a20] ring-1 ring-[#e8c4b4]">
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-[#54524b]">No missed states — flawless map knowledge.</p>
          )}
          <p className="text-sm text-[#54524b]">
            Next: try the{' '}
            <Link href="/tools/us-state-capitals-quiz/" className="font-semibold text-[#2a6e4e] hover:underline">US State Capitals Quiz</Link>{' '}
            or print the{' '}
            <Link href="/maps/blank/united-states/worksheet/" className="font-semibold text-[#2a6e4e] hover:underline">US states map worksheet</Link>.
          </p>
        </QuizEndCard>
      )}
    </div>
  );
}
