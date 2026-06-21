'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Cloud } from '@react-three/drei';
import { GRILL_COLORS, GRILL_DIMS } from './constants';

/** Foreground wisps rising from the coals. */
export default function SmokeParticles({
  active,
  glow,
  cloudCount,
  isLowTier,
}: {
  active: boolean;
  glow: number;
  cloudCount: number;
  isLowTier: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const opacity = isLowTier ? 0.05 + glow * 0.05 : 0.08 + glow * 0.08;
  const segments = isLowTier ? 8 : 14;

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g || !active) return;
    g.position.y =
      GRILL_DIMS.grateY + 0.08 + Math.sin(clock.elapsedTime * 0.25) * 0.008;
    g.rotation.y = Math.sin(clock.elapsedTime * 0.12) * 0.05;
  });

  if (!active || glow < 0.06 || cloudCount < 1) return null;

  return (
    <group ref={groupRef} position={[0, GRILL_DIMS.grateY + 0.06, 0]}>
      <Cloud
        opacity={opacity}
        speed={0.1}
        bounds={[0.4, 0.22, 0.28]}
        segments={segments}
        color={GRILL_COLORS.smoke}
        position={[0, 0.14, 0]}
      />
      {cloudCount >= 2 && (
        <Cloud
          opacity={opacity * 0.7}
          speed={0.07}
          bounds={[0.25, 0.32, 0.2]}
          segments={10}
          color={GRILL_COLORS.smoke}
          position={[0.06, 0.26, -0.04]}
        />
      )}
    </group>
  );
}
