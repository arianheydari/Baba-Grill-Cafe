'use client';

import { GRILL_COLORS } from './constants';

export default function GrillLighting({
  glow,
  fireIntensity,
  castShadow,
}: {
  glow: number;
  fireIntensity: number;
  castShadow: boolean;
}) {
  return (
    <>
      <ambientLight intensity={0.18} color={GRILL_COLORS.fillLight} />

      <directionalLight
        intensity={0.38}
        color={GRILL_COLORS.keyLight}
        position={[-1.6, 2.8, 2.4]}
        castShadow={castShadow}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-camera-left={-2}
        shadow-camera-right={2}
        shadow-camera-top={2}
        shadow-camera-bottom={-2}
      />

      {/* Primary fire uplight — tied to ignition */}
      <pointLight
        intensity={fireIntensity * 3.2}
        color={GRILL_COLORS.fireLight}
        position={[0, -0.04, 0.05]}
        distance={2.4}
        decay={2}
      />

      {/* Coal ember fill */}
      <pointLight
        intensity={0.4 + glow * 0.45}
        color={GRILL_COLORS.emberHot}
        position={[0, 0.05, 0.12]}
        distance={1.6}
        decay={2}
      />

      {/* Gold rim — separates grill from baba-black void */}
      <pointLight
        intensity={0.55 + glow * 0.15}
        color={GRILL_COLORS.rimLight}
        position={[1.1, 0.55, -0.9]}
        distance={4.5}
        decay={2}
      />

      {/* Soft back-left fill for skewer readability */}
      <pointLight
        intensity={0.22}
        color={GRILL_COLORS.keyLight}
        position={[-1.4, 1.2, 1.6]}
        distance={5}
        decay={2}
      />
    </>
  );
}
