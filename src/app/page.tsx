import Hero from '@/components/sections/Hero';
import MenuBookSection from '@/components/sections/MenuBookSection';
import AboutTeaser from '@/components/sections/AboutTeaser';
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
      <MenuBookSection />
      <SectionDivider />
      <AboutTeaser />
      <SectionDivider />
      <FeaturedDishes />
      <GalleryStrip />
      <SectionDivider />
      <Testimonials />
      <HoursLocation />
    </>
  );
}
