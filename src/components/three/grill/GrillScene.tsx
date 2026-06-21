'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import GrillLighting from './GrillLighting';
import GrillGroup from './GrillGroup';
import SparkBurst from './SparkBurst';
import EmberParticles from './EmberParticles';
import SmokeParticles from './SmokeParticles';
import SmokeBackdrop from './SmokeBackdrop';
import GrillPostProcessing from './GrillPostProcessing';
import GrillSceneCleanup from './GrillSceneCleanup';
import {
  useGrillAnimation,
  type GrillState,
} from './hooks/useGrillAnimation';
import { useAdaptiveQuality } from './hooks/useAdaptiveQuality';
import {
  GRILL_CAMERA,
  GRILL_LAYOUT_SCALE,
  QUALITY_PRESETS,
  type GrillQualityTier,
} from './constants';

function CameraRig({ isMobile }: { isMobile: boolean }) {
  const { camera } = useThree();
  const config = isMobile ? GRILL_CAMERA.mobile : GRILL_CAMERA.desktop;
  const lookAt = useRef(new THREE.Vector3(...config.lookAt));

  useEffect(() => {
    camera.position.set(
      config.position[0],
      config.position[1],
      config.position[2],
    );
    camera.lookAt(lookAt.current);
  }, [camera, config]);

  useFrame(() => {
    camera.lookAt(lookAt.current);
  });

  return null;
}

function Scene({
  start,
  instant,
  tier,
  isMobile,
  selectedCategory,
  onStateChange,
}: {
  start: boolean;
  instant: boolean;
  tier: GrillQualityTier;
  isMobile: boolean;
  selectedCategory: string;
  onStateChange?: (state: GrillState) => void;
}) {
  const preset = QUALITY_PRESETS[tier];
  const { state, glow, fireIntensity, sparksActive, fireActive } =
    useGrillAnimation(start, { instant });
  const adaptiveScale = useAdaptiveQuality(preset.adaptiveQuality);
  const layoutScale = isMobile
    ? GRILL_LAYOUT_SCALE.mobile
    : GRILL_LAYOUT_SCALE.desktop;
  const swayScale = instant ? 0 : isMobile ? 0.5 : 1;

  const counts = useMemo(
    () => ({
      coal: Math.max(16, Math.round(preset.coalCount * adaptiveScale)),
      ember: Math.max(2, Math.round(preset.emberCount * adaptiveScale)),
      spark: Math.max(4, Math.round(preset.sparkCount * adaptiveScale)),
    }),
    [preset, adaptiveScale],
  );

  const enableBloom = preset.bloom && glow > 0.15;

  useEffect(() => {
    onStateChange?.(state);
  }, [state, onStateChange]);

  return (
    <>
      <GrillSceneCleanup />
      <GrillLighting
        glow={glow}
        fireIntensity={fireIntensity}
        castShadow={preset.shadows}
      />
      <CameraRig isMobile={isMobile} />
      <SmokeBackdrop
        active={fireActive}
        glow={glow}
        isLowTier={tier === 'low'}
      />
      <group scale={layoutScale}>
        <GrillGroup
          glow={glow}
          fireActive={fireActive}
          grillState={state}
          coalCount={counts.coal}
          selectedCategory={selectedCategory}
          swayScale={swayScale}
        />
        <SparkBurst active={sparksActive} count={counts.spark} />
        <EmberParticles active={fireActive} count={counts.ember} />
        <SmokeParticles
          active={fireActive}
          glow={glow}
          cloudCount={preset.smokeClouds}
          isLowTier={tier === 'low'}
        />
      </group>
      <GrillPostProcessing enabled={enableBloom} />
    </>
  );
}

export default function GrillScene({
  start,
  tier,
  isMobile,
  instant = false,
  selectedCategory,
  onStateChange,
}: {
  start: boolean;
  tier: GrillQualityTier;
  isMobile: boolean;
  instant?: boolean;
  selectedCategory: string;
  onStateChange?: (state: GrillState) => void;
}) {
  const [pageVisible, setPageVisible] = useState(true);
  const preset = QUALITY_PRESETS[tier];
  const cameraConfig = isMobile ? GRILL_CAMERA.mobile : GRILL_CAMERA.desktop;

  useEffect(() => {
    const onVisibility = () => {
      setPageVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <Canvas
      shadows={preset.shadows}
      frameloop={pageVisible ? 'always' : 'never'}
      camera={{
        position: [...cameraConfig.position],
        fov: cameraConfig.fov,
      }}
      style={{ background: 'transparent' }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={preset.dpr}
      onCreated={({ gl }) => {
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Scene
        start={start}
        instant={instant}
        tier={tier}
        isMobile={isMobile}
        selectedCategory={selectedCategory}
        onStateChange={onStateChange}
      />
    </Canvas>
  );
}
