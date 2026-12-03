interface MistLayerProps { progress: number }

export default function MistLayer({ progress }: MistLayerProps) {
  return (
    <div className="mist-layer" aria-hidden="true"
      style={{ opacity: 0.85 * (1 - Math.min(100, Math.max(0, progress)) / 100) }}>
      <div className="gothic-fog fog-one" />
      <div className="gothic-fog fog-two" />
      <div className="gothic-fog fog-three" />
    </div>
  )
}

