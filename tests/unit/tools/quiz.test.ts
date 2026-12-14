import { describe, it, expect } from 'vitest';
import {
  answerQuestion,
  buildOptions,
  challengeQuery,
  challengeText,
  createQuiz,
  currentQuestion,
  gradeMessage,
  isFinished,
  itemsForRegion,
  mulberry32,
  parseChallenge,
  progressPercent,
  scoreBand,
  scorePercent,
  shuffled,
} from '@/lib/tools/quiz';
import { BLANK_MAP_REGISTRY } from '@/data/maps/blank-maps-registry';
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

describe('quiz streaks and progress', () => {
  it('tracks current/best first-try streak; a mistake resets it', () => {
    let quiz = createQuiz(['a', 'b', 'c', 'd', 'e'], 5);
    expect(quiz.streak).toBe(0);
    expect(progressPercent(quiz)).toBe(0);
    quiz = answerQuestion(quiz, true, key);
    quiz = answerQuestion(quiz, true, key);
    expect(quiz.streak).toBe(2);
    expect(quiz.bestStreak).toBe(2);
    expect(progressPercent(quiz)).toBe(40);
    quiz = answerQuestion(quiz, false, key);
    expect(quiz.streak).toBe(0);
    expect(quiz.bestStreak).toBe(2);
    // Correct after a mistake does not restart the streak.
    quiz = answerQuestion(quiz, true, key);
    expect(quiz.streak).toBe(0);
    quiz = answerQuestion(quiz, true, key);
    quiz = answerQuestion(quiz, true, key);
    expect(isFinished(quiz)).toBe(true);
    expect(quiz.streak).toBe(2);
    expect(quiz.bestStreak).toBe(2);
    expect(progressPercent(quiz)).toBe(100);
    expect(progressPercent(createQuiz([], 1))).toBe(0);
  });

  it('scoreBand keeps the analytics bands', () => {
    expect(scoreBand(100)).toBe('90-100');
    expect(scoreBand(90)).toBe('90-100');
    expect(scoreBand(89)).toBe('75-89');
    expect(scoreBand(75)).toBe('75-89');
    expect(scoreBand(74)).toBe('50-74');
    expect(scoreBand(50)).toBe('50-74');
    expect(scoreBand(49)).toBe('0-49');
    expect(scoreBand(0)).toBe('0-49');
  });
});

describe('region practice', () => {
  const items = [
    { code: 'TX', region: 'South' },
    { code: 'CA', region: 'West' },
    { code: 'FL', region: 'South' },
  ];
  it('filters by region, all/unknown returns everything', () => {
    expect(itemsForRegion(items, 'South', (i) => i.region).map((i) => i.code)).toEqual(['TX', 'FL']);
    expect(itemsForRegion(items, 'all', (i) => i.region)).toHaveLength(3);
    expect(itemsForRegion(items, 'Nowhere', (i) => i.region)).toHaveLength(3);
    expect(items).toHaveLength(3);
  });

  it('every state has exactly one Census region (9/12/16/13)', () => {
    const states = getAllStates().filter((s) => s.postalCode !== 'DC');
    const counts = new Map<string, number>();
    for (const s of states) counts.set(s.region, (counts.get(s.region) ?? 0) + 1);
    expect(counts.get('Northeast')).toBe(9);
    expect(counts.get('Midwest')).toBe(12);
    expect(counts.get('South')).toBe(16);
    expect(counts.get('West')).toBe(13);
  });
});

describe('challenge links', () => {
  it('round-trips score/total and builds share text', () => {
    expect(challengeQuery(42, 50)).toBe('?score=42&total=50');
    expect(parseChallenge('?score=42&total=50')).toEqual({ score: 42, total: 50 });
    expect(parseChallenge('score=0&total=9')).toEqual({ score: 0, total: 9 });
    expect(challengeText('US States Map Quiz', 42, 50)).toContain('42/50 (84%)');
  });

  it('rejects nonsense challenge params', () => {
    expect(parseChallenge('')).toBeNull();
    expect(parseChallenge('?score=51&total=50')).toBeNull();
    expect(parseChallenge('?score=-1&total=50')).toBeNull();
    expect(parseChallenge('?score=4.5&total=50')).toBeNull();
    expect(parseChallenge('?score=4&total=0')).toBeNull();
    expect(parseChallenge('?score=abc&total=50')).toBeNull();
    expect(parseChallenge('?total=50')).toBeNull();
  });
});

describe('blank US map capitals', () => {
  it('all 50 states + DC subdivisions carry real capitals', () => {
    const us = BLANK_MAP_REGISTRY['united-states'];
    expect(us.subdivisions).toHaveLength(51);
    expect(us.svgPaths).toHaveLength(51);
    for (const sub of us.subdivisions) {
      expect(sub.capital, `${sub.name} capital`).toBeTruthy();
      expect(sub.capital).not.toBe('—');
    }
    const byCode = new Map(us.subdivisions.map((s) => [s.code, s.capital]));
    expect(byCode.get('TX')).toBe('Austin');
    expect(byCode.get('CA')).toBe('Sacramento');
    expect(byCode.get('NY')).toBe('Albany');
    expect(byCode.get('DC')).toBe('Washington');
    expect(new Set(us.subdivisions.map((s) => s.capital)).size).toBe(51);
  });
});
