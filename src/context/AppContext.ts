import { createContext } from 'react'
import type {
  Project, AppSettings, StreakData,
  BuryInput, RecoveryPlan, NewTaskInput, TaskPatch, MilestonePatch, AppState,
} from '../types'
import type { Toast } from '../hooks/useToast'

export interface AppContextValue {
  // State
  projects: Project[]
  settings: AppSettings
  streakData: StreakData

  // Project actions
  buryProject: (input: BuryInput) => Project
  resurrectProject: (id: string, plan: RecoveryPlan) => void
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void

  // Milestone actions
  addMilestone: (projectId: string, title: string) => void
  updateMilestone: (projectId: string, milestoneId: string, patch: MilestonePatch) => void
  deleteMilestone: (projectId: string, milestoneId: string) => void

  // Task actions
  addTask: (projectId: string, milestoneId: string, input: NewTaskInput) => void
  toggleTask: (projectId: string, milestoneId: string, taskId: string) => void
  updateTask: (projectId: string, milestoneId: string, taskId: string, patch: TaskPatch) => void
  deleteTask: (projectId: string, milestoneId: string, taskId: string) => void

  // Sample data
  loadSampleProjects: () => void
  clearSampleProjects: () => void

  // Settings
  markTourComplete: () => void
  setLastExport: (ts: string) => void
  setAudioSettings: (patch: { audioEnabled?: boolean; audioVolume?: number }) => void
  replaceState: (state: AppState) => void

  // Toasts
  toasts: Toast[]
  addToast: (message: string, type?: Toast['type']) => void
  dismissToast: (id: string) => void
}

const noop = () => { /* intentional no-op for default context */ }

export const AppContext = createContext<AppContextValue>({
  projects: [], settings: { tourComplete: false, lastExport: null, audioEnabled: false, audioVolume: 0.7 },
  streakData: { lastActiveDate: null, longestStreak: 0, currentStreak: 0 },
  buryProject: () => { throw new Error('AppContext not initialized') },
  resurrectProject: noop, updateProject: noop, deleteProject: noop,
  addMilestone: noop, updateMilestone: noop, deleteMilestone: noop,
  addTask: noop, toggleTask: noop, updateTask: noop, deleteTask: noop,
  loadSampleProjects: noop, clearSampleProjects: noop,
  markTourComplete: noop, setLastExport: noop, setAudioSettings: noop, replaceState: noop,
  toasts: [], addToast: noop, dismissToast: noop,
})
