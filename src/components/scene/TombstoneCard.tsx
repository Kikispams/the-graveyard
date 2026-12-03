import type { Project } from '../../types'
import { STAGE_LABELS, STAGE_ICONS } from '../../types'
import TombstoneSVG from './TombstoneSVG'
import './scene.css'

interface TombstoneCardProps {
  project: Project
  onSelect: (id: string) => void
  style?: React.CSSProperties
}

export default function TombstoneCard({ project, onSelect, style }: TombstoneCardProps) {
  const handleClick = () => onSelect(project.id)
  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect(project.id)
    }
  }

  return (
    <div
      className="tombstone-card"
      role="button"
      tabIndex={0}
      aria-label={`${project.name} — Stage: ${STAGE_LABELS[project.stage]}`}
      onClick={handleClick}
      onKeyDown={handleKey}
      style={style}
    >
      <div style={{ width: 100, height: 125 }}>
        <TombstoneSVG stage={project.stage} />
      </div>
      <div className="tombstone-card__name" title={project.name}>
        {project.name}
      </div>
      {project.epitaph && (
        <div className="tombstone-card__epitaph" title={project.epitaph}>
          {project.epitaph}
        </div>
      )}
      <div className="tombstone-card__badge">
        <span aria-hidden="true">{STAGE_ICONS[project.stage]}</span>
        <span>{STAGE_LABELS[project.stage]}</span>
      </div>
      {project.isSample && (
        <span className="tombstone-card__sample-badge">[sample]</span>
      )}
    </div>
  )
}
