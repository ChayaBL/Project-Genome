
import { useEffect, useState } from 'react'
import {
  Search,
  Database,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from 'lucide-react'

const API_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:8000'
  : ''
const PAGE_SIZE = 20

interface Material {
  id: string
  composition: string | null
  conductivity: number | null
  conductivity_status: string
  family: string | null
  space_group: string | null
  doi: string | null
}

interface MaterialsResponse {
  total_records: number
  dataset_total_records: number
  returned_records: number
  materials: Material[]
}

function Materials({
  onSelectMaterial,
  initialSearch,
}: {
  onSelectMaterial: (id: string) => void
  initialSearch: string
}) {
  const [materials, setMaterials] = useState<Material[]>([])
  const [families, setFamilies] = useState<string[]>([])
  const [search, setSearch] = useState(initialSearch)
  const [family, setFamily] = useState('Any family')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
    useEffect(() => {
    setSearch(initialSearch)
    setPage(0)
    }, [initialSearch])

  useEffect(() => {
    fetch(`${API_URL}/api/families`)
      .then(response => {
        if (!response.ok) throw new Error('Could not load families')
        return response.json()
      })
      .then(data => setFamilies(data.families || []))
      .catch(() => setError('Unable to load material families.'))
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    const loadMaterials = async () => {
      setLoading(true)
      setError('')

      try {
        const params = new URLSearchParams({
          skip: String(page * PAGE_SIZE),
          limit: String(PAGE_SIZE),
          q: search,
          family,
          conductivity_status: status,
        })

        const response = await fetch(
          `${API_URL}/api/materials?${params}`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Unable to load material records.')
        }

        const data: MaterialsResponse = await response.json()

        setMaterials(data.materials || [])
        setTotal(data.total_records || 0)
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong.'
        )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadMaterials()

    return () => controller.abort()
  }, [page, search, family, status])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="materials-page">
      <div className="page-intro">
        <span className="section-eyebrow">
          MATERIAL INTELLIGENCE / DATABASE EXPLORER
        </span>
        <h1>Materials Explorer</h1>
        <p>
          Explore experimental solid-state electrolyte records
          from the OBELiX scientific dataset.
        </p>
      </div>

      <section className="materials-summary">
        <Database size={22} />
        <div>
          <strong>{total}</strong>
          <span>Matching material records</span>
        </div>
        <small>OBELiX · 599 total records</small>
      </section>

      <section className="materials-controls">
        <div className="materials-search">
          <Search size={19} />
          <input
            value={search}
            onChange={event => {
              setSearch(event.target.value)
              setPage(0)
            }}
            placeholder="Search ID, composition, DOI or space group..."
          />
        </div>

        <select
          value={family}
          onChange={event => {
            setFamily(event.target.value)
            setPage(0)
          }}
        >
          <option value="Any family">All material families</option>
          {families.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select
          value={status}
          onChange={event => {
            setStatus(event.target.value)
            setPage(0)
          }}
        >
          <option value="all">All conductivity statuses</option>
          <option value="numeric">Numeric</option>
          <option value="censored">Censored</option>
          <option value="missing">Missing</option>
          <option value="invalid">Invalid</option>
        </select>
      </section>

      {error && (
        <div className="dataset-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <section className="materials-results">
        <div className="materials-results-heading">
          <div>
            <span className="section-eyebrow">OBELiX DATABASE</span>
            <h2>Material records</h2>
          </div>
          <span>
            {total > 0
              ? `${page * PAGE_SIZE + 1}–${page * PAGE_SIZE + materials.length} of ${total}`
              : '0 records'}
          </span>
        </div>

        {loading ? (
          <div className="dna-state">
            <Loader2 size={28} className="spin-icon" />
            <p>Loading material records...</p>
          </div>
        ) : materials.length > 0 ? (
          <>
            <div className="materials-table-scroll">
              <table className="materials-table">
                <thead>
                  <tr>
                    <th>Material ID</th>
                    <th>Composition</th>
                    <th>Family</th>
                    <th>Conductivity</th>
                    <th>Space group</th>
                    <th>Research</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {materials.map(material => (
                    <tr key={material.id}>
                      <td><strong>{material.id}</strong></td>
                      <td>{material.composition || 'Not available'}</td>
                      <td>{material.family || 'Not specified'}</td>
                      <td>
                        {material.conductivity_status === 'numeric'
                          ? material.conductivity?.toExponential(2)
                          : material.conductivity_status}
                      </td>
                      <td>{material.space_group || 'Not available'}</td>
                      <td>{material.doi ? 'Available' : 'Not available'}</td>
                      <td>
                        <button
                          className="materials-open-button"
                          onClick={() => onSelectMaterial(material.id)}
                          title="Open Material DNA"
                        >
                          <ArrowUpRight size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="materials-pagination">
              <button
                disabled={page === 0}
                onClick={() => setPage(current => current - 1)}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span>
                Page {page + 1} of {totalPages}
              </span>

              <button
                disabled={page + 1 >= totalPages}
                onClick={() => setPage(current => current + 1)}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </>
        ) : (
          <div className="failure-empty">
            No matching material records found.
          </div>
        )}
      </section>
    </div>
  )
}

export default Materials
