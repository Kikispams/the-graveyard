/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — Stage Engine
   TASK-05: Pure functions for stage and completion calculation
   ═══════════════════════════════════════════════════════════

   Design note (from spec review):
   ─ calculateStage() derives the EARNED stage from task data only.
     It never reads project.stage — that field is the high-water mark
     maintained by useProjects.
   ─ The hook applies: newStage = max(project.stage, calculateStage(project))
     so stage can never regress even when tasks are unchecked or deleted.
   ═══════════════════════════════════════════════════════════ */

import type { Project, Milestone, Stage } from '../types'
import { STAGE_ORDER, STAGES } from '../types'

/**
 * Total number of tasks across all milestones in a project.
 */
export function getTotalTaskCount(project: Project): number {
  return project.milestones.reduce((sum, m) => sum + m.tasks.length, 0)
}

/**
 * Number of completed tasks across all milestones in a project.
 */
export function getCompletedTaskCount(project: Project): number {
  return project.milestones.reduce(
    (sum, m) => sum + m.tasks.filter((t) => t.completed).length,
    0,
  )
}

/**
 * Completion percentage (0–100) for a single milestone.
 * Returns 0 if the milestone has no tasks.
 */
export function getMilestonePercentage(milestone: Milestone): number {
  if (milestone.tasks.length === 0) return 0
  const done = milestone.tasks.filter((t) => t.completed).length
  return Math.round((done / milestone.tasks.length) * 100)
}

/**
 * Completion percentage (0–100) across all tasks in a project.
 * Returns 0 if the project has no tasks.
 */
export function getCompletionPercentage(project: Project): number {
  const total = getTotalTaskCount(project)
  if (total === 0) return 0
  const done = getCompletedTaskCount(project)
  return Math.round((done / total) * 100)
}

/**
 * Derive the stage a project has EARNED based solely on:
 *  1. Whether a recovery plan exists (gate for Awakening+)
 *  2. How many tasks are completed
 *
 * This function intentionally ignores project.stage.
 * The caller (useProjects) is responsible for the high-water-mark
 * comparison to prevent regression.
 *
 * Stage thresholds (REQ-12):
 *  buried      — no plan confirmed
 *  awakening   — plan confirmed, 0 tasks completed
 *  resurrected — ≥ 1 task completed
 *  blooming    — ≥ 50% tasks completed (and total > 0)
 *  flourishing — all tasks completed and goal achievement confirmed
 */
export function calculateStage(project: Project): Stage {
  // No plan → still Buried regardless of tasks
  if (!project.recoveryPlan) return 'buried'

  const total = getTotalTaskCount(project)
  const done = getCompletedTaskCount(project)

  if (total === 0 || done === 0) return 'awakening'

  const pct = (done / total) * 100

  if (done === total && project.goalAchieved === true) return 'flourishing'
  if (pct >= 50)  return 'blooming'
  return 'resurrected'
}

/**
 * Apply the high-water-mark rule: return the stage that is further
 * along between the project's current stored stage and its earned stage.
 * This is the value that should be written back to project.stage.
 */
export function advanceStage(currentStage: Stage, earnedStage: Stage): Stage {
  return STAGE_ORDER[earnedStage] > STAGE_ORDER[currentStage]
    ? earnedStage
    : currentStage
}

/**
 * Overall garden progress (0–100) across ALL projects.
 * Used to drive the visual scene transformation.
 * Projects with no tasks contribute 0 to the average.
 */
export function getOverallProgress(projects: Project[]): number {
  if (projects.length === 0) return 0
  const total = projects.reduce(
    (sum, p) => sum + getCompletionPercentage(p),
    0,
  )
  return Math.round(total / projects.length)
}

/**
 * Stage distribution: how many projects are in each stage.
 */
export function getStageCounts(
  projects: Project[],
): Record<Stage, number> {
  const counts: Record<Stage, number> = {
    buried: 0,
    awakening: 0,
    resurrected: 0,
    blooming: 0,
    flourishing: 0,
  }
  for (const p of projects) {
    counts[p.stage]++
  }
  return counts
}

/**
 * Tasks completed today (local date).
 */
export function getTasksCompletedToday(projects: Project[]): number {
  const today = new Date().toISOString().slice(0, 10)
  let count = 0
  for (const project of projects) {
    for (const milestone of project.milestones) {
      for (const task of milestone.tasks) {
        if (task.completedAt && task.completedAt.slice(0, 10) === today) {
          count++
        }
      }
    }
  }
  return count
}

/** Return the stage at a given index (0–4). */
export function stageAtIndex(index: number): Stage {
  return STAGES[index]
}


