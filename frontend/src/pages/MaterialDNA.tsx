
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Atom,
  FlaskConical,
  Database,
  ExternalLink,
  Loader2,
  AlertCircle,
  Layers3,
  Activity,
  ShieldCheck,
} from 'lucide-react'
import CrystalLattice3D from '../components/CrystalLattice3D'
import AtomicCrystal3D from '../components/AtomicCrystal3D'

const API_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:8000'
  : ''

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
  evidence_completeness: number
    available_evidence_fields: number
    total_evidence_fields: number
    evidence_fields: {
    conductivity: boolean
    composition: boolean
    space_group: boolean
    space_group_number: boolean
    lattice_parameters: boolean
    research_doi: boolean
    }
}
interface CrystalAtom {
  element: string
  x: number
  y: number
  z: number
}

interface CrystalStructure {
  material_id: string
  formula: string
  number_of_atoms: number
  lattice: {
    a: number
    b: number
    c: number
    alpha: number
    beta: number
    gamma: number
  }
  atoms: CrystalAtom[]
}

interface MaterialDNAProps {
  materialId: string
  onBack: () => void
  backLabel: string
}

function MaterialDNA({
  materialId,
  onBack,
  backLabel,
}: MaterialDNAProps) {
  const [material, setMaterial] = useState<MaterialDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [crystalStructure, setCrystalStructure] =
   useState<CrystalStructure | null>(null)

  const [structureLoading, setStructureLoading] = useState(true)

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
          err instanceof Error ? err.message : 'Something went wrong.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchMaterial()
  }, [materialId])

  useEffect(() => {
    const fetchCrystalStructure = async () => {
        try {
        setStructureLoading(true)
        setCrystalStructure(null)

        const response = await fetch(
            `${API_URL}/api/materials/${encodeURIComponent(materialId)}/structure`
        )

        if (!response.ok) {
            setCrystalStructure(null)
            return
        }

        const data: CrystalStructure = await response.json()
        setCrystalStructure(data)

        } catch (err) {
        console.error('Could not load crystal structure:', err)
        setCrystalStructure(null)
        } finally {
        setStructureLoading(false)
        }
    }

  fetchCrystalStructure()
  }, [materialId])

  const formatValue = (value: number | null, unit = '') => {
    return value === null ? 'Not available' : `${value} ${unit}`.trim()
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
            <ArrowLeft size={16} /> {backLabel}
            </button>
      </div>
    )
  }

  const elements = [
    ...new Set(
      (material.composition || '').match(/[A-Z][a-z]?/g) || []
    ),
  ]

  const latticeValues = [
    { label: 'a', value: material.a, unit: 'Å' },
    { label: 'b', value: material.b, unit: 'Å' },
    { label: 'c', value: material.c, unit: 'Å' },
    { label: 'α', value: material.alpha, unit: '°' },
    { label: 'β', value: material.beta, unit: '°' },
    { label: 'γ', value: material.gamma, unit: '°' },
  ]

  const conductivityDisplay =
    material.conductivity !== null
      ? material.conductivity.toExponential(4)
      : material.conductivity_status === 'censored'
        ? `Below ${material.conductivity_raw}`
        : 'Not available'

  return (
    <div className="dna-page">
      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={17} />
        {backLabel}
      </button>

      {/* PAGE INTRO */}
      <div className="dna-intro">
        <span className="section-eyebrow">MATERIAL INTELLIGENCE / PROFILE</span>
        <h1>Material DNA</h1>
        <p>
          Explore the recorded composition, transport properties and
          crystallographic identity of this material.
        </p>
      </div>

      {/* MATERIAL IDENTITY */}
      <section className="dna-hero glass-panel">
        <div className="dna-hero-icon">
          <Atom size={32} />
        </div>

        <div className="dna-identity">
          <span className="dna-label">MATERIAL COMPOSITION</span>
          <h2>{material.composition || 'Unknown composition'}</h2>
          <p>{material.family || 'Family data unavailable'}</p>

          <div className="dna-element-list">
            {elements.map(element => (
              <span className="dna-element-chip" key={element}>
                {element}
              </span>
            ))}
          </div>
        </div>

        <div className="dna-id">
          <span>Material ID</span>
          <strong>{material.id}</strong>
          <small>OBELiX record</small>
        </div>
      </section>

      {/* QUICK SUMMARY */}
      <section className="dna-summary-grid">
        <div className="dna-summary-card glass-panel">
          <Activity size={19} />
          <span>IONIC CONDUCTIVITY</span>
          <strong>
            {material.conductivity !== null
              ? material.conductivity.toExponential(2)
              : 'N/A'}
          </strong>
          <small>{material.unit}</small>
        </div>

        <div className="dna-summary-card glass-panel">
          <Layers3 size={19} />
          <span>SPACE GROUP</span>
          <strong>{material.space_group || 'N/A'}</strong>
          <small>
            Number: {material.space_group_number ?? 'Not available'}
          </small>
        </div>

        <div className="dna-summary-card glass-panel">
          <ShieldCheck size={19} />
          <span>RECORD BASIS</span>
          <strong>{material.evidence_type || 'Not specified'}</strong>
          <small>Dataset provenance</small>
        </div>
      </section>

      {/* TRANSPORT PROPERTIES */}
      <section className="dna-section">
        <div className="dna-section-heading">
          <FlaskConical size={19} />
          <div>
            <h2>Transport Properties</h2>
            <p>Recorded ionic transport measurement</p>
          </div>
        </div>

        <div className="dna-property-card glass-panel">
          <div className="dna-property-top">
            <div>
              <span className="dna-label">IONIC CONDUCTIVITY</span>
              <strong className="dna-conductivity-number">
                {conductivityDisplay}
              </strong>
              <small>{material.unit}</small>
            </div>

            <div className="dna-property-icon">
              <Activity size={27} />
            </div>
          </div>

          <div className={`dna-status status-${material.conductivity_status}`}>
            <span>●</span>
            {material.conductivity_status === 'numeric' &&
              'Recorded numerical value'}
            {material.conductivity_status === 'censored' &&
              'Censored value — below reporting threshold'}
            {material.conductivity_status === 'missing' &&
              'Conductivity data unavailable'}
            {material.conductivity_status === 'invalid' &&
              'Invalid conductivity record'}
          </div>

          <p className="dna-explanation">
            This value is taken from the OBELiX dataset. It is a recorded
            experimental dataset value, not a new AI prediction.
          </p>
        </div>
      </section>

      {/* CRYSTAL STRUCTURE */}
      <section className="dna-section">
        <div className="dna-section-heading">
          <Atom size={19} />
          <div>
            <h2>Crystal Structure</h2>
            <p>Crystallographic parameters available in the dataset</p>
          </div>
        </div>

        <div className="dna-crystal-layout">

        <div className="dna-crystal-visual glass-panel">
            <span className="dna-label">
                {structureLoading
                    ? 'LOADING CRYSTAL STRUCTURE...'
                    : crystalStructure
                    ? 'CIF-BASED ATOMIC STRUCTURE'
                    : 'LATTICE-PARAMETER UNIT CELL'}
            </span>

            {crystalStructure ? (
                <>
                    <AtomicCrystal3D structure={crystalStructure} />

                    <p className="dna-explanation">
                    CIF-based structure · {crystalStructure.number_of_atoms} atoms
                    · Atomic positions sourced from the extracted CIF file.
                    </p>
                </>
                ) : (
                <>
                    <CrystalLattice3D
                    a={material.a}
                    b={material.b}
                    c={material.c}
                    alpha={material.alpha}
                    beta={material.beta}
                    gamma={material.gamma}
                    />

                    <p className="dna-explanation">
                    Atomic structure unavailable in the current OBELiX CIF collection.
                    This visualization shows the unit-cell geometry only; atomic
                    positions are not displayed.
                    </p>
                </>
                )}
        </div>

        <div className="dna-crystal-info glass-panel">
            <span className="dna-label">SPACE GROUP</span>
            <strong className="dna-space-group">
              {material.space_group || 'Not available'}
            </strong>

            <div className="dna-crystal-info-divider" />

            <span className="dna-label">SPACE GROUP NUMBER</span>
            <strong>{material.space_group_number ?? 'Not available'}</strong>

            <p>
              Crystallographic symmetry information recorded for this
              material entry.
            </p>
          </div>
        </div>

        <div className="dna-lattice-grid">
          {latticeValues.map(item => (
            <div className="dna-lattice-card glass-panel" key={item.label}>
              <span>{item.label}</span>
              <strong>{formatValue(item.value, item.unit)}</strong>
              <small>
                {item.label === 'a' || item.label === 'b' || item.label === 'c'
                  ? 'Lattice length'
                  : 'Lattice angle'}
              </small>
            </div>
          ))}
        </div>
      </section>

      {/* COMPOSITION DETAILS */}
      <section className="dna-section">
        <div className="dna-section-heading">
          <Layers3 size={19} />
          <div>
            <h2>Composition Identity</h2>
            <p>Dataset-provided composition representations</p>
          </div>
        </div>

        <div className="dna-composition-card glass-panel">
          <span className="dna-label">REDUCED COMPOSITION</span>
          <strong>{material.composition || 'Not available'}</strong>

          <div className="dna-composition-divider" />

          <span className="dna-label">TRUE COMPOSITION</span>
          <strong>{material.true_composition || 'Not available'}</strong>

          <p>
            Both representations are preserved from the dataset. They are
            not treated as separate material records.
          </p>
        </div>
      </section>

    {/* EVIDENCE COMPLETENESS */}
    <section className="dna-section">
    <div className="dna-section-heading">
        <ShieldCheck size={19} />
        <div>
        <h2>Evidence Completeness</h2>
        <p>Availability of supporting dataset fields</p>
        </div>
    </div>

    <div className="dna-availability-card glass-panel">
        <div>
        <strong>{material.evidence_completeness}%</strong>
        <span>
            {material.available_evidence_fields} / {material.total_evidence_fields} evidence fields available
        </span>
        </div>

        <div className="dna-availability-track">
        <div
            className="dna-availability-fill"
            style={{
            width: `${material.evidence_completeness}%`
            }}
        />
        </div>

        <div className="evidence-field-list">
        {Object.entries(material.evidence_fields).map(([field, available]) => (
            <div className="evidence-field" key={field}>
            <span>{field.replaceAll('_', ' ')}</span>
            <strong>{available ? 'Available' : 'Missing'}</strong>
            </div>
        ))}
        </div>

        <p>
        This score measures dataset field availability only.
        It does not represent AI prediction confidence,
        material quality, stability or scientific risk.
        </p>
    </div>
    </section>


      {/* RESEARCH PROVENANCE */}
      <section className="dna-section">
        <div className="dna-section-heading">
          <Database size={19} />
          <div>
            <h2>Research Provenance</h2>
            <p>Source and traceability of this material record</p>
          </div>
        </div>

        <div className="dna-data-card glass-panel provenance-card">
          <span>Dataset</span>
          <strong>OBELiX</strong>

          <span>Record basis</span>
          <strong>{material.evidence_type || 'Not specified'}</strong>

          <span>Material ID</span>
          <strong>{material.id}</strong>

          <span>Research DOI</span>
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
