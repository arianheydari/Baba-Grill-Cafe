'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Cloud } from '@react-three/drei';
import { GRILL_COLORS } from './constants';

/**
 * Wide atmospheric smoke haze behind the manghal — no ground plane (avoids square artifact).
 */
export default function SmokeBackdrop({
  active,
  glow,
  isLowTier,
}: {
  active: boolean;
  glow: number;
  isLowTier: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const baseOpacity = isLowTier ? 0.035 : 0.055;
  const opacity = baseOpacity + glow * (isLowTier ? 0.04 : 0.06);
  const segments = isLowTier ? 10 : 18;

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g || !active) return;
    const t = clock.elapsedTime;
    g.rotation.y = Math.sin(t * 0.08) * 0.06;
    g.position.y = Math.sin(t * 0.15) * 0.008;
  });

  if (!active || glow < 0.05) return null;

  return (
    <group ref={groupRef} position={[0, 0.08, -0.35]}>
      {/* Main back-fill haze */}
      <Cloud
        opacity={opacity}
        speed={0.06}
        bounds={[1.4, 0.9, 0.7]}
        segments={segments}
        color={GRILL_COLORS.smoke}
        position={[0, 0.15, 0]}
      />
      <Cloud
        opacity={opacity * 0.75}
        speed={0.04}
        bounds={[1.1, 1.1, 0.55]}
        segments={Math.max(segments - 2, 8)}
        color={GRILL_COLORS.smoke}
        position={[-0.2, 0.35, 0.12]}
      />
      {!isLowTier && (
        <>
          <Cloud
            opacity={opacity * 0.55}
            speed={0.05}
            bounds={[0.9, 0.7, 0.5]}
            segments={12}
            color={GRILL_COLORS.smoke}
            position={[0.25, 0.05, -0.1]}
          />
          <Cloud
            opacity={opacity * 0.4}
            speed={0.03}
            bounds={[1.6, 0.5, 0.8]}
            segments={14}
            color={GRILL_COLORS.smoke}
            position={[0, -0.05, 0.2]}
          />
        </>
      )}
    </group>
  );
}
