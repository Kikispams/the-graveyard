import { useContext, useState, useEffect } from 'react'
import { AppContext } from '../../context/AppContext'
import { getStageCounts, getOverallProgress, getTasksCompletedToday } from '../../engine/stageEngine'
import { STAGES, STAGE_LABELS, STAGE_ICONS } from '../../types'
import { QUOTES } from '../../data/quotes'
import { exportJSON, importJSON, clearState } from '../../utils/storage'
import ProgressRing from '../ui/ProgressRing'
import ConfirmDialog from '../modals/ConfirmDialog'
import './panels.css'

interface DashboardPanelProps {
  open: boolean
  onClose: () => void
}

export default function DashboardPanel({ open, onClose }: DashboardPanelProps) {
  const ctx = useContext(AppContext)
  const [quoteIdx, setQuoteIdx] = useState(0)
  const [quoteFading, setQuoteFading] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const { projects, settings, streakData, setLastExport, replaceState, addToast, setAudioSettings } = ctx
  const stageCounts = getStageCounts(projects)
  const overall = getOverallProgress(projects)
  const todayCount = getTasksCompletedToday(projects)

  // Cycle quotes every 10s
  useEffect(() => {
    if (!open) return
    const id = setInterval(() => {
      setQuoteFading(true)
      setTimeout(() => {
        setQuoteIdx(i => (i + 1) % QUOTES.length)
        setQuoteFading(false)
      }, 300)
    }, 10000)
    return () => clearInterval(id)
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const handleExport = () => {
    exportJSON({ projects, settings, streakData })
    const ts = new Date().toISOString()
    setLastExport(ts)
    addToast('Data exported successfully.', 'success')
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    importJSON(file)
      .then(state => {
        const confirmed = window.confirm(
          'Importing this backup will replace your current projects, tasks and settings. Continue?'
        )

        if (!confirmed) return

        replaceState(state)
        addToast('Data imported successfully.', 'success')
      })
      .catch(err => addToast(err instanceof Error ? err.message : 'Import failed.', 'error'))
    e.target.value = ''
  }

  const handleClearAll = () => {
    clearState()
    window.location.reload()
  }

  const quote = QUOTES[quoteIdx]
  const volumePct = Math.round((settings.audioVolume ?? 0.7) * 100)

  return (
    <>
      <div className={`panel-backdrop${open ? ' is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside
        className={`panel dashboard-panel${open ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dashboard-title"
        aria-hidden={!open}
      >
        <div className="dashboard-panel__header">
          <h2 className="dashboard-panel__title" id="dashboard-title">📊 Dashboard</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close dashboard">×</button>
        </div>

        <div className="dashboard-panel__body">
          {/* Stage counts */}
          <div>
            <div className="dashboard-panel__section-title">Projects by Stage</div>
            <div className="dashboard-panel__stage-grid">
              {STAGES.map(stage => (
                <div key={stage} className="dashboard-panel__stage-item"
                     aria-label={`${STAGE_LABELS[stage]}: ${stageCounts[stage]}`}>
                  <span aria-hidden="true">{STAGE_ICONS[stage]}</span>
                  <span style={{ flex: 1, fontSize: 'var(--text-xs)' }}>{STAGE_LABELS[stage]}</span>
                  <span className="dashboard-panel__stage-count">{stageCounts[stage]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Overall progress */}
          <div>
            <div className="dashboard-panel__section-title">Overall Progress</div>
            <div className="dashboard-panel__progress-row">
              <ProgressRing percentage={overall} size={72} label={`Overall garden progress: ${overall}%`} />
              <div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-moon)' }}>
                  Garden is {overall}% complete
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-stone)', marginTop: 4 }}>
                  across {projects.length} project{projects.length !== 1 ? 's' : ''}
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div>
            <div className="dashboard-panel__section-title">Activity</div>
            <div className="dashboard-panel__stats-row">
              <div className="dashboard-panel__stat-box">
                <div className="dashboard-panel__stat-value">{todayCount}</div>
                <div className="dashboard-panel__stat-label">Tasks today</div>
              </div>
              <div className="dashboard-panel__stat-box">
                <div className="dashboard-panel__stat-value">{streakData.currentStreak}</div>
                <div className="dashboard-panel__stat-label">Day streak</div>
              </div>
              <div className="dashboard-panel__stat-box">
                <div className="dashboard-panel__stat-value">{streakData.longestStreak}</div>
                <div className="dashboard-panel__stat-label">Best streak</div>
              </div>
            </div>
          </div>

          {/* Quote */}
          <div className="dashboard-panel__quote-block">
            <p className={`dashboard-panel__quote-text${quoteFading ? ' fading' : ''}`}>
              "{quote.text}"
            </p>
            <p className={`dashboard-panel__quote-attr${quoteFading ? ' fading' : ''}`}>
              — {quote.attribution}
            </p>
          </div>

          {/* Audio controls */}
          <div>
            <div className="dashboard-panel__section-title">Audio</div>
            <div className="dashboard-panel__volume-row">
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-moon)', minWidth: 60 }}>
                Volume: {volumePct}%
              </span>
              <input
                type="range"
                min={0} max={100}
                value={volumePct}
                onChange={e => setAudioSettings({ audioVolume: Number(e.target.value) / 100 })}
                aria-label="Volume"
                aria-valuemin={0} aria-valuemax={100} aria-valuenow={volumePct}
              />
            </div>
          </div>

          {/* Data */}
          <div>
            <div className="dashboard-panel__section-title">Data</div>
            <div className="dashboard-panel__data-actions">
              <button className="btn btn-secondary btn-sm" onClick={handleExport}>
                ↓ Export backup
              </button>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                ↑ Import backup
                <input type="file" accept=".json" onChange={handleImport}
                       style={{ display: 'none' }} aria-label="Import backup file" />
              </label>
              {settings.lastExport && (
                <p className="dashboard-panel__last-export">
                  Last export: {new Date(settings.lastExport).toLocaleString()}
                </p>
              )}
              <button className="btn btn-danger btn-sm" onClick={() => setConfirmClear(true)}>
                ✕ Clear all data
              </button>
            </div>
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmClear}
        title="Clear All Data"
        message="This will permanently delete all projects, tasks and milestones. This cannot be undone."
        confirmLabel="Clear everything"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  )
}

