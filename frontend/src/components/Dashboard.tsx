
import { ArrowUpRight, Atom, Database, FlaskConical } from 'lucide-react'

function Dashboard({
  onStartDiscovery,
}: {
  onStartDiscovery: () => void
}) {
  return (
    <div className="dashboard">

      <section className="hero-section">
        <div className="hero-content">
          <span className="eyebrow">
            <Atom size={15} /> MATERIAL INTELLIGENCE PLATFORM
          </span>

          <h1>
            Discover the next generation of
            <span> battery materials.</span>
          </h1>

          <p>
            Explore solid-state electrolyte materials using
            experimental data, intelligent screening and
            transparent scientific evidence.
          </p>

          <button
            className="primary-button"
            onClick={onStartDiscovery}
          >
            Start Material Discovery
            <ArrowUpRight size={18} />
          </button>
        </div>

        <div className="hero-visual">
          <div className="atom-orbit orbit-one" />
          <div className="atom-orbit orbit-two" />
          <div className="atom-core">
            <Atom size={58} />
          </div>
          <span className="orbit-label">MATERIAL DNA</span>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <Database size={21} />
          <span>Dataset records</span>
          <h2>599</h2>
          <small>OBELiX dataset</small>
        </div>

        <div className="stat-card">
          <Atom size={21} />
          <span>Structure files</span>
          <h2>321</h2>
          <small>CIF structures available</small>
        </div>

        <div className="stat-card">
          <FlaskConical size={21} />
          <span>Research focus</span>
          <h2>Solid-state</h2>
          <small>Electrolyte materials</small>
        </div>
      </section>

    </div>
  )
}

export default Dashboard
