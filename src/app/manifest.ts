import type { MetadataRoute } from 'next';
import { SITE_NAME, THEME_COLOR } from '@/lib/metadata/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: 'Baba',
    description:
      'Authentic Persian flavours crafted with love in the heart of Manchester.',
    start_url: '/',
    display: 'standalone',
    background_color: '#09080A',
    theme_color: THEME_COLOR,
    icons: [
      {
        src: '/favicon.ico',
        sizes: '48x48',
        type: 'image/x-icon',
      },
      {
        src: '/icon.png',
        sizes: '96x96',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
