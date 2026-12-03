import type { Toast } from '../../hooks/useToast'
import './ui.css'

interface ToastNotificationProps {
  toasts: Toast[]
  onDismiss: (id: string) => void
}

const ICONS: Record<Toast['type'], string> = { success: '✓', error: '✕', info: 'ℹ' }

export default function ToastNotification({ toasts, onDismiss }: ToastNotificationProps) {
  if (toasts.length === 0) return null
  return (
    <div className="toast-stack" role="log" aria-live="polite" aria-label="Notifications">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`} role="status">
          <span className="toast__icon" aria-hidden="true">{ICONS[t.type]}</span>
          <span className="toast__message">{t.message}</span>
          <button className="toast__dismiss" onClick={() => onDismiss(t.id)} aria-label="Dismiss notification">×</button>
        </div>
      ))}
    </div>
  )
}
