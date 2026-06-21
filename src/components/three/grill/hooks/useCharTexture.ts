'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/** Procedural char-stripe texture for grilled meat skewers. */
export function useCharTexture(): THREE.CanvasTexture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#6B3A2A';
    ctx.fillRect(0, 0, 256, 64);

    for (let i = 0; i < 18; i++) {
      const x = i * 14 + Math.random() * 4;
      const w = 4 + Math.random() * 6;
      const alpha = 0.35 + Math.random() * 0.45;
      ctx.fillStyle = `rgba(20,8,4,${alpha})`;
      ctx.fillRect(x, 0, w, 64);
    }

    for (let i = 0; i < 800; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 64;
      ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.15})`;
      ctx.fillRect(x, y, 1, 1);
    }

    const sheen = ctx.createLinearGradient(0, 0, 0, 64);
    sheen.addColorStop(0, 'rgba(255,200,140,0.08)');
    sheen.addColorStop(0.5, 'rgba(0,0,0,0)');
    sheen.addColorStop(1, 'rgba(255,160,80,0.06)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(2, 1);
    return texture;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return texture;
}
