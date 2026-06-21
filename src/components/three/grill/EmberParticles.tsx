'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GRILL_COLORS, GRILL_DIMS } from './constants';

interface Ember {
  x: number;
  y: number;
  z: number;
  speed: number;
  drift: number;
  phase: number;
}

export default function EmberParticles({
  active,
  count,
}: {
  active: boolean;
  count: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const embers = useRef<Ember[]>([]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(Math.max(count, 2) * 3), 3),
    );
    return geo;
  }, [count]);

  useMemo(() => {
    embers.current = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * GRILL_DIMS.coalMoundRadius * 1.2,
      y: GRILL_DIMS.coalMoundHeight * 0.4 + Math.random() * 0.06,
      z: (Math.random() - 0.5) * GRILL_DIMS.coalMoundRadius * 1.2,
      speed: 0.08 + Math.random() * 0.14,
      drift: (Math.random() - 0.5) * 0.06,
      phase: Math.random() * Math.PI * 2,
    }));
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ clock }, delta) => {
    if (!active || count < 1) return;

    const pts = pointsRef.current;
    const arr = embers.current;
    if (!pts) return;

    const positions = pts.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime;
    const maxY = GRILL_DIMS.grateY + 0.35;

    for (let i = 0; i < count; i++) {
      const e = arr[i];
      if (!e) continue;
      e.y += e.speed * delta;
      e.x += Math.sin(t * 0.8 + e.phase) * e.drift * delta;
      e.z += Math.cos(t * 0.6 + e.phase) * e.drift * delta;

      if (e.y > maxY) {
        e.y = GRILL_DIMS.coalMoundHeight * 0.3;
        e.x = (Math.random() - 0.5) * GRILL_DIMS.coalMoundRadius;
        e.z = (Math.random() - 0.5) * GRILL_DIMS.coalMoundRadius;
      }

      positions.setXYZ(i, e.x, e.y, e.z);
    }

    positions.needsUpdate = true;
  });

  if (!active || count < 1) return null;

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color={GRILL_COLORS.emberHot}
        size={0.018}
        transparent
        opacity={0.65}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
