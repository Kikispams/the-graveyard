import { useState } from 'react'
import type { Task, TaskPatch } from '../../types'
import './tasks.css'

interface TaskItemProps {
  task: Task
  onToggle: () => void
  onUpdate: (patch: TaskPatch) => void
  onDelete: () => void
}

function formatDate(iso: string | null): string | null {
  if (!iso) return null
  try { return new Date(iso).toLocaleDateString() } catch { return iso }
}

function isOverdue(task: Task): boolean {
  if (!task.dueDate || task.completed) return false
  return new Date(task.dueDate) < new Date()
}

export default function TaskItem({ task, onToggle, onUpdate, onDelete }: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(task.title)

  const commitEdit = () => {
    const val = editValue.trim()
    if (val && val !== task.title) onUpdate({ title: val })
    setEditing(false)
  }

  const checkboxId = `task-${task.id}`

  return (
    <div className={`task-item${task.completed ? ' is-done' : ''}`}>
      <input
        type="checkbox"
        id={checkboxId}
        className="task-item__checkbox"
        checked={task.completed}
        onChange={onToggle}
        aria-label={`${task.completed ? 'Unmark' : 'Complete'}: ${task.title}`}
      />
      <div className="task-item__content">
        {editing ? (
          <input
            className="task-item__title-input"
            value={editValue}
            autoFocus
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEdit()
              if (e.key === 'Escape') { setEditValue(task.title); setEditing(false) }
            }}
            aria-label="Edit task title"
          />
        ) : (
          <label
            htmlFor={checkboxId}
            className="task-item__title"
            onDoubleClick={() => { setEditValue(task.title); setEditing(true) }}
            title="Double-click to edit"
          >
            {task.title}
          </label>
        )}
        <div className="task-item__meta">
          {task.dueDate && (
            <span className={`task-item__due${isOverdue(task) ? ' is-overdue' : ''}`}>
              📅 {formatDate(task.dueDate)}
              {isOverdue(task) && ' (overdue)'}
            </span>
          )}
          {task.notes && (
            <span className="task-item__notes">{task.notes}</span>
          )}
        </div>
      </div>
      <div className="task-item__actions">
        <button
          className="task-item__action-btn"
          onClick={() => { setEditValue(task.title); setEditing(true) }}
          aria-label="Edit task"
          title="Edit"
        >✎</button>
        <button
          className="task-item__action-btn delete"
          onClick={onDelete}
          aria-label="Delete task"
          title="Delete"
        >×</button>
      </div>
    </div>
  )
}
