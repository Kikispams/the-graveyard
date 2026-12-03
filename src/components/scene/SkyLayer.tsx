interface SkyLayerProps { progress: number }

export default function SkyLayer({ progress }: SkyLayerProps) {
  const p = Math.max(0, Math.min(100, progress)) / 100

  return (
    <div className="sky-layer" aria-hidden="true"
      style={{ background: 'linear-gradient(180deg, #050810, #172633 70%, #30433e)' }}>

      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, #76b5ce, #b7dcca 65%, #f4e5b4)',
        opacity: p,
        transition: 'opacity 2s ease'
      }}/>

      <div style={{opacity: 1-p, transition: 'opacity 2s'}}>
        <div className="gothic-moon" />
        {Array.from({ length: 65 }, (_, i) => (
          <span key={i} className="gothic-star" style={{
            left: `${(i * 37.73) % 100}%`,
            top: `${(i * 13.91) % 55}%`,
            opacity: 0.2 + (i % 5) * 0.15,
            animationDelay: `${i % 7}s`
          }} />
        ))}
      </div>

      <div style={{
        position: 'absolute',
        top: '8%',
        right: '20%',
        width: '90px',
        height: '90px',
        borderRadius: '50%',
        background: '#fff2ba',
        boxShadow: '0 0 80px 30px #ffe6a577',
        opacity: p * p,
        transition: 'opacity 2s ease'
      }}/>

    </div>
  )
}
