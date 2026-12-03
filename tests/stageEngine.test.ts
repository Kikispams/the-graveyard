/* ═══════════════════════════════════════════════════════════
   TASK-29: Stage engine tests
   ═══════════════════════════════════════════════════════════ */

import { describe, it, expect } from 'vitest'
import {
  calculateStage,
  advanceStage,
  getCompletionPercentage,
  getMilestonePercentage,
  getOverallProgress,
  getTotalTaskCount,
  getCompletedTaskCount,
} from '../src/engine/stageEngine'
import type { Project, Milestone, Task, RecoveryPlan } from '../src/types'

// ── Helpers ────────────────────────────────────────────────

function makeTask(completed: boolean): Task {
  return {
    id: Math.random().toString(36).slice(2),
    title: 'Task',
    notes: '',
    dueDate: null,
    completed,
    completedAt: completed ? new Date().toISOString() : null,
  }
}

function makeMilestone(tasks: Task[]): Milestone {
  return {
    id: Math.random().toString(36).slice(2),
    title: 'Milestone',
    tasks,
    createdAt: new Date().toISOString(),
  }
}

const MOCK_PLAN: RecoveryPlan = {
  reframedMotivation: 'Mock motivation',
  steps: ['Step 1'],
  mitigations: [],
  generatedAt: new Date().toISOString(),
}

function makeProject(
  milestones: Milestone[],
  plan: RecoveryPlan | null = null,
): Project {
  return {
    id: 'test',
    name: 'Test Project',
    motivation: 'test',
    abandonmentReason: 'test',
    obstacles: 'test',
    epitaph: '',
    stage: 'buried',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    milestones,
    recoveryPlan: plan,
    isSample: false,
    position: { x: 50, y: 50 },
  }
}

// ── calculateStage ─────────────────────────────────────────

describe('calculateStage', () => {
  it('returns buried when no recovery plan exists', () => {
    const p = makeProject([makeMilestone([makeTask(true)])], null)
    expect(calculateStage(p)).toBe('buried')
  })

  it('returns awakening when plan exists but no tasks completed', () => {
    const p = makeProject([], MOCK_PLAN)
    expect(calculateStage(p)).toBe('awakening')
  })

  it('returns awakening when plan exists and all tasks are uncompleted', () => {
    const p = makeProject(
      [makeMilestone([makeTask(false), makeTask(false)])],
      MOCK_PLAN,
    )
    expect(calculateStage(p)).toBe('awakening')
  })

  it('returns resurrected when 1 of 4 tasks is completed (25%)', () => {
    const p = makeProject(
      [makeMilestone([makeTask(true), makeTask(false), makeTask(false), makeTask(false)])],
      MOCK_PLAN,
    )
    expect(calculateStage(p)).toBe('resurrected')
  })

  it('returns blooming when exactly 50% of tasks are completed', () => {
    const p = makeProject(
      [makeMilestone([makeTask(true), makeTask(true), makeTask(false), makeTask(false)])],
      MOCK_PLAN,
    )
    expect(calculateStage(p)).toBe('blooming')
  })

  it('returns blooming when 75% of tasks are completed', () => {
    const p = makeProject(
      [makeMilestone([makeTask(true), makeTask(true), makeTask(true), makeTask(false)])],
      MOCK_PLAN,
    )
    expect(calculateStage(p)).toBe('blooming')
  })

  it('requires goal confirmation before flourishing', () => {
    const p = makeProject(
      [makeMilestone([makeTask(true), makeTask(true), makeTask(true)])],
      MOCK_PLAN,
    )
    expect(calculateStage(p)).toBe('blooming')
    expect(calculateStage({ ...p, goalAchieved: true })).toBe('flourishing')
  })

  it('returns awakening when plan exists and there are no milestones', () => {
    const p = makeProject([], MOCK_PLAN)
    expect(calculateStage(p)).toBe('awakening')
  })

  it('handles tasks spread across multiple milestones', () => {
    const p = makeProject(
      [
        makeMilestone([makeTask(true), makeTask(false)]),
        makeMilestone([makeTask(true), makeTask(false)]),
      ],
      MOCK_PLAN,
    )
    // 2 of 4 = 50% → blooming
    expect(calculateStage(p)).toBe('blooming')
  })
})

