'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GRILL_COLORS, GRILL_DIMS } from './constants';

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export default function SparkBurst({
  active,
  count,
}: {
  active: boolean;
  count: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const sparks = useRef<Spark[]>([]);
  const seeded = useRef(false);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(Math.max(count, 4) * 3), 3),
    );
    return geo;
  }, [count]);

  useEffect(() => {
    if (!active || seeded.current) return;
    seeded.current = true;

    sparks.current = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.4 + Math.random() * 0.8;
      return {
        x: (Math.random() - 0.5) * 0.15,
        y: GRILL_DIMS.coalMoundHeight * 0.6,
        z: (Math.random() - 0.5) * 0.15,
        vx: Math.cos(angle) * speed * 0.3,
        vy: 0.6 + Math.random() * 1.2,
        vz: Math.sin(angle) * speed * 0.3,
        life: 0,
        maxLife: 0.5 + Math.random() * 0.35,
      };
    });
  }, [active, count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    const arr = sparks.current;
    if (!pts || arr.length === 0) return;

    const positions = pts.geometry.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < count; i++) {
      const s = arr[i];
      if (!s) continue;
      s.life += delta;

      if (s.life < s.maxLife) {
        s.vy -= delta * 1.8;
        s.x += s.vx * delta;
        s.y += s.vy * delta;
        s.z += s.vz * delta;
      } else {
        s.y = -10;
      }

      positions.setXYZ(i, s.x, s.y, s.z);
    }

    positions.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color={GRILL_COLORS.emberGold}
        size={0.025}
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
