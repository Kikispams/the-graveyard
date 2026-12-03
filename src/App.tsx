import { useState, useEffect } from 'react'
import './index.css'
import { AppContext } from './context/AppContext'
import { useProjects } from './hooks/useProjects'
import { useToast } from './hooks/useToast'
import { useAudio } from './hooks/useAudio'
import { getOverallProgress } from './engine/stageEngine'
import { audioEngine } from './audio/audioEngine'

import NavBar from './components/ui/NavBar'
import GraveyardScene from './components/scene/GraveyardScene'
import Fairies from './components/scene/Fairies'
import EmptyState from './components/ui/EmptyState'
import BuryModal from './components/modals/BuryModal'
import ProjectPanel from './components/panels/ProjectPanel'
import DashboardPanel from './components/panels/DashboardPanel'
import ToastNotification from './components/ui/ToastNotification'

export default function App() {
  const projectsHook = useProjects()
  const { toasts, addToast, dismissToast } = useToast()
  const { toggleAudio, setVolume } = useAudio({
    audioEnabled: projectsHook.settings.audioEnabled ?? false,
    audioVolume: projectsHook.settings.audioVolume ?? 0.7,
    setAudioSettings: projectsHook.setAudioSettings,
  })

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [buryModalOpen, setBuryModalOpen] = useState(false)
  const [dashboardOpen, setDashboardOpen] = useState(false)

  // Update dynamic CSS scene variables on progress change
  const progress = getOverallProgress(projectsHook.projects)
  useEffect(() => {
    const p = progress / 100
    document.documentElement.style.setProperty('--garden-darkness', String(1-p))
    const r = Math.round(10 + p * 20)
    const g = Math.round(11 + p * 16)
    const b = Math.round(15 + p * 60)
    document.documentElement.style.setProperty('--scene-sky-top', `rgb(${r},${g},${b})`)
    document.documentElement.style.setProperty('--scene-mist-opacity', String(0.6 * (1 - p * 0.8)))
    const groundR = Math.round(30 + p * 10)
    const groundG = Math.round(18 + p * 55)
    const groundB = Math.round(10 + p * 10)
    document.documentElement.style.setProperty('--scene-ground-tint', `rgb(${groundR},${groundG},${groundB})`)
    // Keep audio ambient in sync
    audioEngine.updateAmbient(progress)
  }, [progress])

  const handleSelectProject = (id: string) => {
    audioEngine.playSelect()
    setSelectedProjectId(id)
  }

  const handleBury = (input: Parameters<typeof projectsHook.buryProject>[0]) => {
    projectsHook.buryProject(input)
    audioEngine.playBury()
    addToast(`"${input.name}" has been laid to rest.`, 'success')
  }

  const handleLoadSamples = () => {
    projectsHook.loadSampleProjects()
    addToast('Sample projects loaded. Explore the graveyard!', 'info')
  }

  // Provide setAudioSettings via context (wraps hook + volume sync)
  const setAudioSettings = (patch: { audioEnabled?: boolean; audioVolume?: number }) => {
    projectsHook.setAudioSettings(patch)
    if (patch.audioVolume !== undefined) setVolume(patch.audioVolume)
  }

  const contextValue = {
    ...projectsHook,
    setAudioSettings,
    toasts,
    addToast,
    dismissToast,
  }

  return (
    <AppContext.Provider value={contextValue}>
      <NavBar
        onOpenDashboard={() => setDashboardOpen(true)}
        onOpenBury={() => setBuryModalOpen(true)}
        audioEnabled={projectsHook.settings.audioEnabled ?? false}
        onToggleAudio={toggleAudio}
      />

      <GraveyardScene
        projects={projectsHook.projects}
        onSelectProject={handleSelectProject}
        emptyState={
          <EmptyState
            onBury={() => setBuryModalOpen(true)}
            onLoadSamples={handleLoadSamples}
          />
        }
      />

      <ProjectPanel
        projectId={selectedProjectId}
        onClose={() => setSelectedProjectId(null)}
      />

      <DashboardPanel
        open={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
      />

      <BuryModal
        open={buryModalOpen}
        onClose={() => setBuryModalOpen(false)}
        onBury={handleBury}
      />

      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
      <Fairies projects={projectsHook.projects} />
    </AppContext.Provider>
  )
}


