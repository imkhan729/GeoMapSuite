import { ToolContent } from '@/types/content';

export const milesToMinutesContent: ToolContent = {
  slug: 'miles-to-minutes',
  primaryKeyword: 'miles to minutes',
  searchIntent: 'Convert a distance in miles into travel time in minutes for running, walking, cycling, or driving.',
  directAnswer:
    'Minutes = miles ÷ mph × 60. Enter a distance and either your pace in minutes per mile (running or walking) or your average speed in mph (driving or cycling), and the calculator gives the time in minutes. For example, 10 miles at a 9:00-per-mile running pace takes 90 minutes, while 10 miles driving at 55 mph takes about 11 minutes. A reference table below covers 1, 5, 10, and 26.2 miles at common paces and speeds.',
  howTo: [
    { title: 'Pick a mode', description: 'Choose Running or Walking to enter a pace in minutes per mile, or Driving or Cycling to enter an average speed in mph.' },
    { title: 'Enter the distance', description: 'Type the distance in miles — decimals like 3.1 or 26.2 work.' },
    { title: 'Enter pace or speed', description: 'Type a pace such as 9:30 (or 9.5), or an average speed in mph. Preset buttons fill in common values.' },
    { title: 'Read the minutes', description: 'The result shows total minutes, hours-and-minutes, average speed, and pace, all from minutes = miles ÷ mph × 60.' },
  ],
  examples: [
    {
      title: 'Worked Example: 10 Miles at a 9:00 Running Pace',
      scenario: 'You plan a 10-mile training run at 9 minutes per mile and want the finish time.',
      inputs: [
        { label: 'Distance', value: '10 miles' },
        { label: 'Pace', value: '9:00 /mi' },
      ],
      steps: [
        'Convert pace to speed: 60 ÷ 9 = 6.67 mph.',
        'Apply the formula: minutes = 10 ÷ 6.67 × 60 = 90 minutes.',
        'Equivalently, minutes = miles × pace = 10 × 9 = 90.',
      ],
      output: [
        { label: 'Total Time', value: '90 minutes (1 h 30 min)' },
        { label: 'Average Speed', value: '6.7 mph' },
      ],
      explanation: 'At a steady 9:00 pace, 10 miles takes exactly an hour and a half.',
    },
    {
      title: 'Worked Example: Driving 10 Miles at 55 mph',
      scenario: 'A 10-mile drive on a highway where you average 55 mph.',
      inputs: [
        { label: 'Distance', value: '10 miles' },
        { label: 'Average Speed', value: '55 mph' },
      ],
      steps: ['minutes = miles ÷ mph × 60 = 10 ÷ 55 × 60 = 10.9 minutes.'],
      output: [{ label: 'Total Time', value: 'About 11 minutes' }],
      explanation: 'At highway speed each mile takes just over a minute; city driving at 25 mph would take 24 minutes for the same 10 miles.',
    },
  ],
  resultExplanation: [
    {
      heading: 'Pace and Speed Are Reciprocals',
      body: 'A pace of 9:00 per mile and a speed of 6.7 mph describe the same motion: mph = 60 ÷ pace, and pace = 60 ÷ mph. Running and walking are usually planned by pace; driving and cycling by speed. The calculator converts between them so both views are always shown.',
    },
    {
      heading: 'Average Speed, Not Top Speed',
      body: 'The formula assumes a steady pace or a true average speed for the whole distance. Stops, traffic lights, hills, and fatigue make real trips longer than the steady-state answer, so treat the result as moving time and add buffer for stops.',
    },
  ],
  methodology: {
    formulaTitle: 'Time = Distance ÷ Speed',
    formulaDescription: 'Travel time is distance divided by average speed. With distance in miles and speed in miles per hour, multiplying by 60 converts hours to minutes. Pace form: minutes = miles × pace in minutes per mile.',
    mathFormula: 'minutes = miles / mph × 60; mph = 60 / pace; pace = 60 / mph',
    datum: 'Not applicable — unit conversion only',
    precision: 'Exact arithmetic; displayed times are rounded to the nearest second, minute, or tenth as labeled.',
    limitations: [
      'Assumes a constant pace or true average speed; stops and terrain are not modeled.',
      'Driving results use the average speed you enter, not speed limits, traffic, or routing.',
    ],
    sources: [{ name: 'NIST Guide to the SI — unit conversions', url: 'https://www.nist.gov/pml/special-publication-811' }],
  },
  limitations: [
    'Steady pace / average speed only — no stops, traffic, elevation, or fatigue.',
    'Distances are in miles; convert kilometers first (1 mile = 1.609344 km).',
  ],
  useCases: [
    { title: 'Race and Training Planning', description: 'Turn a target pace into a finish time for 5-mile, 10-mile, or marathon (26.2-mile) distances.', audience: 'Runners' },
    { title: 'Walking Time Estimates', description: 'Estimate how long a walk to work, school, or a trailhead takes at 3–4 mph.', audience: 'Walkers, Commuters' },
    { title: 'Driving Time Sanity Check', description: 'Check how many minutes a drive should take at a realistic average speed before adding stop time.', audience: 'Drivers' },
  ],
  troubleshooting: [
    { question: 'Why does my GPS watch show a different time?', answer: 'The calculator assumes an exactly steady pace. Real runs vary by terrain and fatigue, and GPS distance itself has small errors, so watch times differ from the steady-pace answer.' },
    { question: 'How do I enter a pace like nine and a half minutes?', answer: 'Type 9:30 or 9.5 — both are accepted and mean 9.5 minutes per mile.' },
  ],
  faqs: [
    { question: 'How many minutes is 10 miles?', answer: 'It depends on pace or speed: 90 minutes running at 9:00 per mile, 100 minutes at 10:00 per mile, 200 minutes walking at 3 mph, about 11 minutes driving at 55 mph, and 24 minutes driving at 25 mph. The reference table on this page lists 10 miles at 16 common paces and speeds.' },
    { question: 'What is the formula to convert miles to minutes?', answer: 'minutes = miles ÷ mph × 60. If you know your pace in minutes per mile instead of speed, use minutes = miles × pace, since pace and speed are reciprocals (mph = 60 ÷ pace).' },
    { question: 'How long does it take to walk 5 miles?', answer: 'At a typical 3 mph walking pace (20:00 per mile), 5 miles takes 100 minutes (1 h 40 min). At a brisk 4 mph (15:00 per mile) it takes 75 minutes.' },
    { question: 'How many minutes is a marathon (26.2 miles)?', answer: 'At a 10:00 pace, 262 minutes (4 h 22 min); at 9:00 per mile, about 236 minutes (3 h 56 min); at 8:00 per mile, about 210 minutes (3 h 30 min); at 6:00 per mile, about 157 minutes (2 h 37 min).' },
    { question: 'Does driving time include stops and traffic?', answer: 'No. The result is moving time at the average speed you enter. Use a realistic average (often well below the speed limit in cities) and add time for stops separately.' },
  ],
  sources: [{ name: 'NIST Guide to the SI — unit conversions', url: 'https://www.nist.gov/pml/special-publication-811' }],
  reviewer: { name: 'GeoMap Suite Team', role: 'Editorial review', profileUrl: '/editorial-policy/' },
  reviewedAt: '2026-12-13',
  contentHash: 'miles-to-minutes-v1-20261213',
};
