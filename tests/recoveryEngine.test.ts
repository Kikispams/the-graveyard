/* ═══════════════════════════════════════════════════════════
   TASK-30: Recovery engine tests
   ═══════════════════════════════════════════════════════════ */

import { describe, it, expect } from 'vitest'
import {
  generateRecoveryPlan,
  categorizeObstacle,
} from '../src/engine/recoveryEngine'
import type { BuryInput } from '../src/types'

function makeInput(overrides: Partial<BuryInput> = {}): BuryInput {
  return {
    name: 'Test Project',
    motivation: 'I wanted to build something meaningful',
    abandonmentReason: 'Got too busy with other things',
    obstacles: 'No time, overwhelmed by scope',
    epitaph: '',
    ...overrides,
  }
}

// ── categorizeObstacle ─────────────────────────────────────

describe('categorizeObstacle', () => {
  it('categorizes "busy" as time', () => {
    expect(categorizeObstacle('I was too busy')).toBe('time')
  })

  it('categorizes "no time" as time', () => {
    expect(categorizeObstacle('I had no time for this')).toBe('time')
  })

  it('categorizes "hard" as complexity', () => {
    expect(categorizeObstacle('It was really hard to understand')).toBe('complexity')
  })

  it('categorizes "scared of failure" as fear', () => {
    expect(categorizeObstacle('I was scared of failure and judgment')).toBe('fear')
  })

  it('categorizes "bored" as motivation', () => {
    expect(categorizeObstacle('I got bored and lost interest')).toBe('motivation')
  })

  it('categorizes "too big" as scope', () => {
    expect(categorizeObstacle('The project was just too big')).toBe('scope')
  })

  it('categorizes "no money" as resources', () => {
    expect(categorizeObstacle('I did not have enough money or tools')).toBe('resources')
  })

  it('falls back to general for unrecognized text', () => {
    expect(categorizeObstacle('xyzzy quux frobnicate')).toBe('general')
  })

  it('is case-insensitive', () => {
    expect(categorizeObstacle('TOO BUSY TO WORK')).toBe('time')
  })
})

// ── generateRecoveryPlan ───────────────────────────────────

describe('generateRecoveryPlan — shape', () => {
  it('returns exactly 5 steps', () => {
    const plan = generateRecoveryPlan(makeInput())
    expect(plan.steps).toHaveLength(5)
  })

  it('returns a non-empty reframedMotivation', () => {
    const plan = generateRecoveryPlan(makeInput())
    expect(plan.reframedMotivation.length).toBeGreaterThan(0)
  })

  it('returns at least one mitigation', () => {
    const plan = generateRecoveryPlan(makeInput())
    expect(plan.mitigations.length).toBeGreaterThan(0)
  })

  it('every mitigation has a non-empty tip', () => {
    const plan = generateRecoveryPlan(makeInput())
    for (const m of plan.mitigations) {
      expect(m.tip.length).toBeGreaterThan(0)
    }
  })

  it('every mitigation has a non-empty obstacle text', () => {
    const plan = generateRecoveryPlan(makeInput())
    for (const m of plan.mitigations) {
      expect(m.obstacle.length).toBeGreaterThan(0)
    }
  })

  it('includes a generatedAt ISO timestamp', () => {
    const plan = generateRecoveryPlan(makeInput())
    expect(() => new Date(plan.generatedAt)).not.toThrow()
    expect(plan.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })
})

describe('generateRecoveryPlan — determinism', () => {
  it('produces the same plan for the same input', () => {
    const input = makeInput()
    const plan1 = generateRecoveryPlan(input)
    const plan2 = generateRecoveryPlan(input)
    // Steps and mitigations should be identical
    expect(plan1.steps).toEqual(plan2.steps)
    expect(plan1.reframedMotivation).toBe(plan2.reframedMotivation)
    // mitigations (excluding generatedAt)
    expect(plan1.mitigations).toEqual(plan2.mitigations)
  })
})

describe('generateRecoveryPlan — content', () => {
  it('incorporates the project name into step text', () => {
    const input = makeInput({ name: 'UniqueProjectName42' })
    const plan = generateRecoveryPlan(input)
    const hasName = plan.steps.some((s) => s.includes('UniqueProjectName42'))
    expect(hasName).toBe(true)
  })

  it('incorporates the motivation into reframedMotivation', () => {
    const input = makeInput({ motivation: 'build a rocket to the stars' })
    const plan = generateRecoveryPlan(input)
    expect(plan.reframedMotivation).toContain('build a rocket to the stars')
  })

  it('detects time obstacle from "busy" in obstacles field', () => {
    const input = makeInput({ obstacles: 'I was always too busy' })
    const plan = generateRecoveryPlan(input)
    // The mitigation obstacle text should contain something from the input
    const hasTimeMitigation = plan.mitigations.some((m) =>
      m.tip.toLowerCase().includes('minute') ||
      m.tip.toLowerCase().includes('calendar') ||
      m.tip.toLowerCase().includes('session'),
    )
    expect(hasTimeMitigation).toBe(true)
  })
})

describe('generateRecoveryPlan — edge cases', () => {
  it('handles empty obstacle string gracefully', () => {
    const input = makeInput({ obstacles: '' })
    const plan = generateRecoveryPlan(input)
    expect(plan.steps).toHaveLength(5)
    expect(plan.mitigations.length).toBeGreaterThan(0)
  })

  it('handles very long motivation text', () => {
    const longMotivation = 'motivation '.repeat(50).trim()
    const input = makeInput({ motivation: longMotivation })
    const plan = generateRecoveryPlan(input)
    expect(plan.reframedMotivation.length).toBeGreaterThan(0)
  })
})
