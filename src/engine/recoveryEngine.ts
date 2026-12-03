/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — Recovery Plan Engine
   TASK-09: Rule-based, deterministic, no external dependencies
   ═══════════════════════════════════════════════════════════ */

import type { BuryInput, RecoveryPlan } from '../types'

// ── Obstacle categories ────────────────────────────────────

type ObstacleCategory =
  | 'time'
  | 'motivation'
  | 'complexity'
  | 'resources'
  | 'fear'
  | 'scope'
  | 'general'

const CATEGORY_KEYWORDS: Record<ObstacleCategory, string[]> = {
  time: [
    'busy', 'no time', 'schedule', 'work', 'overwhelmed',
    'hectic', 'rush', 'deadline', 'hours', 'days', 'weeks',
  ],
  motivation: [
    'bored', 'lost interest', 'not excited', 'forgot why',
    'unmotivated', 'passion', 'enthusiasm', 'drive', 'purpose',
    'why', 'point', 'meaning',
  ],
  complexity: [
    'hard', 'difficult', 'complicated', "don't know how",
    'confused', 'complex', 'technical', 'skill', 'learn',
    'understand', 'expertise', 'knowledge',
  ],
  resources: [
    'money', 'tools', 'equipment', 'budget', 'cost', 'expensive',
    'afford', 'fund', 'resource', 'material', 'software', 'hardware',
  ],
  fear: [
    'scared', 'failure', 'judge', 'embarrassed', 'imposter',
    'anxiety', 'worry', 'afraid', 'perfect', 'rejection',
    'criticism', 'doubt', 'confidence',
  ],
  scope: [
    'too big', 'too much', 'where to start', 'overwhelming',
    'ambitious', 'massive', 'huge', 'large', 'everything',
    'all at once', 'broad', 'wide',
  ],
  general: [],
}

/** Mitigations for each obstacle category. */
const MITIGATIONS: Record<ObstacleCategory, string[]> = {
  time: [
    'Block just 20 minutes three times a week. Consistency beats marathon sessions.',
    'Treat this project like a standing appointment — put it in your calendar.',
    'Identify one small task you can do in under 10 minutes and start there.',
  ],
  motivation: [
    'Reconnect with your original spark: re-read why you started and what completing it would mean.',
    'Find one person to share your progress with — accountability reignites interest.',
    'Set a tiny milestone that gives you a quick win this week to rebuild momentum.',
  ],
  complexity: [
    'Break the hardest part into the smallest possible piece you can attempt today.',
    'Spend 30 minutes only consuming — read, watch, or listen — without producing anything yet.',
    'Find one person who has done something similar and study their path, not their outcome.',
  ],
  resources: [
    'Identify a free or low-cost alternative to unblock the first 10% of the project.',
    'Separate the "nice to have" tools from the absolute minimum needed to begin.',
    'Start with what you already have. The constraint often produces better results.',
  ],
  fear: [
    'Treat the first version as a private prototype — it exists only for you.',
    'Name the specific fear out loud. Vague fear grows; specific fear shrinks.',
    'Focus on the process, not the audience. Ship when it feels 70% ready.',
  ],
  scope: [
    'Pick the single most important outcome and define success for that outcome only.',
    'Write a "version 0" spec: the absolute minimum that counts as done.',
    'List everything you want, then cut half. Repeat until what remains feels achievable.',
  ],
  general: [
    'Identify the single next physical action needed to move forward.',
    'Set a two-week sprint with one clear, measurable goal.',
    'Tell someone about your plan — the act of saying it makes it more real.',
  ],
}

