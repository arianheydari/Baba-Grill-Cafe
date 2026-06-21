'use client';

import SeekhBlade from './SeekhBlade';

/** Mixed hot mezze — lamb cube + wing silhouette. */
export default function MixedStarterSkewer() {
  return (
    <group position={[0, 0.18, 0]} rotation={[0.07, 0.05, 0]}>
      <SeekhBlade length={0.66} />
      <mesh position={[-0.1, 0.032, 0]}>
        <boxGeometry args={[0.06, 0.055, 0.055]} />
        <meshStandardMaterial color="#7A4030" roughness={0.82} metalness={0.03} />
      </mesh>
      <mesh position={[0.1, 0.028, 0]} rotation={[0, 0.4, 0.15]}>
        <boxGeometry args={[0.08, 0.035, 0.05]} />
        <meshStandardMaterial color="#8B5A3C" roughness={0.8} metalness={0.02} />
      </mesh>
      <mesh position={[0.1, 0.045, 0.02]} rotation={[0, 0.4, 0.3]}>
        <boxGeometry args={[0.06, 0.025, 0.04]} />
        <meshStandardMaterial color="#9A6848" roughness={0.85} metalness={0.02} />
      </mesh>
    </group>
  );
}
