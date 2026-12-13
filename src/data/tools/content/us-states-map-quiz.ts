import { ToolContent } from '@/types/content';

export const usStatesMapQuizContent: ToolContent = {
  slug: 'us-states-map-quiz',
  primaryKeyword: 'us states map quiz',
  searchIntent: 'Practice locating all 50 US states on a blank map with scoring.',
  directAnswer:
    'The quiz names a state and you click it on the blank US map — all 50 states in random order. Correct states fill in green, wrong clicks tell you which state you picked, and your score counts first-try answers. A keyboard-accessible select list offers the same answers without a mouse, and the end screen lists the states to review before you restart with a reshuffled order.',
  howTo: [
    { title: 'Read the prompt', description: 'The quiz names one state at a time, in random order, with your progress and first-try score.' },
    { title: 'Click the state', description: 'Click its outline on the map. Small northeastern states can be answered from the select list below the map instead.' },
    { title: 'Learn from mistakes', description: 'A wrong click names the state you picked and lets you try again; only first-try answers count toward the score.' },
    { title: 'Review and restart', description: 'After 50 states, review the missed list and play again with a reshuffled order.' },
  ],
  examples: [
    {
      title: 'Example Round',
      scenario: 'The prompt asks for Colorado; you click Wyoming first, then Colorado.',
      inputs: [{ label: 'Prompt', value: 'Find: Colorado' }],
      steps: [
        'Clicking Wyoming shows “That is Wyoming. Find Colorado.” and records a mistake.',
        'Clicking Colorado fills it green and advances to the next state.',
        'Colorado joins the end-of-quiz review list because it was not found on the first try.',
      ],
      output: [{ label: 'Score Effect', value: 'No first-try point for Colorado; 1 mistake recorded' }],
      explanation: 'First-try scoring separates states you know cold from states you can find with hints.',
    },
  ],
  resultExplanation: [
    {
      heading: 'How Scoring Works',
      body: 'Your score is the number of states found on the first attempt, out of 50, shown as a percentage at the end. Wrong attempts are counted separately as mistakes, and every state missed at least once appears in the review list.',
    },
    {
      heading: 'Map Accuracy',
      body: 'State outlines are derived from US Census Bureau cartographic boundary files (via the us-atlas dataset), simplified for the web. Alaska and Hawaii are shown as insets and are not to scale or in their true positions; Washington, DC and Puerto Rico are not part of the 50-state quiz.',
    },
  ],
  methodology: {
    formulaTitle: 'Seeded Shuffle + First-Try Scoring',
    formulaDescription: 'Question order is a Fisher–Yates shuffle of the 50 states. The initial order uses a fixed seed so the page renders identically for everyone; restarting reseeds randomly. Score = first-try correct ÷ 50.',
    mathFormula: 'score % = round(firstTryCorrect / 50 × 100)',
    datum: 'State outlines: US Census Bureau cartographic boundaries via us-atlas, Albers composite projection',
    precision: 'Generalized outlines for identification practice, not survey boundaries.',
    limitations: [
      'Alaska/Hawaii insets are not to scale or in true position.',
      'Very small states are hard to click precisely; the select-list alternative covers them.',
    ],
    sources: [
      { name: 'US Census Bureau cartographic boundary files', url: 'https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html' },
      { name: 'us-atlas (TopoJSON Atlas of the United States)', url: 'https://github.com/topojson/us-atlas' },
    ],
  },
  limitations: [
    '50 states only — DC and Puerto Rico are excluded from the quiz.',
    'Scores are not saved; refreshing the page restarts the quiz.',
  ],
  useCases: [
    { title: 'Classroom Geography Practice', description: 'Students locate all 50 states with immediate feedback and a review list for the teacher.', audience: 'Students, Teachers' },
    { title: 'Test and Citizenship Prep', description: 'Drill state locations until first-try scores are consistently high.', audience: 'Test Takers' },
    { title: 'Trivia Warm-Up', description: 'A full 50-state round takes a few minutes and reshuffles every restart.', audience: 'Trivia Players' },
  ],
  troubleshooting: [
    { question: 'I cannot click a small northeastern state accurately. What can I do?', answer: 'Use the select list under the map: choose the state name and press Answer. It counts exactly like a map click.' },
    { question: 'Can I play with a keyboard only?', answer: 'Yes. Tab to the select list (or Tab through states on the map) and press Enter to answer.' },
  ],
  faqs: [
    { question: 'How many states are in the quiz?', answer: 'All 50 US states, each exactly once per round, in random order. Washington, DC and Puerto Rico are not included.' },
    { question: 'How is the score calculated?', answer: 'Only states found on the first attempt count. The final screen shows first-try correct out of 50, the percentage, total mistakes, and the list of states to review.' },
    { question: 'Does the order change when I restart?', answer: 'Yes. Restarting reshuffles the 50 states into a new random order.' },
    { question: 'Is there a printable version?', answer: 'Yes — the US states map worksheet prints as a numbered labeling quiz with an answer key that also lists state capitals.' },
    { question: 'What map data does the quiz use?', answer: 'State outlines derived from US Census Bureau cartographic boundary files via the us-atlas dataset, simplified for web display. Alaska and Hawaii appear as not-to-scale insets.' },
  ],
  sources: [
    { name: 'US Census Bureau cartographic boundary files', url: 'https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html' },
  ],
  reviewer: { name: 'GeoMap Suite Team', role: 'Editorial review', profileUrl: '/editorial-policy/' },
  reviewedAt: '2026-12-13',
  contentHash: 'us-states-map-quiz-v1-20261213',
};
