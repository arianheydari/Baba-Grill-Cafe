import Hero from '@/components/sections/Hero';
import MenuGrillSection from '@/components/sections/MenuGrillSection';
import AboutTeaser from '@/components/sections/AboutTeaser';
import SaffronInterlude from '@/components/sections/SaffronInterlude';
import FeaturedDishes from '@/components/sections/FeaturedDishes';
import GalleryStrip from '@/components/sections/GalleryStrip';
import Testimonials from '@/components/sections/Testimonials';
import HoursLocation from '@/components/sections/HoursLocation';
import SectionDivider from '@/components/ui/SectionDivider';

export default function Home() {
  return (
    <>
      <Hero />
      <SectionDivider />
      <AboutTeaser />
      <SaffronInterlude />
      <MenuGrillSection />
      <SectionDivider />
      <FeaturedDishes />
      <GalleryStrip />
      <SectionDivider />
      <Testimonials />
      <SectionDivider />
      <HoursLocation />
    </>
  );
}
