'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getGrillVisual, type GrillArchetype } from '@/lib/data/grillVisuals';
import ArchetypeVisual from './ArchetypeVisual';

const SWAP_DURATION = 0.6;

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

function OpacityWrapper({
  opacity,
  children,
}: {
  opacity: number;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    g.traverse((obj) => {
      if (!('material' in obj) || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if ('opacity' in mat && 'transparent' in mat) {
          mat.transparent = opacity < 0.99;
          mat.opacity = opacity;
          mat.depthWrite = opacity > 0.5;
        }
      });
    });
  });

  return <group ref={groupRef}>{children}</group>;
}

/**
 * Mounts the active grill archetype with crossfade + Y-lift swap (~600ms).
 */
export default function SkewerSlot({
  selectedCategory,
}: {
  selectedCategory: string;
}) {
  const targetArchetype = getGrillVisual(selectedCategory);
  const [displayed, setDisplayed] = useState<GrillArchetype>(targetArchetype);
  const [outgoing, setOutgoing] = useState<GrillArchetype | null>(null);
  const displayedRef = useRef(displayed);
  const progress = useRef(1);
  const mini = selectedCategory === 'kids-extras';

  displayedRef.current = displayed;

  useEffect(() => {
    if (targetArchetype === displayedRef.current) return;
    setOutgoing(displayedRef.current);
    setDisplayed(targetArchetype);
    progress.current = 0;
  }, [targetArchetype]);

  useFrame((_, delta) => {
    if (progress.current >= 1) return;
    progress.current = Math.min(1, progress.current + delta / SWAP_DURATION);
    if (progress.current >= 1) setOutgoing(null);
  });

  const t = easeInOut(progress.current);
  const incomingY = (1 - t) * 0.14;
  const outgoingY = t * 0.14;

  return (
    <group>
      {outgoing && (
        <group position={[0, outgoingY, 0]}>
          <OpacityWrapper opacity={1 - t}>
            <ArchetypeVisual archetype={outgoing} mini={mini} />
          </OpacityWrapper>
        </group>
      )}
      <group position={[0, incomingY, 0]}>
        <OpacityWrapper opacity={t}>
          <ArchetypeVisual archetype={displayed} mini={mini} />
        </OpacityWrapper>
      </group>
    </group>
  );
}
