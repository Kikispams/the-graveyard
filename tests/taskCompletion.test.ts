/* ═══════════════════════════════════════════════════════════
   TASK-31: Task completion and milestone percentage tests
   These test the pure logic only, not React hooks.
   ═══════════════════════════════════════════════════════════ */

import { describe, it, expect } from 'vitest'
import {
  getMilestonePercentage,
  getCompletionPercentage,
  calculateStage,
  advanceStage,
} from '../src/engine/stageEngine'
import type { Task, Milestone, Project, RecoveryPlan } from '../src/types'

// ── Helpers ────────────────────────────────────────────────

function makeTask(id: string, completed: boolean, completedAt?: string): Task {
  return {
    id,
    title: `Task ${id}`,
    notes: '',
    dueDate: null,
    completed,
    completedAt: completed ? (completedAt ?? new Date().toISOString()) : null,
  }
}

function makeMilestone(id: string, tasks: Task[]): Milestone {
  return { id, title: `Milestone ${id}`, tasks, createdAt: new Date().toISOString() }
}

const MOCK_PLAN: RecoveryPlan = {
  reframedMotivation: 'Mock',
  steps: ['Step'],
  mitigations: [],
  generatedAt: new Date().toISOString(),
}

function makeProject(milestones: Milestone[], plan: RecoveryPlan | null = MOCK_PLAN): Project {
  return {
    id: 'p1',
    name: 'Test',
    motivation: '',
    abandonmentReason: '',
    obstacles: '',
    epitaph: '',
    stage: 'buried',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    milestones,
    recoveryPlan: plan,
    isSample: false,
    position: { x: 0, y: 0 },
  }
}

// ── Task toggle simulation ─────────────────────────────────

describe('Task toggle — to completed', () => {
  it('sets completed=true and completedAt when toggling on', () => {
    const task = makeTask('t1', false)
    const timestamp = new Date().toISOString()

    const updated: Task = {
      ...task,
      completed: !task.completed,
      completedAt: !task.completed ? timestamp : null,
    }

    expect(updated.completed).toBe(true)
    expect(updated.completedAt).toBe(timestamp)
  })
})

describe('Task toggle — to uncompleted', () => {
  it('sets completed=false and clears completedAt when toggling off', () => {
    const task = makeTask('t1', true, '2025-01-01T12:00:00.000Z')

    const updated: Task = {
      ...task,
      completed: !task.completed,
      completedAt: !task.completed ? new Date().toISOString() : null,
    }

    expect(updated.completed).toBe(false)
    expect(updated.completedAt).toBeNull()
  })
})

// ── getMilestonePercentage ─────────────────────────────────

describe('getMilestonePercentage', () => {
  it('returns 0 for empty milestone', () => {
    expect(getMilestonePercentage(makeMilestone('m1', []))).toBe(0)
  })

  it('returns 50 for 2 of 4 tasks done', () => {
    const m = makeMilestone('m1', [
      makeTask('t1', true),
      makeTask('t2', true),
      makeTask('t3', false),
      makeTask('t4', false),
    ])
    expect(getMilestonePercentage(m)).toBe(50)
  })

  it('returns 100 when all tasks done', () => {
    const m = makeMilestone('m1', [
      makeTask('t1', true),
      makeTask('t2', true),
      makeTask('t3', true),
    ])
    expect(getMilestonePercentage(m)).toBe(100)
  })

  it('returns 25 for 1 of 4 tasks done', () => {
    const m = makeMilestone('m1', [
      makeTask('t1', true),
      makeTask('t2', false),
      makeTask('t3', false),
      makeTask('t4', false),
    ])
    expect(getMilestonePercentage(m)).toBe(25)
  })
})

// ── getCompletionPercentage (project-level) ────────────────

describe('getCompletionPercentage', () => {
  it('counts tasks across multiple milestones', () => {
    const p = makeProject([
      makeMilestone('m1', [makeTask('t1', true), makeTask('t2', false)]),
      makeMilestone('m2', [makeTask('t3', true), makeTask('t4', false)]),
    ])
    expect(getCompletionPercentage(p)).toBe(50)
  })

  it('returns 0 when project has no tasks', () => {
    const p = makeProject([makeMilestone('m1', [])])
    expect(getCompletionPercentage(p)).toBe(0)
  })
})

// ── Stage transitions from task completion ─────────────────

describe('Stage transitions via task completion', () => {
  it('newly buried project (no plan) stays buried regardless of tasks', () => {
    const p = makeProject(
      [makeMilestone('m1', [makeTask('t1', true)])],
      null, // no recovery plan
    )
    expect(calculateStage(p)).toBe('buried')
  })

  it('project with plan and 0 completed = awakening', () => {
    const p = makeProject([
      makeMilestone('m1', [makeTask('t1', false), makeTask('t2', false)]),
    ])
    expect(calculateStage(p)).toBe('awakening')
  })

  it('1 of 4 tasks completed → resurrected (25%)', () => {
    const p = makeProject([
      makeMilestone('m1', [
        makeTask('t1', true),
        makeTask('t2', false),
        makeTask('t3', false),
        makeTask('t4', false),
      ]),
    ])
    expect(calculateStage(p)).toBe('resurrected')
  })

  it('50% tasks completed → blooming', () => {
    const p = makeProject([
      makeMilestone('m1', [
        makeTask('t1', true),
        makeTask('t2', true),
        makeTask('t3', false),
        makeTask('t4', false),
      ]),
    ])
    expect(calculateStage(p)).toBe('blooming')
  })

  it('100% tasks completed requires goal confirmation', () => {
    const p = makeProject([
      makeMilestone('m1', [
        makeTask('t1', true),
        makeTask('t2', true),
        makeTask('t3', true),
      ]),
    ])
    expect(calculateStage(p)).toBe('blooming')
    expect(calculateStage({ ...p, goalAchieved: true })).toBe('flourishing')
  })
})

// ── High-water mark: stage does not regress ────────────────

describe('High-water mark — no stage regression', () => {
  it('a flourishing project stays flourishing if tasks are unchecked (via advanceStage)', () => {
    expect(advanceStage('flourishing', 'resurrected')).toBe('flourishing')
  })

  it('a blooming project stays blooming when earned drops to resurrected', () => {
    expect(advanceStage('blooming', 'resurrected')).toBe('blooming')
  })
})


