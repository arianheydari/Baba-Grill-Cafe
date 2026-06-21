'use client';

import * as THREE from 'three';
import { BOOK_W, BOOK_H, COVER_D, PAGE_D } from './constants';

export default function BackCover({
  leather,
}: {
  leather: THREE.CanvasTexture;
}) {
  return (
    <mesh position={[0, 0, -(PAGE_D / 2 + COVER_D / 2)]} castShadow receiveShadow>
      <boxGeometry args={[BOOK_W, BOOK_H, COVER_D]} />
      <meshStandardMaterial
        map={leather}
        color="#1A0B06"
        roughness={0.82}
        metalness={0.04}
      />
    </mesh>
  );
}
