'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { GRILL_COLORS, GRILL_DIMS } from './constants';
import { useMetalWeatherTexture } from './hooks/useMetalWeatherTexture';

function createBowlProfile() {
  const { bowlRadius, bowlDepth, rimHeight } = GRILL_DIMS;
  return [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(bowlRadius * 0.55, 0),
    new THREE.Vector2(bowlRadius * 0.82, bowlDepth * 0.35),
    new THREE.Vector2(bowlRadius, bowlDepth * 0.72),
    new THREE.Vector2(bowlRadius * 1.02, bowlDepth + rimHeight * 0.4),
    new THREE.Vector2(bowlRadius * 0.96, bowlDepth + rimHeight),
    new THREE.Vector2(bowlRadius * 0.78, bowlDepth + rimHeight * 0.55),
  ];
}

export default function ManghalBowl() {
  const profile = useMemo(createBowlProfile, []);
  const roughnessMap = useMetalWeatherTexture();
  const { legHeight, legRadius, bowlRadius } = GRILL_DIMS;

  const legPositions = useMemo(
    () => [
      [bowlRadius * 0.55, 0, bowlRadius * 0.2],
      [-bowlRadius * 0.45, 0, -bowlRadius * 0.35],
      [0, 0, -bowlRadius * 0.55],
    ],
    [bowlRadius],
  );

  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 48]} />
        <meshStandardMaterial
          color={GRILL_COLORS.metal}
          metalness={0.88}
          roughness={0.46}
          roughnessMap={roughnessMap}
        />
      </mesh>

      <mesh position={[0, GRILL_DIMS.bowlDepth * 0.35, 0]}>
        <cylinderGeometry
          args={[
            bowlRadius * 0.88,
            bowlRadius * 0.72,
            GRILL_DIMS.bowlDepth * 0.5,
            32,
            1,
            true,
          ]}
        />
        <meshStandardMaterial
          color={GRILL_COLORS.metalMid}
          metalness={0.72}
          roughness={0.58}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Rim catch-light ring */}
      <mesh position={[0, GRILL_DIMS.bowlDepth + GRILL_DIMS.rimHeight * 0.5, 0]}>
        <torusGeometry args={[bowlRadius * 0.94, 0.004, 8, 48]} />
        <meshStandardMaterial
          color={GRILL_COLORS.rimLight}
          metalness={0.9}
          roughness={0.32}
          emissive={GRILL_COLORS.emberGold}
          emissiveIntensity={0.04}
        />
      </mesh>

      {legPositions.map(([x, , z], i) => (
        <mesh
          key={i}
          position={[x, -legHeight / 2, z]}
          castShadow
          rotation={[0.12, 0, 0]}
        >
          <cylinderGeometry args={[legRadius, legRadius * 0.85, legHeight, 8]} />
          <meshStandardMaterial
            color={GRILL_COLORS.metalHighlight}
            metalness={0.82}
            roughness={0.5}
            roughnessMap={roughnessMap}
          />
        </mesh>
      ))}
    </group>
  );
}
