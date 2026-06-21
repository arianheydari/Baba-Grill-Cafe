'use client';

import SeekhBlade from './SeekhBlade';

const CHUNKS = [
  { x: -0.16, color: '#E8D5A8', geo: [0.05, 0.04, 0.04] as const },
  { x: -0.02, color: '#C0392B', geo: [0.04, 0.045, 0.04] as const },
  { x: 0.12, color: '#E8D5A8', geo: [0.048, 0.038, 0.04] as const },
  { x: 0.24, color: '#27AE60', geo: [0.042, 0.04, 0.042] as const },
];

/** Halloumi + tomato + pepper vegetable skewer. */
export default function VegSkewer() {
  return (
    <group position={[0, 0.18, 0]} rotation={[0.05, -0.1, 0]}>
      <SeekhBlade length={0.68} />
      {CHUNKS.map(({ x, color, geo }, i) => (
        <mesh key={i} position={[x, 0.03, 0]}>
          <boxGeometry args={[...geo]} />
          <meshStandardMaterial color={color} roughness={0.72} metalness={0.02} />
        </mesh>
      ))}
    </group>
  );
}