/** Starter task templates per category. {name} is replaced with the project name. */
const STARTER_TASKS: Record<ObstacleCategory, string[]> = {
  time: [
    'Schedule three 20-minute work sessions for {name} this week',
    'Set up a recurring reminder for {name} in your calendar',
    'Define the minimum viable progress for one week on {name}',
    'Remove one recurring commitment to make room for {name}',
    'Write a one-sentence description of your ideal weekly routine for {name}',
  ],
  motivation: [
    'Write down three reasons finishing {name} would improve your life',
    'Find a community or forum of people working on something similar to {name}',
    'Share your intention to revive {name} with one trusted person',
    'Visualize what life looks like when {name} is complete — write it down',
    'Create a small reward to give yourself at each milestone of {name}',
  ],
  complexity: [
    'Research one tutorial, article or resource specifically about {name}',
    'Build the smallest possible version of {name} from scratch',
    'List every unknown blocking {name} and pick the most important one to solve first',
    'Spend one session only on planning and nothing else for {name}',
    'Find one person who has completed something like {name} and study their approach',
  ],
  resources: [
    'List every free tool or resource that could unblock {name}',
    'Define the minimum set of resources needed to reach 25% completion on {name}',
    'Identify a creative workaround that lets {name} proceed without the missing resource',
    'Spend one session only on {name} using resources you already have',
    'Draft a micro-budget for the first phase of {name}',
  ],
  fear: [
    'Write a private "first draft" of {name} that no one will ever see',
    'Share the concept of {name} with one trusted, supportive person',
    'Define what "good enough to ship" means for the first version of {name}',
    'List the worst realistic outcome for {name} and your plan if it happens',
    'Complete one small part of {name} today and notice nothing bad happened',
  ],
  scope: [
    'Write a one-paragraph "version 0" definition of {name}',
    'Cut the scope of {name} in half — decide what stays and what moves to v2',
    'Identify the single most important outcome for {name} and focus only on that',
    'Create a simple roadmap with just three milestones for {name}',
    'Set a hard deadline for the first version of {name} — urgency clarifies scope',
  ],
  general: [
    'Write down the very next physical action needed to move {name} forward',
    'Set a two-week goal for {name} with a single measurable outcome',
    'Review your original notes or sketches about {name}',
    'Block a 90-minute deep work session dedicated entirely to {name}',
    'Tell one person your plan to revive {name} this week',
  ],
}

/** Reframing motivation templates. {motivation} is the original motivation text. */
const MOTIVATION_TEMPLATES: string[] = [
  'You started this because: "{motivation}". That reason hasn\'t expired — it\'s been waiting.',
  'The impulse that created this project — "{motivation}" — is still true. Pick it back up.',
  '"{motivation}": that\'s still worth fighting for. The project just needs a second chance.',
  'You once believed this was worth starting: "{motivation}". You were right then, and you\'re right now.',
  'Your original why — "{motivation}" — is a compass, not a contract. Use it to find your direction again.',
]

// ── Core engine ────────────────────────────────────────────

/**
 * Categorize an obstacle string into the best matching category.
 * Falls back to 'general' if no keywords match.
 */
export function categorizeObstacle(text: string): ObstacleCategory {
  const lower = text.toLowerCase()
  let bestCategory: ObstacleCategory = 'general'
  let bestScore = 0

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS) as [
    ObstacleCategory,
    string[],
  ][]) {
    if (category === 'general') continue
    const score = keywords.filter((kw) => lower.includes(kw)).length
    if (score > bestScore) {
      bestScore = score
      bestCategory = category
    }
  }

  return bestCategory
}

/**
 * Deterministic index selection based on a string seed.
 * Returns a stable integer 0 ≤ n < length so the same inputs
 * always produce the same plan.
 */
function seededIndex(seed: string, length: number): number {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return hash % length
}

/**
 * Generate a personalized, rule-based recovery plan.
 * Pure function — same inputs always produce the same output.
 */
export function generateRecoveryPlan(input: BuryInput): RecoveryPlan {
  const { name, motivation, obstacles, abandonmentReason } = input

  // ── Re-framed motivation ──────────────────────────────
  const templateIndex = seededIndex(name + motivation, MOTIVATION_TEMPLATES.length)
  const reframedMotivation = MOTIVATION_TEMPLATES[templateIndex].replace(
    '{motivation}',
    motivation.trim(),
  )

  // ── Obstacle categorization ───────────────────────────
  // Split obstacles on common delimiters; also consider abandonment reason
  const obstacleChunks = [
    ...obstacles.split(/[,;.\n]+/),
    abandonmentReason,
  ]
    .map((s) => s.trim())
    .filter((s) => s.length > 0)

  const categories = new Map<ObstacleCategory, string>()
  for (const chunk of obstacleChunks) {
    const cat = categorizeObstacle(chunk)
    if (!categories.has(cat)) {
      categories.set(cat, chunk)
    }
    if (categories.size >= 3) break
  }

  // Always have at least one category
  if (categories.size === 0) {
    categories.set('general', obstacles)
  }

  // ── Mitigations ───────────────────────────────────────
  const mitigations: { obstacle: string; tip: string }[] = []
  for (const [cat, obstacleText] of categories.entries()) {
    const pool = MITIGATIONS[cat]
    const idx = seededIndex(obstacleText + cat, pool.length)
    mitigations.push({ obstacle: obstacleText, tip: pool[idx] })
  }

  // ── Starter steps ─────────────────────────────────────
  // Pick tasks from the first detected category, then fill from general
  const primaryCategory = categories.keys().next().value as ObstacleCategory
  const primaryTasks = STARTER_TASKS[primaryCategory].map((t) =>
    t.replace(/{name}/g, name),
  )
  const generalTasks = STARTER_TASKS.general.map((t) =>
    t.replace(/{name}/g, name),
  )

  // Merge, deduplicate, take 5
  const allTasks = [...new Set([...primaryTasks, ...generalTasks])]
  const steps = allTasks.slice(0, 5)

  return {
    reframedMotivation,
    steps,
    mitigations,
    generatedAt: new Date().toISOString(),
  }
}

