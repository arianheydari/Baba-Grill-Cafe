import Hero from '@/components/sections/Hero';
import MenuHeroSection from '@/components/sections/MenuHeroSection';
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
      <MenuHeroSection />
      <SectionDivider />
      <AboutTeaser />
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
