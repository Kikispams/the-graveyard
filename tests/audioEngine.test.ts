/* ═══════════════════════════════════════════════════════════
   AudioEngine — graceful degradation tests (jsdom, no Web Audio)
   ═══════════════════════════════════════════════════════════ */

import { describe, it, expect, beforeEach } from 'vitest'

// jsdom does not implement AudioContext — we test graceful degradation
describe('AudioEngine graceful degradation', () => {
  beforeEach(() => {
    // Ensure AudioContext is unavailable (jsdom default)
    // @ts-expect-error – intentionally removing for test
    delete (globalThis as unknown as Record<string, unknown>).AudioContext
    // @ts-expect-error
    delete (globalThis as unknown as Record<string, unknown>).webkitAudioContext
  })

  it('init() does not throw when AudioContext is unavailable', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.init()).not.toThrow()
  })

  it('playSelect() does not throw when not initialized', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.playSelect()).not.toThrow()
  })

  it('playBury() does not throw when not initialized', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.playBury()).not.toThrow()
  })

  it('setEnabled(false) does not throw', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.setEnabled(false)).not.toThrow()
  })

  it('setEnabled(true) does not throw', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.setEnabled(true)).not.toThrow()
  })

  it('setVolume() does not throw', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.setVolume(0.5)).not.toThrow()
  })

  it('updateAmbient() does not throw when uninitialized', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.updateAmbient(50)).not.toThrow()
  })

  it('pauseAmbient() does not throw', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.pauseAmbient()).not.toThrow()
  })

  it('destroy() does not throw', async () => {
    const { audioEngine } = await import('../src/audio/audioEngine')
    expect(() => audioEngine.destroy()).not.toThrow()
  })
})
