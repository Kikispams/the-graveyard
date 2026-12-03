/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — Sample Projects
   TASK-27: Three demo projects spanning three stages
   ═══════════════════════════════════════════════════════════ */

import type { Project } from '../types'

export const SAMPLE_PROJECTS: Project[] = [
  // ── 1. Learn the Guitar (Blooming) ──────────────────────
  {
    id: 'sample_guitar',
    name: 'Learn the Guitar',
    motivation: 'I wanted to be able to play songs at gatherings and finally express myself musically.',
    abandonmentReason: 'I stopped after two months because my fingertips hurt and I felt I was making no progress.',
    obstacles: 'Physical discomfort, feeling like I was too old to learn, no structured plan.',
    epitaph: 'The strings went silent, but the song remained.',
    stage: 'blooming',
    createdAt: '2025-09-01T10:00:00.000Z',
    updatedAt: '2025-11-15T14:30:00.000Z',
    recoveryPlan: {
      reframedMotivation:
        'You started this because: "I wanted to be able to play songs at gatherings and finally express myself musically." That reason hasn\'t expired — it\'s been waiting.',
      steps: [
        'Practice chord transitions for 15 minutes every other day — not longer',
        'Pick one song you love and learn only the intro for the first two weeks',
        'Find a beginner-friendly YouTube channel and commit to one curriculum',
        'Join an online guitar community and share your day-7 progress',
        'Schedule a "first full song" milestone three months from today',
      ],
      mitigations: [
        {
          obstacle: 'Physical discomfort',
          tip: 'Calluses form in 3–4 weeks of consistent practice. Use lighter gauge strings (0.009) to reduce pressure while they build.',
        },
        {
          obstacle: 'Feeling too old to learn',
          tip: 'Adults learn slower at first but retain skills longer. Your life experience makes music more meaningful, not less achievable.',
        },
      ],
      generatedAt: '2025-09-05T11:00:00.000Z',
    },
    milestones: [
      {
        id: 'sample_guitar_m1',
        title: 'Foundation',
        createdAt: '2025-09-05T11:00:00.000Z',
        tasks: [
          {
            id: 'sample_guitar_t1',
            title: 'Learn basic chord shapes (Am, Em, G, C, D)',
            notes: '',
            dueDate: null,
            completed: true,
            completedAt: '2025-09-20T09:00:00.000Z',
          },
          {
            id: 'sample_guitar_t2',
            title: 'Practice switching between Am and Em for 5 minutes daily',
            notes: '',
            dueDate: null,
            completed: true,
            completedAt: '2025-10-01T18:00:00.000Z',
          },
          {
            id: 'sample_guitar_t3',
            title: 'Learn basic strumming patterns',
            notes: 'Focus on down-up rhythm first.',
            dueDate: null,
            completed: true,
            completedAt: '2025-10-15T17:00:00.000Z',
          },
        ],
      },
      {
        id: 'sample_guitar_m2',
        title: 'First Song',
        createdAt: '2025-10-16T10:00:00.000Z',
        tasks: [
          {
            id: 'sample_guitar_t4',
            title: 'Learn the intro to Wonderwall',
            notes: '',
            dueDate: null,
            completed: true,
            completedAt: '2025-10-30T20:00:00.000Z',
          },
          {
            id: 'sample_guitar_t5',
            title: 'Play through the full song once without stopping',
            notes: '',
            dueDate: null,
            completed: false,
            completedAt: null,
          },
          {
            id: 'sample_guitar_t6',
            title: 'Record a practice run and listen back',
            notes: '',
            dueDate: null,
            completed: false,
            completedAt: null,
          },
        ],
      },
    ],
    isSample: true,
    position: { x: 20, y: 30 },
  },

  // ── 2. Write a Novel (Awakening) ─────────────────────────
  {
    id: 'sample_novel',
    name: 'Write a Novel',
    motivation: 'I have carried a story in my head for years and I want to give it a life outside my mind before I forget it.',
    abandonmentReason: 'I wrote 8,000 words, then read them back and thought they were terrible. I closed the document and never reopened it.',
    obstacles: 'Fear of the writing being bad, perfectionism, no clear structure for the plot.',
    epitaph: 'Chapter one was written. The rest exists in dreams.',
    stage: 'awakening',
    createdAt: '2024-03-10T08:00:00.000Z',
    updatedAt: '2025-10-01T09:00:00.000Z',
    recoveryPlan: {
      reframedMotivation:
        '"I have carried a story in my head for years": that\'s still worth fighting for. The project just needs a second chance.',
      steps: [
        'Write a "private draft" for your eyes only — give yourself permission to be terrible',
        'Open the old document and read it without editing. Finish before you judge.',
        'Write a one-paragraph synopsis of the story you actually want to tell',
        'Set a word-count goal of 300 words per day — not 1,000, just 300',
        'Find one "ugly first draft" author (Anne Lamott, Neil Gaiman) and read their process advice',
      ],
      mitigations: [
        {
          obstacle: 'Fear of the writing being bad',
          tip: 'Treat the first version as a private prototype — it exists only for you.',
        },
        {
          obstacle: 'Perfectionism',
          tip: 'Focus on the process, not the audience. Ship when it feels 70% ready.',
        },
        {
          obstacle: 'No clear structure for the plot',
          tip: 'Pick the single most important event in your story and work outward from there.',
        },
      ],
      generatedAt: '2025-10-01T09:30:00.000Z',
    },
    milestones: [],
    isSample: true,
    position: { x: 55, y: 25 },
  },

  // ── 3. Build a Personal Website (Resurrected) ────────────
  {
    id: 'sample_website',
    name: 'Build a Personal Website',
    motivation: 'I want a single place that represents who I am professionally and shows my work without depending on third-party platforms.',
    abandonmentReason: 'I got stuck choosing between frameworks and never actually started building anything real.',
    obstacles: 'Analysis paralysis over tech stack, perfectionism about design, not knowing what to write.',
    epitaph: 'The domain was purchased. The page never loaded.',
    stage: 'resurrected',
    createdAt: '2025-01-05T12:00:00.000Z',
    updatedAt: '2025-11-20T16:00:00.000Z',
    recoveryPlan: {
      reframedMotivation:
        'Your original why — "I want a single place that represents who I am professionally" — is a compass, not a contract. Use it to find your direction again.',
      steps: [
        'Pick the simplest possible tech: plain HTML and CSS, no framework, no build tool',
        'Write a "version 0" spec: one page, your name, three sentences about you, two links',
        'Build the page in a single two-hour session and publish it, broken or not',
        'List every feature you want, then mark everything that is not v1 as "someday"',
        'Share the URL with one person as soon as it is live — imperfect and all',
      ],
      mitigations: [
        {
          obstacle: 'Analysis paralysis over tech stack',
          tip: 'Pick the simplest possible tool: plain HTML and CSS needs no decisions beyond a text editor.',
        },
        {
          obstacle: 'Perfectionism about design',
          tip: 'Find a design you admire, build a rough copy of it, then make it yours. Blank canvas is the enemy.',
        },
      ],
      generatedAt: '2025-11-01T10:00:00.000Z',
    },
    milestones: [
      {
        id: 'sample_website_m1',
        title: 'Launch a "good enough" v1',
        createdAt: '2025-11-01T10:00:00.000Z',
        tasks: [
          {
            id: 'sample_website_t1',
            title: 'Write a one-paragraph bio',
            notes: 'Keep it under 100 words.',
            dueDate: null,
            completed: true,
            completedAt: '2025-11-10T14:00:00.000Z',
          },
          {
            id: 'sample_website_t2',
            title: 'Set up a repository and deploy to GitHub Pages',
            notes: '',
            dueDate: null,
            completed: false,
            completedAt: null,
          },
          {
            id: 'sample_website_t3',
            title: 'Build the HTML structure for the homepage',
            notes: '',
            dueDate: null,
            completed: false,
            completedAt: null,
          },
          {
            id: 'sample_website_t4',
            title: 'Add basic CSS styling',
            notes: '',
            dueDate: null,
            completed: false,
            completedAt: null,
          },
        ],
      },
    ],
    isSample: true,
    position: { x: 72, y: 45 },
  },
]
