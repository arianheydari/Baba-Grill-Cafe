'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

/** Procedural cream page-stack texture for the page block side faces. */
export function usePaperTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Base cream — slightly brighter for open-page readability
    ctx.fillStyle = '#F5EAD4';
    ctx.fillRect(0, 0, 256, 256);

    // Horizontal page lines every 8px
    ctx.strokeStyle = 'rgba(180,160,120,0.1)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(256, y + 0.5);
      ctx.stroke();
    }

    // Subtle cream noise
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const a = Math.random() * 0.05;
      ctx.fillStyle = `rgba(150,130,90,${a})`;
      ctx.fillRect(x, y, 1, 1);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}
