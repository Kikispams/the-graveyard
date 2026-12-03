import { useState, useContext } from 'react'
import type { Project } from '../../types'
import { AppContext } from '../../context/AppContext'
import { getOverallProgress } from '../../engine/stageEngine'
import {
  createLayout,
  moveItem,
  rotateItem,
  resetLayout,
  type LayoutItem,
} from '../../engine/layoutEngine'
import SkyLayer from './SkyLayer'
import MistLayer from './MistLayer'
import EarthLayer from './EarthLayer'
import TombstoneCard from './TombstoneCard'
import Haunter from './Haunter'
import './scene.css'

interface GraveyardSceneProps {
  projects: Project[]
  onSelectProject: (id: string) => void
  emptyState: React.ReactNode
}

export default function GraveyardScene({
  projects,
  onSelectProject,
  emptyState,
}: GraveyardSceneProps) {
  const ctx = useContext(AppContext)
  const [draft, setDraft] = useState<LayoutItem[] | null>(null)
  const [selected, setSelected] = useState<string | null>(null)

  const editing = draft !== null
  const layout = draft ?? createLayout(projects)
  const progress = getOverallProgress(projects)
  const selectedItem = layout.find(item => item.id === selected)

  const slotCount = Math.max(
    projects.length,
    ...layout.map(item => item.slot + 1),
  ) + (editing ? 2 : 0)

  const move = (id: string, slot: number) => {
    setDraft(current =>
      current ? moveItem(current, id, slot) : current
    )
    setSelected(id)
  }

  const selectSlot = (slot: number, occupant?: string) => {
    if (selected && selected !== occupant) {
      move(selected, slot)
    } else {
      setSelected(occupant ?? null)
    }
  }

  const rotate = (degrees: number) => {
    if (!selected) return
    setDraft(current =>
      current ? rotateItem(current, selected, degrees) : current
    )
  }

  const save = () => {
    if (!draft) return

    for (const item of draft) {
      ctx.updateProject(item.id, {
        layoutSlot: item.slot,
        rotation: item.rotation,
      })
    }

    setDraft(null)
    setSelected(null)
    ctx.addToast('Your graveyard layout has been saved.', 'success')
  }

  const cancel = () => {
    setDraft(null)
    setSelected(null)
  }

  return (
    <div className="graveyard-scene" role="main" id="main">
      <SkyLayer progress={progress} />
      <MistLayer progress={progress} />

      {projects.length > 0 && (
        <div className="graveyard-customise">
          {!editing ? (
            <button className="btn btn-secondary"
              onClick={() => {
                setDraft(createLayout(projects))
                setSelected(null)
              }}>
              Customise Graveyard
            </button>
          ) : (
            <>
              <strong>Customise Graveyard</strong>

              <p>
                Drag a grave, or select it and tap another space.
                Occupied spaces will swap.
              </p>

              <div className="graveyard-customise__actions">
                <button className="btn btn-secondary btn-sm"
                  disabled={!selectedItem}
                  onClick={() => rotate(-15)}>
                  Rotate left
                </button>

                <button className="btn btn-secondary btn-sm"
                  disabled={!selectedItem}
                  onClick={() => rotate(15)}>
                  Rotate right
                </button>

                <button className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setDraft(current =>
                      current ? resetLayout(current) : current
                    )
                    setSelected(null)
                  }}>
                  Reset
                </button>

                <button className="btn btn-ghost btn-sm"
                  onClick={cancel}>
                  Cancel
                </button>

                <button className="btn btn-primary btn-sm"
                  onClick={save}>
                  Save layout
                </button>
              </div>

              <small aria-live="polite">
                {selectedItem
                  ? `${projects.find(p => p.id === selected)?.name ?? 'Selected'}: ${selectedItem.rotation} degrees`
                  : 'Select a tombstone to move or rotate it.'}
              </small>
            </>
          )}
        </div>
      )}

      {projects.length === 0 ? (
        <div className="graveyard-empty">{emptyState}</div>
      ) : (
        <div className={`tombstone-grid${editing ? ' is-editing' : ''}`}>
          {Array.from({ length: slotCount }, (_, slot) => {
            const item = layout.find(entry => entry.slot === slot)
            const project = projects.find(p => p.id === item?.id)

            return (
              <div
                key={slot}
                className={`graveyard-slot${selected && selected === item?.id ? ' is-selected' : ''}`}
                onDragOver={editing ? e => e.preventDefault() : undefined}
                onDrop={editing ? e => {
                  e.preventDefault()
                  move(e.dataTransfer.getData('text/plain'), slot)
                } : undefined}
              >
                {project ? (
                  <div
                    className="graveyard-slot__marker"
                    draggable={editing}
                    onDragStart={editing ? e => {
                      e.dataTransfer.setData('text/plain', project.id)
                      e.dataTransfer.effectAllowed = 'move'
                      setSelected(project.id)
                    } : undefined}
                    style={{
                      '--grave-rotation': `${item?.rotation ?? 0}deg`,
                    } as React.CSSProperties}
                  >
                    <TombstoneCard
                      project={project}
                      onSelect={editing
                        ? () => selectSlot(slot, project.id)
                        : onSelectProject}
                    />
                  </div>
                ) : editing ? (
                  <button
                    className="graveyard-slot__empty"
                    aria-label={`Move selected grave to space ${slot + 1}`}
                    onClick={() => selectSlot(slot)}
                  >
                    <span aria-hidden="true">+</span>
                    Available space
                  </button>
                ) : null}
              </div>
            )
          })}
        </div>
      )}

      <EarthLayer progress={progress} />
      <Haunter projects={projects} />
    </div>
  )
}
