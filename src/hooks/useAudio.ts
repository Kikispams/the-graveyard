/* ═══════════════════════════════════════════════════════════
   THE GRAVEYARD — useAudio Hook
   Bridges audio settings in AppState with the AudioEngine
   ═══════════════════════════════════════════════════════════ */

import { useEffect, useCallback } from 'react'
import { audioEngine } from '../audio/audioEngine'

interface UseAudioProps {
  audioEnabled: boolean
  audioVolume: number
  setAudioSettings: (patch: { audioEnabled?: boolean; audioVolume?: number }) => void
}

export function useAudio({ audioEnabled, audioVolume, setAudioSettings }: UseAudioProps) {
  // Sync engine when settings change
  useEffect(() => {
    audioEngine.setEnabled(audioEnabled)
  }, [audioEnabled])

  useEffect(() => {
    audioEngine.setVolume(audioVolume)
  }, [audioVolume])

    // Unlock audio on user interaction
  useEffect(() => {
    const unlockAudio = () => {
      audioEngine.init()
    }
    document.addEventListener('pointerdown', unlockAudio)
    document.addEventListener('keydown', unlockAudio)
    return () => {
      document.removeEventListener('pointerdown', unlockAudio)
      document.removeEventListener('keydown', unlockAudio)
    }
  }, [])

  // Pause when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) audioEngine.pauseAmbient()
      else audioEngine.resumeAmbient()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  const toggleAudio = useCallback(() => {
    // First enable initialises the AudioContext (requires user gesture)
    const next = !audioEnabled
    if (next) audioEngine.init()
    audioEngine.setEnabled(next)
    setAudioSettings({ audioEnabled: next })
  }, [audioEnabled, setAudioSettings])

  const setVolume = useCallback(
    (vol: number) => {
      audioEngine.setVolume(vol)
      setAudioSettings({ audioVolume: vol })
    },
    [setAudioSettings],
  )

  return { toggleAudio, setVolume }
}


