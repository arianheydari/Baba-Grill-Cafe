'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GRILL_COLORS, GRILL_DIMS } from './constants';

const BAR_COUNT = 9;
const BAR_WIDTH = 0.04;
const BAR_DEPTH = 0.018;

export default function GrateMesh({ glow }: { glow: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const { bowlRadius, grateY } = GRILL_DIMS;
  const span = bowlRadius * 1.65;
  const emberColor = useMemo(() => new THREE.Color(GRILL_COLORS.emberHot), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const gap = span / (BAR_COUNT - 1);

    for (let i = 0; i < BAR_COUNT; i++) {
      dummy.position.set(-span / 2 + i * gap, grateY, 0);
      dummy.scale.set(BAR_WIDTH, BAR_DEPTH, span * 0.92);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, [span, grateY]);

  useFrame(() => {
    const mat = materialRef.current;
    if (!mat) return;
    const heat = Math.min(glow * 0.65, 0.55);
    mat.emissive.copy(emberColor);
    mat.emissiveIntensity = heat;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, BAR_COUNT]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        ref={materialRef}
        color={GRILL_COLORS.grate}
        metalness={0.78}
        roughness={0.58}
        emissive={GRILL_COLORS.emberHot}
        emissiveIntensity={0}
      />
    </instancedMesh>
  );
}
