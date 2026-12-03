import { useState, useRef } from 'react'
import type { Milestone, Task, TaskPatch, MilestonePatch } from '../../types'
import { getMilestonePercentage } from '../../engine/stageEngine'
import TaskItem from './TaskItem'
import ConfirmDialog from '../modals/ConfirmDialog'
import './tasks.css'

interface MilestoneSectionProps {
  milestone: Milestone
  projectId: string
  onAddTask: (title: string) => void
  onToggleTask: (taskId: string) => void
  onUpdateTask: (taskId: string, patch: TaskPatch) => void
  onDeleteTask: (taskId: string) => void
  onUpdateMilestone: (patch: MilestonePatch) => void
  onDeleteMilestone: () => void
}

export default function MilestoneSection({
  milestone, onAddTask, onToggleTask, onUpdateTask,
  onDeleteTask, onUpdateMilestone, onDeleteMilestone,
}: MilestoneSectionProps) {
  const [open, setOpen] = useState(true)
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleVal, setTitleVal] = useState(milestone.title)
  const [newTask, setNewTask] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const addInputRef = useRef<HTMLInputElement>(null)
  const pct = getMilestonePercentage(milestone)

  const commitTitle = () => {
    const val = titleVal.trim()
    if (val && val !== milestone.title) onUpdateMilestone({ title: val })
    setEditingTitle(false)
  }

  const submitNewTask = () => {
    const val = newTask.trim()
    if (val) { onAddTask(val); setNewTask('') }
  }

  return (
    <>
      <div className="milestone">
        <div className="milestone__header" onClick={() => setOpen(o => !o)}
             role="button" tabIndex={0} aria-expanded={open}
             onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(o => !o) } }}>
          <div className="milestone__title-wrap" onClick={(e) => e.stopPropagation()}>
            {editingTitle ? (
              <input
                className="milestone__title-input"
                value={titleVal} autoFocus
                onChange={(e) => setTitleVal(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTitle()
                  if (e.key === 'Escape') { setTitleVal(milestone.title); setEditingTitle(false) }
                  e.stopPropagation()
                }}
                aria-label="Edit milestone title"
              />
            ) : (
              <span className="milestone__title"
                    onDoubleClick={() => { setTitleVal(milestone.title); setEditingTitle(true) }}
                    title="Double-click to rename">
                {milestone.title}
              </span>
            )}
          </div>
          <span className="milestone__pct" aria-label={`${pct}% complete`}>{pct}%</span>
          <span className={`milestone__chevron${open ? ' is-open' : ''}`} aria-hidden="true">▾</span>
          <button
            className="milestone__delete-btn"
            onClick={(e) => { e.stopPropagation(); setConfirmDelete(true) }}
            aria-label={`Delete milestone: ${milestone.title}`}
            title="Delete milestone"
          >×</button>
        </div>

        {/* Progress bar */}
        <div className="milestone__progress-bar" role="progressbar"
             aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
             aria-label={`${milestone.title}: ${pct}% complete`}>
          <div className="milestone__progress-fill" style={{ width: `${pct}%` }} />
        </div>

        {open && (
          <>
            <div className="milestone__body">
              {milestone.tasks.length === 0 && (
                <p style={{ fontSize:'var(--text-xs)', color:'var(--color-stone)', padding:'4px 0' }}>
                  No tasks yet. Add one below.
                </p>
              )}
              {milestone.tasks.map((task: Task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={() => onToggleTask(task.id)}
                  onUpdate={(patch) => onUpdateTask(task.id, patch)}
                  onDelete={() => onDeleteTask(task.id)}
                />
              ))}
            </div>
            <div className="milestone__add-task">
              <input
                ref={addInputRef}
                className="milestone__add-task-input"
                placeholder="Add a task…"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') submitNewTask() }}
                aria-label="New task title"
              />
              <button className="milestone__add-task-btn" onClick={submitNewTask}
                      aria-label="Add task">+</button>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Milestone"
        message={
          milestone.tasks.length > 0
            ? `Delete "${milestone.title}" and its ${milestone.tasks.length} task${milestone.tasks.length !== 1 ? 's' : ''}? This cannot be undone.`
            : `Delete the milestone "${milestone.title}"?`
        }
        confirmLabel="Delete"
        onConfirm={() => { setConfirmDelete(false); onDeleteMilestone() }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
