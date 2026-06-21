'use client';

import * as THREE from 'three';
import { animated, type SpringValue } from '@react-spring/three';
import { BOOK_W, BOOK_H, COVER_D, FRONT_COVER_Z } from './constants';
import CoverSurface from './CoverSurface';

/**
 * Front cover with spine-edge pivot.
 *
 * The pivot GROUP origin sits exactly on the spine edge of the cover
 * (x = -BOOK_W/2, z = FRONT_COVER_Z). The cover mesh is offset +BOOK_W/2 in x
 * so that, at rotation 0, it sits centred and closed over the page block.
 * Rotating the GROUP about Y from 0 → -π swings the cover fully open.
 */
export default function FrontCover({
  leather,
  arabesque,
  coverRotation,
}: {
  leather: THREE.CanvasTexture;
  arabesque: THREE.CanvasTexture;
  coverRotation: SpringValue<number>;
}) {
  return (
    <animated.group
      position={[-(BOOK_W / 2), 0, FRONT_COVER_Z]}
      rotation-y={coverRotation}
    >
      <group position={[BOOK_W / 2, 0, 0]}>
        {/* Cover slab */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[BOOK_W, BOOK_H, COVER_D]} />
          <meshStandardMaterial
            map={leather}
            color="#1A0B06"
            roughness={0.82}
            metalness={0.04}
          />
        </mesh>

        {/* Inner cover face (visible once opened) */}
        <mesh position={[0, 0, -(COVER_D / 2 + 0.001)]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[BOOK_W * 0.94, BOOK_H * 0.94]} />
          <meshStandardMaterial color="#2A1208" roughness={0.9} />
        </mesh>

        {/* Embossed cover artwork */}
        <CoverSurface arabesque={arabesque} />
      </group>
    </animated.group>
  );
}
