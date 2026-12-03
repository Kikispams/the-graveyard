/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — localStorage Persistence
   TASK-04: load, save, export, import
   ═══════════════════════════════════════════════════════════ */

import type { AppState, Project, Milestone, Task } from '../types'

const STORAGE_KEY = 'graveyard_v1'

// ── Validation helpers ─────────────────────────────────────

/** Returns true if the value looks like a non-empty string. */
function isString(v: unknown): v is string {
  return typeof v === 'string'
}

/** Returns true if the value is a boolean. */
function isBool(v: unknown): v is boolean {
  return typeof v === 'boolean'
}

/** Validate a Task object. */
function validateTask(t: unknown): t is Task {
  if (!t || typeof t !== 'object') return false
  const task = t as Record<string, unknown>
  return (
    isString(task.id) &&
    isString(task.title) &&
    isString(task.notes) &&
    (task.dueDate === null || isString(task.dueDate)) &&
    isBool(task.completed) &&
    (task.completedAt === null || isString(task.completedAt))
  )
}

/** Validate a Milestone object. */
function validateMilestone(m: unknown): m is Milestone {
  if (!m || typeof m !== 'object') return false
  const ms = m as Record<string, unknown>
  return (
    isString(ms.id) &&
    isString(ms.title) &&
    isString(ms.createdAt) &&
    Array.isArray(ms.tasks) &&
    (ms.tasks as unknown[]).every(validateTask)
  )
}

/** Validate a Project object. */
function validateRecoveryPlan(value: unknown): boolean {
  if (value === null) return true
  if (!value || typeof value !== 'object') return false

  const plan = value as Record<string, unknown>

  if (!isString(plan.reframedMotivation)) return false
  if (!isString(plan.generatedAt)) return false
  if (!Array.isArray(plan.steps) || !plan.steps.every(isString)) return false

  if (!Array.isArray(plan.mitigations)) return false
  if (!plan.mitigations.every(m =>
    m && typeof m === 'object' &&
    isString(m.obstacle) && isString(m.tip)
  )) return false

  if (plan.profile !== undefined) {
    if (!plan.profile || typeof plan.profile !== 'object') return false

    const p = plan.profile as Record<string, unknown>

    if (!['time', 'motivation', 'complexity', 'resources', 'fear', 'scope', 'general'].includes(String(p.barrier))) return false
    if (!['zero', 'limited', 'flexible'].includes(String(p.budget))) return false
    if (typeof p.minutes !== 'number' || !Number.isFinite(p.minutes) || p.minutes < 5 || p.minutes > 120) return false
    if (typeof p.confidence !== 'number' || !Number.isFinite(p.confidence) || p.confidence < 1 || p.confidence > 10) return false
    if (!isString(p.outcome)) return false
  }

  return true
}

function validateJournal(value: unknown): boolean {
  if (value === undefined) return true
  if (!Array.isArray(value)) return false

  return value.every(entry =>
    entry && typeof entry === 'object' &&
    isString(entry.id) &&
    isString(entry.date) &&
    ['steady', 'slow', 'stuck', 'paused'].includes(entry.status) &&
    isString(entry.reflection)
  )
}

function validateProject(p: unknown): p is Project {
  if (!p || typeof p !== 'object') return false
  const proj = p as Record<string, unknown>
  const validStages = new Set([
    'buried', 'awakening', 'resurrected', 'blooming', 'flourishing',
  ])
  const positionValid =
    proj.position !== null &&
    typeof proj.position === 'object' &&
    typeof (proj.position as Record<string, unknown>).x === 'number' &&
    typeof (proj.position as Record<string, unknown>).y === 'number'

  return (
    isString(proj.id) &&
    isString(proj.name) &&
    isString(proj.motivation) &&
    isString(proj.abandonmentReason) &&
    isString(proj.obstacles) &&
    isString(proj.epitaph) &&
    isString(proj.stage) &&
    validStages.has(proj.stage as string) &&
    isString(proj.createdAt) &&
    isString(proj.updatedAt) &&
    Array.isArray(proj.milestones) &&
    (proj.milestones as unknown[]).every(validateMilestone) &&
    validateRecoveryPlan(proj.recoveryPlan) && validateJournal(proj.recoveryJournal) &&
    (proj.goalAchieved === undefined || isBool(proj.goalAchieved)) &&
    (proj.layoutSlot === undefined ||
      (typeof proj.layoutSlot === 'number' &&
        Number.isSafeInteger(proj.layoutSlot) &&
        proj.layoutSlot >= 0 &&
        proj.layoutSlot <= 10000)) &&
    (proj.rotation === undefined ||
      (typeof proj.rotation === 'number' &&
        Number.isFinite(proj.rotation) &&
        proj.rotation >= -45 &&
        proj.rotation <= 45)) &&
    isBool(proj.isSample) &&
    positionValid
  )
}

/** Validate the full AppState shape. */
export function validateAppState(raw: unknown): raw is AppState {
  if (!raw || typeof raw !== 'object') return false
  const state = raw as Record<string, unknown>

  if (!Array.isArray(state.projects)) return false
  if (!(state.projects as unknown[]).every(validateProject)) return false

  if (!state.settings || typeof state.settings !== 'object') return false
  const settings = state.settings as Record<string, unknown>
  if (!isBool(settings.tourComplete)) return false
  if (settings.lastExport !== null && !isString(settings.lastExport)) return false
  // audioEnabled and audioVolume are optional (backward compatible)
  if (settings.audioEnabled !== undefined && !isBool(settings.audioEnabled)) return false
  if (settings.audioVolume !== undefined && typeof settings.audioVolume !== 'number') return false

  if (!state.streakData || typeof state.streakData !== 'object') return false
  const streak = state.streakData as Record<string, unknown>
  if (streak.lastActiveDate !== null && !isString(streak.lastActiveDate)) return false
  if (typeof streak.longestStreak !== 'number') return false
  if (typeof streak.currentStreak !== 'number') return false

  return true
}

// ── Public API ─────────────────────────────────────────────

/**
 * Load the application state from localStorage.
 * Returns null if the key is absent, the JSON is malformed,
 * or the shape fails validation.
 */
export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const parsed: unknown = JSON.parse(raw)
    if (!validateAppState(parsed)) return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Persist the application state to localStorage.
 * Silently swallows QuotaExceededError (storage full).
 */
export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // QuotaExceededError — nothing we can do without a backend
  }
}

/**
 * Trigger a JSON file download of the full application state.
 */
export function exportJSON(state: AppState): void {
  const json = JSON.stringify(state, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  a.href = url
  a.download = `graveyard-backup-${timestamp}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Read a JSON backup file and validate it as AppState.
 * Rejects with an Error message if the file is invalid.
 */
export function importJSON(file: File): Promise<AppState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const text = e.target?.result
        if (typeof text !== 'string') {
          reject(new Error('Could not read file.'))
          return
        }
        const parsed: unknown = JSON.parse(text)
        if (!validateAppState(parsed)) {
          reject(new Error('File is not a valid Graveyard backup.'))
          return
        }
        resolve(parsed)
      } catch {
        reject(new Error('File contains invalid JSON.'))
      }
    }

    reader.onerror = () => reject(new Error('File could not be read.'))
    reader.readAsText(file)
  })
}

/** Remove all application data from localStorage. */
export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY)
}


