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
  scorePercent,
} from '@/lib/tools/quiz';
import { trackQuizComplete } from '@/lib/analytics';

const STATES = US_STATE_PATHS.filter((s) => s.code !== 'DC' && s.code !== 'PR');
const INITIAL_SEED = 20261213;

/**
 * /tools/us-states-map-quiz/ — click (or keyboard-select) the named
 * state on a real Census-derived state outline map. The first question
 * order is seeded so server HTML matches hydration; restart reshuffles.
 */
export function UsStatesMapQuizView() {
  const [quiz, setQuiz] = useState(() => createQuiz(STATES, INITIAL_SEED));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wrongCode, setWrongCode] = useState<string | null>(null);
  const [selectValue, setSelectValue] = useState('');

  const current = currentQuestion(quiz);
  const finished = isFinished(quiz);
  const quizCompleteTracked = useRef(false);
  useEffect(() => {
    if (finished && !quizCompleteTracked.current) {
      quizCompleteTracked.current = true;
      const pct = scorePercent(quiz);
      trackQuizComplete('us-states-map-quiz', pct >= 90 ? '90-100' : pct >= 75 ? '75-89' : pct >= 50 ? '50-74' : '0-49');
    }
    if (!finished) quizCompleteTracked.current = false;
  }, [finished, quiz]);
  const foundCodes = useMemo(
    () => new Set(quiz.order.slice(0, quiz.index).map((s) => s.code)),
    [quiz],
  );
  const remaining = useMemo(
    () => STATES.filter((s) => !foundCodes.has(s.code)).sort((a, b) => a.name.localeCompare(b.name)),
    [foundCodes],
  );

  const attempt = (state: UsStatePath) => {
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

  const restart = () => {
    setQuiz(createQuiz(STATES, Math.floor(Math.random() * 2 ** 31)));
    setFeedback(null);
    setWrongCode(null);
    setSelectValue('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-semibold text-[#1a1a18]" aria-live="polite">
          {finished ? (
            <>Quiz complete: {quiz.firstTryCorrect} / {quiz.order.length} first-try ({scorePercent(quiz)}%)</>
          ) : (
            <>Find: <span className="text-[#235c41]">{current?.name}</span>
              <span className="ml-3 text-sm font-normal text-[#737067]">
                {quiz.index + 1} of {quiz.order.length} · {quiz.firstTryCorrect} first-try correct · {quiz.mistakes} mistakes
              </span>
            </>
          )}
        </p>
        <button
          type="button"
          onClick={restart}
          className="rounded-xl bg-[#2a6e4e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#235c41]"
        >
          {finished ? 'Play again (reshuffled)' : 'Restart quiz'}
        </button>
      </div>

      {feedback && !finished && (
        <p aria-live="polite" className="rounded-xl border border-[#e8e6e1] bg-[#fcfbf9] px-4 py-3 text-sm text-[#1a1a18]">
          {feedback}
        </p>
      )}

      <figure className="rounded-2xl border border-[#e8e6e1] bg-white p-3">
        <svg
          viewBox={US_MAP_VIEW_BOX}
          className="block w-full"
          role="group"
          aria-label="Map of the 50 US states. Click the state named in the prompt, or use the select list below."
        >
          {STATES.map((state) => {
            const found = foundCodes.has(state.code);
            const wrong = wrongCode === state.code;
            return (
              <path
                key={state.code}
                d={state.d}
                tabIndex={finished || found ? -1 : 0}
                role="button"
                aria-label={state.name}
                onClick={() => attempt(state)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    attempt(state);
                  }
                }}
                className="cursor-pointer focus:outline-none"
                fill={found ? '#2a6e4e' : wrong ? '#fca5a5' : '#eef2ee'}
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

      {!finished && (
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
              className="rounded-xl border border-[#e0ddd6] bg-white px-4 py-3 text-base text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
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
            className="rounded-xl border border-[#2a6e4e] px-4 py-3 text-sm font-semibold text-[#235c41] hover:bg-[#f4f8f5] disabled:opacity-50"
          >
            Answer
          </button>
          <p className="w-full text-xs text-[#737067]">
            You can also Tab to a state on the map and press Enter. Small northeastern states are
            easier to answer from the list.
          </p>
        </form>
      )}

      {finished && (
        <section className="rounded-2xl border border-[#c7ded2] bg-[#f4f8f5] p-5 space-y-3" aria-live="polite">
          <h2 className="font-serif text-xl font-semibold text-[#1a1a18]">
            Score: {quiz.firstTryCorrect} / {quiz.order.length} ({scorePercent(quiz)}%)
          </h2>
          <p className="text-sm text-[#54524b]">{gradeMessage(scorePercent(quiz))}</p>
          {quiz.missed.length > 0 ? (
            <p className="text-sm text-[#54524b]">
              <strong className="text-[#1a1a18]">Review these states:</strong>{' '}
              {quiz.missed.map((s) => s.name).join(', ')}.
            </p>
          ) : (
            <p className="text-sm text-[#54524b]">No missed states — flawless map knowledge.</p>
          )}
          <p className="text-sm text-[#54524b]">
            Next: try the{' '}
            <Link href="/tools/us-state-capitals-quiz/" className="font-semibold text-[#2a6e4e] hover:underline">US State Capitals Quiz</Link>{' '}
            or print the{' '}
            <Link href="/maps/blank/united-states/worksheet/" className="font-semibold text-[#2a6e4e] hover:underline">US states map worksheet</Link>.
          </p>
        </section>
      )}
    </div>
  );
}
