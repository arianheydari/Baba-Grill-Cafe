'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import ManghalBowl from './ManghalBowl';
import GrateMesh from './GrateMesh';
import CoalBed from './CoalBed';
import SkewerSlot from './SkewerSlot';
import type { GrillState } from './hooks/useGrillAnimation';
import { IDLE_MOTION } from './constants';

export default function GrillGroup({
  glow,
  fireActive,
  grillState,
  coalCount,
  selectedCategory,
  swayScale = 1,
}: {
  glow: number;
  fireActive: boolean;
  grillState: GrillState;
  coalCount: number;
  selectedCategory: string;
  swayScale?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((s) => {
    const g = groupRef.current;
    if (!g) return;

    const t = s.clock.elapsedTime;
    const active = grillState !== 'off';

    g.position.y =
      active ? Math.sin(t * 0.4) * IDLE_MOTION.floatY * swayScale : 0;
    g.rotation.y = Math.sin(t * 0.2) * IDLE_MOTION.swayY * swayScale;
    g.rotation.x = Math.sin(t * 0.28) * IDLE_MOTION.tiltX * swayScale;
  });

  return (
    <group ref={groupRef} position={[0, 0.02, 0]}>
      <ManghalBowl />
      <CoalBed
        glow={glow}
        fireActive={fireActive}
        coalCount={coalCount}
      />
      <GrateMesh glow={glow} />
      <SkewerSlot selectedCategory={selectedCategory} />
    </group>
  );
}
