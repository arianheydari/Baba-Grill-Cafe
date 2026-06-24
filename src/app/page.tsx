import dynamic from 'next/dynamic';
import Hero from '@/components/sections/Hero';
import SectionDivider from '@/components/ui/SectionDivider';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.home);

const OurStoryJourney = dynamic(
  () => import('@/components/sections/OurStoryJourney'),
  {
    loading: () => (
      <div className="h-screen bg-baba-black" aria-hidden />
    ),
  },
);

const MenuGrillSection = dynamic(
  () => import('@/components/sections/MenuGrillSection'),
);

const SaffronInterlude = dynamic(
  () => import('@/components/sections/SaffronInterlude'),
);

const FeaturedDishes = dynamic(
  () => import('@/components/sections/FeaturedDishes'),
);

const Testimonials = dynamic(
  () => import('@/components/sections/Testimonials'),
);

const HoursLocation = dynamic(
  () => import('@/components/sections/HoursLocation'),
);

export default function Home() {
  return (
    <>
      <Hero />
      <OurStoryJourney />
      <MenuGrillSection />
      <SaffronInterlude />
      <SectionDivider />
      <FeaturedDishes />
      <SectionDivider />
      <Testimonials />
      <SectionDivider />
      <HoursLocation />
    </>
  );
}
