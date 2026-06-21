'use client';

import { useCharTexture } from '../hooks/useCharTexture';
import SeekhBlade from './SeekhBlade';

const MEAT_LOGS = [
  { x: -0.22, scale: 1.0 },
  { x: -0.06, scale: 1.08 },
  { x: 0.1, scale: 1.05 },
  { x: 0.24, scale: 0.95 },
];

/** Signature minced lamb koobideh on a seekh skewer. */
export default function KoobidehSkewer() {
  const charTexture = useCharTexture();

  return (
    <group position={[0, 0.18, 0]} rotation={[0.08, 0, 0]}>
      <SeekhBlade length={0.74} />
      {MEAT_LOGS.map(({ x, scale }, i) => (
        <mesh
          key={i}
          position={[x, 0.028, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[scale, scale, scale]}
        >
          <capsuleGeometry args={[0.032, 0.09, 4, 10]} />
          <meshStandardMaterial
            map={charTexture}
            color="#6B3A2A"
            roughness={0.74}
            metalness={0.06}
            emissive="#2A1208"
            emissiveIntensity={0.04}
          />
        </mesh>
      ))}
      {/* Subtle juice sheen highlight */}
      {MEAT_LOGS.map(({ x, scale }, i) => (
        <mesh
          key={`sheen-${i}`}
          position={[x, 0.034, 0.012]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[scale * 0.85, scale * 0.5, scale * 0.4]}
        >
          <capsuleGeometry args={[0.028, 0.06, 3, 8]} />
          <meshStandardMaterial
            color="#A06040"
            roughness={0.35}
            metalness={0.12}
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
