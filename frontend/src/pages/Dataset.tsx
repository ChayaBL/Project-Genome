
import { useEffect, useState } from 'react'
import {
  Database,
  Search,
  FileText,
  Layers,
  Activity,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

const API_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:8000'
  : ''
const PAGE_SIZE = 20

interface Material {
  id: string
  composition: string | null
  conductivity: number | null
  conductivity_raw: string | number | null
  conductivity_status: string
  unit: string
  family: string | null
  space_group: string | null
  doi: string | null
}

interface DatasetStats {
  total_records: number
  total_families: number
  conductivity_status: {
    numeric: number
    censored: number
    missing: number
    invalid: number
  }
  family_distribution: {
    family: string
    count: number
  }[]
  records_with_doi: number
  records_with_space_group: number
  dataset_name: string
}

interface MaterialsResponse {
  dataset_total_records: number
  total_records: number
  returned_records: number
  materials: Material[]
}

interface FamiliesResponse {
  families: string[]
}

const chartColors = ['#13d6d0', '#f5c66b', '#8c9bad', '#ef7777']

function Dataset() {
  const [stats, setStats] = useState<DatasetStats | null>(null)
  const [materials, setMaterials] = useState<Material[]>([])
  const [families, setFamilies] = useState<string[]>([])

  const [search, setSearch] = useState('')
  const [family, setFamily] = useState('Any family')
  const [status, setStatus] = useState('all')

  const [page, setPage] = useState(0)
  const [totalFiltered, setTotalFiltered] = useState(0)

  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingMaterials, setLoadingMaterials] = useState(true)
  const [error, setError] = useState('')

  // Load dataset statistics and available families.
  useEffect(() => {
    const loadOverview = async () => {
      try {
        setLoadingStats(true)

        const [statsResponse, familiesResponse] = await Promise.all([
          fetch(`${API_URL}/api/dataset/stats`),
          fetch(`${API_URL}/api/families`),
        ])

        if (!statsResponse.ok || !familiesResponse.ok) {
          throw new Error('Unable to load dataset overview.')
        }

        const statsData: DatasetStats = await statsResponse.json()
        const familyData: FamiliesResponse = await familiesResponse.json()

        setStats(statsData)
        setFamilies(familyData.families)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load dataset information.',
        )
      } finally {
        setLoadingStats(false)
      }
    }

    loadOverview()
  }, [])

  // Load records whenever search, filters or page changes.
  useEffect(() => {
    const loadMaterials = async () => {
      try {
        setLoadingMaterials(true)
        setError('')

        const params = new URLSearchParams({
          skip: String(page * PAGE_SIZE),
          limit: String(PAGE_SIZE),
          q: search,
          family,
          conductivity_status: status,
        })

        const response = await fetch(
          `${API_URL}/api/materials?${params.toString()}`,
        )

        if (!response.ok) {
          throw new Error('Unable to load material records.')
        }

        const data: MaterialsResponse = await response.json()

        setMaterials(data.materials)
        setTotalFiltered(data.total_records)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load material records.',
        )
      } finally {
        setLoadingMaterials(false)
      }
    }

    loadMaterials()
  }, [page, search, family, status])

  const totalPages = Math.ceil(totalFiltered / PAGE_SIZE)

  const statusChartData = stats
    ? [
        { name: 'Numeric', value: stats.conductivity_status.numeric },
        { name: 'Censored', value: stats.conductivity_status.censored },
        { name: 'Missing', value: stats.conductivity_status.missing },
        { name: 'Invalid', value: stats.conductivity_status.invalid },
      ].filter((item) => item.value > 0)
    : []

  const familyChartData = stats
    ? [...stats.family_distribution]
        .sort((a, b) => b.count - a.count)
        .slice(0, 10)
        .map((item) => ({
          name: item.family,
          records: item.count,
        }))
    : []

  const formatConductivity = (material: Material) => {
    if (material.conductivity_status === 'numeric') {
      return `${material.conductivity?.toExponential(3)}`
    }

    if (material.conductivity_status === 'censored') {
      return `Below threshold (${material.conductivity_raw})`
    }

    if (material.conductivity_status === 'missing') {
      return 'Not reported'
    }

    return 'Invalid record'
  }

  const statusLabel = (value: string) => {
    const labels: Record<string, string> = {
      numeric: 'Numeric',
      censored: 'Censored',
      missing: 'Missing',
      invalid: 'Invalid',
    }

    return labels[value] || value
  }

  const resetFilters = () => {
    setSearch('')
    setFamily('Any family')
    setStatus('all')
    setPage(0)
  }

  return (
    <div className="dataset-page">
      <div className="page-intro">
        <span className="section-eyebrow">SCIENTIFIC DATA INTELLIGENCE</span>
        <h1>Dataset Explorer</h1>
        <p>
          Explore, inspect and evaluate material records from the
          OBELiX scientific dataset.
        </p>
      </div>

      {error && (
        <div className="dataset-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* DATASET OVERVIEW */}
      <section className="dataset-stats-grid">
        <article className="dataset-stat-card">
          <div className="dataset-stat-icon cyan">
            <Database size={21} />
          </div>
          <span>Total material records</span>
          <strong>
            {loadingStats ? '...' : stats?.total_records ?? '—'}
          </strong>
          <small>OBELiX dataset</small>
        </article>

        <article className="dataset-stat-card">
          <div className="dataset-stat-icon violet">
            <Layers size={21} />
          </div>
          <span>Material families</span>
          <strong>
            {loadingStats ? '...' : stats?.total_families ?? '—'}
          </strong>
          <small>Distinct family labels</small>
        </article>

        <article className="dataset-stat-card">
          <div className="dataset-stat-icon green">
            <Activity size={21} />
          </div>
          <span>Numeric conductivity</span>
          <strong>
            {loadingStats
              ? '...'
              : stats?.conductivity_status.numeric ?? '—'}
          </strong>
          <small>Numerical records</small>
        </article>

        <article className="dataset-stat-card">
          <div className="dataset-stat-icon amber">
            <AlertCircle size={21} />
          </div>
          <span>Censored values</span>
          <strong>
            {loadingStats
              ? '...'
              : stats?.conductivity_status.censored ?? '—'}
          </strong>
          <small>Below reporting threshold</small>
        </article>
      </section>

      {/* DATA QUALITY */}
      <section className="dataset-analytics">
        <div className="dataset-section-heading">
          <div>
            <span className="section-eyebrow">DATASET ANALYTICS</span>
            <h2>Data coverage and distribution</h2>
          </div>
        </div>

        <div className="dataset-chart-grid">
          <article className="dataset-chart-card">
            <div className="dataset-chart-heading">
              <h3>Conductivity data quality</h3>
              <span>599 records</span>
            </div>

            {loadingStats ? (
              <div className="dataset-chart-loading">
                <Loader2 className="dataset-spinner" />
                Loading statistics...
              </div>
            ) : (
              <>
                <div className="dataset-pie-layout">
                  <div className="dataset-pie">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={82}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {statusChartData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={chartColors[index]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: '#10243a',
                            border: '1px solid rgba(145,166,189,0.2)',
                            borderRadius: '10px',
                            color: '#eaf2ff',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="dataset-chart-legend">
                    {statusChartData.map((item, index) => (
                      <div className="dataset-legend-item" key={item.name}>
                        <span
                          className="dataset-legend-dot"
                          style={{ background: chartColors[index] }}
                        />
                        <span>{item.name}</span>
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="dataset-chart-note">
                  Censored values are kept separate from numerical
                  measurements.
                </p>
              </>
            )}
          </article>

          <article className="dataset-chart-card">
            <div className="dataset-chart-heading">
              <h3>Top material families</h3>
              <span>Top 10 by record count</span>
            </div>

            {loadingStats ? (
              <div className="dataset-chart-loading">
                <Loader2 className="dataset-spinner" />
                Loading families...
              </div>
            ) : (
              <div className="dataset-bar-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={familyChartData}
                    layout="vertical"
                    margin={{ top: 4, right: 18, left: 12, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="rgba(145,166,189,0.12)"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: '#91a6bd', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={105}
                      tick={{ fill: '#91a6bd', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#10243a',
                        border: '1px solid rgba(145,166,189,0.2)',
                        borderRadius: '10px',
                        color: '#eaf2ff',
                      }}
                    />
                    <Bar
                      dataKey="records"
                      fill="#13d6d0"
                      radius={[0, 5, 5, 0]}
                      barSize={13}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <p className="dataset-chart-note">
              Family distribution is based on records with a family label.
            </p>
          </article>
        </div>
      </section>

      {/* DATASET RECORDS */}
      <section className="dataset-records-section">
        <div className="dataset-section-heading">
          <div>
            <span className="section-eyebrow">DATASET CATALOGUE</span>
            <h2>Explore material records</h2>
            <p>
              Search and filter the original material records.
            </p>
          </div>

          <button
            className="dataset-reset-button"
            onClick={resetFilters}
          >
            <RefreshCw size={15} />
            Reset filters
          </button>
        </div>

        <div className="dataset-filter-panel">
          <div className="dataset-search-field">
            <Search size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(0)
              }}
              placeholder="Search composition, ID, DOI or space group..."
            />
          </div>

          <div className="dataset-filter-controls">
            <select
              value={family}
              onChange={(e) => {
                setFamily(e.target.value)
                setPage(0)
              }}
            >
              <option value="Any family">All families</option>
              {families.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value)
                setPage(0)
              }}
            >
              <option value="all">All data statuses</option>
              <option value="numeric">Numeric</option>
              <option value="censored">Censored</option>
              <option value="missing">Missing</option>
              <option value="invalid">Invalid</option>
            </select>
          </div>
        </div>

        <div className="dataset-table-header">
          <div>
            <FileText size={17} />
            <span>Material records</span>
          </div>
          <span>
            {loadingMaterials
              ? 'Loading...'
              : `${totalFiltered} matching records`}
          </span>
        </div>

        <div className="dataset-table-scroll">
          <table className="dataset-table">
            <thead>
              <tr>
                <th>Material ID</th>
                <th>Composition</th>
                <th>Family</th>
                <th>Conductivity (S cm⁻¹)</th>
                <th>Data status</th>
                <th>Space group</th>
                <th>Research source</th>
              </tr>
            </thead>

            <tbody>
              {loadingMaterials ? (
                <tr>
                  <td colSpan={7} className="dataset-table-message">
                    <Loader2 className="dataset-spinner" />
                    Loading material records...
                  </td>
                </tr>
              ) : materials.length === 0 ? (
                <tr>
                  <td colSpan={7} className="dataset-table-message">
                    No matching records found. Try changing your filters.
                  </td>
                </tr>
              ) : (
                materials.map((material) => (
                  <tr key={material.id}>
                    <td className="dataset-id">{material.id}</td>
                    <td className="dataset-composition">
                      {material.composition || 'Not available'}
                    </td>
                    <td>{material.family || 'Not specified'}</td>
                    <td className="dataset-conductivity">
                      {formatConductivity(material)}
                    </td>
                    <td>
                      <span
                        className={`dataset-status-pill ${material.conductivity_status}`}
                      >
                        {statusLabel(material.conductivity_status)}
                      </span>
                    </td>
                    <td>{material.space_group || '—'}</td>
                    <td>
                      {material.doi ? (
                        <a
                          className="dataset-doi-link"
                          href={`https://doi.org/${encodeURIComponent(material.doi)}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open research paper for ${material.id}`}
                        >
                          DOI <ExternalLink size={13} />
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="dataset-pagination">
          <span>
            {totalFiltered === 0
              ? 'No records'
              : `Showing ${page * PAGE_SIZE + 1}–${Math.min(
                  (page + 1) * PAGE_SIZE,
                  totalFiltered,
                )} of ${totalFiltered}`}
          </span>

          <div>
            <button
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0 || loadingMaterials}
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span>
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </span>

            <button
              onClick={() =>
                setPage((current) =>
                  Math.min(totalPages - 1, current + 1),
                )
              }
              disabled={
                page >= totalPages - 1 ||
                totalPages === 0 ||
                loadingMaterials
              }
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* DATASET PROVENANCE */}
      {stats && (
        <section className="dataset-provenance">
          <div className="dataset-provenance-icon">
            <Database size={20} />
          </div>
          <div>
            <h3>Dataset provenance and coverage</h3>
            <p>
              {stats.dataset_name} · {stats.total_records} material
              records · {stats.records_with_doi} records with DOI ·{' '}
              {stats.records_with_space_group} records with space-group
              information.
            </p>
            <small>
              Conductivity values retain their original data status.
              Censored values are not interpreted as exact numerical
              measurements.
            </small>
          </div>
        </section>
      )}
    </div>
  )
}

export default Dataset
