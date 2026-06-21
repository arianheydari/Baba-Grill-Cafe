import type { Metadata } from 'next';
import AboutPage from '@/components/about/AboutPage';

export const metadata: Metadata = {
  title: 'About | Baba Cafe & Grill',
  description:
    'The story behind Baba — a Persian kitchen rooted in Chorlton, Manchester. Meet our team and discover our commitment to authentic Iranian cooking.',
};

export default function Page() {
  return <AboutPage />;
}
