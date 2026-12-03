import type { Project } from '../../types'
import { getOverallProgress } from '../../engine/stageEngine'
import SkyLayer from './SkyLayer'
import MistLayer from './MistLayer'
import EarthLayer from './EarthLayer'
import TombstoneCard from './TombstoneCard'
import Haunter from './Haunter'
import './scene.css'

interface GraveyardSceneProps {
  projects: Project[]
  onSelectProject: (id: string) => void
  emptyState: React.ReactNode
}

export default function GraveyardScene({ projects, onSelectProject, emptyState }: GraveyardSceneProps) {
  const progress = getOverallProgress(projects)

  return (
    <div className="graveyard-scene" role="main" id="main">
      <SkyLayer progress={progress} />
      <MistLayer progress={progress} />

      {projects.length === 0 ? (
        <div className="graveyard-empty">{emptyState}</div>
      ) : (
        <div className="tombstone-grid">
          {projects.map((project) => (
            <TombstoneCard
              key={project.id}
              project={project}
              onSelect={onSelectProject}
              style={{
                left: `${project.position.x}%`,
                top:  `${project.position.y}%`,
              }}
            />
          ))}
        </div>
      )}

      <EarthLayer progress={progress} />
      <Haunter projects={projects} />
    </div>
  )
}

