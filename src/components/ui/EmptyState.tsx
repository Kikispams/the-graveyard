import TombstoneSVG from '../scene/TombstoneSVG'
import './ui.css'

interface EmptyStateProps {
  onBury: () => void
  onLoadSamples: () => void
}

export default function EmptyState({ onBury, onLoadSamples }: EmptyStateProps) {
  return (
    <section className="empty-state landing-welcome">
      <span className="landing-eyebrow">
        Welcome to The Graveyard
      </span>

      <div className="landing-emblem" aria-hidden="true">
        <TombstoneSVG stage="buried" />
      </div>

      <h1 className="landing-title">
        Not everything you buried is dead.
      </h1>

      <p className="landing-description">
        An interactive productivity app for abandoned projects, forgotten goals and unfinished dreams.
        Give them a second chance, one small step at a time.
      </p>

      <div className="empty-state__actions landing-actions">
        <button className="btn btn-primary" onClick={onBury}>
          Bury your first project
        </button>
        <button className="btn btn-secondary" onClick={onLoadSamples}>
          Explore a demo graveyard
        </button>
      </div>

      <div className="landing-journey">
        <div className="landing-step">
          <div className="landing-step__art" aria-hidden="true">
            <TombstoneSVG stage="buried" />
          </div>
          <span className="landing-step__number">01</span>
          <h2>Bury</h2>
          <p>Acknowledge what you left behind.</p>
        </div>

        <div className="landing-step">
          <div className="landing-step__art" aria-hidden="true">
            <TombstoneSVG stage="resurrected" />
          </div>
          <span className="landing-step__number">02</span>
          <h2>Resurrect</h2>
          <p>Build a personalised recovery plan.</p>
        </div>

        <div className="landing-step">
          <div className="landing-step__art" aria-hidden="true">
            <TombstoneSVG stage="flourishing" />
          </div>
          <span className="landing-step__number">03</span>
          <h2>Flourish</h2>
          <p>Take action and watch your goals come to life.</p>
        </div>
      </div>

      

      <p className="landing-privacy">
        Free to use &middot; No account required &middot; Data stored on your device
      </p>

      <p className="landing-epitaph">
        Every abandoned project deserves a second chance.
      </p>
    </section>
  )
}

