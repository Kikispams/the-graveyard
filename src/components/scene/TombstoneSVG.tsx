import { useId } from 'react'
import type { Stage } from '../../types'

interface TombstoneSVGProps {
  stage: Stage
  className?: string
}

export default function TombstoneSVG({ stage, className }: TombstoneSVGProps) {
  const id = useId()
  const level = ['buried', 'awakening', 'resurrected', 'blooming', 'flourishing'].indexOf(stage)
  const alive = level >= 2
  const gold = level === 1 ? '#e8c17b' : '#303936'

  return (
    <span className={className} style={{display:'block',width:'100%',height:'100%'}}>
      <svg viewBox="0 0 160 200" width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-stone`}>
            <stop stopColor="#909994"/>
            <stop offset=".35" stopColor="#626e6b"/>
            <stop offset=".75" stopColor="#414b4b"/>
            <stop offset="1" stopColor="#252e31"/>
          </linearGradient>
          <radialGradient id={`${id}-halo`}>
            <stop stopColor={level === 1 ? '#dcb875' : '#9bbf91'} stopOpacity=".25"/>
            <stop offset="1" stopColor="#718c72" stopOpacity="0"/>
          </radialGradient>
          <linearGradient id={`${id}-base`} x2="0" y2="1">
            <stop stopColor="#66716b"/>
            <stop offset="1" stopColor="#252d2c"/>
          </linearGradient>
        </defs>

        {level > 0 && <ellipse cx="80" cy="100" rx="75" ry="90" fill={`url(#${id}-halo)`}/>}
        <ellipse cx="80" cy="181" rx="70" ry="13" fill="#070c0d" opacity=".8"/>

        {level === 4 && (
          <g>
            <ellipse cx="80" cy="178" rx="68" ry="12"
              fill="#426342" opacity=".85"/>

            <path d="M65 176 Q76 148 72 112
              L64 77 L77 91 L83 54 L91 90
              L117 67 L94 108 Q87 146 99 176
              L118 183 L91 180 L80 173
              L65 182 L44 183Z"
              fill="#76583c" stroke="#473b2c" strokeWidth="2"/>

            <path d="M80 143 Q81 100 42 68
              M85 115 Q108 91 128 58
              M79 102 Q65 67 65 38"
              fill="none" stroke="#76583c"
              strokeWidth="8" strokeLinecap="round"/>

            <path d="M81 170 Q76 140 82 119
              M89 166 Q83 143 87 132"
              stroke="#a4875d" strokeWidth="2" fill="none"/>

            {Array.from({length:65},(_,i)=>{
              const angle = i * 2.39996
              const radius = Math.sqrt(i / 65)
              const x = 80 + Math.cos(angle) * radius * 54
              const y = 62 + Math.sin(angle) * radius * 42
              return (
                <ellipse key={i} cx={x} cy={y}
                  rx={13+i%7} ry={10+i%5}
                  fill={['#315c3b','#477b43','#62964d','#83b65e','#a1c979'][i%5]}/>
              )
            })}

            {Array.from({length:18},(_,i)=>(
              <ellipse key={i}
                cx={30+(i*23)%100}
                cy={27+(i*17)%65}
                rx="5" ry="2.5"
                fill="#c1dd91" opacity=".65"
                transform={`rotate(${i*23} ${30+(i*23)%100} ${27+(i*17)%65})`}/>
            ))}

            {Array.from({length:15},(_,i)=>{
              const x=20+(i*19)%120
              const y=171+(i*7)%13
              return (
                <g key={i}>
                  <path d={`M${x} ${y+7} Q${x-3} ${y+3} ${x} ${y}`}
                    stroke="#719a56" strokeWidth="1.5" fill="none"/>
                  {[0,72,144,216,288].map(a=>(
                    <ellipse key={a} cx={x} cy={y-3}
                      rx="2.5" ry="3.5"
                      fill={['#f3dfae','#e3c0d9','#f5efda'][i%3]}
                      transform={`rotate(${a} ${x} ${y})`}/>
                  ))}
                  <circle cx={x} cy={y} r="2" fill="#d4a94e"/>
                </g>
              )
            })}
          </g>
        )}

        <g opacity={level === 4 ? 0 : 1}>
          <path d="M36 165 V66 Q36 39 80 15 Q124 39 124 66 V165Z"
            fill="#232b2d" transform="translate(6 3)"/>
          <path d="M36 165 V66 Q36 39 80 15 Q124 39 124 66 V165Z"
            fill={`url(#${id}-stone)`} stroke="#a0a99e" strokeWidth="1.5"/>
          <path d="M43 158 V68 Q43 44 80 25 Q117 44 117 68 V158Z"
            fill="none" stroke="#b4b9aa" strokeWidth="1.3" opacity=".65"/>
          <path d="M47 153 V70 Q47 48 80 32 Q113 48 113 70 V153Z"
            fill="none" stroke="#283332" strokeWidth="1.4"/>

          {Array.from({length:45},(_,i)=>(
            <circle key={i} cx={48+(i*17)%63} cy={65+(i*13)%87}
              r={.4+(i%3)*.35} fill={i%2?'#d6d7c8':'#182321'} opacity=".22"/>
          ))}

          <path d="M80 46 V77 M66 59 H94" stroke="#293431" strokeWidth="5"/>
          <path d="M80 45 V76 M66 58 H94" stroke="#a2aaa0" strokeWidth="1.2"/>
          <path d="M37 91 L54 104 L48 119 L65 132 L61 157 M54 104 L69 98 M111 40 L101 62 L109 79"
            fill="none" stroke={gold} strokeWidth="1.7"
            style={level===1?{filter:'drop-shadow(0 0 4px #e8c17b)'}:undefined}/>

          <path d="M60 91 H100 M55 98 H105 M63 105 H97"
            stroke="#263230" strokeWidth="1.5" opacity=".8"/>
          <path d="M80 118 L87 128 L80 138 L73 128Z"
            fill="none" stroke={level===1?'#e8c17b':'#87948b'}/>

          <path d="M30 161 H130 V172 H30Z" fill={`url(#${id}-base)`} stroke="#78847c"/>
          <path d="M25 172 H135 L141 181 H19Z" fill="#3b4843" stroke="#626f65"/>
        </g>

        {Array.from({length:alive?24:8},(_,i)=>(
          <ellipse key={i} cx={25+(i*19)%110} cy={176-(i%4)*2}
            rx={4+i%5} ry="3" fill={alive?'#526f50':'#39483a'} opacity=".8"/>
        ))}

        {level===1 && (
          <g stroke="#8eac79" fill="#78966a">
            <path d="M81 176 Q76 161 82 151" fill="none" strokeWidth="2"/>
            <ellipse cx="75" cy="158" rx="7" ry="3" transform="rotate(30 75 158)"/>
            <ellipse cx="87" cy="153" rx="7" ry="3" transform="rotate(-30 87 153)"/>
          </g>
        )}

        {alive && level < 4 && (
          <g>
            <path d="M34 177 Q16 149 37 122 T40 75" stroke="#76936b" strokeWidth="2.5" fill="none"/>
            {Array.from({length:level===2?10:24},(_,i)=>{
              const x = level===2 ? 28+(i%3)*8 : 24+(i*19)%112
              const y = 174-(i*11)%95
              return <ellipse key={i} cx={x} cy={y} rx="7" ry="3.5"
                fill={['#45644b','#6c8962','#91a581'][i%3]}
                transform={`rotate(${i%2?35:-35} ${x} ${y})`}/>
            })}
          </g>
        )}

        {level===3 && Array.from({length:10},(_,i)=>{
          const x=25+(i*23)%110
          const y=174-(i*17)%85
          return (
            <g key={i}>
              {[0,72,144,216,288].map(a=>(
                <ellipse key={a} cx={x} cy={y-3} rx="2.5" ry="4"
                  fill={i%2?'#d9d2b7':'#b6a2b9'}
                  transform={`rotate(${a} ${x} ${y})`}/>
              ))}
              <circle cx={x} cy={y} r="2" fill="#b99b59"/>
            </g>
          )
        })}

        {level>=2 && Array.from({length:level*2},(_,i)=>(
          <circle key={i} cx={15+(i*31)%135} cy={40+(i*19)%130}
            r="1.6" fill="#e7dca2" className="firefly-drift"
            style={{animationDelay:`${i*.6}s`}}/>
        ))}
      </svg>
    </span>
  )
}


