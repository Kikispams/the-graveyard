import './ui.css'

interface NavBarProps {
  onOpenDashboard: () => void
  onOpenBury: () => void
  audioEnabled: boolean
  onToggleAudio: () => void
}

export default function NavBar({onOpenDashboard,onOpenBury,audioEnabled,onToggleAudio}:NavBarProps) {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <a href="#main" className="skip-link">Skip to graveyard</a>
      <div className="navbar__brand" role="banner">
        <svg viewBox="0 0 40 40" className="navbar__brand-icon" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M20 2 L38 20 L20 38 L2 20Z"/>
          <path d="M12 29 V16 Q12 10 20 6 Q28 10 28 16 V29Z"/>
          <path d="M20 13 V24 M15 18 H25 M9 29 H31"/>
        </svg>
        <div>
          <span className="navbar__brand-name">The Graveyard</span>
          <span className="navbar__tagline">Not everything you buried is dead.</span>
        </div>
      </div>
      <div className="navbar__actions">
        <button className="navbar__icon-btn"
          aria-label={audioEnabled?'Disable sound':'Enable sound'}
          onClick={onToggleAudio} title={audioEnabled?'Sound on':'Sound off'}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 9 H7 L12 5 V19 L7 15 H3Z"/>
            {audioEnabled?<path d="M15 8 Q20 12 15 16 M18 5 Q26 12 18 19"/>:<path d="M16 9 L22 15 M22 9 L16 15"/>}
          </svg>
        </button>
        <button className="navbar__icon-btn" aria-label="Open dashboard" onClick={onOpenDashboard} title="Dashboard">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 3 V21 H21 M7 17 V12 H10 V17Z M12 17 V8 H15 V17Z M17 17 V4 H20 V17Z"/>
          </svg>
        </button>
        <button className="navbar__bury-btn" onClick={onOpenBury} aria-label="Bury a new project">
          <span aria-hidden="true">+</span>
          <span>Bury a project</span>
        </button>
      </div>
    </nav>
  )
}
