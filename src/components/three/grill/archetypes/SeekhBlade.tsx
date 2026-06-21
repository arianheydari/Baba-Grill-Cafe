'use client';

import { GRILL_COLORS } from '../constants';

/** Shared flat Persian seekh skewer blade + gold handle tip. */
export default function SeekhBlade({ length = 0.72 }: { length?: number }) {
  return (
    <group rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[length, 0.012, 0.038]} />
        <meshStandardMaterial
          color="#9A9A9A"
          metalness={0.96}
          roughness={0.14}
          envMapIntensity={1.2}
        />
      </mesh>
      <mesh position={[length / 2 + 0.035, 0.01, 0]}>
        <cylinderGeometry args={[0.018, 0.016, 0.07, 10]} />
        <meshStandardMaterial
          color={GRILL_COLORS.rimLight}
          metalness={0.92}
          roughness={0.2}
          emissive={GRILL_COLORS.emberGold}
          emissiveIntensity={0.1}
        />
      </mesh>
    </group>
  );
}
