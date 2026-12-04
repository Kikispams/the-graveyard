/* ═══════════════════════════════════════════════════════════
   TASK-28: Storage utility tests
   ═══════════════════════════════════════════════════════════ */

import { describe, it, expect, beforeEach } from 'vitest'
import { loadState, saveState } from '../src/utils/storage'
import type { AppState } from '../src/types'

const MINIMAL_STATE: AppState = {
  projects: [],
  settings: {
    tourComplete: false,
    lastExport: null,
    audioEnabled: false,
    audioVolume: 0.7,
  },
  streakData: {
    lastActiveDate: null,
    longestStreak: 0,
    currentStreak: 0,
  },
}

beforeEach(() => {
  localStorage.clear()
})

describe('loadState', () => {
  it('returns null when localStorage is empty', () => {
    expect(loadState()).toBeNull()
  })

  it('returns null for a missing key', () => {
    localStorage.setItem('some_other_key', '{}')
    expect(loadState()).toBeNull()
  })
})

describe('saveState + loadState round-trip', () => {
  it('restores a minimal empty state', () => {
    saveState(MINIMAL_STATE)
    const loaded = loadState()
    expect(loaded).toEqual(MINIMAL_STATE)
  })

  it('restores a state with one project', () => {
    const stateWithProject: AppState = {
      ...MINIMAL_STATE,
      projects: [
        {
          id: 'abc1234567',
          name: 'My Project',
          motivation: 'To test persistence',
          abandonmentReason: 'Testing',
          obstacles: 'None',
          epitaph: 'Here lies a test.',
          stage: 'buried',
          createdAt: '2025-01-01T00:00:00.000Z',
          updatedAt: '2025-01-01T00:00:00.000Z',
          milestones: [],
          recoveryPlan: null,
          isSample: false,
          position: { x: 50, y: 50 },
        },
      ],
    }
    saveState(stateWithProject)
    const loaded = loadState()
    expect(loaded?.projects).toHaveLength(1)
    expect(loaded?.projects[0].name).toBe('My Project')
    expect(loaded?.projects[0].stage).toBe('buried')
  })

  it('preserves streak data through round-trip', () => {
    const state: AppState = {
      ...MINIMAL_STATE,
      streakData: {
        lastActiveDate: '2025-11-20',
        longestStreak: 7,
        currentStreak: 3,
      },
    }
    saveState(state)
    const loaded = loadState()
    expect(loaded?.streakData.longestStreak).toBe(7)
    expect(loaded?.streakData.currentStreak).toBe(3)
  })
})

describe('loadState with corrupted data', () => {
  it('returns null for invalid JSON', () => {
    localStorage.setItem('graveyard_v1', 'not valid json {{{{')
    expect(loadState()).toBeNull()
  })

  it('returns null when projects array is missing', () => {
    localStorage.setItem('graveyard_v1', JSON.stringify({ settings: {}, streakData: {} }))
    expect(loadState()).toBeNull()
  })

  it('returns null when a project has an invalid stage', () => {
    const bad = {
      ...MINIMAL_STATE,
      projects: [
        {
          id: 'x',
          name: 'Bad',
          motivation: '',
          abandonmentReason: '',
          obstacles: '',
          epitaph: '',
          stage: 'zombie', // invalid
          createdAt: '',
          updatedAt: '',
          milestones: [],
          recoveryPlan: null,
          isSample: false,
          position: { x: 0, y: 0 },
        },
      ],
    }
    localStorage.setItem('graveyard_v1', JSON.stringify(bad))
    expect(loadState()).toBeNull()
  })

  it('returns null when a task is missing the completed field', () => {
    const bad = {
      ...MINIMAL_STATE,
      projects: [
        {
          id: 'abc1234567',
          name: 'Project',
          motivation: 'x',
          abandonmentReason: 'x',
          obstacles: 'x',
          epitaph: '',
          stage: 'buried',
          createdAt: '',
          updatedAt: '',
          milestones: [
            {
              id: 'ms1',
              title: 'Milestone',
              createdAt: '',
              tasks: [
                {
                  id: 't1',
                  title: 'Task',
                  notes: '',
                  dueDate: null,
                  // missing completed field
                  completedAt: null,
                },
              ],
            },
          ],
          recoveryPlan: null,
          isSample: false,
          position: { x: 0, y: 0 },
        },
      ],
    }
    localStorage.setItem('graveyard_v1', JSON.stringify(bad))
    expect(loadState()).toBeNull()
  })
})
