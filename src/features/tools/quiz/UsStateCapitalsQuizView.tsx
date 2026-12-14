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
  itemsForRegion,
  mulberry32,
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

interface CapitalQuestion {
  state: string;
  postalCode: string;
  capital: string;
  region: string;
}

/** 50 states from the site's state registry (DC excluded). */
const QUESTIONS: CapitalQuestion[] = getAllStates()
  .filter((s) => s.postalCode !== 'DC')
  .map((s) => ({ state: s.name, postalCode: s.postalCode, capital: s.capital, region: s.region }));

const REGIONS = [
  { id: 'all', label: 'All states', count: QUESTIONS.length },
  ...['Northeast', 'Midwest', 'South', 'West'].map((region) => ({
    id: region,
    label: region,
    count: QUESTIONS.filter((q) => q.region === region).length,
  })),
];

const INITIAL_SEED = 20261214;

/**
 * /tools/us-state-capitals-quiz/ — four-option capitals quiz for all 50
 * states. Game layer: progress, score, streak, Quiz/Learn modes, region
 * practice, challenge links. Options are real buttons, so the whole quiz
 * is keyboard operable. Seeded initial order keeps server HTML and
 * hydration equal; restart/region changes reshuffle on the client.
 */
export function UsStateCapitalsQuizView() {
  const [mode, setMode] = useState<QuizMode>('quiz');
  const [region, setRegion] = useState('all');
  const [seed, setSeed] = useState(INITIAL_SEED);
  const [quiz, setQuiz] = useState(() => createQuiz(QUESTIONS, INITIAL_SEED));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [learnIndex, setLearnIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const challenge = useChallenge();

  const current = currentQuestion(quiz);
  const finished = isFinished(quiz);
  const quizCompleteTracked = useRef(false);
  useEffect(() => {
    if (finished && !quizCompleteTracked.current) {
      quizCompleteTracked.current = true;
      trackQuizComplete('us-state-capitals-quiz', scoreBand(scorePercent(quiz)));
    }
    if (!finished) quizCompleteTracked.current = false;
  }, [finished, quiz]);

  const pool = useMemo(
    () => itemsForRegion(QUESTIONS, region, (q) => q.region),
    [region],
  );
  const options = useMemo(() => {
    if (!current) return [];
    // Deterministic per (seed, question index) so options do not reshuffle
    // after a wrong pick.
    return buildOptions(
      current,
      pool,
      4,
      mulberry32(seed + quiz.index * 7919),
      (q) => q.capital,
    );
  }, [current, pool, seed, quiz.index]);

  const startRun = (nextRegion: string) => {
    const nextSeed = Math.floor(Math.random() * 2 ** 31);
    setSeed(nextSeed);
    setQuiz(createQuiz(itemsForRegion(QUESTIONS, nextRegion, (q) => q.region), nextSeed));
    setFeedback(null);
    setWrongPick(null);
  };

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

  const restart = () => startRun(region);
  const learnItem = QUESTIONS[learnIndex % QUESTIONS.length];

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
            <>Learn: <span className="text-[#235c41]">state capitals flashcards</span></>
          ) : finished ? (
            <>Quiz complete: {quiz.firstTryCorrect} / {quiz.order.length} first-try ({scorePercent(quiz)}%)</>
          ) : (
            <>What is the capital of <span className="text-[#235c41]">{current?.state}</span>?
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

      {mode === 'quiz' && feedback && !finished && (
        <p aria-live="polite" className="rounded-xl border border-[#e8e6e1] bg-[#fcfbf9] px-4 py-3 text-sm text-[#1a1a18]">
          {feedback}
        </p>
      )}

      {mode === 'learn' && (
        <div className="space-y-4 rounded-2xl border border-[#e8e6e1] bg-white p-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#61756a]">
            Card <span className="tabular-nums">{learnIndex + 1} / {QUESTIONS.length}</span> · {learnItem.region}
          </p>
          <p className="font-serif text-3xl font-semibold text-[#1a1a18]">{learnItem.state}</p>
          <p className="min-h-[2rem] text-xl font-semibold text-[#0b5c3f]" aria-live="polite">
            {revealed ? `Capital: ${learnItem.capital}` : 'What is the capital?'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLearnIndex((i) => (i - 1 + QUESTIONS.length) % QUESTIONS.length);
                setRevealed(false);
              }}
              className="min-h-[44px] rounded-xl border border-[#e0ddd6] px-4 text-sm font-semibold text-[#43564c] hover:bg-[#e7f1e9]"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setRevealed((r) => !r)}
              aria-pressed={revealed}
              className="min-h-[44px] rounded-xl bg-[#0b5c3f] px-4 text-sm font-semibold text-white hover:bg-[#084a33]"
            >
              {revealed ? 'Hide capital' : 'Reveal capital'}
            </button>
            <button
              type="button"
              onClick={() => {
                setLearnIndex((i) => (i + 1) % QUESTIONS.length);
                setRevealed(false);
              }}
              className="min-h-[44px] rounded-xl border border-[#e0ddd6] px-4 text-sm font-semibold text-[#43564c] hover:bg-[#e7f1e9]"
            >
              Next
            </button>
          </div>
          <p className="text-xs text-[#737067]">
            No scoring in Learn mode. Switch to Quiz when you are ready to test yourself.
          </p>
        </div>
      )}

      {mode === 'quiz' && !finished && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label={`Capital options for ${current?.state ?? ''}`}>
          {options.map((option) => (
            <button
              key={option.capital}
              type="button"
              onClick={() => attempt(option)}
              className={`min-h-[44px] rounded-2xl border px-5 py-4 text-left text-base font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#2a6e4e] ${
                wrongPick === option.capital
                  ? 'quiz-shake border-red-300 bg-red-50 text-red-800'
                  : 'border-[#e0ddd6] bg-white text-[#1a1a18] hover:border-[#2a6e4e] hover:bg-[#f4f8f5]'
              }`}
            >
              {option.capital}
            </button>
          ))}
        </div>
      )}

      {mode === 'quiz' && !finished && (
        <p className="text-xs text-[#737067]">
          Keyboard: Tab to an answer and press Enter or Space. A wrong pick stays on the same state
          so you can try again; only first-try answers count toward the score and streak.
        </p>
      )}

      {mode === 'quiz' && finished && (
        <QuizEndCard
          quizTitle="US State Capitals Quiz"
          score={quiz.firstTryCorrect}
          total={quiz.order.length}
          bestStreak={quiz.bestStreak}
          missedCodes={new Set(quiz.missed.map((q) => q.postalCode))}
          includedCodes={new Set(quiz.order.map((q) => q.postalCode))}
          onPlayAgain={restart}
        >
          <p className="text-sm text-[#54524b]">{gradeMessage(scorePercent(quiz))}</p>
          {quiz.missed.length > 0 ? (
            <div className="text-sm text-[#54524b]">
              <strong className="text-[#1a1a18]">Review these capitals:</strong>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {quiz.missed.map((q) => (
                  <li key={q.state} className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#8a3a20] ring-1 ring-[#e8c4b4]">
                    {q.state} — {q.capital}
                  </li>
                ))}
              </ul>
            </div>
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
        </QuizEndCard>
      )}
    </div>
  );
}
