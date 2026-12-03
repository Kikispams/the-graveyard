import { describe, it, expect } from 'vitest'
import {
  createLayout,
  moveItem,
  rotateItem,
  resetLayout,
} from '../src/engine/layoutEngine'
import type { Project } from '../src/types'

const project = (
  id: string,
  layoutSlot?: number,
  rotation?: number,
): Project => ({ id, layoutSlot, rotation } as Project)

describe('Graveyard layout engine', () => {
  it('assigns unique default slots', () => {
    const layout = createLayout([
      project('a'), project('b'), project('c'),
    ])
    expect(layout.map(i => i.slot)).toEqual([0, 1, 2])
  })

  it('preserves saved positions', () => {
    const layout = createLayout([
      project('a', 3), project('b', 1),
    ])
    expect(layout.map(i => i.slot)).toEqual([3, 1])
  })

  it('resolves duplicate positions', () => {
    const layout = createLayout([
      project('a', 1), project('b', 1),
    ])
    expect(new Set(layout.map(i => i.slot)).size).toBe(2)
  })

  it('moves into an empty slot', () => {
    const layout = createLayout([project('a')])
    expect(moveItem(layout, 'a', 3)[0].slot).toBe(3)
  })

  it('swaps occupied slots', () => {
    const layout = createLayout([
      project('a'), project('b'),
    ])
    expect(moveItem(layout, 'a', 1).map(i => i.slot))
      .toEqual([1, 0])
  })

  it('rejects invalid positions', () => {
    const layout = createLayout([project('a')])
    expect(moveItem(layout, 'a', -1)).toEqual(layout)
  })

  it('rotates artwork', () => {
    const layout = createLayout([project('a')])
    expect(rotateItem(layout, 'a', 15)[0].rotation).toBe(15)
  })

  it('limits clockwise rotation', () => {
    const layout = createLayout([project('a')])
    expect(rotateItem(layout, 'a', 90)[0].rotation).toBe(45)
  })

  it('limits anticlockwise rotation', () => {
    const layout = createLayout([project('a')])
    expect(rotateItem(layout, 'a', -90)[0].rotation).toBe(-45)
  })

  it('resets positions and rotations', () => {
    const layout = createLayout([
      project('a', 4, 30),
      project('b', 2, -15),
    ])
    expect(resetLayout(layout)).toEqual([
      { id: 'a', slot: 0, rotation: 0 },
      { id: 'b', slot: 1, rotation: 0 },
    ])
  })

  it('assigns new projects to available spaces', () => {
    const layout = createLayout([
      project('a', 0),
      project('b', 2),
      project('c'),
    ])
    expect(layout[2].slot).toBe(1)
  })
})
