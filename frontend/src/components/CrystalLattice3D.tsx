
import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';

interface CrystalLattice3DProps {
  a: number | null;
  b: number | null;
  c: number | null;
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
}

type Point = [number, number, number];

const edges: [number, number][] = [
  [0, 1], [0, 2], [0, 3],
  [1, 4], [1, 5],
  [2, 4], [2, 6],
  [3, 5], [3, 6],
  [4, 7], [5, 7], [6, 7],
];

function calculateCell(
  a: number,
  b: number,
  c: number,
  alpha: number,
  beta: number,
  gamma: number
): Point[] | null {
  const values = [a, b, c, alpha, beta, gamma];

  if (!values.every(Number.isFinite)) return null;
  if (a <= 0 || b <= 0 || c <= 0) return null;
  if ([alpha, beta, gamma].some(angle => angle <= 0 || angle >= 180)) {
    return null;
  }

  const rad = Math.PI / 180;
  const A = alpha * rad;
  const B = beta * rad;
  const G = gamma * rad;

  const sinG = Math.sin(G);

  if (Math.abs(sinG) < 1e-6) return null;

  const ax = a;
  const bx = b * Math.cos(G);
  const by = b * sinG;

  const cx = c * Math.cos(B);
  const cy = c * (Math.cos(A) - Math.cos(B) * Math.cos(G)) / sinG;

  const czSquared = c * c - cx * cx - cy * cy;

  if (czSquared <= 1e-8) return null;

  const cz = Math.sqrt(czSquared);

  const raw: Point[] = [
    [0, 0, 0],
    [ax, 0, 0],
    [bx, by, 0],
    [cx, cy, cz],
    [ax + bx, by, 0],
    [ax + cx, cy, cz],
    [bx + cx, by, cz],
    [ax + bx + cx, by + cy, cz],
  ];

  // Center the cell and normalize its size for the 3D viewport.
  const center: Point = [0, 0, 0];

  raw.forEach(point => {
    center[0] += point[0] / 8;
    center[1] += point[1] / 8;
    center[2] += point[2] / 8;
  });

  const centered = raw.map(point => [
    point[0] - center[0],
    point[1] - center[1],
    point[2] - center[2],
  ] as Point);

  const maxDimension = Math.max(
    ...centered.flatMap(point => point.map(Math.abs))
  );

  if (!Number.isFinite(maxDimension) || maxDimension === 0) return null;

  return centered.map(point => [
    point[0] / maxDimension * 1.5,
    point[1] / maxDimension * 1.5,
    point[2] / maxDimension * 1.5,
  ]);
}


function CrystalCell({ points }: { points: Point[] }) {
  // Calculate label positions just beyond the ends of the a, b and c vectors.
  const origin = new THREE.Vector3(...points[0]);

  const getLabelPosition = (endpoint: Point): [number, number, number] => {
    const end = new THREE.Vector3(...endpoint);
    const direction = end.clone().sub(origin).normalize();

    return end.add(direction.multiplyScalar(0.22)).toArray() as [
      number,
      number,
      number
    ];
  };

  const axisLabels = [
    { label: 'a', point: points[1], color: '#38d9ff' },
    { label: 'b', point: points[2], color: '#a78bfa' },
    { label: 'c', point: points[3], color: '#5eead4' },
  ];

  return (
    <group>
      {edges.map(([start, end], index) => (
        <line key={index}>
          <bufferGeometry
            attach="geometry"
            onUpdate={geometry => {
              geometry.setFromPoints([
                new THREE.Vector3(...points[start]),
                new THREE.Vector3(...points[end]),
              ]);
            }}
          />
          <lineBasicMaterial
            attach="material"
            color="#38d9ff"
            linewidth={2}
          />
        </line>
      ))}

      {points.map((point, index) => (
        <mesh key={index} position={point}>
          <sphereGeometry args={[0.055, 20, 20]} />
          <meshStandardMaterial
            color="#8be9ff"
            emissive="#087da5"
            emissiveIntensity={1.5}
          />
        </mesh>
      ))}

      {/* Lattice axis labels */}
      {axisLabels.map(axis => (
        <Text
            key={axis.label}
            position={getLabelPosition(axis.point)}
            fontSize={0.24}
            color={axis.color}
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.015}
            outlineColor="#071525"
        >
            {axis.label.toUpperCase()}
        </Text>
        ))}
    </group>
  );
}


export default function CrystalLattice3D({
  a, b, c, alpha, beta, gamma,
}: CrystalLattice3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const points = useMemo(() => {
    if ([a, b, c, alpha, beta, gamma].some(value => value === null)) {
      return null;
    }

    return calculateCell(
      a!, b!, c!, alpha!, beta!, gamma!
    );
  }, [a, b, c, alpha, beta, gamma]);

  if (!points) {
    return (
      <div className="crystal-3d-unavailable">
        <p>3D unit-cell geometry unavailable</p>
        <span>Valid lattice parameters are required to construct this cell.</span>
      </div>
    );
  }

  return (
    <div className="crystal-3d-wrapper">
      <div className="crystal-3d-toolbar">
        <span>INTERACTIVE UNIT CELL</span>
        <button
          type="button"
          onClick={() => controlsRef.current?.reset()}
          title="Reset view"
        >
          <RotateCcw size={15} />
          Reset view
        </button>
      </div>

      <div className="crystal-3d-canvas">
        <Canvas camera={{ position: [3, 2.5, 3], fov: 45 }}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[4, 5, 5]} intensity={2} />
          <pointLight position={[-3, -2, -3]} intensity={1} color="#6c63ff" />

          <CrystalCell points={points} />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            dampingFactor={0.06}
            autoRotate
            autoRotateSpeed={1}
            enableZoom
            minDistance={2}
            maxDistance={8}
          />
        </Canvas>
      </div>

      <p className="crystal-3d-caption">
        Unit-cell geometry derived from recorded lattice parameters.
        Atomic positions are not shown.
      </p>
    </div>
  );
}
