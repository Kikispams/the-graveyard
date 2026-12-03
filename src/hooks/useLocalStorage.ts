/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — useLocalStorage Hook
   TASK-06: Generic localStorage-backed state hook
   ═══════════════════════════════════════════════════════════ */

import { useState, useCallback } from 'react'

type SetValue<T> = (value: T | ((prev: T) => T)) => void

/**
 * Drop-in replacement for useState that persists to localStorage.
 * Reads the initial value from storage on mount, writes on every update.
 *
 * @param key          localStorage key
 * @param defaultValue Value used when nothing is stored yet
 */
export function useLocalStorage<T>(
  key: string,
  defaultValue: T,
): [T, SetValue<T>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key)
      if (item === null) return defaultValue
      return JSON.parse(item) as T
    } catch {
      return defaultValue
    }
  })

  const setValue: SetValue<T> = useCallback(
    (value) => {
      setStoredValue((prev) => {
        const next = typeof value === 'function'
          ? (value as (prev: T) => T)(prev)
          : value
        try {
          localStorage.setItem(key, JSON.stringify(next))
        } catch {
          // QuotaExceededError — state update still proceeds in memory
        }
        return next
      })
    },
    [key],
  )

  return [storedValue, setValue]
}
