'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { SpringValue } from '@react-spring/three';
import type { AnimationState } from './hooks/useBookAnimation';
import { useLeatherTexture } from './hooks/useLeatherTexture';
import { useArabesqueTexture } from './hooks/useArabesqueTexture';
import { usePaperTexture } from './hooks/usePaperTexture';
import BookMesh from './BookMesh';

export default function BookGroup({
  state,
  coverRotation,
  bookY,
  bookScale,
  layoutScale = 1,
  swayScale = 1,
}: {
  state: AnimationState;
  coverRotation: SpringValue<number>;
  bookY: SpringValue<number>;
  bookScale: SpringValue<number>;
  layoutScale?: number;
  swayScale?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const leather = useLeatherTexture();
  const arabesque = useArabesqueTexture();
  const paper = usePaperTexture();

  useFrame((s) => {
    const g = groupRef.current;
    if (!g) return;
    const t = s.clock.elapsedTime;

    const floatAmp = state === 'open' ? 0.012 : 0.022;
    g.position.y = bookY.get() + Math.sin(t * 0.5) * floatAmp * swayScale;
    g.scale.setScalar(bookScale.get() * layoutScale);

    g.rotation.x = Math.sin(t * 0.35) * 0.008 * swayScale;
    const swayAmp = (state === 'open' ? 0.003 : 0.006) * swayScale;
    g.rotation.y = Math.sin(t * 0.22) * swayAmp;
  });

  return (
    <group ref={groupRef}>
      <BookMesh
        leather={leather}
        arabesque={arabesque}
        paper={paper}
        coverRotation={coverRotation}
      />
    </group>
  );
}
