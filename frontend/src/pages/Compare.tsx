
import { useEffect, useMemo, useState } from 'react'
import {
  GitCompareArrows,
  Loader2,
  Atom,
  AlertCircle,
  FlaskConical,
} from 'lucide-react'

const API_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:8000'
  : ''
const PAGE_SIZE = 100

interface Material {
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

interface MaterialsResponse {
  total_records: number
  returned_records: number
  materials: Material[]
}

function formatValue(value: number | null, digits = 4) {
  return value === null ? 'Not available' : value.toFixed(digits)
}

function formatConductivity(material: Material) {
  if (material.conductivity_status === 'censored') {
    return `Below reporting threshold (${material.conductivity_raw})`
  }

  if (material.conductivity_status === 'missing') {
    return 'Not reported'
  }

  if (material.conductivity_status === 'invalid') {
    return 'Invalid record'
  }

  return `${material.conductivity?.toExponential(3)} S cm⁻¹`
}

function Compare() {
  const [materials, setMaterials] = useState<Material[]>([])
  const [firstId, setFirstId] = useState('')
  const [secondId, setSecondId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadMaterials = async () => {
      try {
        setLoading(true)
        setError('')

        // Get the first page to discover the dataset size.
        const firstResponse = await fetch(
          `${API_URL}/api/materials?skip=0&limit=${PAGE_SIZE}`,
        )

        if (!firstResponse.ok) {
          throw new Error('Unable to load materials.')
        }

        const firstData: MaterialsResponse = await firstResponse.json()
        const allMaterials = [...firstData.materials]

        // Fetch the remaining pages.
        for (
          let skip = PAGE_SIZE;
          skip < firstData.total_records;
          skip += PAGE_SIZE
        ) {
          const response = await fetch(
            `${API_URL}/api/materials?skip=${skip}&limit=${PAGE_SIZE}`,
          )

          if (!response.ok) {
            throw new Error('Unable to load all dataset records.')
          }

          const data: MaterialsResponse = await response.json()
          allMaterials.push(...data.materials)
        }

        setMaterials(allMaterials)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while loading materials.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadMaterials()
  }, [])

  const firstMaterial = useMemo(
    () => materials.find((material) => material.id === firstId),
    [materials, firstId],
  )

  const secondMaterial = useMemo(
    () => materials.find((material) => material.id === secondId),
    [materials, secondId],
  )

  const comparisonRows = [
    {
      label: 'Chemical composition',
      getValue: (m: Material) => m.true_composition || m.composition || 'Not available',
    },
    {
      label: 'Material family',
      getValue: (m: Material) => m.family || 'Not specified',
    },
    {
      label: 'Ionic conductivity',
      getValue: formatConductivity,
    },
    {
      label: 'Conductivity data status',
      getValue: (m: Material) => m.conductivity_status,
    },
    {
      label: 'Space group',
      getValue: (m: Material) => m.space_group || 'Not available',
    },
    {
      label: 'Space group number',
      getValue: (m: Material) => m.space_group_number ?? 'Not available',
    },
    {
      label: 'Lattice parameter a',
      getValue: (m: Material) => formatValue(m.a),
    },
    {
      label: 'Lattice parameter b',
      getValue: (m: Material) => formatValue(m.b),
    },
    {
      label: 'Lattice parameter c',
      getValue: (m: Material) => formatValue(m.c),
    },
    {
      label: 'Alpha angle',
      getValue: (m: Material) => formatValue(m.alpha, 2) + '°',
    },
    {
      label: 'Beta angle',
      getValue: (m: Material) => formatValue(m.beta, 2) + '°',
    },
    {
      label: 'Gamma angle',
      getValue: (m: Material) => formatValue(m.gamma, 2) + '°',
    },
    {
      label: 'Evidence record',
      getValue: (m: Material) => m.evidence_type,
    },
    {
      label: 'DOI',
      getValue: (m: Material) => m.doi || 'Not available',
    },
    {
      label: 'Material ID',
      getValue: (m: Material) => m.id,
    },
  ]

  return (
    <div className="compare-page">
      <div className="page-intro">
        <span className="section-eyebrow">SCIENTIFIC EVALUATION</span>
        <h1>Compare Materials</h1>
        <p>
          Evaluate material compositions, recorded ionic conductivity,
          and crystal structure using OBELiX dataset records.
        </p>
      </div>

      <section className="compare-selection-panel">
        <div className="panel-heading">
          <div className="panel-icon">
            <GitCompareArrows size={21} />
          </div>
          <div>
            <h2>Select Materials</h2>
            <p>Choose two materials from the scientific dataset.</p>
          </div>
        </div>

        {loading ? (
          <div className="compare-message">
            <Loader2 size={22} className="compare-spinner" />
            Loading material records...
          </div>
        ) : error ? (
          <div className="compare-error">
            <AlertCircle size={19} />
            {error}
          </div>
        ) : (
          <>
            <div className="compare-select-grid">
              <div className="form-field">
                <label htmlFor="material-one">Material A</label>
                <select
                  id="material-one"
                  value={firstId}
                  onChange={(e) => setFirstId(e.target.value)}
                >
                  <option value="">Select first material</option>
                  {materials.map((material) => (
                    <option key={material.id} value={material.id}>
                      {material.composition || material.id} ({material.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="material-two">Material B</label>
                <select
                  id="material-two"
                  value={secondId}
                  onChange={(e) => setSecondId(e.target.value)}
                >
                  <option value="">Select second material</option>
                  {materials
                    .filter((material) => material.id !== firstId)
                    .map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.composition || material.id} ({material.id})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="compare-dataset-note">
              <Atom size={17} />
              <span>
                {materials.length} material records loaded from OBELiX.
                Only recorded dataset properties are compared.
              </span>
            </div>
          </>
        )}
      </section>

      {firstMaterial && secondMaterial ? (
        <section className="comparison-results">
          <div className="comparison-heading">
            <div>
              <span className="section-eyebrow">SIDE-BY-SIDE ANALYSIS</span>
              <h2>Material Properties</h2>
            </div>
          </div>

          <div className="comparison-cards">
            {[firstMaterial, secondMaterial].map((material, index) => (
              <article className="comparison-material-card" key={material.id}>
                <span className="comparison-label">
                  MATERIAL {index === 0 ? 'A' : 'B'}
                </span>
                <div className="comparison-atom">
                  <FlaskConical size={22} />
                </div>
                <h3>{material.composition || material.id}</h3>
                <p>{material.family || 'Family not specified'}</p>

                <div className="comparison-conductivity">
                  <span>Recorded conductivity</span>
                  <strong>
                    {material.conductivity !== null
                      ? material.conductivity.toExponential(3)
                      : 'N/A'}
                  </strong>
                  <small>
                    {material.conductivity !== null
                      ? material.unit
                      : material.conductivity_status}
                  </small>
                </div>
              </article>
            ))}
          </div>

          <div className="comparison-table-wrapper">

            {firstMaterial.conductivity_status === 'numeric' &&
            secondMaterial.conductivity_status === 'numeric' &&
            firstMaterial.conductivity !== null &&
            secondMaterial.conductivity !== null &&
            firstMaterial.conductivity > 0 &&
            secondMaterial.conductivity > 0 && (
            <div className="comparison-insight">
                <div className="insight-icon">
                <Atom size={21} />
                </div>

                <div className="insight-content">
                <span className="section-eyebrow">
                    CONDUCTIVITY INSIGHT
                </span>

                {firstMaterial.conductivity === secondMaterial.conductivity ? (
                    <h3>Both materials have equal recorded conductivity.</h3>
                ) : (
                    <>
                    <h3>
                        Material{' '}
                        {firstMaterial.conductivity > secondMaterial.conductivity
                        ? 'A'
                        : 'B'}{' '}
                        has higher recorded conductivity.
                    </h3>

                    <p>
                        Approximately{' '}
                        {(
                        Math.max(
                            firstMaterial.conductivity,
                            secondMaterial.conductivity,
                        ) /
                        Math.min(
                            firstMaterial.conductivity,
                            secondMaterial.conductivity,
                        )
                        ).toLocaleString('en-IN', {
                        maximumFractionDigits: 2,
                        })}{' '}
                        times higher than the other selected material.
                    </p>
                    </>
                )}

                <small>
                    Based only on recorded numerical conductivity values in OBELiX.
                </small>
                </div>
            </div>
            )}

            <h3>Property-by-property comparison</h3>

            <div className="comparison-table-scroll">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Material A</th>
                    <th>Material B</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row) => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      <td>{row.getValue(firstMaterial)}</td>
                      <td>{row.getValue(secondMaterial)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="comparison-disclaimer">
            <AlertCircle size={18} />
            <p>
              This comparison presents recorded OBELiX dataset values.
              It does not establish overall material superiority,
              performance under unreported conditions, or predicted
              material properties.
            </p>
          </div>
        </section>
      ) : (
        !loading && !error && (
          <div className="compare-empty-state">
            <div className="empty-icon">
              <GitCompareArrows size={30} />
            </div>
            <h2>Your comparison workspace is ready</h2>
            <p>
              Select two different materials above to inspect their
              recorded properties side by side.
            </p>
          </div>
        )
      )}
    </div>
  )
}

export default Compare
