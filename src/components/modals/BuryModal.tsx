import { useState, useEffect, useRef } from 'react'
import type { BuryInput } from '../../types'
import './modals.css'

interface BuryModalProps {
  open: boolean
  onClose: () => void
  onBury: (input: BuryInput) => void
}

interface FormState {
  name: string
  motivation: string
  abandonmentReason: string
  obstacles: string
  epitaph: string
}

interface FormErrors {
  name?: string
  motivation?: string
  abandonmentReason?: string
  obstacles?: string
}

const LIMITS = { name: 80, motivation: 300, abandonmentReason: 300, obstacles: 300, epitaph: 160 }

const LABELS = {
  name:              '✦  What shall rest here?',
  motivation:        '✦  Why did you begin?',
  abandonmentReason: '✦  Why did it fall silent?',
  obstacles:         '✦  What stood in your way?',
  epitaph:           '✦  Final words',
}

function charCount(val: string, max: number) {
  const pct = val.length / max
  return <span className={`form-char-count${pct > 0.85 ? ' near-limit' : ''}`}>{val.length}/{max}</span>
}

export default function BuryModal({ open, onClose, onBury }: BuryModalProps) {
  const [form, setForm] = useState<FormState>({ name:'', motivation:'', abandonmentReason:'', obstacles:'', epitaph:'' })
  const [errors, setErrors] = useState<FormErrors>({})
  const nameRef = useRef<HTMLInputElement>(null)
  const titleId = 'bury-modal-title'

  useEffect(() => {
    if (open) {
      setForm({ name:'', motivation:'', abandonmentReason:'', obstacles:'', epitaph:'' })
      setErrors({})
      setTimeout(() => nameRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const val = e.target.value
    const max = LIMITS[field]
    if (val.length <= max) setForm(prev => ({ ...prev, [field]: val }))
  }

  const validate = (): boolean => {
    const errs: FormErrors = {}
    if (!form.name.trim())              errs.name = 'A name is required.'
    if (!form.motivation.trim())        errs.motivation = 'Tell us why you began.'
    if (!form.abandonmentReason.trim()) errs.abandonmentReason = 'Why did it fall silent?'
    if (!form.obstacles.trim())         errs.obstacles = 'What stood in your way?'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    onBury({
      name:              form.name.trim(),
      motivation:        form.motivation.trim(),
      abandonmentReason: form.abandonmentReason.trim(),
      obstacles:         form.obstacles.trim(),
      epitaph:           form.epitaph.trim(),
    })
    onClose()
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby={titleId}
         onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal-card">
        <div className="modal-header">
          <h2 className="modal-title" id={titleId}>Lay to Rest</h2>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {/* Name */}
            <div className="form-field">
              <label className="form-label" htmlFor="bury-name">{LABELS.name}</label>
              <input ref={nameRef} id="bury-name" className={`form-input${errors.name ? ' has-error' : ''}`}
                     value={form.name} onChange={set('name')} placeholder="Project name" />
              <div style={{ display:'flex', justifyContent:'space-between' }}>
                {errors.name ? <span className="form-error">⚠ {errors.name}</span> : <span />}
                {charCount(form.name, LIMITS.name)}
              </div>
            </div>
            {/* Motivation */}
            <div className="form-field">
              <label className="form-label" htmlFor="bury-motivation">{LABELS.motivation}</label>
              <textarea id="bury-motivation" className={`form-textarea${errors.motivation ? ' has-error' : ''}`}
                        value={form.motivation} onChange={set('motivation')} placeholder="Your original motivation…" rows={3} />
              <div style={{ display:'flex', justifyContent:'space-between' }}>
                {errors.motivation ? <span className="form-error">⚠ {errors.motivation}</span> : <span />}
                {charCount(form.motivation, LIMITS.motivation)}
              </div>
            </div>
            {/* Abandonment reason */}
            <div className="form-field">
              <label className="form-label" htmlFor="bury-reason">{LABELS.abandonmentReason}</label>
              <textarea id="bury-reason" className={`form-textarea${errors.abandonmentReason ? ' has-error' : ''}`}
                        value={form.abandonmentReason} onChange={set('abandonmentReason')} placeholder="What made it fall silent…" rows={3} />
              <div style={{ display:'flex', justifyContent:'space-between' }}>
                {errors.abandonmentReason ? <span className="form-error">⚠ {errors.abandonmentReason}</span> : <span />}
                {charCount(form.abandonmentReason, LIMITS.abandonmentReason)}
              </div>
            </div>
            {/* Obstacles */}
            <div className="form-field">
              <label className="form-label" htmlFor="bury-obstacles">{LABELS.obstacles}</label>
              <textarea id="bury-obstacles" className={`form-textarea${errors.obstacles ? ' has-error' : ''}`}
                        value={form.obstacles} onChange={set('obstacles')} placeholder="The obstacles you faced…" rows={3} />
              <div style={{ display:'flex', justifyContent:'space-between' }}>
                {errors.obstacles ? <span className="form-error">⚠ {errors.obstacles}</span> : <span />}
                {charCount(form.obstacles, LIMITS.obstacles)}
              </div>
            </div>
            {/* Epitaph */}
            <div className="form-field">
              <label className="form-label" htmlFor="bury-epitaph">
                {LABELS.epitaph}
                <span className="form-label__marker">(optional)</span>
              </label>
              <input id="bury-epitaph" className="form-input" value={form.epitaph}
                     onChange={set('epitaph')} placeholder="Here lies a dream…" />
              <div style={{ textAlign:'right' }}>{charCount(form.epitaph, LIMITS.epitaph)}</div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">🪦 Lay to Rest</button>
          </div>
        </form>
      </div>
    </div>
  )
}
