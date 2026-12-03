/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — useToast Hook
   ═══════════════════════════════════════════════════════════ */

import { useState, useCallback } from 'react'
import { generateId } from '../utils/id'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    (message: string, type: Toast['type'] = 'info') => {
      const id = generateId()
      setToasts((prev) => [...prev, { id, message, type }])
      setTimeout(() => dismissToast(id), 4000)
    },
    [dismissToast],
  )

  return { toasts, addToast, dismissToast }
}
