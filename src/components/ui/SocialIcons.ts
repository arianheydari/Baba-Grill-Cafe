import { createLucideIcon } from 'lucide-react';

// Lucide 1 no longer ships brand icons.
export const Instagram = createLucideIcon('Instagram', [
  ['rect', { x: 2, y: 2, width: 20, height: 20, rx: 6, key: 'frame' }],
  ['circle', { cx: 12, cy: 12, r: 4.5, key: 'lens' }],
  ['circle', { cx: 17.5, cy: 6.5, r: 0.25, key: 'flash' }],
]);

export const Facebook = createLucideIcon('Facebook', [
  ['path', {
    d: 'M10 22v-9H7V9.5h3V7c0-3.3 1.8-5 5-5h3v3.5h-2.5C14.4 5.5 14 6 14 7v2.5h4l-.6 3.5H14v9z',
    key: 'f',
  }],
]);
