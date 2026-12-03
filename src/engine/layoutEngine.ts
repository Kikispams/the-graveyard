import type { Project } from '../types'

export interface LayoutItem {
  id: string
  slot: number
  rotation: number
}

export function createLayout(projects: Project[]): LayoutItem[] {
  const occupied = new Set<number>()

  const layout = projects.map(project => {
    const slot = project.layoutSlot

    const valid =
      typeof slot === 'number' &&
      Number.isSafeInteger(slot) &&
      slot >= 0 &&
      slot <= 10000 &&
      !occupied.has(slot)

    if (valid) occupied.add(slot)

    return {
      id: project.id,
      slot: valid ? slot : -1,
      rotation: Math.max(-45, Math.min(45, project.rotation ?? 0)),
    }
  })

  let next = 0

  for (const item of layout) {
    if (item.slot !== -1) continue

    while (occupied.has(next)) next++

    item.slot = next
    occupied.add(next)
  }

  return layout
}

export function moveItem(
  layout: LayoutItem[],
  id: string,
  target: number,
): LayoutItem[] {
  const selected = layout.find(item => item.id === id)

  if (!selected ||
      !Number.isSafeInteger(target) ||
      target < 0 ||
      target > 10000) return layout

  const occupant = layout.find(item => item.slot === target)

  return layout.map(item => {
    if (item.id === id) {
      return { ...item, slot: target }
    }

    if (occupant && item.id === occupant.id) {
      return { ...item, slot: selected.slot }
    }

    return item
  })
}

export function rotateItem(
  layout: LayoutItem[],
  id: string,
  degrees: number,
): LayoutItem[] {
  return layout.map(item =>
    item.id === id
      ? {
          ...item,
          rotation: Math.max(
            -45,
            Math.min(45, item.rotation + degrees),
          ),
        }
      : item
  )
}

export function resetLayout(
  layout: LayoutItem[],
): LayoutItem[] {
  return layout.map((item, index) => ({
    ...item,
    slot: index,
    rotation: 0,
  }))
}
