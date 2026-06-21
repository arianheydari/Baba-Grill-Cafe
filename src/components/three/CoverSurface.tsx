'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import { BOOK_W, BOOK_H, COVER_D } from './constants';

const FONT_URL = '/fonts/CormorantGaramond-BoldItalic.ttf';

/** Builds an 8-pointed star outline shape (two overlapping squares). */
function useStarShape(size: number): THREE.Shape {
  return useMemo(() => {
    const shape = new THREE.Shape();
    const s = size;
    // Four-pointed star (diamond-cross / shamseh) via 8 points.
    const outer = s;
    const inner = s * 0.4;
    const points: [number, number][] = [];
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (Math.PI / 4) * i - Math.PI / 2;
      points.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      shape.lineTo(points[i][0], points[i][1]);
    }
    shape.closePath();
    return shape;
  }, [size]);
}

function Ornament({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  const shape = useStarShape(0.12);
  return (
    <mesh position={position} rotation={[0, 0, rotation]}>
      <shapeGeometry args={[shape]} />
      <meshStandardMaterial
        color="#C4973A"
        metalness={0.9}
        roughness={0.12}
        emissive="#C4973A"
        emissiveIntensity={0.25}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function CoverSurface({
  arabesque,
}: {
  arabesque: THREE.CanvasTexture;
}) {
  const surfaceZ = COVER_D / 2 + 0.002;

  return (
    <group>
      {/* Arabesque gold border */}
      <mesh position={[0, 0, surfaceZ]}>
        <planeGeometry args={[BOOK_W * 0.95, BOOK_H * 0.95]} />
        <meshStandardMaterial
          map={arabesque}
          transparent
          emissive="#C4973A"
          emissiveIntensity={0.15}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Upper ornament */}
      <Ornament position={[0, 0.68, surfaceZ + 0.001]} />

      {/* Title — standard material supplied as a child for the metallic emboss */}
      <Text
        position={[0, 0.18, surfaceZ + 0.001]}
        font={FONT_URL}
        fontSize={0.42}
        letterSpacing={0.08}
        anchorX="center"
        anchorY="middle"
      >
        Baba
        <meshStandardMaterial
          color="#C4973A"
          metalness={0.9}
          roughness={0.12}
          emissive="#C4973A"
          emissiveIntensity={0.3}
        />
      </Text>

      {/* Lower ornament (mirrored) */}
      <Ornament position={[0, -0.32, surfaceZ + 0.001]} rotation={Math.PI} />

      {/* Subtitle */}
      <Text
        position={[0, -0.55, surfaceZ + 0.001]}
        font={FONT_URL}
        fontSize={0.1}
        letterSpacing={0.25}
        anchorX="center"
        anchorY="middle"
      >
        CAFE & GRILL
        <meshStandardMaterial
          color="#C4973A"
          metalness={0.6}
          roughness={0.2}
          emissive="#C4973A"
          emissiveIntensity={0.15}
        />
      </Text>
    </group>
  );
}
