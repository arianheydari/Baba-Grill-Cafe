'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { BOOK_W, BOOK_H, PAGE_D } from './constants';

/** Clean paper spread visible once the cover opens — no Html overlay. */
export default function OpenPages({
  paper,
}: {
  paper: THREE.CanvasTexture;
}) {
  const pageZ = PAGE_D / 2 + 0.008;
  const pageW = BOOK_W * 0.46;
  const pageH = BOOK_H * 0.92;

  const pageMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: paper,
        color: '#F5EAD4',
        roughness: 0.95,
        metalness: 0,
      }),
    [paper],
  );

  return (
    <group>
      <mesh position={[-pageW / 2 - 0.01, 0, pageZ]} receiveShadow material={pageMaterial}>
        <planeGeometry args={[pageW, pageH]} />
      </mesh>
      <mesh position={[pageW / 2 + 0.01, 0, pageZ]} receiveShadow material={pageMaterial}>
        <planeGeometry args={[pageW, pageH]} />
      </mesh>
      <mesh position={[0, 0, pageZ + 0.001]}>
        <planeGeometry args={[0.02, pageH * 0.98]} />
        <meshStandardMaterial color="#D4C4A8" roughness={1} />
      </mesh>
    </group>
  );
}
