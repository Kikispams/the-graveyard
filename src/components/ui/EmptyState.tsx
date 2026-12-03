import TombstoneSVG from '../scene/TombstoneSVG'
import './ui.css'

interface EmptyStateProps {
  onBury: () => void
  onLoadSamples: () => void
}

export default function EmptyState({ onBury, onLoadSamples }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div style={{ width: 110, height: 140, opacity: 0.7 }}>
        <TombstoneSVG stage="buried" />
      </div>
      <div>
        <h2 className="empty-state__title">The graveyard is empty.</h2>
        <p className="empty-state__subtitle">
          No lost dreams rest here yet.<br />
          Every abandoned project deserves a second chance.
        </p>
      </div>
      <div className="empty-state__actions">
        <button className="btn btn-primary" onClick={onBury}>
          🪦 Bury your first project
        </button>
        <button className="btn btn-secondary" onClick={onLoadSamples}>
          👁 Take the tour
        </button>
      </div>
    </div>
  )
}
