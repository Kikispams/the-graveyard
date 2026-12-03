import { useEffect, useRef, useState } from 'react'
import type { Project } from '../../types'
import './fairies.css'

export default function Fairies({ projects }: { projects: Project[] }) {
  const previous = useRef<Map<string, boolean> | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [burst, setBurst] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const current = new Map<string, boolean>()

    projects.forEach(project => {
      project.milestones.forEach(milestone => {
        milestone.tasks.forEach(task => {
          current.set(`${project.id}:${task.id}`, task.completed)
        })
      })
    })

    const old = previous.current
    previous.current = current

    if (!old) return

    const completed = Array.from(current.entries()).some(
      ([id, done]) => done && old.get(id) === false
    )

    if (completed && !document.hidden) {
      if (timer.current) clearTimeout(timer.current)
      setBurst(value => value + 1)
      setVisible(true)
      timer.current = setTimeout(() => setVisible(false), 4500)
    }
  }, [projects])

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  if (!visible) return null

  return (
    <div className="fairy-celebration" key={burst} aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <div className="magic-fairy" key={i}
          style={{
            left: `${20 + i * 30}%`,
            top: `${45 + (i % 3) * 12}%`,
            animationDelay: `${i * 0.16}s`
          }}>
          <svg viewBox="0 0 100 140">
  <g className="fairy-wings">
    <path d="M47 49 Q5 3 17 52 Q23 70 46 65Z"
      fill="#d7f4e5" fillOpacity=".48" stroke="#eaffee"/>
    <path d="M53 49 Q95 3 83 52 Q77 70 54 65Z"
      fill="#e4dcff" fillOpacity=".48" stroke="#f2eaff"/>
    <path d="M45 58 Q14 53 25 82 Q38 88 48 67Z"
      fill="#b8e5c9" fillOpacity=".5"/>
    <path d="M55 58 Q86 53 75 82 Q62 88 52 67Z"
      fill="#dcc8fa" fillOpacity=".5"/>
  </g>

  <path d="M38 28 Q27 39 34 60 L26 78 Q45 75 49 48
    Q58 77 72 73 L64 45 Q68 18 50 18Z"
    fill="#9b6739"/>

  <path d="M45 91 L39 117 L32 128 M55 91 L61 114 L70 123"
    stroke="#efd2ac" strokeWidth="5" strokeLinecap="round"
    fill="none"/>

  <path d="M43 51 Q32 59 21 48 M57 51 Q69 44 78 32"
    stroke="#efd2ac" strokeWidth="4" strokeLinecap="round"
    fill="none"/>

  <path d="M45 41 L44 49 L56 49 L55 41"
    fill="#efd2ac"/>

  <path d="M43 48 Q50 53 57 48 L59 68 L41 68Z"
    fill="#8cae70"/>

  <path d="M42 64 Q50 70 58 64 L73 91 L59 86
    L50 100 L40 87 L27 93Z"
    fill="#c5dba0"/>

  <path d="M45 67 L34 88 M50 70 L50 94 M55 67 L65 86"
    stroke="#eaf4cf" strokeWidth="1.5" fill="none"/>

  <ellipse cx="50" cy="33" rx="12" ry="14"
    fill="#efd2ac"/>

  <path d="M38 31 Q34 13 50 15 Q67 15 62 32
    Q51 30 46 22 Q43 30 38 31Z"
    fill="#b78043"/>

  <path d="M43 33 Q46 31 48 33 M53 33 Q56 31 58 33"
    stroke="#53412d" strokeWidth="1.3" fill="none"/>

  <path d="M47 40 Q50 42 54 39"
    stroke="#b77565" strokeWidth="1.2" fill="none"/>

  <circle cx="40" cy="20" r="3" fill="#e9e8b0"/>
  <circle cx="44" cy="17" r="3" fill="#f8e4ee"/>
  <circle cx="49" cy="16" r="2.5" fill="#fff4bd"/>

  <path d="M78 32 L87 18"
    stroke="#c8a56b" strokeWidth="1.8"/>

  <path d="M87 9 L89 15 L95 18 L89 21
    L87 27 L85 21 L79 18 L85 15Z"
    fill="#fff3b0"/>
</svg>
        </div>
      ))}

      {Array.from({ length: 40 }, (_, i) => (
        <span className="fairy-sparkle" key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            top: `${25 + (i * 13) % 65}%`,
            animationDelay: `${(i % 12) * 0.15}s`
          }}/>
      ))}
    </div>
  )
}

