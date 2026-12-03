import type { RecoveryProfile, RecoveryBarrier } from '../../engine/recoveryEngine'

interface Props {
  profile: RecoveryProfile
  onChange: (profile: RecoveryProfile) => void
}

export default function RecoveryQuestionnaire({ profile, onChange }: Props) {
  return (
    <div className="recovery-questionnaire">
      <h3>Your path back</h3>
      <p>Let us build a recovery plan around your current circumstances.</p>

      <label>
        What is your biggest obstacle right now?
        <select value={profile.barrier}
          onChange={e => onChange({ ...profile, barrier: e.target.value as RecoveryBarrier })}>
          <option value="general">Not sure yet</option>
          <option value="time">Lack of time</option>
          <option value="motivation">Lost motivation</option>
          <option value="complexity">Lack of skills or direction</option>
          <option value="resources">Money or resources</option>
          <option value="fear">Fear of failure</option>
          <option value="scope">Feeling overwhelmed</option>
        </select>
      </label>

      <label>
        How much time can you realistically commit per session?
        <select value={profile.minutes}
          onChange={e => onChange({ ...profile, minutes: Number(e.target.value) })}>
          {[5, 10, 15, 30, 45, 60, 90, 120].map(n =>
            <option key={n} value={n}>{n} minutes</option>
          )}
        </select>
      </label>

      <label>
        What is your available budget?
        <select value={profile.budget}
          onChange={e => onChange({ ...profile, budget: e.target.value as RecoveryProfile['budget'] })}>
          <option value="zero">No budget</option>
          <option value="limited">Limited budget</option>
          <option value="flexible">Flexible budget</option>
        </select>
      </label>

      <label>
        How confident are you about restarting? ({profile.confidence}/10)
        <input type="range" min={1} max={10}
          value={profile.confidence}
          onChange={e => onChange({ ...profile, confidence: Number(e.target.value) })} />
      </label>

      <label>
        What would meaningful progress look like?
        <textarea rows={3} maxLength={300}
          placeholder="e.g. Complete my first design this week"
          value={profile.outcome}
          onChange={e => onChange({ ...profile, outcome: e.target.value })} />
      </label>

      <small>Start with what you have, not what you wish you had.</small>
    </div>
  )
}
