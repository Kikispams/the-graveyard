import type { Stage } from '../../types'
import { STAGES, STAGE_LABELS, STAGE_ICONS, STAGE_ORDER } from '../../types'
import './ui.css'

interface StageBarProps { currentStage: Stage }

export default function StageBar({ currentStage }: StageBarProps) {
  const current = STAGE_ORDER[currentStage]
  return (
    <div className="stage-bar" role="list" aria-label="Project stage progression">
      {STAGES.map((stage) => {
        const idx = STAGE_ORDER[stage]
        const isDone = idx < current
        const isCurrent = idx === current
        return (
          <div
            key={stage}
            className={`stage-bar__step${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
            role="listitem"
            aria-label={`${STAGE_LABELS[stage]}${isDone ? ', completed' : isCurrent ? ', current stage' : ''}`}
          >
            <div className="stage-bar__dot" aria-hidden="true">
              {isDone ? '✓' : STAGE_ICONS[stage]}
            </div>
            <span className="stage-bar__label">{STAGE_LABELS[stage]}</span>
          </div>
        )
      })}
    </div>
  )
}
