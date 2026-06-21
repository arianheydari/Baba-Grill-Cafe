'use client';

import * as THREE from 'three';
import { BOOK_W, BOOK_H, PAGE_D } from './constants';

export default function PageBlock({
  paper,
}: {
  paper: THREE.CanvasTexture;
}) {
  return (
    <mesh position={[0, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[BOOK_W * 0.94, BOOK_H * 0.96, PAGE_D]} />
      <meshStandardMaterial
        map={paper}
        color="#F5EAD4"
        roughness={0.92}
        metalness={0}
      />
    </mesh>
  );
}
