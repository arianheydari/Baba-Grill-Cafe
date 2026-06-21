'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/** Procedural roughness variation for weathered manghal metal. */
export function useMetalWeatherTexture(): THREE.CanvasTexture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 12000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 110 + Math.random() * 80;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 1 + Math.random() * 2, 1);
    }

    for (let i = 0; i < 80; i++) {
      const y = Math.random() * 512;
      const v = 90 + Math.random() * 40;
      ctx.fillStyle = `rgba(${v},${v},${v},0.25)`;
      ctx.fillRect(0, y, 512, 2 + Math.random() * 4);
    }

    const patina = ctx.createRadialGradient(180, 320, 20, 180, 320, 180);
    patina.addColorStop(0, 'rgba(140,110,70,0.18)');
    patina.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = patina;
    ctx.fillRect(0, 0, 512, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.2, 1.2);
    return tex;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return texture;
}
