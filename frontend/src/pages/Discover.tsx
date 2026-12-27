
import { useEffect, useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  Atom,
  FlaskConical,
  ArrowRight,
  Loader2,
  TrendingUp,
  Info,
  Database,
} from 'lucide-react'

const API_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:8000'
  : ''

interface Material {
  id: string
  composition: string
  conductivity: number | null
  conductivity_status: string
  unit: string
  family: string | null
  space_group: string | null
  doi: string | null
  evidence_type: string
  target_ratio: number
  percentage_above_target: number
}

interface SearchResponse {
  target_conductivity: number
  unit: string
  total_dataset_records: number
  matched_count: number
  censored_excluded_count: number
  missing_excluded_count: number
  ranking_method: string
  results: Material[]
}

interface DiscoverProps {
  onSelectMaterial: (materialId: string) => void
}

function Discover({ onSelectMaterial }: DiscoverProps) {
  const [conductivity, setConductivity] = useState('1e-4')
  const [family, setFamily] = useState('Any family')
  const [families, setFamilies] = useState<string[]>([])
  const [spaceGroup, setSpaceGroup] = useState('Any space group')
  const [spaceGroups, setSpaceGroups] = useState<string[]>([])

  const [results, setResults] = useState<Material[]>([])
  const [matchedCount, setMatchedCount] = useState<number | null>(null)
  const [totalRecords, setTotalRecords] = useState(0)
  const [targetUsed, setTargetUsed] = useState(0)
  const [rankingMethod, setRankingMethod] = useState('')
  const [censoredCount, setCensoredCount] = useState(0)
  const [missingCount, setMissingCount] = useState(0)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const response = await fetch(`${API_URL}/api/families`)

        if (!response.ok) {
          throw new Error('Could not load material families.')
        }

        const data = await response.json()
        setFamilies(data.families)

        const spaceGroupResponse = await fetch(
          `${API_URL}/api/space-groups`
        )

        if (!spaceGroupResponse.ok) {
          throw new Error('Could not load space groups.')
        }

        const spaceGroupData = await spaceGroupResponse.json()
        setSpaceGroups(spaceGroupData.space_groups)
      } catch {
        setError(
          'Unable to connect to the backend. Check that FastAPI is running.'
        )
      }
    }

    loadFilters()
  }, [])

  const handleSearch = async () => {
    const target = Number(conductivity)

    if (!Number.isFinite(target) || target <= 0) {
      setError('Please enter a valid positive conductivity value.')
      return
    }

    setLoading(true)
    setError('')
    setResults([])
    setMatchedCount(null)

    try {
      const response = await fetch(
        `${API_URL}/api/materials/search`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            target_conductivity: target,
            family,
            space_group: spaceGroup,
            limit: 20,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Material search failed.')
      }

      const searchData: SearchResponse = data

      setResults(searchData.results)
      setMatchedCount(searchData.matched_count)
      setTotalRecords(searchData.total_dataset_records)
      setTargetUsed(searchData.target_conductivity)
      setRankingMethod(searchData.ranking_method)
      setCensoredCount(searchData.censored_excluded_count)
      setMissingCount(searchData.missing_excluded_count)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while searching.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="discover-page">
      <div className="page-intro">
        <span className="section-eyebrow">MATERIAL EXPLORATION</span>
        <h1>Discover Materials</h1>
        <p>
          Define your target properties and explore solid-state
          electrolyte candidates from scientific datasets.
        </p>
      </div>

      <section className="discovery-panel">
        <div className="panel-heading">
          <div className="panel-icon">
            <SlidersHorizontal size={21} />
          </div>
          <div>
            <h2>Discovery Parameters</h2>
            <p>Configure your material requirements</p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="conductivity">
              Minimum ionic conductivity
            </label>
            <input
              id="conductivity"
              type="text"
              value={conductivity}
              onChange={(e) => setConductivity(e.target.value)}
              placeholder="e.g. 1e-4"
            />
            <small>Unit: S cm⁻¹</small>
          </div>

          <div className="form-field">
            <label htmlFor="family">Material family</label>
            <select
              id="family"
              value={family}
              onChange={(e) => setFamily(e.target.value)}
            >
              <option value="Any family">Any family</option>
              {families.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="spaceGroup">Crystal space group</label>
            <select
              id="spaceGroup"
              value={spaceGroup}
              onChange={(e) => setSpaceGroup(e.target.value)}
            >
              <option value="Any space group">
                Any space group
              </option>
              {spaceGroups.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Dataset source</label>
            <input
                type="text"
                value="OBELiX"
                disabled
            />
            <small>Solid-state electrolyte records.</small>
            </div>

            </div> {/* closes form-grid */}

            <div className="discovery-note">
          <Atom size={17} />
          <span>
            Candidates are ranked by recorded experimental
            conductivity in descending order.
          </span>
        </div>

        <button
          className="primary-button"
          onClick={handleSearch}
          disabled={loading}
        >
          {loading ? (
            <Loader2 size={18} />
          ) : (
            <Search size={18} />
          )}
          {loading ? 'Searching...' : 'Find Materials'}
          {!loading && <ArrowRight size={17} />}
        </button>
      </section>

      {error && (
        <div className="discovery-error">
          {error}
        </div>
      )}

      {matchedCount !== null && (
        <section className="search-results">
          <div className="results-heading">
            <div>
              <span className="section-eyebrow">
                DISCOVERY RESULTS
              </span>
              <h2>{matchedCount} Matching Records</h2>
              <p>
                Showing {results.length} of {matchedCount} matching
                records from {totalRecords} OBELiX entries.
              </p>
            </div>
          </div>

          <div className="ranking-explanation">
            <div className="ranking-explanation-heading">
              <div className="ranking-icon">
                <TrendingUp size={20} />
              </div>
              <div>
                <h3>Explainable Ranking</h3>
                <p>Understand why these candidates appear in this order.</p>
              </div>
            </div>

            <div className="ranking-method-row">
              <span>Ranking method</span>
              <strong>{rankingMethod}</strong>
            </div>

            <div className="ranking-method-row">
              <span>Your minimum target</span>
              <strong>{targetUsed.toExponential(3)} S cm⁻¹</strong>
            </div>

            <div className="ranking-method-row">
              <span>Records excluded (censored)</span>
              <strong>{censoredCount}</strong>
            </div>

            <div className="ranking-method-row">
              <span>Records excluded (missing)</span>
              <strong>{missingCount}</strong>
            </div>

            <div className="ranking-disclaimer">
              <Info size={16} />
              <span>
                Ranking uses recorded dataset values. The target
                ratio is a mathematical comparison, not an AI
                prediction or a measure of material stability.
              </span>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="results-placeholder">
              <div className="empty-icon">
                <FlaskConical size={30} />
              </div>
              <h2>No matching materials found</h2>
              <p>
                Try lowering your minimum conductivity or selecting
                another material family.
              </p>
            </div>
          ) : (
            <div className="material-results-grid">
              {results.map((material, index) => (
                <article
                  className="material-result-card"
                  key={material.id}
                  onClick={() => onSelectMaterial(material.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelectMaterial(material.id)
                    }
                  }}
                >
                  <div className="material-card-top">
                    <span className="material-rank">
                      #{index + 1}
                    </span>
                    <span className="evidence-tag">
                      {material.evidence_type}
                    </span>
                  </div>

                  <h3>{material.composition}</h3>

                  <p className="material-family">
                    {material.family || 'Family not specified'}
                  </p>

                  <div className="conductivity-value">
                    {material.conductivity?.toExponential(3)}
                    <small> S cm⁻¹</small>
                  </div>

                  <div className="material-card-details">
                    <div>
                      <span>Space group</span>
                      <strong>{material.space_group?.trim() || 'N/A'}</strong>
                    </div>
                    <div>
                      <span>Material ID</span>
                      <strong>{material.id}</strong>
                    </div>
                  </div>

                  <div className="material-ranking-details">
                    <div className="material-ranking-title">
                      <TrendingUp size={16} />
                      <strong>Why this material ranks here</strong>
                    </div>

                    <div className="ranking-metric-grid">
                      <div>
                        <span>Target exceeded</span>
                        <strong>
                          {material.target_ratio.toLocaleString(
                            undefined,
                            { maximumFractionDigits: 2 }
                          )}×
                        </strong>
                      </div>

                      <div>
                        <span>Above target</span>
                        <strong>
                          {material.percentage_above_target.toLocaleString(
                            undefined,
                            { maximumFractionDigits: 2 }
                          )}%
                        </strong>
                      </div>
                    </div>
                  </div>

                  {material.doi && (
                    <a
                      href={`https://doi.org/${material.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="material-doi"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View research paper <ArrowRight size={14} />
                    </a>
                  )}

                  <div className="material-card-footer">
                    <Database size={14} />
                    <span>OBELiX dataset record</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default Discover
