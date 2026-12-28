import { useEffect, useRef } from 'react';
import styles from './NewYearsEve.module.css';

const visitKey = 'baba:fireworks:2026';
let played = false;

// Paint the light falloff once. All the trailing embers reuse this texture.
function glowTexture() {
  const image = document.createElement('canvas');
  image.width = image.height = 64;
  const ctx = image.getContext('2d')!;
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, '#fffde8');
  glow.addColorStop(.08, '#ffedbb');
  glow.addColorStop(.2, '#ffbf50aa');
  glow.addColorStop(.5, '#ef83292e');
  glow.addColorStop(1, '#e8771600');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return image;
}

function makeShell(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i + Math.random()) * Math.PI * 2 / count;
    // A spherical outer shell with a smaller, faster-fading core.
    const core = i % 4 === 0;
    const speed = Math.sqrt(1 - Math.random() ** 2) * (.82 + Math.random() * .21);
    const radius = core ? speed * .52 : speed;
    return {
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle),
      gravity: .065 + Math.random() * .045,
      life: (core ? 1.1 : 1.95) + Math.random() * .85,
      phase: Math.random() * Math.PI * 2,
      size: .65 + Math.random() * .75,
    };
  });
}

function paintShell(
  ctx: CanvasRenderingContext2D, texture: HTMLCanvasElement,
  shell: ReturnType<typeof makeShell>, radius: number, age: number,
) {
  if (age < -.4 || age > 2.8) return;
  const light = (x: number, y: number, r: number, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(texture, x - r, y - r, r * 2, r * 2);
  };
  const scale = Math.max(.72, radius / 240);
  // A short, decelerating ascent, with the last embers lingering after ignition.
  if (age < .24) {
    for (let i = 0; i < 24; i++) {
      const t = i / 100 - age;
      if (t < 0 || t > .4) continue;
      const fade = (1 - i / 24) * Math.min(1, (.4 - t) * 6);
      light(radius * t * .18, radius * t * (1 + 3 * t), (i ? 4 : 11) * scale, fade);
    }
  }
  if (age < 0) return;
  light(0, 0, radius * (.4 + age), .62 * Math.exp(-age * 3.5));

  // Sample the same drag and gravity curve at earlier times for frame-rate
  // independent trails. All particles in the burst share these samples.
  const tail = Math.min(age, .18 + .5 * age, .92);
  const samples = Array.from({ length: 11 }, (_, i) => {
    const t = age - tail * i / 10;
    return { distance: radius * (1 - Math.exp(-2.15 * t)), drop: radius * t * t };
  });
  const intensity = Math.exp(-age * 1.16);
  for (const spark of shell) {
    if (age >= spark.life) continue;
    const fade = Math.min(1, (spark.life - age) * 1.4);
    const flicker = .74 + .26 * Math.sin(age * 16 + spark.phase);
    const size = scale * spark.size;
    ctx.beginPath();
    for (let i = 0; i < samples.length; i++) {
      const { distance, drop } = samples[i];
      const x = spark.x * distance;
      const y = spark.y * distance + drop * spark.gravity;
      if (i === 0) {
        light(x, y, size * 5.6, fade * flicker);
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        const shimmer = Math.sin(13 * age + spark.phase + i * 3.5);
        // Keep the tiny flecks inexpensive. Only the bright tips need a glow.
        if (shimmer > 0) {
          ctx.globalAlpha = fade * shimmer * (1 - i / 11);
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
    }
    ctx.lineWidth = size * .85;
    ctx.globalAlpha = fade * flicker * intensity;
    ctx.stroke();
  }
}

export default function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || played) return;
    try {
      if (sessionStorage.getItem(visitKey)) return;
    } catch { /* The in-memory flag also works with storage disabled. */ }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const texture = glowTexture();
    const compact = canvas.clientWidth < 768;
    const left = makeShell(compact ? 80 : 138);
    const right = makeShell(compact ? 70 : 116);
    let frame: number;
    let start: number | undefined;
    let width: number;
    let height: number;
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio, 2, Math.sqrt(2_000_000 / (width * height)));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#ffdf95';
      ctx.strokeStyle = '#ffca72';
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      canvas.width = canvas.height = 0;
    };
    const draw = (now: number) => {
      if (start === undefined) {
        start = now;
        played = true;
        try { sessionStorage.setItem(visitKey, '1'); } catch { /* Storage blocked. */ }
      }
      const elapsed = (now - start) / 1000;
      if (elapsed >= 3.95) return stop();
      ctx.clearRect(0, 0, width, height);
      const mobile = width < 768;
      const radius = Math.min(width * (mobile ? .33 : .205), height * .32);
      ctx.save();
      ctx.translate(width * (mobile ? .14 : .205), height * (mobile ? .21 : .35));
      paintShell(ctx, texture, left, radius, elapsed - .4);
      ctx.restore();
      ctx.save();
      ctx.translate(width * (mobile ? .87 : .8), height * (mobile ? .28 : .295));
      ctx.scale(-1, 1);
      paintShell(ctx, texture, right, radius * .82, elapsed - 1.13);
      ctx.restore();
      frame = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    return stop;
  }, []);

  return (
    <canvas ref={ref} aria-hidden="true" width={0} height={0} className={styles.fireworks} />
  );
}
