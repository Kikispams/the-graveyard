/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — Procedural Audio Engine
   Web Audio API only — no external files or paid services
   ═══════════════════════════════════════════════════════════ */

class AudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private ambientOscillators: OscillatorNode[] = []
  private ambientGains: GainNode[] = []
  private lastSoundTime: Map<string, number> = new Map()
  private _enabled = false
  private _volume = 0.7
  private _ambientProgress = 0
  private _initialized = false
  private musicTimer: ReturnType<typeof setInterval> | null = null
  private musicStep = 0

  private startMusic(): void {
    if (this.musicTimer !== null) return

    const playNote = () => {
      if (!this._enabled || this.ctx?.state !== 'running') return

      const dark = [146.83, 155.56, 220, 207.65, 146.83, 110, 155.56, 138.59]
      const light = [261.63, 329.63, 392, 440, 392, 329.63, 293.66, 392]

      const notes = this._ambientProgress < 50 ? dark : light
      const note = notes[this.musicStep % notes.length]

      this.playTone(note, 'sine', 0.08, 2.2, 0.12)
      this.playTone(note * 2, 'sine', 0.02, 2.8, 0.045)

      if (this.musicStep % 4 === 0) {
        this.playTone(note / 2, 'triangle', 0.8, 4.5, 0.055)
        if (this._ambientProgress < 50) {
          this.playTone(note * 1.4142, 'sine', 0.8, 3.2, 0.025)
        }
      }

      this.musicStep++
    }

    playNote()
    this.musicTimer = setInterval(playNote, 2600)
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer)
      this.musicTimer = null
    }
  }

  /** Call once on first user interaction to unlock the AudioContext. */
  init(): void {
    if (this._initialized) {
  if (this.ctx?.state === 'suspended') {
    void this.ctx.resume().catch(console.warn)
  }
  return
}
    try {
      this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this._enabled ? this._volume : 0
      this.masterGain.connect(this.ctx.destination)
      this._initialized = true

if (this.ctx.state === 'suspended') {
  void this.ctx.resume().catch(console.warn)
}    } catch {
      // AudioContext not available — degrade silently
    }
  }

  setEnabled(enabled: boolean): void {
    this._enabled = enabled
    if (enabled) this.init()
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        enabled ? this._volume : 0,
        this.ctx.currentTime,
        0.1,
      )
    }
    if (!enabled) { this.stopHaunter(); this.pauseAmbient() }
    else if (enabled && this._ambientProgress >= 0) this.updateAmbient(this._ambientProgress)
  }

  setVolume(volume: number): void {
    this._volume = Math.max(0, Math.min(1, volume)); if (this.haunterAudio) this.haunterAudio.volume = this._volume * 0.9
    if (this.masterGain && this.ctx && this._enabled) {
      this.masterGain.gain.setTargetAtTime(this._volume, this.ctx.currentTime, 0.05)
    }
  }

  // ── Debounced playback ──────────────────────────────────

  private canPlay(name: string, minGap = 300): boolean {
    if (!this._enabled || !this.ctx || !this._initialized) return false
    const last = this.lastSoundTime.get(name) ?? 0
    const now = Date.now()
    if (now - last < minGap) return false
    this.lastSoundTime.set(name, now)
    return true
  }

  // ── Core synthesis helpers ──────────────────────────────

  private playTone(
    freq: number,
    type: OscillatorType,
    attackTime: number,
    decayTime: number,
    peakGain = 0.3,
    detune = 0,
  ): void {
    if (!this.ctx || !this.masterGain) return
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    osc.detune.value = detune
    osc.connect(gain)
    gain.connect(this.masterGain)
    const t = this.ctx.currentTime
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(peakGain, t + attackTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + attackTime + decayTime)
    osc.start(t)
    osc.stop(t + attackTime + decayTime + 0.05)
  }

  // ── Interaction sounds ──────────────────────────────────

  private haunterAudio: HTMLAudioElement | null = null

  async playHaunter(): Promise<void> {
    if (!this._enabled || document.hidden) return

    this.stopHaunter()

    try {
      const laugh = new Audio(import.meta.env.BASE_URL + 'sounds/haunter-laugh.mp3')
      this.haunterAudio = laugh
      laugh.volume = Math.min(1, this._volume * 0.9)
      await laugh.play()
    } catch (error) {
      console.warn('Haunter laughter failed:', error)
    }
  }

  stopHaunter(): void {
    if (this.haunterAudio) {
      this.haunterAudio.pause()
      this.haunterAudio = null
    }
  }
  playBatScreech(): void {
    if (document.hidden || !this.canPlay('bat', 700)) return

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        if (!this._enabled || document.hidden) return

        this.playTone(1800 + Math.random() * 1400, 'triangle', 0.015, 0.09, 0.035)
        this.playTone(900 + Math.random() * 600, 'sine', 0.01, 0.12, 0.025)
      }, i * 110)
    }
  }

  playBury(): void {
    if (!this.canPlay('bury', 500)) return
    // Low earth thud
    this.playTone(60, 'sine', 0.01, 0.4, 0.4)
    this.playTone(80, 'sine', 0.02, 0.3, 0.2)
  }

  playSelect(): void {
    if (!this.canPlay('select', 300)) return
    // Pentatonic chime: D5
    this.playTone(587, 'triangle', 0.005, 0.5, 0.2)
  }

  playAwakening(): void {
    if (!this.canPlay('awakening', 1000)) return
    // Low magical hum rising
    this.playTone(220, 'sine', 0.3, 1.2, 0.15)
    this.playTone(330, 'sine', 0.5, 0.8, 0.08)
  }

  playResurrected(): void {
    if (!this.canPlay('resurrected', 1000)) return
    // Rising arpeggio: A4→E5→A5
    if (!this.ctx || !this.masterGain) return
    const freqs = [440, 659, 880]
    freqs.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'triangle', 0.01, 0.6, 0.18), i * 150)
    })
  }

  playTaskComplete(): void {
    if (!this.canPlay('task', 300)) return
    // Soft satisfying chime: E5
    this.playTone(659, 'sine', 0.005, 0.6, 0.15)
    setTimeout(() => this.playTone(880, 'sine', 0.005, 0.4, 0.07), 80)
  }

  playBlooming(): void {
    if (!this.canPlay('blooming', 1000)) return
    // Sparkle cluster: random pentatonic burst
    const pentatonic = [523, 587, 659, 784, 880, 1047]
    for (let i = 0; i < 4; i++) {
      const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)]
      setTimeout(() => this.playTone(freq, 'triangle', 0.005, 0.3, 0.1 + Math.random() * 0.08), i * 80)
    }
  }

  playFlourishing(): void {
    if (!this.canPlay('flourishing', 1000)) return
    // Peaceful chord: A major (A4+C#5+E5)
    this.playTone(440, 'sine', 0.1, 1.5, 0.12)
    this.playTone(554, 'sine', 0.15, 1.3, 0.1)
    this.playTone(659, 'sine', 0.2, 1.2, 0.08)
  }

  // ── Ambient soundscape ──────────────────────────────────

  updateAmbient(progress: number): void {
    this._ambientProgress = progress
    if (!this._enabled || !this.ctx || !this.masterGain) return
    this.pauseAmbient()
    // Dark: low wind drone. Bright: gentle high hum.
    const baseFreq = 55 + (progress / 100) * 110  // 55Hz → 165Hz
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 300 + (progress / 100) * 400
    osc.type = 'sine'
    osc.frequency.value = baseFreq
    gain.gain.value = 0.04 * (1 - progress / 200)  // quieter as garden grows
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    osc.start()
    this.ambientOscillators = [osc]
    this.ambientGains = [gain]
    this.startMusic()
  }

  pauseAmbient(): void {
    this.stopMusic()
    this.ambientOscillators.forEach((o) => {
      try { o.stop(); o.disconnect() } catch { /* already stopped */ }
    })
    this.ambientGains.forEach((g) => { try { g.disconnect() } catch { /* ok */ } })
    this.ambientOscillators = []
    this.ambientGains = []
  }

  resumeAmbient(): void {
    if (this._enabled) this.updateAmbient(this._ambientProgress)
  }

  destroy(): void {
    this.pauseAmbient()
    try { this.ctx?.close() } catch { /* ok */ }
    this.ctx = null
    this.masterGain = null
    this._initialized = false
  }
}

export const audioEngine = new AudioEngine()







