
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Atom,
  FlaskConical,
  Database,
  ExternalLink,
  Loader2,
  AlertCircle,
} from 'lucide-react'

const API_URL = 'http://127.0.0.1:8000'

interface MaterialDetails {
  id: string
  composition: string | null
  true_composition: string | null
  conductivity: number | null
  conductivity_raw: string | number | null
  conductivity_status: string
  unit: string
  family: string | null
  space_group: string | null
  space_group_number: number | null
  doi: string | null
  a: number | null
  b: number | null
  c: number | null
  alpha: number | null
  beta: number | null
  gamma: number | null
  evidence_type: string
}

interface MaterialDNAProps {
  materialId: string
  onBack: () => void
}

function MaterialDNA({ materialId, onBack }: MaterialDNAProps) {
  const [material, setMaterial] = useState<MaterialDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchMaterial = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_URL}/api/materials/${encodeURIComponent(materialId)}`
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Could not load material details.')
        }

        setMaterial(data.material_dna)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchMaterial()
  }, [materialId])

  const formatValue = (value: number | null) => {
    return value === null ? 'Not available' : value.toString()
  }

  if (loading) {
    return (
      <div className="dna-state">
        <Loader2 size={30} className="spin-icon" />
        <p>Loading Material DNA...</p>
      </div>
    )
  }

  if (error || !material) {
    return (
      <div className="dna-state">
        <AlertCircle size={30} />
        <h2>Unable to load material</h2>
        <p>{error || 'Material not found.'}</p>
        <button className="secondary-button" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Discovery
        </button>
      </div>
    )
  }

  return (
    <div className="dna-page">
      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={17} />
        Back to Discovery
      </button>

      <div className="dna-intro">
        <span className="section-eyebrow">MATERIAL INTELLIGENCE</span>
        <h1>Material DNA</h1>
        <p>
          Scientific profile and recorded properties of this
          solid-state electrolyte material.
        </p>
      </div>

      <section className="dna-hero glass-panel">
        <div className="dna-hero-icon">
          <Atom size={30} />
        </div>

        <div className="dna-identity">
          <span className="dna-label">MATERIAL COMPOSITION</span>
          <h2>{material.composition || 'Unknown composition'}</h2>
          <p>{material.family || 'Family not specified'}</p>
        </div>

        <div className="dna-id">
          <span>Material ID</span>
          <strong>{material.id}</strong>
        </div>
      </section>

      <section className="dna-section">
        <div className="dna-section-heading">
          <FlaskConical size={19} />
          <h2>Transport Properties</h2>
        </div>

        <div className="dna-property-card glass-panel">
          <span>Ionic Conductivity</span>

          <strong>
            {material.conductivity !== null
              ? material.conductivity.toExponential(4)
              : material.conductivity_status === 'censored'
                ? `Below ${material.conductivity_raw}`
                : 'Not available'}
          </strong>

          <small>{material.unit}</small>

          <div className={`dna-status status-${material.conductivity_status}`}>
            {material.conductivity_status === 'numeric' && (
                <> <span>●</span> Recorded numerical value </>
            )}

            {material.conductivity_status === 'censored' && (
                <> <span>●</span> Censored value — below reporting threshold </>
            )}

            {material.conductivity_status === 'missing' && (
                <> <span>●</span> Conductivity data unavailable </>
            )}

            {material.conductivity_status === 'invalid' && (
                <> <span>●</span> Invalid conductivity record </>
            )}
          </div>
        </div>
      </section>

      <section className="dna-section">
        <div className="dna-section-heading">
          <Atom size={19} />
          <h2>Crystal Structure</h2>
        </div>

        <div className="dna-grid">
          <div className="dna-data-card glass-panel">
            <span>Space Group</span>
            <strong>{material.space_group || 'Not available'}</strong>
          </div>

          <div className="dna-data-card glass-panel">
            <span>Space Group Number</span>
            <strong>{formatValue(material.space_group_number)}</strong>
          </div>

          <div className="dna-data-card glass-panel">
            <span>Lattice a</span>
            <strong>{formatValue(material.a)} Å</strong>
          </div>

          <div className="dna-data-card glass-panel">
            <span>Lattice b</span>
            <strong>{formatValue(material.b)} Å</strong>
          </div>

          <div className="dna-data-card glass-panel">
            <span>Lattice c</span>
            <strong>{formatValue(material.c)} Å</strong>
          </div>

          <div className="dna-data-card glass-panel">
            <span>Alpha (α)</span>
            <strong>{formatValue(material.alpha)}°</strong>
          </div>

          <div className="dna-data-card glass-panel">
            <span>Beta (β)</span>
            <strong>{formatValue(material.beta)}°</strong>
          </div>

          <div className="dna-data-card glass-panel">
            <span>Gamma (γ)</span>
            <strong>{formatValue(material.gamma)}°</strong>
          </div>
        </div>
      </section>

      <section className="dna-section">
        <div className="dna-section-heading">
          <Database size={19} />
          <h2>Research Provenance</h2>
        </div>

        <div className="dna-data-card glass-panel provenance-card">
          <span>Dataset</span>
          <strong>OBELiX</strong>

          <span>Record basis</span>
          <strong>{material.evidence_type}</strong>

          <span>True Composition</span>
          <strong>{material.true_composition || 'Not available'}</strong>

          <span>DOI</span>
          {material.doi ? (
            <a
              href={`https://doi.org/${material.doi}`}
              target="_blank"
              rel="noreferrer"
            >
              {material.doi}
              <ExternalLink size={14} />
            </a>
          ) : (
            <strong>Not available</strong>
          )}
        </div>
      </section>
    </div>
  )
}

export default MaterialDNA
