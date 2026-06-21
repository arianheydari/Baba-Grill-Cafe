import dynamic from 'next/dynamic';
import MenuGrillSection from '@/components/sections/MenuGrillSection';

const MenuBookSection = dynamic(
  () => import('@/components/_archive/menu-book/sections/MenuBookSection'),
  { ssr: false },
);

/**
 * Homepage menu section — 2D menu explorer by default.
 * Set `NEXT_PUBLIC_MENU_HERO=book` to restore the archived 3D book.
 */
export default function MenuHeroSection() {
  if (process.env.NEXT_PUBLIC_MENU_HERO === 'book') {
    return <MenuBookSection />;
  }

  return <MenuGrillSection />;
}
