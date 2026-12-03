/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — useProjects Hook
   TASK-07: Central state management for all project actions
   ═══════════════════════════════════════════════════════════

   High-water-mark rule (from spec review):
   ─ After every mutation, we call advanceStage(project.stage, calculateStage(project))
     so the stored stage can only ever increase, never decrease.
   ─ This satisfies REQ-13 (no regression) even when tasks are
     deleted, unchecked, or milestones are removed.
   ═══════════════════════════════════════════════════════════ */

import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { recordActivity } from './useStreak'
import { calculateStage, advanceStage } from '../engine/stageEngine'
import { generateId } from '../utils/id'
import { loadState } from '../utils/storage'
import { SAMPLE_PROJECTS } from '../data/sampleProjects'
import type {
  AppState,
  Project,
  Milestone,
  Task,
  RecoveryPlan,
  BuryInput,
  NewTaskInput,
  TaskPatch,
  MilestonePatch,
} from '../types'

const STORAGE_KEY = 'graveyard_v1'

// ── Default state ──────────────────────────────────────────

function buildDefaultState(): AppState {
  // Try to hydrate from storage first (handles page reload)
  const persisted = loadState()
  if (persisted) return persisted

  return {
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
}

// ── Helpers ────────────────────────────────────────────────

function now(): string {
  return new Date().toISOString()
}

/** Re-derive the stage and apply the high-water-mark rule. */
function refreshStage(project: Project): Project {
  const earned = calculateStage(project)
  const advanced = advanceStage(project.stage, earned)
  if (advanced === project.stage) return project
  return { ...project, stage: advanced, updatedAt: now() }
}

/** Map over projects, replacing the one with matching id. */
function mapProject(
  projects: Project[],
  id: string,
  fn: (p: Project) => Project,
): Project[] {
  return projects.map((p) => (p.id === id ? fn(p) : p))
}

// ── Hook ───────────────────────────────────────────────────

export function useProjects() {
  const [state, setState] = useLocalStorage<AppState>(
    STORAGE_KEY,
    buildDefaultState(),
  )

  // ── Project actions ──────────────────────────────────────

  /** Bury a new project (REQ-01, REQ-02). */
  const buryProject = useCallback(
    (input: BuryInput): Project => {
      // Spread positions pseudo-randomly so tombstones don't stack
      const index = Date.now() % 100
      const project: Project = {
        id: generateId(),
        name: input.name.trim(),
        motivation: input.motivation.trim(),
        abandonmentReason: input.abandonmentReason.trim(),
        obstacles: input.obstacles.trim(),
        epitaph: input.epitaph.trim(),
        stage: 'buried',
        createdAt: now(),
        updatedAt: now(),
        milestones: [],
        recoveryPlan: null,
        isSample: false,
        position: {
          x: 5 + (index * 19) % 85,
          y: 10 + (index * 37) % 60,
        },
      }

      setState((prev) => ({
        ...prev,
        projects: [...prev.projects, project],
      }))

      return project
    },
    [setState],
  )

  /**
   * Confirm a recovery plan and advance the project to Awakening
   * (REQ-07). The plan is stored on the project; calculateStage
   * will now return at least 'awakening'.
   */
  const resurrectProject = useCallback(
    (id: string, plan: RecoveryPlan): void => {
      setState((prev) => ({
        ...prev,
        projects: mapProject(prev.projects, id, (p) => {
          const updated: Project = {
            ...p,
            recoveryPlan: plan,
            updatedAt: now(),
          }
          return refreshStage(updated)
        }),
      }))
    },
    [setState],
  )

  /** Directly update arbitrary fields on a project. */
  const updateProject = useCallback(
    (id: string, patch: Partial<Project>): void => {
      setState((prev) => ({
        ...prev,
        projects: mapProject(prev.projects, id, (p) =>
          refreshStage({ ...p, ...patch, updatedAt: now() }),
        ),
      }))
    },
    [setState],
  )

  /** Permanently delete a project. */
  const deleteProject = useCallback(
    (id: string): void => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
      }))
    },
    [setState],
  )

  // ── Milestone actions ────────────────────────────────────

  const addMilestone = useCallback(
    (projectId: string, title: string): void => {
      const milestone: Milestone = {
        id: generateId(),
        title: title.trim(),
        tasks: [],
        createdAt: now(),
      }
      setState((prev) => ({
        ...prev,
        projects: mapProject(prev.projects, projectId, (p) =>
          refreshStage({
            ...p,
            milestones: [...p.milestones, milestone],
            updatedAt: now(),
          }),
        ),
      }))
    },
    [setState],
  )

  const updateMilestone = useCallback(
    (projectId: string, milestoneId: string, patch: MilestonePatch): void => {
      setState((prev) => ({
        ...prev,
        projects: mapProject(prev.projects, projectId, (p) => ({
          ...p,
          milestones: p.milestones.map((m) =>
            m.id === milestoneId ? { ...m, ...patch } : m,
          ),
          updatedAt: now(),
        })),
      }))
    },
    [setState],
  )

  /** Delete a milestone and re-derive stage (task count changes). */
  const deleteMilestone = useCallback(
    (projectId: string, milestoneId: string): void => {
      setState((prev) => ({
        ...prev,
        projects: mapProject(prev.projects, projectId, (p) =>
          refreshStage({
            ...p,
            milestones: p.milestones.filter((m) => m.id !== milestoneId),
            updatedAt: now(),
          }),
        ),
      }))
    },
    [setState],
  )

  // ── Task actions ─────────────────────────────────────────

  /** Add a new task. Accepts only safe fields; completed state is always false. */
  const addTask = useCallback(
    (projectId: string, milestoneId: string, input: NewTaskInput): void => {
      const task: Task = {
        id: generateId(),
        title: input.title.trim(),
        notes: input.notes,
        dueDate: input.dueDate,
        completed: false,
        completedAt: null,
      }
      setState((prev) => ({
        ...prev,
        projects: mapProject(prev.projects, projectId, (p) =>
          refreshStage({
            ...p,
            milestones: p.milestones.map((m) =>
              m.id === milestoneId
                ? { ...m, tasks: [...m.tasks, task] }
                : m,
            ),
            updatedAt: now(),
          }),
        ),
      }))
    },
    [setState],
  )

  /**
   * Toggle a task's completion state.
   * ─ Toggling TO completed: records streak activity and sets completedAt.
   * ─ Toggling FROM completed: clears completedAt (streak is not affected).
   * Always re-derives stage via high-water-mark rule.
   */
  const toggleTask = useCallback(
    (projectId: string, milestoneId: string, taskId: string): void => {
      setState((prev) => {
        // Find the current task to know direction of toggle
        const project = prev.projects.find((p) => p.id === projectId)
        const task = project?.milestones
          .find((m) => m.id === milestoneId)
          ?.tasks.find((t) => t.id === taskId)

        const togglingToCompleted = task ? !task.completed : false
        const timestamp = now()

        const updatedProjects = mapProject(prev.projects, projectId, (p) =>
          refreshStage({
            ...p,
            milestones: p.milestones.map((m) =>
              m.id === milestoneId
                ? {
                    ...m,
                    tasks: m.tasks.map((t) => {
                      if (t.id !== taskId) return t
                      const nowCompleted = !t.completed
                      return {
                        ...t,
                        completed: nowCompleted,
                        completedAt: nowCompleted ? timestamp : null,
                      }
                    }),
                  }
                : m,
            ),
            updatedAt: timestamp,
          }),
        )

        // Update streak only when completing (not unchecking)
        const newStreakData = togglingToCompleted
          ? recordActivity(prev.streakData)
          : prev.streakData

        return {
          ...prev,
          projects: updatedProjects,
          streakData: newStreakData,
        }
      })
    },
    [setState],
  )

  /** Update task fields (title, notes, dueDate). Cannot change completion state. */
  const updateTask = useCallback(
    (
      projectId: string,
      milestoneId: string,
      taskId: string,
      patch: TaskPatch,
    ): void => {
      setState((prev) => ({
        ...prev,
        projects: mapProject(prev.projects, projectId, (p) => ({
          ...p,
          milestones: p.milestones.map((m) =>
            m.id === milestoneId
              ? {
                  ...m,
                  tasks: m.tasks.map((t) =>
                    t.id === taskId ? { ...t, ...patch } : t,
                  ),
                }
              : m,
          ),
          updatedAt: now(),
        })),
      }))
    },
    [setState],
  )

  /** Delete a task and re-derive stage (completion percentage changes). */
  const deleteTask = useCallback(
    (projectId: string, milestoneId: string, taskId: string): void => {
      setState((prev) => ({
        ...prev,
        projects: mapProject(prev.projects, projectId, (p) =>
          refreshStage({
            ...p,
            milestones: p.milestones.map((m) =>
              m.id === milestoneId
                ? { ...m, tasks: m.tasks.filter((t) => t.id !== taskId) }
                : m,
            ),
            updatedAt: now(),
          }),
        ),
      }))
    },
    [setState],
  )

  // ── Sample data ──────────────────────────────────────────

  const loadSampleProjects = useCallback((): void => {
    setState((prev) => {
      const existingIds = new Set(prev.projects.map((p) => p.id))
      const newSamples = SAMPLE_PROJECTS.filter((s) => !existingIds.has(s.id))
      return {
        ...prev,
        projects: [...prev.projects, ...newSamples],
        settings: { ...prev.settings, tourComplete: true },
      }
    })
  }, [setState])

  const clearSampleProjects = useCallback((): void => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => !p.isSample),
    }))
  }, [setState])

  // ── Settings ─────────────────────────────────────────────

  const markTourComplete = useCallback((): void => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, tourComplete: true },
    }))
  }, [setState])

  const setLastExport = useCallback(
    (timestamp: string): void => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, lastExport: timestamp },
      }))
    },
    [setState],
  )

  const setAudioSettings = useCallback(
    (patch: { audioEnabled?: boolean; audioVolume?: number }): void => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }))
    },
    [setState],
  )

  const replaceState = useCallback(
    (newState: AppState): void => {
      setState(newState)
    },
    [setState],
  )

  return {
    // State
    projects: state.projects,
    settings: state.settings,
    streakData: state.streakData,

    // Project actions
    buryProject,
    resurrectProject,
    updateProject,
    deleteProject,

    // Milestone actions
    addMilestone,
    updateMilestone,
    deleteMilestone,

    // Task actions
    addTask,
    toggleTask,
    updateTask,
    deleteTask,

    // Sample data
    loadSampleProjects,
    clearSampleProjects,

    // Settings
    markTourComplete,
    setLastExport,
    setAudioSettings,
    replaceState,
  }
}
