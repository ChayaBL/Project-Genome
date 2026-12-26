
import { useEffect, useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  Atom,
  FlaskConical,
  ArrowRight,
  Loader2,
} from 'lucide-react'

const API_URL = 'http://127.0.0.1:8000'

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
}

interface SearchResponse {
  target_conductivity: number
  unit: string
  total_dataset_records: number
  matched_count: number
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
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Load actual material families from FastAPI
  useEffect(() => {
    const loadFamilies = async () => {
      try {
        const response = await fetch(`${API_URL}/api/families`)

        if (!response.ok) {
          throw new Error('Could not load material families.')
        }

        const data = await response.json()
        setFamilies(data.families)


        const spaceGroupResponse = await fetch(`${API_URL}/api/space-groups`)

        if (!spaceGroupResponse.ok) {
        throw new Error('Could not load space groups.')
        }

        const spaceGroupData = await spaceGroupResponse.json()
        setSpaceGroups(spaceGroupData.space_groups)
      } catch {
        setError('Unable to connect to the backend. Check that FastAPI is running.')
      }
    }

    loadFamilies()
  }, [])

  // Search materials using the backend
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
      const response = await fetch(`${API_URL}/api/materials/search`, {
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
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Material search failed.')
      }

      const searchData: SearchResponse = data

      setResults(searchData.results)
      setMatchedCount(searchData.matched_count)
      setTotalRecords(searchData.total_dataset_records)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while searching.',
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
                <option value="Any space group">Any space group</option>

                {spaceGroups.map((item) => (
                <option key={item} value={item}>
                    {item}
                </option>
                ))}
            </select>
         </div>

          <div className="form-field">
            <label>Measurement condition</label>
            <input
              type="text"
              value="Room temperature"
              disabled
            />
            <small>Based on the OBELiX dataset.</small>
          </div>
        </div>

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
              <span className="section-eyebrow">DISCOVERY RESULTS</span>
              <h2>{matchedCount} Matching Materials</h2>
              <p>
                Showing {results.length} of {matchedCount} matching
                records from {totalRecords} OBELiX entries.
              </p>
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
                      <strong>{material.space_group || 'N/A'}</strong>
                    </div>
                    <div>
                      <span>Material ID</span>
                      <strong>{material.id}</strong>
                    </div>
                  </div>

                  {material.doi && (
                    <a
                      href={`https://doi.org/${material.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="material-doi"
                    >
                      View research paper <ArrowRight size={14} />
                    </a>
                  )}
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
