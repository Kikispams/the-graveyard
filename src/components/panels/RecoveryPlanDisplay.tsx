import { useState } from 'react'
import type { RecoveryPlan } from '../../types'
import '../panels/panels.css'

interface RecoveryPlanDisplayProps {
  plan: RecoveryPlan
  onCreateTasks?: () => void
  tasksAlreadyCreated?: boolean
}

export default function RecoveryPlanDisplay({ plan, onCreateTasks, tasksAlreadyCreated }: RecoveryPlanDisplayProps) {
  const [open, setOpen] = useState(true)

  return (
    <div className="recovery-plan">
      <div
        className="recovery-plan__header"
        onClick={() => setOpen(o => !o)}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(o => !o) } }}
      >
        <span className="recovery-plan__title">🌱 Recovery Plan</span>
        <span className={`recovery-plan__chevron${open ? ' is-open' : ''}`} aria-hidden="true">▾</span>
      </div>

      {open && (
        <div className="recovery-plan__body">
          {/* Re-framed motivation */}
          <div>
            <div className="recovery-plan__sub-title">Your Why</div>
            <blockquote className="recovery-plan__motivation">
              {plan.reframedMotivation}
            </blockquote>
          </div>

                    {plan.profile && (
            <div className="recovery-preferences">
              <div className="recovery-plan__sub-title">
                Your Recovery Commitment
              </div>
              <p>Session: {plan.profile.minutes} minutes</p>
              <p>Budget: {plan.profile.budget === 'zero'
                ? 'No spending'
                : plan.profile.budget === 'limited'
                  ? 'Limited spending'
                  : 'Flexible spending'}</p>
              <p>Confidence: {plan.profile.confidence}/10</p>
              {plan.profile.outcome && (
                <p>Goal: {plan.profile.outcome}</p>
              )}
            </div>
          )}

          {/* Steps */}
          <div>
            <div className="recovery-plan__sub-title">First Steps</div>
            <ol className="recovery-plan__steps">
              {plan.steps.map((step, i) => (
                <li key={i} className="recovery-plan__step">
                  <span className="recovery-plan__step-num">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Obstacle mitigations */}
          {plan.mitigations.length > 0 && (
            <div>
              <div className="recovery-plan__sub-title">Obstacle Strategies</div>
              <div className="recovery-plan__mitigations">
                {plan.mitigations.map((m, i) => (
                  <div key={i} className="recovery-plan__mitigation">
                    <div className="recovery-plan__mitigation-obstacle">↳ "{m.obstacle}"</div>
                    <div className="recovery-plan__mitigation-tip">{m.tip}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Create tasks button */}
          {onCreateTasks && !tasksAlreadyCreated && (
            <button className="btn btn-secondary btn-sm" onClick={onCreateTasks}>
              ✦ Create these tasks
            </button>
          )}
          {tasksAlreadyCreated && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-stone)' }}>
              ✓ Tasks created from this plan
            </p>
          )}
        </div>
      )}
    </div>
  )
}

