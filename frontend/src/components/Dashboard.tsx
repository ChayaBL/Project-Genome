
import { useEffect, useState } from 'react'

import {
  ArrowUpRight,
  Atom,
  Database,
  FlaskConical,
  Microscope,
  Sparkles,
  Activity,
} from 'lucide-react'
const API_BASE = import.meta.env.DEV
  ? 'http://localhost:8000'
  : ''

interface DatasetStats {
  total_records: number
  total_families: number
  conductivity_status: {
    numeric: number
    censored: number
    missing: number
    invalid: number
  }
  records_with_doi: number
  records_with_space_group: number
}

interface EvidenceStats {
  total_records: number
  average_evidence_completeness: number
  complete_records: number
  incomplete_records: number
  field_coverage: {
    conductivity: number
    composition: number
    space_group: number
    space_group_number: number
    lattice_parameters: number
    research_doi: number
  }
}

interface HealthStatus {
  status: string
  dataset: string
  total_records: number
}

function Dashboard({
  onStartDiscovery,
}: {
  onStartDiscovery: () => void
}) {
  const [datasetStats, setDatasetStats] = useState<DatasetStats | null>(null)
  const [evidenceStats, setEvidenceStats] = useState<EvidenceStats | null>(null)
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError(false)

        const [datasetResponse, evidenceResponse, healthResponse] =
          await Promise.all([
            fetch(`${API_BASE}/api/dataset/stats`),
            fetch(`${API_BASE}/api/evidence/stats`),
            fetch(`${API_BASE}/api/health`),
          ])

        if (
          !datasetResponse.ok ||
          !evidenceResponse.ok ||
          !healthResponse.ok
        ) {
          throw new Error('Failed to load dashboard data')
        }

        const [datasetData, evidenceData, healthData] =
          await Promise.all([
            datasetResponse.json(),
            evidenceResponse.json(),
            healthResponse.json(),
          ])

        setDatasetStats(datasetData)
        setEvidenceStats(evidenceData)
        setHealth(healthData)
      } catch (err) {
        console.error('Dashboard loading error:', err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const formatPercentage = (value: number) => {
    const percentage = value <= 1 ? value * 100 : value
    return `${percentage.toFixed(1)}%`
  }

  const numericRecords =
    datasetStats?.conductivity_status?.numeric ?? 0

  return (
    <div className="dashboard">

      <section className="hero-section">
        <div className="hero-content">

          <span className="eyebrow">
            <Atom size={15} />
            MATERIAL INTELLIGENCE PLATFORM
          </span>

          <h1>
            Discover the next generation of
            <span> battery materials.</span>
          </h1>

          <p>
            Explore solid-state electrolyte materials through
            experimental data, intelligent screening and
            transparent scientific evidence.
          </p>

          <div className="hero-actions">
            <button
              className="primary-button"
              onClick={onStartDiscovery}
            >
              Start Material Discovery
              <ArrowUpRight size={18} />
            </button>

            <span className="hero-note">
              <Activity size={14} />
              Evidence-driven exploration
            </span>
          </div>

          <div className="hero-highlights">
            <div>
              <Sparkles size={16} />
              <span>Material screening</span>
            </div>
            <div>
              <Microscope size={16} />
              <span>Scientific evidence</span>
            </div>
            <div>
              <Database size={16} />
              <span>Research-backed data</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-glow" />

          <div className="atom-orbit orbit-one" />
          <div className="atom-orbit orbit-two" />

          <div className="atom-core">
            <Atom size={58} />
          </div>

          <span className="orbit-label">MATERIAL DNA</span>

          <div className="floating-label label-top">
            <span className="status-dot" />
            STRUCTURE ANALYSIS
          </div>

          <div className="floating-label label-bottom">
            <FlaskConical size={15} />
            MATERIAL DISCOVERY
          </div>
        </div>
      </section>

      <div className="overview-section-heading">
        <div>
          <span className="section-kicker">PLATFORM OVERVIEW</span>
          <h2>Research at a glance</h2>
          <p>A snapshot of the material research dataset.</p>
        </div>

        <span className="dataset-status">
          <span className="status-dot" />
          {loading
            ? 'LOADING DATA'
            : error
              ? 'CONNECTION ERROR'
              : health?.status?.toLowerCase() === 'healthy'
                ? 'DATASET CONNECTED'
                : 'DATASET STATUS UNKNOWN'}
        </span>
      </div>

      {error && (
        <p className="dashboard-error">
          Unable to load live dataset statistics. Check that the backend is running.
        </p>
      )}

      <section className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon">
            <Database size={21} />
          </div>
          <span>Dataset records</span>
          <h2>
            {loading ? '—' : datasetStats?.total_records ?? '—'}
          </h2>
          <small>OBELiX dataset</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Atom size={21} />
          </div>
          <span>Material families</span>
          <h2>
            {loading ? '—' : datasetStats?.total_families ?? '—'}
          </h2>
          <small>Distinct material families</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FlaskConical size={21} />
          </div>
          <span>Numeric conductivity</span>
          <h2>
            {loading ? '—' : numericRecords}
          </h2>
          <small>Records with numeric values</small>
        </div>

      </section>

      <div className="overview-section-heading">
        <div>
          <span className="section-kicker">DATA QUALITY</span>
          <h2>Evidence at a glance</h2>
          <p>Understand the coverage of the available research data.</p>
        </div>
      </div>

      <section className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon">
            <Microscope size={21} />
          </div>
          <span>Average evidence completeness</span>
          <h2>
            {loading
              ? '—'
              : evidenceStats
                ? formatPercentage(evidenceStats.average_evidence_completeness)
                : '—'}
          </h2>
          <small>Across dataset records</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Database size={21} />
          </div>
          <span>Records with DOI</span>
          <h2>
            {loading ? '—' : datasetStats?.records_with_doi ?? '—'}
          </h2>
          <small>Research references available</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Atom size={21} />
          </div>
          <span>Complete evidence records</span>
          <h2>
            {loading ? '—' : evidenceStats?.complete_records ?? '—'}
          </h2>
          <small>Based on evidence fields</small>
        </div>

      </section>


        <section className="coverage-section">
        <div className="coverage-heading">
            <div>
            <span className="section-kicker">RESEARCH DATA</span>
            <h2>Evidence coverage</h2>
            <p>Availability of scientific information across the dataset.</p>
            </div>

            <span className="coverage-total">
            {datasetStats?.total_records ?? 0} records
            </span>
        </div>

        <div className="coverage-card">
            {(
            [
                ['Composition', 'composition'],
                ['Crystal structure', 'space_group'],
                ['Lattice parameters', 'lattice_parameters'],
                ['Research DOI', 'research_doi'],
                ['Ionic conductivity', 'conductivity'],
            ] as const
            ).map(([label, key]) => {
            const count = evidenceStats?.field_coverage?.[key] ?? 0
            const total = evidenceStats?.total_records ?? 0
            const percentage =
                total > 0 ? (count / total) * 100 : 0

            return (
                <div className="coverage-item" key={key}>
                <div className="coverage-label">
                    <span>{label}</span>
                    <span>
                    {loading ? '—' : `${count}/${total}`}
                    </span>
                </div>

                <div className="coverage-track">
                    <div
                    className="coverage-fill"
                    style={{ width: `${percentage}%` }}
                    />
                </div>

                <small>
                    {loading ? 'Loading...' : `${percentage.toFixed(1)}% coverage`}
                </small>
                </div>
            )
            })}
        </div>
        </section>


    </div>
  )
}

export default Dashboard
