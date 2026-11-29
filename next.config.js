/** @type {import('next').NextConfig} */
// STATIC_EXPORT=1 (npm run build:static) produces a static out/ folder for
// Cloudflare. Without it the config is unchanged from master (Vercel build).
const staticExport = process.env.STATIC_EXPORT === '1';

const nextConfig = {
  ...(staticExport ? { output: 'export' } : {}),
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  images: {
    ...(staticExport ? { unoptimized: true } : { formats: ['image/avif', 'image/webp'] }),
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

module.exports = nextConfig;
