'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

/**
 * Disposes scene geometries on canvas unmount.
 * Materials/textures are left to R3F + hook cleanups — disposing them here
 * caused HMR crashes and blank pages during dev.
 */
export default function GrillSceneCleanup() {
  const { scene } = useThree();
  const disposed = useRef(false);

  useEffect(() => {
    disposed.current = false;
    return () => {
      if (disposed.current) return;
      disposed.current = true;
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
        }
      });
    };
  }, [scene]);

  return null;
}
