'use client';

import SeekhBlade from './SeekhBlade';

const CHUNKS = [
  { x: -0.18, y: 0.03, size: 0.055 },
  { x: -0.02, y: 0.035, size: 0.06 },
  { x: 0.14, y: 0.028, size: 0.052 },
  { x: 0.26, y: 0.032, size: 0.048 },
];

/** Saffron-yellow chicken joojeh chunks on seekh. */
export default function JoojehSkewer() {
  return (
    <group position={[0, 0.18, 0]} rotation={[0.06, 0.15, 0]}>
      <SeekhBlade length={0.7} />
      {CHUNKS.map(({ x, y, size }, i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[size, size * 0.85, size * 0.85]} />
          <meshStandardMaterial
            color="#D4A843"
            roughness={0.78}
            metalness={0.02}
            emissive="#8B6914"
            emissiveIntensity={0.06}
          />
        </mesh>
      ))}
    </group>
  );
}
