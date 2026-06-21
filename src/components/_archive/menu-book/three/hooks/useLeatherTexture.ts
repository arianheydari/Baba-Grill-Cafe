'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

/** Procedural dark leather texture, generated once on the client. */
export function useLeatherTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base fill — slightly lifted for contrast on dark section bg
    ctx.fillStyle = '#1A0E08';
    ctx.fillRect(0, 0, 512, 512);

    // Grain noise
    for (let i = 0; i < 60000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const brightness = Math.random() * 18 - 8;
      const alpha = Math.abs(brightness) / 75;
      ctx.fillStyle =
        brightness > 0
          ? `rgba(196,151,58,${alpha * 0.9})`
          : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(x, y, 1, 1);
    }

    // Horizontal streaks
    for (let i = 0; i < 200; i++) {
      const y = Math.random() * 512;
      const alpha = Math.random() * 0.04;
      ctx.fillStyle = `rgba(160,100,40,${alpha})`;
      ctx.fillRect(0, y, 512, Math.random() * 2);
    }

    // Vignette
    const grad = ctx.createRadialGradient(256, 256, 80, 256, 256, 360);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }, []);
}
