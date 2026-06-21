'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import BookLighting from './BookLighting';
import BookGroup from './BookGroup';
import { useBookAnimation, type AnimationState } from './hooks/useBookAnimation';

const OPEN_CAM = new THREE.Vector3(0, 0.5, 4.5);

function CameraRig({ state }: { state: AnimationState }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0.8, 5));

  useFrame(() => {
    if (state === 'open' || state === 'opening') {
      target.current.copy(OPEN_CAM);
    }
    camera.position.lerp(target.current, 0.04);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function Scene({
  start,
  enableControls,
  swayScale,
  selectedCategory,
  setSelectedCategory,
}: {
  start: boolean;
  enableControls: boolean;
  swayScale: number;
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
}) {
  const { state, coverRotation, bookY, bookScale, isContentVisible } =
    useBookAnimation(start);

  return (
    <>
      <BookLighting />
      <CameraRig state={state} />
      <BookGroup
        state={state}
        coverRotation={coverRotation}
        bookY={bookY}
        bookScale={bookScale}
        isContentVisible={isContentVisible}
        swayScale={swayScale}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />
      {enableControls && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minAzimuthAngle={-Math.PI / 6}
          maxAzimuthAngle={Math.PI / 6}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 2.2}
          enableDamping
          dampingFactor={0.05}
          enabled={state === 'open'}
        />
      )}
    </>
  );
}

export default function BookScene({
  start,
  isMobile,
  selectedCategory,
  setSelectedCategory,
}: {
  start: boolean;
  isMobile: boolean;
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
}) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0.8, 5], fov: 38 }}
      style={{ background: 'transparent' }}
      gl={{ antialias: true, alpha: true }}
      dpr={isMobile ? [1, 1] : [1, 1.5]}
    >
      <Scene
        start={start}
        enableControls={!isMobile}
        swayScale={isMobile ? 0.5 : 1}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />
    </Canvas>
  );
}
