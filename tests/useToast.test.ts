/* ═══════════════════════════════════════════════════════════
   useToast Hook tests
   ═══════════════════════════════════════════════════════════ */

import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useToast } from '../src/hooks/useToast'

describe('useToast', () => {
  it('starts with empty toast list', () => {
    const { result } = renderHook(() => useToast())
    expect(result.current.toasts).toHaveLength(0)
  })

  it('addToast adds a toast with correct message and default type info', () => {
    const { result } = renderHook(() => useToast())
    act(() => { result.current.addToast('Hello world') })
    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].message).toBe('Hello world')
    expect(result.current.toasts[0].type).toBe('info')
  })

  it('addToast respects explicit type', () => {
    const { result } = renderHook(() => useToast())
    act(() => { result.current.addToast('Error occurred', 'error') })
    expect(result.current.toasts[0].type).toBe('error')
  })

  it('addToast success type works', () => {
    const { result } = renderHook(() => useToast())
    act(() => { result.current.addToast('Done', 'success') })
    expect(result.current.toasts[0].type).toBe('success')
  })

  it('dismissToast removes toast by id', () => {
    const { result } = renderHook(() => useToast())
    act(() => { result.current.addToast('To dismiss') })
    const id = result.current.toasts[0].id
    act(() => { result.current.dismissToast(id) })
    expect(result.current.toasts).toHaveLength(0)
  })

  it('dismissToast with unknown id does not throw', () => {
    const { result } = renderHook(() => useToast())
    expect(() => act(() => { result.current.dismissToast('nonexistent') })).not.toThrow()
  })

  it('multiple toasts can coexist', () => {
    const { result } = renderHook(() => useToast())
    act(() => {
      result.current.addToast('First')
      result.current.addToast('Second')
      result.current.addToast('Third')
    })
    expect(result.current.toasts).toHaveLength(3)
  })

  it('dismissing one toast does not remove others', () => {
    const { result } = renderHook(() => useToast())
    act(() => {
      result.current.addToast('Keep A')
      result.current.addToast('Remove B')
      result.current.addToast('Keep C')
    })
    const idB = result.current.toasts[1].id
    act(() => { result.current.dismissToast(idB) })
    expect(result.current.toasts).toHaveLength(2)
    expect(result.current.toasts.map(t => t.message)).toEqual(['Keep A', 'Keep C'])
  })

  it('each toast has a unique id', () => {
    const { result } = renderHook(() => useToast())
    act(() => {
      result.current.addToast('A')
      result.current.addToast('B')
      result.current.addToast('C')
    })
    const ids = result.current.toasts.map(t => t.id)
    const unique = new Set(ids)
    expect(unique.size).toBe(3)
  })
})
