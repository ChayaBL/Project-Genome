
import { useEffect, useState } from 'react'
import {
  ShieldAlert,
  Activity,
  Database,
  FileText,
  AlertCircle,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'

const API_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:8000'
  : ''

interface Material {
  id: string
  composition: string | null
  conductivity: number | null
  conductivity_status: string
  family: string | null
  space_group: string | null
  doi: string | null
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

interface EvidenceStats {
  total_records: number
  average_evidence_completeness: number
  complete_records: number
  incomplete_records: number
  field_coverage: Record<string, number>
}

function FailureAnalysis() {
  const [materials, setMaterials] = useState<Material[]>([])
  const [stats, setStats] = useState<EvidenceStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsResponse, materialsResponse] = await Promise.all([
          fetch(`${API_URL}/api/evidence/stats`),
          fetch(`${API_URL}/api/materials?skip=0&limit=100`),
        ])

        if (!statsResponse.ok || !materialsResponse.ok) {
          throw new Error('Unable to load material evidence.')
        }

        const statsData: EvidenceStats = await statsResponse.json()
        const materialsData = await materialsResponse.json()

        setStats(statsData)
        setMaterials(materialsData.materials)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const getEvidenceLabel = (score: number) => {
    if (score === 100) return 'All six fields present'
    if (score >= 67) return 'Most fields present'
    return 'Several fields missing'
  }

  if (loading) {
    return (
      <div className="dna-state">
        <Loader2 size={28} className="spin-icon" />
        <p>Analysing material evidence...</p>
      </div>
    )
  }

  return (
    <div className="failure-page">
      <div className="page-intro">
        <span className="section-eyebrow">
          MATERIAL INTELLIGENCE / EVIDENCE ANALYSIS
        </span>
        <h1>Evidence-Based Risk Analysis</h1>
        <p>
          Identify missing scientific evidence across solid-state
          electrolyte records.
        </p>
      </div>

      {error && (
        <div className="dataset-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="failure-notice">
        <ShieldAlert size={22} />
        <div>
          <strong>Evidence gaps are not predicted material failures</strong>
          <p>
            This analysis measures dataset completeness. It does not
            predict electrochemical failure, degradation or stability.
          </p>
        </div>
      </div>

      <section className="failure-stats-grid">
        <article className="failure-stat-card">
          <Database size={21} />
          <span>Records analysed</span>
          <strong>{stats?.total_records ?? 0}</strong>
          <small>All OBELiX records</small>
        </article>

        <article className="failure-stat-card">
          <Activity size={21} />
          <span>Average evidence completeness</span>
          <strong>
            {stats?.average_evidence_completeness ?? 0}%
          </strong>
          <small>Across all OBELiX records</small>
        </article>

        <article className="failure-stat-card">
          <CheckCircle2 size={21} />
          <span>Complete records</span>
          <strong>{stats?.complete_records ?? 0}</strong>
          <small>All six evidence fields available</small>
        </article>

        <article className="failure-stat-card">
          <AlertTriangle size={21} />
          <span>Incomplete records</span>
          <strong>{stats?.incomplete_records ?? 0}</strong>
          <small>At least one evidence gap</small>
        </article>
      </section>

      <section className="failure-records-section">
        <div className="failure-heading">
          <div>
            <span className="section-eyebrow">RECORD INSPECTION</span>
            <h2>Material evidence assessment</h2>
            <p>Inspect the available evidence for each record.</p>
          </div>
        </div>

        <div className="failure-table-scroll">
          <table className="failure-table">
            <thead>
              <tr>
                <th>Material</th>
                <th>Family</th>
                <th>Conductivity</th>
                <th>Space group</th>
                <th>Research DOI</th>
                <th>Evidence</th>
              </tr>
            </thead>

            <tbody>
              {materials.map(material => (
                <tr key={material.id}>
                  <td>
                    <strong>{material.id}</strong>
                    <small>
                      {material.composition || 'Unknown composition'}
                    </small>
                  </td>
                  <td>{material.family || 'Not specified'}</td>
                  <td>
                    {material.conductivity_status === 'numeric'
                      ? material.conductivity?.toExponential(2)
                      : material.conductivity_status}
                  </td>
                  <td>{material.space_group || 'Missing'}</td>
                  <td>{material.doi ? 'Available' : 'Missing'}</td>
                  <td>
                    <div className="failure-score">
                        <strong>
                            {material.evidence_completeness}%
                        </strong>
                        <span>
                            {getEvidenceLabel(material.evidence_completeness)}
                        </span>
                        <small>
                            {material.available_evidence_fields}/
                            {material.total_evidence_fields} fields available
                        </small>
                    </div>
                    <div className="failure-progress">
                      <div
                        style={{
                          width: `${material.evidence_completeness}%`,
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {materials.length === 0 && (
            <p className="failure-empty">No material records available.</p>
          )}
        </div>
      </section>

      <div className="failure-method-note">
        <FileText size={19} />
        <p>
          Evidence completeness is calculated using six dataset fields:
          conductivity, composition, space group, space-group number,
          lattice parameters and research DOI. Summary statistics cover
          all {stats?.total_records ?? 0} OBELiX records. The inspection
          table displays the first {materials.length} records.
        </p>
      </div>
    </div>
  )
}

export default FailureAnalysis
