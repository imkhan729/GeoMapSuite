import { ToolContent } from '@/types/content';

export const usStateCapitalsQuizContent: ToolContent = {
  slug: 'us-state-capitals-quiz',
  primaryKeyword: 'us state capitals quiz',
  searchIntent: 'Practice the capitals of all 50 US states with multiple-choice questions and scoring.',
  directAnswer:
    'The quiz asks for the capital of each of the 50 states in random order, with four answer choices per question. Wrong picks tell you which state that capital belongs to and let you try again; your score counts first-try answers. The end screen lists every missed state with its capital for review, and restarting reshuffles both the questions and the answer choices. All answer buttons are fully keyboard accessible.',
  howTo: [
    { title: 'Read the state', description: 'Each question names one state; all 50 appear exactly once per round, in random order.' },
    { title: 'Pick a capital', description: 'Choose from four real state capitals. Tab + Enter works for keyboard play.' },
    { title: 'Learn from mistakes', description: 'A wrong pick names the state that capital actually belongs to, then lets you answer again.' },
    { title: 'Review and restart', description: 'After 50 questions, review missed state–capital pairs and play again reshuffled.' },
  ],
  examples: [
    {
      title: 'Example Question',
      scenario: '“What is the capital of Vermont?” with options Montpelier, Burlington, Concord, and Augusta.',
      inputs: [{ label: 'State', value: 'Vermont' }],
      steps: [
        'Picking Concord shows “Concord is the capital of New Hampshire” and records a mistake.',
        'Picking Montpelier is correct and advances to the next state.',
        'Vermont — Montpelier appears in the end-of-quiz review list.',
      ],
      output: [{ label: 'Correct Answer', value: 'Montpelier (smallest US state capital by population)' }],
      explanation: 'Distractors are other real capitals, so every wrong pick still teaches a correct pairing.',
    },
  ],
  resultExplanation: [
    {
      heading: 'How Scoring Works',
      body: 'Your score is the number of capitals answered correctly on the first attempt, out of 50, shown as a percentage at the end. Mistakes are counted separately, and missed pairs are listed for review.',
    },
    {
      heading: 'Capital Data',
      body: 'State–capital pairs come from the site’s US state registry, which lists the official capital for each of the 50 states (Washington, DC is excluded). Tricky cases are included as-is: Albany (not New York City) for New York, Springfield (not Chicago) for Illinois, and Olympia (not Seattle) for Washington.',
    },
  ],
  methodology: {
    formulaTitle: 'Seeded Shuffle + Distractor Sampling',
    formulaDescription: 'Question order is a Fisher–Yates shuffle of the 50 states; each question’s three distractors are sampled without replacement from the other 49 capitals and shuffled with the correct answer. The initial round uses a fixed seed; restarting reseeds randomly.',
    mathFormula: 'score % = round(firstTryCorrect / 50 × 100)',
    datum: 'Not applicable — reference data quiz',
    precision: 'Capitals are the official state capitals as listed in the site state registry.',
    limitations: [
      'Multiple choice is recognition practice; it does not test spelling or map location.',
      'Scores are not saved between visits.',
    ],
    sources: [
      { name: 'US Census Bureau — state information', url: 'https://www.census.gov/programs-surveys/geography.html' },
    ],
  },
  limitations: [
    '50 states only — Washington, DC is excluded.',
    'Four-option recognition format; pair it with the map quiz for location practice.',
  ],
  useCases: [
    { title: 'Classroom Capitals Practice', description: 'Students drill all 50 capitals with immediate, instructive feedback.', audience: 'Students, Teachers' },
    { title: 'Citizenship and Trivia Prep', description: 'Random order and real-capital distractors make rounds replayable.', audience: 'Test Takers, Trivia Players' },
    { title: 'Review After the Map Quiz', description: 'Follow the states map quiz with capitals for a complete geography round.', audience: 'Self-Learners' },
  ],
  troubleshooting: [
    { question: 'Why did my score not increase after a correct answer?', answer: 'Only first-try answers count. If you picked a wrong capital first, the question still completes but earns no point and joins the review list.' },
    { question: 'Can I play with a keyboard only?', answer: 'Yes. Every answer is a button: Tab to it and press Enter or Space.' },
  ],
  faqs: [
    { question: 'How many questions are in the capitals quiz?', answer: '50 — one for each US state, in random order, each with four capital choices. Washington, DC is not included.' },
    { question: 'What are the most commonly missed state capitals?', answer: 'Capitals that are not the state’s largest city trip people up most: Albany (New York), Springfield (Illinois), Olympia (Washington), Harrisburg (Pennsylvania), Jefferson City (Missouri), and Montpelier (Vermont). The review list at the end shows exactly which ones you missed.' },
    { question: 'Does restarting change the questions?', answer: 'Yes. Restarting reshuffles the state order and re-samples the three wrong choices for every question.' },
    { question: 'Where can I study the capitals before quizzing?', answer: 'The printable US states worksheet answer key lists every state with its capital, and each state page on this site names its capital.' },
    { question: 'Is the quiz timed?', answer: 'No. Take as long as you need; scoring is based on first-try accuracy, not speed.' },
  ],
  sources: [
    { name: 'US Census Bureau — state information', url: 'https://www.census.gov/programs-surveys/geography.html' },
  ],
  reviewer: { name: 'GeoMap Suite Team', role: 'Editorial review', profileUrl: '/editorial-policy/' },
  reviewedAt: '2026-12-13',
  contentHash: 'us-state-capitals-quiz-v1-20261213',
};
