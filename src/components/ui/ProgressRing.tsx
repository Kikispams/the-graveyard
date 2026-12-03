import './ui.css'

interface ProgressRingProps {
  percentage: number
  size?: number
  strokeWidth?: number
  label?: string
}

export default function ProgressRing({ percentage, size = 64, strokeWidth = 5, label }: ProgressRingProps) {
  const r = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference - (Math.max(0, Math.min(100, percentage)) / 100) * circumference
  const cx = size / 2
  const cy = size / 2

  return (
    <svg className="progress-ring" width={size} height={size}
         role="img" aria-label={label ?? `${percentage}% complete`}>
      <circle className="progress-ring__track" cx={cx} cy={cy} r={r} strokeWidth={strokeWidth} />
      <circle
        className="progress-ring__fill"
        cx={cx} cy={cy} r={r}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      <text className="progress-ring__text" x={cx} y={cy}>
        {percentage}%
      </text>
    </svg>
  )
}
