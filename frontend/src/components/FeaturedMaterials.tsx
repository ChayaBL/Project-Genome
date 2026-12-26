
import { ArrowUpRight, Atom, TrendingUp } from 'lucide-react'

const materials = [
  {
    formula: 'Li7BiO6',
    family: 'Hexaoxometalates',
    conductivity: '1.58 × 10⁻⁶',
    unit: 'S cm⁻¹',
    structure: 'P -1',
    evidence: 'Experimental',
  },
]

function FeaturedMaterials() {
  return (
    <section className="featured-section">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">EXPLORE THE DATASET</span>
          <h2>Featured Materials</h2>
          <p>Explore experimentally reported solid-state electrolyte materials.</p>
        </div>

        <button className="view-all-button">
          View dataset <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="materials-grid">
        {materials.map((material) => (
          <article className="material-card" key={material.formula}>
            <div className="material-card-top">
              <div className="material-icon">
                <Atom size={22} />
              </div>
              <span className="evidence-badge">
                {material.evidence}
              </span>
            </div>

            <h3>{material.formula}</h3>
            <p>{material.family}</p>

            <div className="conductivity">
              <span>Ionic conductivity</span>
              <strong>{material.conductivity}</strong>
              <small>{material.unit}</small>
            </div>

            <div className="material-footer">
              <span>Space group: {material.structure}</span>
              <TrendingUp size={17} />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default FeaturedMaterials
