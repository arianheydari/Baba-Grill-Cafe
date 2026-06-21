'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import BookLighting from './BookLighting';
import BookGroup from './BookGroup';
import { useBookAnimation, type AnimationState } from './hooks/useBookAnimation';
import { BOOK_LAYOUT_SCALE, CAMERA } from './constants';

function CameraRig({
  state,
  isMobile,
  instant,
}: {
  state: AnimationState;
  isMobile: boolean;
  instant: boolean;
}) {
  const { camera } = useThree();
  const config = isMobile ? CAMERA.mobile : CAMERA.desktop;
  const target = useRef(
    new THREE.Vector3(
      config.present.x,
      config.present.y,
      config.present.z,
    ),
  );
  const snapped = useRef(instant);

  useEffect(() => {
    if (instant && (state === 'open' || state === 'opening')) {
      camera.position.set(config.open.x, config.open.y, config.open.z);
      camera.lookAt(0, 0.05, 0);
      snapped.current = true;
    }
  }, [instant, state, camera, config.open.x, config.open.y, config.open.z]);

  useFrame(() => {
    if (state === 'open' || state === 'opening') {
      target.current.set(config.open.x, config.open.y, config.open.z);
    } else {
      target.current.set(config.present.x, config.present.y, config.present.z);
    }
    const lerpFactor = instant || snapped.current ? 1 : 0.06;
    camera.position.lerp(target.current, lerpFactor);
    camera.lookAt(0, 0.05, 0);
  });

  return null;
}

function Scene({
  isMobile,
  start,
  instant,
  onStateChange,
}: {
  isMobile: boolean;
  start: boolean;
  instant: boolean;
  onStateChange?: (state: AnimationState) => void;
}) {
  const { state, coverRotation, bookY, bookScale } = useBookAnimation(start, {
    instant,
  });
  const layoutScale = isMobile
    ? BOOK_LAYOUT_SCALE.mobile
    : BOOK_LAYOUT_SCALE.desktop;

  useEffect(() => {
    onStateChange?.(state);
  }, [state, onStateChange]);

  return (
    <>
      <BookLighting />
      <CameraRig state={state} isMobile={isMobile} instant={instant} />
      <BookGroup
        state={state}
        coverRotation={coverRotation}
        bookY={bookY}
        bookScale={bookScale}
        layoutScale={layoutScale}
        swayScale={instant ? 0 : isMobile ? 0.5 : 1}
      />
    </>
  );
}

export default function BookScene({
  start,
  isMobile,
  instant = false,
  onStateChange,
}: {
  start: boolean;
  isMobile: boolean;
  instant?: boolean;
  onStateChange?: (state: AnimationState) => void;
}) {
  const [pageVisible, setPageVisible] = useState(true);
  const cameraConfig = isMobile ? CAMERA.mobile : CAMERA.desktop;

  useEffect(() => {
    const onVisibility = () => {
      setPageVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <Canvas
      shadows
      frameloop={pageVisible ? 'always' : 'never'}
      camera={{
        position: [
          cameraConfig.present.x,
          cameraConfig.present.y,
          cameraConfig.present.z,
        ],
        fov: cameraConfig.fov,
      }}
      style={{ background: 'transparent' }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={isMobile ? [1, 1] : [1, 1.5]}
      onCreated={({ gl }) => {
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
      }}
    >
      <Scene
        isMobile={isMobile}
        start={start}
        instant={instant}
        onStateChange={onStateChange}
      />
    </Canvas>
  );
}
