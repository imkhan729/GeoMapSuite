'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { getAllStates } from '@/data/states/states-registry';
import {
  answerQuestion,
  buildOptions,
  createQuiz,
  currentQuestion,
  gradeMessage,
  isFinished,
  mulberry32,
  scorePercent,
} from '@/lib/tools/quiz';
import { trackQuizComplete } from '@/lib/analytics';

interface CapitalQuestion {
  state: string;
  postalCode: string;
  capital: string;
}

/** 50 states from the site's state registry (DC excluded). */
const QUESTIONS: CapitalQuestion[] = getAllStates()
  .filter((s) => s.postalCode !== 'DC')
  .map((s) => ({ state: s.name, postalCode: s.postalCode, capital: s.capital }));

const INITIAL_SEED = 20261214;

/**
 * /tools/us-state-capitals-quiz/ — four-option capitals quiz for all 50
 * states. Options are real buttons, so the whole quiz is keyboard
 * operable. Seeded initial order keeps server HTML and hydration equal.
 */
export function UsStateCapitalsQuizView() {
  const [seed, setSeed] = useState(INITIAL_SEED);
  const [quiz, setQuiz] = useState(() => createQuiz(QUESTIONS, INITIAL_SEED));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wrongPick, setWrongPick] = useState<string | null>(null);

  const current = currentQuestion(quiz);
  const finished = isFinished(quiz);
  const quizCompleteTracked = useRef(false);
  useEffect(() => {
    if (finished && !quizCompleteTracked.current) {
      quizCompleteTracked.current = true;
      const pct = scorePercent(quiz);
      trackQuizComplete('us-state-capitals-quiz', pct >= 90 ? '90-100' : pct >= 75 ? '75-89' : pct >= 50 ? '50-74' : '0-49');
    }
    if (!finished) quizCompleteTracked.current = false;
  }, [finished, quiz]);

  const options = useMemo(() => {
    if (!current) return [];
    // Deterministic per (seed, question index) so options do not reshuffle
    // after a wrong pick.
    return buildOptions(
      current,
      QUESTIONS,
      4,
      mulberry32(seed + quiz.index * 7919),
      (q) => q.capital,
    );
  }, [current, seed, quiz.index]);

  const attempt = (option: CapitalQuestion) => {
    if (!current || finished) return;
    if (option.capital === current.capital) {
      setFeedback(
        quiz.currentHadMistake
          ? `Correct — the capital of ${current.state} is ${current.capital}.`
          : `Correct — ${current.capital}, capital of ${current.state}, first try.`,
      );
      setWrongPick(null);
      setQuiz((q) => answerQuestion(q, true, (item) => item.state));
    } else {
      setFeedback(`${option.capital} is the capital of ${option.state}. What is the capital of ${current.state}?`);
      setWrongPick(option.capital);
      setQuiz((q) => answerQuestion(q, false, (item) => item.state));
    }
  };

  const restart = () => {
    const nextSeed = Math.floor(Math.random() * 2 ** 31);
    setSeed(nextSeed);
    setQuiz(createQuiz(QUESTIONS, nextSeed));
    setFeedback(null);
    setWrongPick(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-semibold text-[#1a1a18]" aria-live="polite">
          {finished ? (
            <>Quiz complete: {quiz.firstTryCorrect} / {quiz.order.length} first-try ({scorePercent(quiz)}%)</>
          ) : (
            <>What is the capital of <span className="text-[#235c41]">{current?.state}</span>?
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

      {!finished && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label={`Capital options for ${current?.state ?? ''}`}>
          {options.map((option) => (
            <button
              key={option.capital}
              type="button"
              onClick={() => attempt(option)}
              className={`rounded-2xl border px-5 py-4 text-left text-base font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#2a6e4e] ${
                wrongPick === option.capital
                  ? 'border-red-300 bg-red-50 text-red-800'
                  : 'border-[#e0ddd6] bg-white text-[#1a1a18] hover:border-[#2a6e4e] hover:bg-[#f4f8f5]'
              }`}
            >
              {option.capital}
            </button>
          ))}
        </div>
      )}

      {!finished && (
        <p className="text-xs text-[#737067]">
          Keyboard: Tab to an answer and press Enter or Space. A wrong pick stays on the same state
          so you can try again; only first-try answers count toward the score.
        </p>
      )}

      {finished && (
        <section className="rounded-2xl border border-[#c7ded2] bg-[#f4f8f5] p-5 space-y-3" aria-live="polite">
          <h2 className="font-serif text-xl font-semibold text-[#1a1a18]">
            Score: {quiz.firstTryCorrect} / {quiz.order.length} ({scorePercent(quiz)}%)
          </h2>
          <p className="text-sm text-[#54524b]">{gradeMessage(scorePercent(quiz))}</p>
          {quiz.missed.length > 0 ? (
            <ul className="space-y-1 text-sm text-[#54524b]">
              <li><strong className="text-[#1a1a18]">Review these capitals:</strong></li>
              {quiz.missed.map((q) => (
                <li key={q.state}>{q.state} — {q.capital}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#54524b]">No missed capitals — flawless.</p>
          )}
          <p className="text-sm text-[#54524b]">
            Next: try the{' '}
            <Link href="/tools/us-states-map-quiz/" className="font-semibold text-[#2a6e4e] hover:underline">US States Map Quiz</Link>{' '}
            or study with the{' '}
            <Link href="/maps/blank/united-states/worksheet/" className="font-semibold text-[#2a6e4e] hover:underline">printable US states worksheet</Link>{' '}
            (its answer key lists every capital).
          </p>
        </section>
      )}
    </div>
  );
}
