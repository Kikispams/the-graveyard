import { useEffect, useState } from 'react'
import type { Project } from '../../types'
import { audioEngine } from '../../audio/audioEngine'
import './haunter.css'

export default function Haunter({ projects }: { projects: Project[] }) {
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState(50)
  const hasBuried = projects.some(p => p.stage === 'buried')

  useEffect(() => {
    if (!hasBuried) {
      setVisible(false)
      return
    }

    let timer: ReturnType<typeof setTimeout>
    let exitTimer: ReturnType<typeof setTimeout>

    const schedule = () => {
      timer = setTimeout(() => {
        if (!document.hidden) {
          setPosition(15 + Math.random() * 70)
          setVisible(true)

          exitTimer = setTimeout(() => {
            setVisible(false)
          }, 10000 + Math.random() * 10000)
        }

        schedule()
      }, 240000 + Math.random() * 120000)
    }

    const hide = () => {
      if (document.hidden) setVisible(false)
    }

    document.addEventListener('visibilitychange', hide)
    schedule()

    return () => {
      clearTimeout(timer)
      clearTimeout(exitTimer)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [hasBuried])

    useEffect(() => {
    if (!visible || !hasBuried || document.hidden) return

    audioEngine.playHaunter()
    audioEngine.playBatScreech()

    const bats = setInterval(() => {
      audioEngine.playBatScreech()
    }, 2300)

    const laugh = setInterval(() => {
      audioEngine.playHaunter()
    }, 7000)

    return () => {
      clearInterval(bats)
      clearInterval(laugh); audioEngine.stopHaunter()
    }
  }, [visible, hasBuried])

  if (!visible || !hasBuried) return null

  return (
    <div className="haunter-encounter"
      style={{ left: `${position}%` }}
      aria-hidden="true">

      <div className="haunter-smoke" />

      {Array.from({ length: 8 }, (_, i) => (
        <div className="haunter-bat-orbit" key={i}
          style={{
            animationDelay: `${-i * 1.3}s`,
            animationDuration: `${5 + i * 0.7}s`
          }}>
          <svg className="haunter-bat" viewBox="0 0 60 30">
            <path d="M30 12 Q18 -4 0 4 Q12 8 10 22 Q20 13 25 26 L30 19 L35 26 Q40 13 50 22 Q48 8 60 4 Q42 -4 30 12Z"
              fill="#050608" stroke="#45454a" strokeWidth=".6"/>
            <circle cx="28" cy="13" r="1" fill="#a33730"/>
            <circle cx="32" cy="13" r="1" fill="#a33730"/>
          </svg>
        </div>
      ))}

      <svg className="haunter-body" viewBox="0 0 240 340">
        <defs>
          <linearGradient id="haunter-cloak">
            <stop stopColor="#030405"/>
            <stop offset=".45" stopColor="#25282b"/>
            <stop offset="1" stopColor="#070809"/>
          </linearGradient>
          <radialGradient id="haunter-face">
            <stop stopColor="#a19b82"/>
            <stop offset="1" stopColor="#494d43"/>
          </radialGradient>
        </defs>

        <g className="haunter-cloak">
          <path d="M65 107 Q40 160 46 220 L19 310 L65 293 L82 328 L111 301 L142 332 L156 294 L188 314 L166 220 Q175 151 142 107Z"
            fill="url(#haunter-cloak)" stroke="#34383b"/>
          <path d="M75 130 L57 264 M96 139 L82 302 M121 140 L137 308 M144 133 L164 267"
            fill="none" stroke="#35383a" strokeWidth="2"/>
        </g>

        <path d="M61 106 Q46 46 105 12 Q160 44 153 106 L132 143 L80 143Z"
          fill="url(#haunter-cloak)" stroke="#454849"/>
        <path d="M70 94 Q65 53 105 39 Q145 55 143 94 L123 135 L87 135Z"
          fill="#030405"/>

        <path d="M81 71 Q104 49 129 73 L134 91 L123 118 L111 134 L94 124 L80 103Z"
          fill="url(#haunter-face)"/>

        <path d="M82 80 Q94 73 102 84 M110 84 Q120 73 130 80"
          fill="none" stroke="#393c33" strokeWidth="5"/>

        <ellipse cx="93" cy="88" rx="9" ry="5" fill="#171a17"/>
        <ellipse cx="120" cy="88" rx="9" ry="5" fill="#171a17"/>
        <circle cx="94" cy="88" r="2.4" fill="#e54a35"/>
        <circle cx="119" cy="88" r="2.4" fill="#e54a35"/>

        <path d="M106 84 L100 104 L111 106"
          fill="none" stroke="#484b3e" strokeWidth="3"/>

        <path d="M86 107 Q106 119 126 105 Q119 129 105 129 Q92 124 86 107Z"
          fill="#11110e"/>
        <path d="M91 110 L96 119 L101 114 L106 123 L111 114 L116 119 L121 109"
          fill="#c0b69a"/>

        <path d="M84 69 L99 65 M111 65 L126 70 M83 96 L91 104 M128 96 L121 104 M91 126 L101 132"
          stroke="#505346" strokeWidth="1.6" fill="none"/>

        <path d="M145 139 Q170 150 184 177"
          fill="none" stroke="#111416" strokeWidth="25"/>

        <g className="haunter-staff">
          <path d="M195 321 Q186 220 200 100 L196 39"
            stroke="#675540" strokeWidth="7" fill="none"/>
          <path d="M197 79 Q169 61 181 24 Q181 52 197 48 Q214 48 214 23 Q232 62 197 79Z"
            fill="#202a25" stroke="#79715b" strokeWidth="2"/>
          <circle className="haunter-orb" cx="198" cy="52" r="9"
            fill="#b5ce8a"/>
        </g>

        <path d="M177 169 L195 164 M179 175 L197 170 M181 181 L198 176 M183 187 L198 182"
          stroke="#96947b" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    </div>
  )
}




