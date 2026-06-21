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
  isContentVisible,
  swayScale = 1,
  selectedCategory,
  setSelectedCategory,
}: {
  state: AnimationState;
  coverRotation: SpringValue<number>;
  bookY: SpringValue<number>;
  bookScale: SpringValue<number>;
  isContentVisible: boolean;
  swayScale?: number;
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const leather = useLeatherTexture();
  const arabesque = useArabesqueTexture();
  const paper = usePaperTexture();

  useFrame((s) => {
    const g = groupRef.current;
    if (!g) return;
    const t = s.clock.elapsedTime;

    // Entry transform (spring) blended with a gentle idle float.
    g.position.y = bookY.get() + Math.sin(t * 0.6) * 0.04;
    g.scale.setScalar(bookScale.get());

    g.rotation.x = Math.sin(t * 0.4) * 0.018 * swayScale;
    const swayAmp = (state === 'open' ? 0.006 : 0.012) * swayScale;
    g.rotation.y = Math.sin(t * 0.25) * swayAmp;
  });

  return (
    <group ref={groupRef}>
      <BookMesh
        leather={leather}
        arabesque={arabesque}
        paper={paper}
        coverRotation={coverRotation}
        isContentVisible={isContentVisible}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />
    </group>
  );
}
