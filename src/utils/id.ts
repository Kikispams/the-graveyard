/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — ID Generation
   TASK-04: Thin nanoid wrapper for consistent IDs
   ═══════════════════════════════════════════════════════════ */

import { nanoid } from 'nanoid'

/** Generate a 10-character URL-safe unique ID. */
export function generateId(): string {
  return nanoid(10)
}
