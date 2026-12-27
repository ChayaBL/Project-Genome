
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useMemo } from 'react'

interface CrystalAtom {
  element: string
  x: number
  y: number
  z: number
}

interface CrystalStructure {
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

interface AtomicCrystal3DProps {
  structure: CrystalStructure
}

const elementColors: Record<string, string> = {
  Li: '#a78bfa',
  O: '#ef4444',
  P: '#f59e0b',
  S: '#eab308',
  Ge: '#22d3ee',
  La: '#60a5fa',
  Gd: '#34d399',
  Zr: '#c084fc',
  Al: '#d1d5db',
  Si: '#fb923c',
}
const elementNames: Record<string, string> = {
  Li: 'Lithium',
  O: 'Oxygen',
  P: 'Phosphorus',
  S: 'Sulfur',
  Ge: 'Germanium',
  La: 'Lanthanum',
  Gd: 'Gadolinium',
  Zr: 'Zirconium',
  Al: 'Aluminium',
  Si: 'Silicon',
  B: 'Boron',
  F: 'Fluorine',
  Cl: 'Chlorine',
}

function AtomicCrystal3D({ structure }: AtomicCrystal3DProps) {
  const { positions, cellPoints } = useMemo(() => {
    const { a, b, c, alpha, beta, gamma } = structure.lattice

    const toRad = (angle: number) => angle * Math.PI / 180

    const al = toRad(alpha)
    const be = toRad(beta)
    const ga = toRad(gamma)

    const aVec = [a, 0, 0]
    const bVec = [b * Math.cos(ga), b * Math.sin(ga), 0]

    const cx = c * Math.cos(be)
    const cy = c * (Math.cos(al) - Math.cos(be) * Math.cos(ga)) / Math.sin(ga)
    const cz = Math.sqrt(Math.max(0, c * c - cx * cx - cy * cy))

    const cVec = [cx, cy, cz]

    const convert = (x: number, y: number, z: number) => [
      x * aVec[0] + y * bVec[0] + z * cVec[0],
      x * aVec[1] + y * bVec[1] + z * cVec[1],
      x * aVec[2] + y * bVec[2] + z * cVec[2],
    ]

    const rawPositions = structure.atoms.map(atom =>
      convert(atom.x, atom.y, atom.z)
    )

    const corners = [
      convert(0, 0, 0),
      convert(1, 0, 0),
      convert(0, 1, 0),
      convert(0, 0, 1),
      convert(1, 1, 0),
      convert(1, 0, 1),
      convert(0, 1, 1),
      convert(1, 1, 1),
    ]

    const allPoints = [...rawPositions, ...corners]
    const mins = [0, 1, 2].map(i =>
      Math.min(...allPoints.map(point => point[i]))
    )
    const maxs = [0, 1, 2].map(i =>
      Math.max(...allPoints.map(point => point[i]))
    )

    const center = mins.map((min, i) => (min + maxs[i]) / 2)
    const maxDimension = Math.max(...maxs.map((max, i) => max - mins[i]), 1)
    const scale = 3 / maxDimension

    const transform = (point: number[]) => point.map(
      (value, i) => (value - center[i]) * scale
    )

    return {
      positions: structure.atoms.map((atom, i) => ({
        ...atom,
        position: transform(rawPositions[i]),
      })),
      cellPoints: corners.map(transform),
    }
  }, [structure])

  const presentElements = [
    ...new Set(structure.atoms.map(atom => atom.element))
    ]

  const edges = [
    [0, 1], [0, 2], [0, 3],
    [1, 4], [1, 5],
    [2, 4], [2, 6],
    [3, 5], [3, 6],
    [4, 7], [5, 7], [6, 7],
  ]


return (
    <div style={{ width: '100%' }}>
        <div style={{ width: '100%', height: '420px' }}>
        <Canvas camera={{ position: [3.2, 2.6, 3.2], fov: 45 }}>
            <ambientLight intensity={1.5} />
            <directionalLight position={[5, 5, 5]} intensity={2} />

            <OrbitControls enableDamping autoRotate />

            {edges.map(([start, end], index) => (
            <line key={index}>
                <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[
                    new Float32Array([
                        ...cellPoints[start],
                        ...cellPoints[end],
                    ]),
                    3,
                    ]}
                />
                </bufferGeometry>
                <lineBasicMaterial color="#38bdf8" />
            </line>
            ))}

            {positions.map((atom, index) => (
            <mesh
                key={`${atom.element}-${index}`}
                position={atom.position as [number, number, number]}
            >
                <sphereGeometry args={[0.095, 24, 24]} />
                <meshStandardMaterial
                color={elementColors[atom.element] || '#94a3b8'}
                roughness={0.35}
                metalness={0.15}
                />
            </mesh>
            ))}
        </Canvas>
        </div>

        <div
        style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            padding: '12px 4px',
            alignItems: 'center',
        }}
        >
        {presentElements.map(element => (
            <div
            key={element}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                color: '#cbd5e1',
                fontSize: '13px',
            }}
            >
            <span
                style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: elementColors[element] || '#94a3b8',
                display: 'inline-block',
                }}
            />

            <strong>{element}</strong>
            <span>{elementNames[element] || 'Unknown element'}</span>
            </div>
        ))}
        </div>

        <p style={{ color: '#94a3b8', fontSize: '12px' }}>
        {structure.atoms.length} atoms · {presentElements.length} elements
        </p>
    </div>
  )
}

export default AtomicCrystal3D
