import { describe, it, expect } from 'vitest';
import {
  answerQuestion,
  buildOptions,
  createQuiz,
  currentQuestion,
  gradeMessage,
  isFinished,
  mulberry32,
  scorePercent,
  shuffled,
} from '@/lib/tools/quiz';
import { US_STATE_PATHS } from '@/lib/geo/us-state-paths';
import { getAllStates } from '@/data/states/states-registry';

const key = (s: string) => s;

describe('quiz shuffle', () => {
  it('is deterministic for a seed and does not mutate input', () => {
    const items = ['a', 'b', 'c', 'd', 'e'];
    const first = shuffled(items, mulberry32(42));
    const second = shuffled(items, mulberry32(42));
    expect(first).toEqual(second);
    expect(items).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect([...first].sort()).toEqual(items);
  });

  it('different seeds usually give different orders', () => {
    const items = Array.from({ length: 50 }, (_, i) => i);
    expect(shuffled(items, mulberry32(1))).not.toEqual(shuffled(items, mulberry32(2)));
  });
});

describe('quiz scoring', () => {
  it('counts only first-try answers and tracks missed items once', () => {
    let quiz = createQuiz(['TX', 'CA', 'NY'], 7);
    const first = currentQuestion(quiz)!;
    quiz = answerQuestion(quiz, false, key);
    quiz = answerQuestion(quiz, false, key);
    expect(quiz.mistakes).toBe(2);
    expect(quiz.missed).toEqual([first]);
    expect(currentQuestion(quiz)).toBe(first);
    quiz = answerQuestion(quiz, true, key);
    expect(quiz.firstTryCorrect).toBe(0);
    quiz = answerQuestion(quiz, true, key);
    quiz = answerQuestion(quiz, true, key);
    expect(isFinished(quiz)).toBe(true);
    expect(quiz.firstTryCorrect).toBe(2);
    expect(scorePercent(quiz)).toBe(67);
    // Answering after finish is a no-op.
    expect(answerQuestion(quiz, true, key)).toBe(quiz);
  });

  it('perfect run scores 100 and grades accordingly', () => {
    let quiz = createQuiz(['a', 'b'], 3);
    quiz = answerQuestion(quiz, true, key);
    quiz = answerQuestion(quiz, true, key);
    expect(scorePercent(quiz)).toBe(100);
    expect(gradeMessage(100)).toContain('Perfect');
    expect(gradeMessage(0)).toContain('practicing');
    expect(scorePercent(createQuiz([], 1))).toBe(0);
  });

  it('buildOptions returns correct + distinct distractors', () => {
    const pool = ['Austin', 'Denver', 'Phoenix', 'Boise', 'Salem', 'Reno'];
    const options = buildOptions('Austin', pool, 4, mulberry32(9), key);
    expect(options).toHaveLength(4);
    expect(options).toContain('Austin');
    expect(new Set(options).size).toBe(4);
  });
});

describe('quiz data integrity', () => {
  it('states map quiz has exactly 50 states with paths', () => {
    const states = US_STATE_PATHS.filter((s) => s.code !== 'DC' && s.code !== 'PR');
    expect(states).toHaveLength(50);
    expect(new Set(states.map((s) => s.code)).size).toBe(50);
    for (const state of states) {
      expect(state.name.length).toBeGreaterThan(0);
      expect(state.d.startsWith('M')).toBe(true);
    }
  });

  it('capitals quiz has 50 unique state-capital pairs', () => {
    const states = getAllStates().filter((s) => s.postalCode !== 'DC');
    expect(states).toHaveLength(50);
    expect(new Set(states.map((s) => s.capital)).size).toBe(50);
    const byName = new Map(states.map((s) => [s.name, s.capital]));
    expect(byName.get('Texas')).toBe('Austin');
    expect(byName.get('New York')).toBe('Albany');
    expect(byName.get('Illinois')).toBe('Springfield');
    expect(byName.get('Vermont')).toBe('Montpelier');
    expect(byName.get('Washington')).toBe('Olympia');
  });
});
