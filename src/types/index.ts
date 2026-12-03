/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — TypeScript Type Definitions
   TASK-03: All domain types, no implementation logic
   ═══════════════════════════════════════════════════════════ */

/** The five progression stages a project moves through. */
export type Stage =
  | 'buried'
  | 'awakening'
  | 'resurrected'
  | 'blooming'
  | 'flourishing'

/** Numeric index of each stage — used for high-water-mark comparison. */
export const STAGE_ORDER: Record<Stage, number> = {
  buried:      0,
  awakening:   1,
  resurrected: 2,
  blooming:    3,
  flourishing: 4,
}

/** All stages in progression order. */
export const STAGES: Stage[] = [
  'buried',
  'awakening',
  'resurrected',
  'blooming',
  'flourishing',
]

/** Human-readable label for each stage. */
export const STAGE_LABELS: Record<Stage, string> = {
  buried:      'Buried',
  awakening:   'Awakening',
  resurrected: 'Resurrected',
  blooming:    'Blooming',
  flourishing: 'Flourishing',
}

/** Emoji icon for each stage. */
export const STAGE_ICONS: Record<Stage, string> = {
  buried:      '🪦',
  awakening:   '🌱',
  resurrected: '🌿',
  blooming:    '🌸',
  flourishing: '🌳',
}

// ── Core domain types ──────────────────────────────────────

export interface Task {
  id: string
  title: string
  notes: string
  dueDate: string | null    // ISO 8601 date string or null
  completed: boolean
  completedAt: string | null // ISO 8601 or null
}

export interface Milestone {
  id: string
  title: string
  tasks: Task[]
  createdAt: string          // ISO 8601
}

export interface RecoveryPlan {
  profile?: {
    barrier: 'time' | 'motivation' | 'complexity' | 'resources' | 'fear' | 'scope' | 'general'
    minutes: number
    budget: 'zero' | 'limited' | 'flexible'
    confidence: number
    outcome: string
  }
  reframedMotivation: string
  steps: string[]
  mitigations: { obstacle: string; tip: string }[]
  generatedAt: string        // ISO 8601
}

export interface Project {
  layoutSlot?: number
  rotation?: number
  goalAchieved?: boolean
  recoveryJournal?: {
    id: string
    date: string
    status: string
    reflection: string
  }[]
  id: string                 // nanoid, 10 chars
  name: string
  motivation: string
  abandonmentReason: string
  obstacles: string
  epitaph: string
  /** High-water-mark stage — never decreases. */
  stage: Stage
  createdAt: string          // ISO 8601
  updatedAt: string          // ISO 8601
  milestones: Milestone[]
  recoveryPlan: RecoveryPlan | null
  isSample: boolean
  /** Relative position in the scene (0–100 for both axes). */
  position: { x: number; y: number }
}

// ── Application state ──────────────────────────────────────

export interface StreakData {
  lastActiveDate: string | null  // ISO date string YYYY-MM-DD
  longestStreak: number
  currentStreak: number
}

export interface AppSettings {
  tourComplete: boolean
  lastExport: string | null      // ISO 8601
  audioEnabled: boolean          // default false
  audioVolume: number            // 0–1, default 0.7
}

export interface AppState {
  projects: Project[]
  settings: AppSettings
  streakData: StreakData
}

// ── Input types (what callers pass to actions) ─────────────

/** Fields a user fills in when burying a new project. */
export interface BuryInput {
  name: string
  motivation: string
  abandonmentReason: string
  obstacles: string
  epitaph: string
}

/** Fields a caller may pass when adding a task (id/completed/completedAt are auto-set). */
export type NewTaskInput = Pick<Task, 'title' | 'notes' | 'dueDate'>

/** Partial updates allowed on an existing task. */
export type TaskPatch = Partial<Pick<Task, 'title' | 'notes' | 'dueDate'>>

/** Partial updates allowed on a milestone. */
export type MilestonePatch = Partial<Pick<Milestone, 'title'>>