export type RecoveryBarrier =
  | 'time'
  | 'motivation'
  | 'complexity'
  | 'resources'
  | 'fear'
  | 'scope'
  | 'general'

export interface RecoveryProfile {
  barrier: RecoveryBarrier
  minutes: number
  budget: 'zero' | 'limited' | 'flexible'
  confidence: number
  outcome: string
}

export const DEFAULT_RECOVERY_PROFILE: RecoveryProfile = {
  barrier: 'general',
  minutes: 15,
  budget: 'zero',
  confidence: 5,
  outcome: '',
}

export function generateAdaptiveRecoveryPlan(
  input: BuryInput,
  profile: RecoveryProfile,
): RecoveryPlan {
  const base = generateRecoveryPlan(input)
  const name = input.name
  const minutes = Math.max(5, Math.min(120, profile.minutes))
  const firstSession = Math.min(
    minutes,
    profile.confidence <= 4 ? 5 : 10,
  )

  const actions: Record<RecoveryBarrier, string[]> = {
    time: [
      'Find one realistic time slot in your existing routine.',
      'Remove or postpone one nonessential commitment.',
      'Complete one small piece of the project in your chosen time slot.',
    ],
    motivation: [
      'Decide whether your original reason still matters to you.',
      'Choose one part of the project that feels meaningful today.',
      'Complete that part and write down how it felt.',
    ],
    complexity: [
      'Identify the exact skill or unanswered question blocking progress.',
      'Find one free explanation or tutorial addressing that blocker.',
      'Apply one thing you learned to your existing project.',
    ],
    resources: [
      'List the tools, materials and resources you already have.',
      'Identify the one essential resource you are missing.',
      'Try a free workaround or complete a part that needs no extra resources.',
    ],
    fear: [
      'Write down the specific outcome you are afraid of.',
      'Choose a small private task that does not require public feedback.',
      'Complete an imperfect first attempt and identify one improvement.',
    ],
    scope: [
      'Define the smallest useful version of your project.',
      'Separate essential tasks from optional improvements.',
      'Complete one essential task before expanding the scope.',
    ],
    general: [
      'Review your previous work without starting over.',
      'Identify the smallest unfinished action that moves you forward.',
      'Complete that action before planning anything larger.',
    ],
  }

  const budgetTip = {
    zero: 'Do not spend money. Use existing tools, free resources or a smaller project scope.',
    limited: 'Set a spending limit before purchasing anything. Prioritise essential resources.',
    flexible: 'Evaluate whether a purchase genuinely removes a blocker before spending.',
  }[profile.budget]

  const confidenceTip = profile.confidence <= 4
    ? 'Begin with five-minute, low-pressure sessions. Increase the workload only when ready.'
    : 'Build consistency before increasing the difficulty of your tasks.'

  const outcome = profile.outcome.trim()
    || 'Define one small, measurable outcome that would count as meaningful progress.'

  return {
    ...base,
    profile: { ...profile },
    steps: [
      `Spend ${firstSession} minutes reviewing ${name} and identifying your next action.`,
      ...actions[profile.barrier].map(
        action => `Within ${minutes} minutes: ${action}`,
      ),
      `Review your progress toward this outcome: ${outcome}`,
    ],
    mitigations: [
      {
        obstacle: 'Primary recovery barrier',
        tip: profile.barrier === "time" ? `Reserve ${minutes} minutes in your routine and protect that time.` : MITIGATIONS[profile.barrier][0],
      },
      {
        obstacle: 'Available time',
        tip: `Work in sessions of up to ${minutes} minutes. Split larger tasks across multiple sessions.`,
      },
      {
        obstacle: 'Budget',
        tip: budgetTip,
      },
      {
        obstacle: 'Confidence',
        tip: confidenceTip,
      },
      {
        obstacle: 'Setbacks',
        tip: 'If you miss a session, restart with one small action. Do not double your workload to compensate.',
      },
    ],
  }
}