// ── advanceStage (high-water mark) ─────────────────────────

describe('advanceStage', () => {
  it('advances when earned stage is higher', () => {
    expect(advanceStage('buried', 'awakening')).toBe('awakening')
    expect(advanceStage('awakening', 'resurrected')).toBe('resurrected')
    expect(advanceStage('resurrected', 'flourishing')).toBe('flourishing')
  })

  it('holds current stage when earned stage is lower (no regression)', () => {
    expect(advanceStage('blooming', 'awakening')).toBe('blooming')
    expect(advanceStage('flourishing', 'resurrected')).toBe('flourishing')
    expect(advanceStage('resurrected', 'buried')).toBe('resurrected')
  })

  it('returns current stage when equal', () => {
    expect(advanceStage('blooming', 'blooming')).toBe('blooming')
  })
})

// ── getCompletionPercentage ────────────────────────────────

describe('getCompletionPercentage', () => {
  it('returns 0 for a project with no tasks', () => {
    const p = makeProject([])
    expect(getCompletionPercentage(p)).toBe(0)
  })

  it('returns 0 for a project with no milestones', () => {
    const p = makeProject([])
    expect(getCompletionPercentage(p)).toBe(0)
  })

  it('returns 0 when all tasks are uncompleted', () => {
    const p = makeProject([makeMilestone([makeTask(false), makeTask(false)])])
    expect(getCompletionPercentage(p)).toBe(0)
  })

  it('returns 100 when all tasks are completed', () => {
    const p = makeProject([makeMilestone([makeTask(true), makeTask(true)])])
    expect(getCompletionPercentage(p)).toBe(100)
  })

  it('returns 50 when half of tasks are completed', () => {
    const p = makeProject([makeMilestone([makeTask(true), makeTask(false)])])
    expect(getCompletionPercentage(p)).toBe(50)
  })

  it('rounds to nearest integer', () => {
    // 1 of 3 = 33.33...%
    const p = makeProject([makeMilestone([makeTask(true), makeTask(false), makeTask(false)])])
    expect(getCompletionPercentage(p)).toBe(33)
  })
})

// ── getMilestonePercentage ─────────────────────────────────

describe('getMilestonePercentage', () => {
  it('returns 0 for a milestone with no tasks', () => {
    const m = makeMilestone([])
    expect(getMilestonePercentage(m)).toBe(0)
  })

  it('returns 50 for 2 of 4 tasks done', () => {
    const m = makeMilestone([
      makeTask(true), makeTask(true),
      makeTask(false), makeTask(false),
    ])
    expect(getMilestonePercentage(m)).toBe(50)
  })

  it('returns 100 when all tasks done', () => {
    const m = makeMilestone([makeTask(true), makeTask(true)])
    expect(getMilestonePercentage(m)).toBe(100)
  })
})

// ── getOverallProgress ─────────────────────────────────────

describe('getOverallProgress', () => {
  it('returns 0 for empty project list', () => {
    expect(getOverallProgress([])).toBe(0)
  })

  it('averages completion across projects', () => {
    const p1 = makeProject([makeMilestone([makeTask(true), makeTask(true)])]) // 100%
    const p2 = makeProject([makeMilestone([makeTask(false), makeTask(false)])]) // 0%
    expect(getOverallProgress([p1, p2])).toBe(50)
  })
})

// ── Task count helpers ─────────────────────────────────────

describe('getTotalTaskCount / getCompletedTaskCount', () => {
  it('counts tasks across multiple milestones', () => {
    const p = makeProject([
      makeMilestone([makeTask(true), makeTask(false)]),
      makeMilestone([makeTask(true), makeTask(true), makeTask(false)]),
    ])
    expect(getTotalTaskCount(p)).toBe(5)
    expect(getCompletedTaskCount(p)).toBe(3)
  })
})


