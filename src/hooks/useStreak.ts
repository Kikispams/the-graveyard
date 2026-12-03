/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — useStreak Hook
   TASK-08: Streak calculation derived from AppState.streakData
   ═══════════════════════════════════════════════════════════

   Design note:
   ─ Streak advances only when a task is toggled TO completed=true.
   ─ Unchecking tasks does not decrease streak (standard streak model).
   ─ The hook exposes recordActivity() to be called by useProjects
     after any task is completed.
   ═══════════════════════════════════════════════════════════ */

import type { StreakData } from '../types'

/** Return today's date as YYYY-MM-DD in local time. */
export function todayString(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Calculate how many consecutive days (including today) have
 * recorded activity, given the previous streak data and today's date.
 *
 * Rules:
 * ─ If lastActiveDate is today → no change, activity already recorded.
 * ─ If lastActiveDate is yesterday → increment streak.
 * ─ Anything older → streak resets to 1 (today is day 1).
 * ─ longestStreak is updated whenever currentStreak exceeds it.
 */
export function computeNewStreak(
  current: StreakData,
  today: string,
): StreakData {
  if (current.lastActiveDate === today) {
    // Already recorded today — idempotent
    return current
  }

  let newCurrent: number

  if (current.lastActiveDate !== null) {
    const last = new Date(current.lastActiveDate)
    const now = new Date(today)
    const diffMs = now.getTime() - last.getTime()
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

    newCurrent = diffDays === 1 ? current.currentStreak + 1 : 1
  } else {
    newCurrent = 1
  }

  const newLongest = Math.max(current.longestStreak, newCurrent)

  return {
    lastActiveDate: today,
    currentStreak: newCurrent,
    longestStreak: newLongest,
  }
}

/**
 * Returns updated streak data after recording activity today.
 * This is a pure function; the hook that manages AppState calls it.
 */
export function recordActivity(current: StreakData): StreakData {
  return computeNewStreak(current, todayString())
}
