'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GRILL_COLORS, GRILL_DIMS } from './constants';
import { useCoalFlicker } from './hooks/useCoalFlicker';

interface CoalChunk {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: number;
}

function createCoalLayout(count: number): CoalChunk[] {
  const { coalMoundRadius, coalMoundHeight } = GRILL_DIMS;
  const chunks: CoalChunk[] = [];
  let seed = 42;

  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483647;
  };

  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * coalMoundRadius;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const radial = dist / coalMoundRadius;
    const y =
      coalMoundHeight * (1 - radial * radial) * (0.55 + rand() * 0.45) +
      rand() * 0.012;

    chunks.push({
      position: new THREE.Vector3(x, y + 0.02, z),
      rotation: new THREE.Euler(rand() * 2, rand() * 2, rand() * 2),
      scale: 0.045 + rand() * 0.055,
    });
  }

  return chunks;
}

export default function CoalBed({
  glow,
  fireActive,
  coalCount,
}: {
  glow: number;
  fireActive: boolean;
  coalCount: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const flickerRef = useCoalFlicker(fireActive);
  const ashColor = useMemo(() => new THREE.Color(GRILL_COLORS.ash), []);
  const hotColor = useMemo(() => new THREE.Color(GRILL_COLORS.emberHot), []);
  const coals = useMemo(() => createCoalLayout(coalCount), [coalCount]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    coals.forEach((coal, i) => {
      dummy.position.copy(coal.position);
      dummy.rotation.copy(coal.rotation);
      dummy.scale.setScalar(coal.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [coals]);

  useFrame(() => {
    const mat = materialRef.current;
    if (!mat) return;

    const flicker = flickerRef.current;
    const intensity = glow * flicker;

    mat.emissiveIntensity = intensity * 2.4;
    mat.emissive.set(
      intensity > 0.05 ? GRILL_COLORS.emberCore : GRILL_COLORS.ashDark,
    );
    mat.color.lerpColors(ashColor, hotColor, Math.min(intensity * 0.85, 1));
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, coalCount]} castShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        ref={materialRef}
        color={GRILL_COLORS.ash}
        emissive={GRILL_COLORS.emberCore}
        emissiveIntensity={0}
        roughness={0.92}
        metalness={0.08}
      />
    </instancedMesh>
  );
}
