import { useContext, useState, useEffect, useRef } from 'react'
import { AppContext } from '../../context/AppContext'
import type { TaskPatch, MilestonePatch } from '../../types'
import { getCompletionPercentage } from '../../engine/stageEngine'
import { generateRecoveryPlan } from '../../engine/recoveryEngine'
import { STAGE_LABELS, STAGE_ICONS } from '../../types'
import StageBar from '../ui/StageBar'
import RecoveryPlanDisplay from './RecoveryPlanDisplay'
import MilestoneSection from '../tasks/MilestoneSection'
import ConfirmDialog from '../modals/ConfirmDialog'
import ProgressRing from '../ui/ProgressRing'
import './panels.css'

interface ProjectPanelProps {
  projectId: string | null
  onClose: () => void
}

export default function ProjectPanel({ projectId, onClose }: ProjectPanelProps) {
  const ctx = useContext(AppContext)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [resurrecting, setResurrecting] = useState(false)
  const [newMilestone, setNewMilestone] = useState('')
  const [showAddMilestone, setShowAddMilestone] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const milestoneInputRef = useRef<HTMLInputElement>(null)

  const project = ctx.projects.find(p => p.id === projectId) ?? null
  const isOpen = !!projectId && !!project

  useEffect(() => {
    if (isOpen) closeRef.current?.focus()
    else setResurrecting(false)
  }, [isOpen, projectId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (isOpen) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  useEffect(() => {
    if (showAddMilestone) setTimeout(() => milestoneInputRef.current?.focus(), 50)
  }, [showAddMilestone])

  if (!project) {
    return (
      <>
        <div className={`panel-backdrop${isOpen ? ' is-open' : ''}`} onClick={onClose} aria-hidden="true" />
        <aside className={`panel project-panel${isOpen ? ' is-open' : ''}`} role="dialog"
               aria-modal="true" aria-label="Project details" aria-hidden={!isOpen} />
      </>
    )
  }

  const pct = getCompletionPercentage(project)

  const hasRecoveryPlanMilestone = project.milestones.some(
    m => m.title === 'Recovery Plan Steps'
  )

  const handleResurrect = () => {
    const plan = generateRecoveryPlan({
      name: project.name,
      motivation: project.motivation,
      abandonmentReason: project.abandonmentReason,
      obstacles: project.obstacles,
      epitaph: project.epitaph,
    })
    ctx.resurrectProject(project.id, plan)
    ctx.addToast(`${project.name} is awakening…`, 'success')
    setResurrecting(false)
  }

  const handleCreateTasks = () => {
    if (!project.recoveryPlan) return
    ctx.addMilestone(project.id, 'Recovery Plan Steps')
    // Find the newly added milestone by name after state updates
    // We need to do this in the next tick after the milestone is created
    setTimeout(() => {
      const updated = ctx.projects.find(p => p.id === project.id)
      const ms = updated?.milestones.find(m => m.title === 'Recovery Plan Steps' && m.tasks.length === 0)
      if (ms && project.recoveryPlan) {
        project.recoveryPlan.steps.forEach(step => {
          ctx.addTask(project.id, ms.id, { title: step, notes: '', dueDate: null })
        })
      }
    }, 50)
    ctx.addToast('Recovery tasks created!', 'success')
  }

  const handleDelete = () => {
    ctx.deleteProject(project.id)
    ctx.addToast(`"${project.name}" has been removed.`, 'info')
    onClose()
  }

  const handleAddMilestone = () => {
    const val = newMilestone.trim()
    if (val) {
      ctx.addMilestone(project.id, val)
      setNewMilestone('')
      setShowAddMilestone(false)
      ctx.addToast('Milestone added.', 'success')
    }
  }

  return (
    <>
      <div className={`panel-backdrop${isOpen ? ' is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside
        className={`panel project-panel${isOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-panel-title"
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <div className="project-panel__header">
          <StageBar currentStage={project.stage} />
          <button ref={closeRef} className="project-panel__close btn-icon btn-ghost"
                  onClick={onClose} aria-label="Close project panel">×</button>
        </div>

        <div className="project-panel__body">
          {/* Title row */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)', justifyContent: 'space-between' }}>
            <div>
              <h2 className="project-panel__name" id="project-panel-title">{project.name}</h2>
              {project.epitaph && (
                <p className="project-panel__epitaph">{project.epitaph}</p>
              )}
              <span className="project-panel__stage-badge" aria-label={`Stage: ${STAGE_LABELS[project.stage]}`}>
                <span aria-hidden="true">{STAGE_ICONS[project.stage]}</span>
                {STAGE_LABELS[project.stage]}
                {project.isSample && <span style={{ color: 'var(--color-lantern)', marginLeft: 4 }}>[sample]</span>}
              </span>
            </div>
            <ProgressRing percentage={pct} size={56} label={`${pct}% complete`} />
          </div>

          {/* Motivation */}
          <div className="project-panel__section">
            <div className="project-panel__section-label">Motivation</div>
            <p className="project-panel__section-text">{project.motivation}</p>
          </div>

          {/* Abandonment */}
          <div className="project-panel__section">
            <div className="project-panel__section-label">Why it fell silent</div>
            <p className="project-panel__section-text">{project.abandonmentReason}</p>
          </div>

          {/* Resurrection flow */}
          {project.stage === 'buried' && !resurrecting && (
            <button className="btn btn-primary" onClick={() => setResurrecting(true)}>
              🌱 Begin Resurrection
            </button>
          )}

          {project.stage === 'buried' && resurrecting && (
            <div className="project-panel__resurrect-preview">
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-moon)' }}>
                A personalized recovery plan will be generated from your original motivation and obstacles.
                Ready to bring <strong>{project.name}</strong> back?
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                <button className="btn btn-primary btn-sm" onClick={handleResurrect}>
                  ✦ Confirm Resurrection
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setResurrecting(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Recovery Plan */}
          {project.recoveryPlan && (
            <RecoveryPlanDisplay
              plan={project.recoveryPlan}
              onCreateTasks={handleCreateTasks}
              tasksAlreadyCreated={hasRecoveryPlanMilestone}
            />
          )}

          {/* Milestones */}
          <div className="project-panel__section">
            <div className="project-panel__section-label">
              Milestones & Tasks
              <span style={{ marginLeft: 8, fontSize: 'var(--text-xs)', color: 'var(--color-stone)' }}>
                ({project.milestones.reduce((s, m) => s + m.tasks.filter(t => t.completed).length, 0)}/
                 {project.milestones.reduce((s, m) => s + m.tasks.length, 0)} done)
              </span>
            </div>

            {project.milestones.map(ms => (
              <MilestoneSection
                key={ms.id}
                milestone={ms}
                projectId={project.id}
                onAddTask={(title) => ctx.addTask(project.id, ms.id, { title, notes: '', dueDate: null })}
                onToggleTask={(tid) => { ctx.toggleTask(project.id, ms.id, tid); ctx.addToast('Task updated.', 'success') }}
                onUpdateTask={(tid, patch: TaskPatch) => ctx.updateTask(project.id, ms.id, tid, patch)}
                onDeleteTask={(tid) => ctx.deleteTask(project.id, ms.id, tid)}
                onUpdateMilestone={(patch: MilestonePatch) => ctx.updateMilestone(project.id, ms.id, patch)}
                onDeleteMilestone={() => ctx.deleteMilestone(project.id, ms.id)}
              />
            ))}

            {showAddMilestone ? (
              <div className="milestone-add-section">
                <div className="milestone-add-input-row">
                  <input
                    ref={milestoneInputRef}
                    className="milestone-add-input"
                    placeholder="Milestone name…"
                    value={newMilestone}
                    onChange={e => setNewMilestone(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddMilestone()
                      if (e.key === 'Escape') { setShowAddMilestone(false); setNewMilestone('') }
                    }}
                    aria-label="New milestone name"
                  />
                  <button className="btn btn-primary btn-sm" onClick={handleAddMilestone}>Add</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setShowAddMilestone(false); setNewMilestone('') }}>
                    ×
                  </button>
                </div>
              </div>
            ) : (
              <button className="btn btn-secondary btn-sm" onClick={() => setShowAddMilestone(true)}>
                + Add milestone
              </button>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="project-panel__actions">
          <button className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(true)}>
            Delete project
          </button>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Project"
        message={`Permanently delete "${project.name}"? All tasks and milestones will be lost.`}
        confirmLabel="Delete forever"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
