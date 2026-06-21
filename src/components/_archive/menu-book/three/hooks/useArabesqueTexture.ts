'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

/** Eight-pointed star outline (two overlapping squares rotated 45°). */
function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  for (const rot of [0, Math.PI / 4]) {
    ctx.save();
    ctx.rotate(rot);
    ctx.strokeRect(-size / 2, -size / 2, size, size);
    ctx.restore();
  }
  ctx.restore();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx + size, cy);
  ctx.lineTo(cx, cy + size);
  ctx.lineTo(cx - size, cy);
  ctx.closePath();
  ctx.stroke();
}

/** Procedural gold arabesque border + central mandala on a transparent canvas. */
export function useArabesqueTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 512);
    ctx.strokeStyle = '#D4A843';

    // Border frames
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 20, 512 - 40, 512 - 40);
    ctx.globalAlpha = 0.5;
    ctx.strokeRect(32, 32, 512 - 64, 512 - 64);

    // Corner ornaments
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 0.8;
    const corners: Array<[number, number]> = [
      [40, 40],
      [512 - 40, 40],
      [40, 512 - 40],
      [512 - 40, 512 - 40],
    ];
    corners.forEach(([x, y]) => drawStar(ctx, x, y, 20));

    // Edge diamonds (3 per edge, between corners)
    const edgePositions = [0.5];
    [0.3, 0.5, 0.7].forEach((t) => {
      void edgePositions;
      const p = 40 + t * (512 - 80);
      drawDiamond(ctx, p, 26, 5); // top
      drawDiamond(ctx, p, 512 - 26, 5); // bottom
      drawDiamond(ctx, 26, p, 5); // left
      drawDiamond(ctx, 512 - 26, p, 5); // right
    });

    // Central mandala — 3 concentric rotated squares
    const radii = [40, 30, 20];
    const alphas = [0.4, 0.5, 0.6];
    radii.forEach((r, i) => {
      ctx.globalAlpha = alphas[i];
      ctx.save();
      ctx.translate(256, 256);
      ctx.rotate((i * 15 * Math.PI) / 180);
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.restore();
    });

    ctx.globalAlpha = 1;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}
