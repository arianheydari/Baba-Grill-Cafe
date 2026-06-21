'use client';

import { Bloom, EffectComposer } from '@react-three/postprocessing';

/** Desktop-only bloom on ember hotspots. */
export default function GrillPostProcessing({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        luminanceThreshold={0.78}
        luminanceSmoothing={0.35}
        intensity={0.42}
        mipmapBlur
      />
    </EffectComposer>
  );
}
