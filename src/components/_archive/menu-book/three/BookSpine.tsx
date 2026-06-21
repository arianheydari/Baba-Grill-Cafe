'use client';

import * as THREE from 'three';
import { BOOK_W, BOOK_H, SPINE_R } from './constants';

export default function BookSpine({
  leather,
}: {
  leather: THREE.CanvasTexture;
}) {
  return (
    <mesh
      position={[-(BOOK_W / 2 + SPINE_R * 0.15), 0, 0]}
      castShadow
      receiveShadow
    >
      <cylinderGeometry args={[SPINE_R, SPINE_R, BOOK_H, 16]} />
      <meshStandardMaterial
        map={leather}
        color="#1A0B06"
        roughness={0.82}
        metalness={0.04}
      />
    </mesh>
  );
}
