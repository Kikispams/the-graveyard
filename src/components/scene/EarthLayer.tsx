interface EarthLayerProps { progress: number }

export default function EarthLayer({ progress }: EarthLayerProps) {
  const p = Math.max(0, Math.min(100, progress)) / 100

  const mix = (a: number[], b: number[]) =>
    `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*p)).join(',')})`

  return (
    <div className="earth-layer" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="none"
        style={{ width: '100%', height: '100%' }}>
        <defs>
          <linearGradient id="terrain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={mix([40,58,57],[132,176,91])} />
            <stop offset="100%" stopColor={mix([8,13,14],[49,98,43])} />
          </linearGradient>
          <radialGradient id="lantern-halo">
            <stop offset="0%" stopColor="#e9b66a" stopOpacity=".45" />
            <stop offset="100%" stopColor="#e9b66a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="path-light">
            <stop stopColor={mix([34,43,44],[174,153,107])} />
            <stop offset=".5" stopColor={mix([82,96,92],[218,196,149])} />
            <stop offset="1" stopColor={mix([32,40,41],[154,132,89])} />
          </linearGradient>
        </defs>

        <path d="M0 340 Q240 250 480 350 T960 320 T1440 300 V900 H0Z"
          fill={mix([20,35,38],[101,148,88])} />

        {Array.from({length: 24}, (_, i) => (
          <g key={i} transform={`translate(${i * 65},350) scale(${0.45 + (i % 4) * 0.12})`}>
            <path d="M-12 0 Q-3 -65 -8 -120 Q-35 -145 -48 -190 Q-22 -157 -6 -150 Q5 -185 -3 -240 Q18 -210 10 -158 Q40 -176 48 -205 Q46 -165 17 -136 Q9 -70 16 0Z"
              fill={mix([12,24,28],[73,91,48])} opacity=".8" />

            {Array.from({length:15},(_,j)=>(
              <ellipse key={j}
                cx={-48+(j*23)%96}
                cy={-230+(j*17)%105}
                rx={22*p} ry={18*p}
                fill={['#416f42','#69954d','#90b66b'][j%3]}
                opacity={p}/>
            ))}
          </g>
        ))}

        <path d="M0 405 Q300 345 720 400 T1440 390 V900 H0Z"
          fill="url(#terrain)" />

        <path d="M690 400 Q830 500 650 610 T460 900 H970 Q880 740 850 610 T730 400Z"
          fill="url(#path-light)" opacity=".35" />

        <g stroke="#10191b" strokeWidth="5" opacity={.8*(1-p)}>
          <path d="M0 365 H530 M910 365 H1440 M0 405 H530 M910 405 H1440" />
          {Array.from({length: 36}, (_, i) => {
            const x = i * 42
            return x > 530 && x < 910 ? null :
              <path key={i} d={`M${x} 340 V430 M${x-5} 350 L${x} 335 L${x+5} 350`} />
          })}
        </g>

        {[60, 1380].map((x, i) => (
          <g key={x} transform={`translate(${x},720) scale(${i ? -1 : 1},1)`}>
            <path d="M-85 80 Q-25 45 -28 -45 Q-45 -125 -22 -180 Q-65 -225 -85 -280 Q-130 -295 -170 -350 Q-110 -310 -82 -320 Q-45 -275 -12 -245 Q10 -320 -15 -440 Q35 -385 24 -295 Q75 -325 95 -390 Q95 -325 50 -270 Q110 -275 150 -330 Q125 -270 58 -220 Q25 -120 42 -35 Q45 35 85 80Z"
              fill={mix([8,13,17],[91,65,39])}
              stroke={mix([24,39,43],[122,93,55])} strokeWidth="3" />

            {Array.from({length:60},(_,j)=>(
              <ellipse key={j}
                cx={-170+(j*43)%340}
                cy={-440+(j*37)%240}
                rx={32*p} ry={26*p}
                fill={['#305e35','#497b40','#72a454','#a1c878'][j%4]}
                opacity={Math.min(1,p*1.4)}/>
            ))}
            <path d="M-4 -40 Q-20 -140 5 -230 M8 -170 Q40 -200 60 -255 M-65 -260 Q-110 -280 -120 -335 M-85 -290 Q-140 -300 -175 -285 M22 -300 Q55 -350 45 -400 M70 -300 Q120 -335 135 -380 M110 -290 Q150 -300 170 -345"
              stroke="#30403e" strokeWidth="3" opacity=".5" />
          </g>
        ))}

        {[180, 520, 920, 1260].map((x, i) => (
          <g key={x} transform={`translate(${x},${650 + (i % 2) * 100})`}>
            <circle r="90" cy="-65" fill="url(#lantern-halo)" />
            <path d="M0 0 V-100 H18" stroke="#15191a" strokeWidth="6" fill="none" />
            <rect x="5" y="-100" width="25" height="38" rx="3"
              fill="#dba960" stroke="#171b1c" strokeWidth="5"
              style={{animation: 'lantern-flicker 4s infinite'}} />
            <path d="M3 -101 L17 -114 L32 -101Z" fill="#14191b" />
          </g>
        ))}

        {Array.from({length: 130}, (_, i) => {
          const x = (i * 71.3) % 1440
          const y = 440 + (i * 31.7) % 460
          return <path key={i} d={`M${x} ${y} l-5 -12 m5 12 l3 -17 m-3 17 l9 -8`}
            stroke={p > .5 ? '#42654a' : '#37413b'}
            strokeWidth="1.4" opacity={.25 + p * .4} />
        })}
        {Array.from({length:160},(_,i)=>{
          const x=(i*83.7)%1440
          const y=460+(i*47.3)%430
          if (x>590 && x<870) return null
          const growth=Math.max(0,Math.min(1,(p-(i%10)*.07)*3))

          return (
            <g key={`flower-${i}`} opacity={growth}
              transform={`translate(${x},${y}) scale(${growth})`}>
              <path d="M0 0 Q-4 -10 0 -18"
                stroke="#54833e" strokeWidth="2" fill="none"/>
              {[0,72,144,216,288].map(a=>(
                <ellipse key={a} cx="0" cy="-22"
                  rx="3" ry="5"
                  fill={['#fff1ce','#efc4d8','#c4b7ec','#f6db79'][i%4]}
                  transform={`rotate(${a} 0 -18)`}/>
              ))}
              <circle cy="-18" r="2.5" fill="#d7a53d"/>
            </g>
          )
        })}
      </svg>
    </div>
  )
}


