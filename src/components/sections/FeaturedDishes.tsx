'use client';

import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion';
import Image from 'next/image';
import { motion } from 'framer-motion';
import StaggerContainer, { staggerItem } from '@/components/ui/StaggerContainer';
import Button from '@/components/ui/Button';
import SectionHeader from '@/components/ui/SectionHeader';

interface Dish {
  image: string;
  name: string;
  description: string;
  tag: string;
}

const dishes: Dish[] = [
  {
    image: '/images/IMG_4881.webp',
    name: 'Koobideh',
    description:
      'Two skewers of finely minced lamb kebab, served with rice, naan or chips',
    tag: "Chef's Favourite",
  },
  {
    image: '/images/IMG_4883.webp',
    name: 'Ghormeh Sabzi',
    description:
      'Slow-braised herb and kidney bean stew, a cornerstone of Persian cuisine',
    tag: 'Traditional',
  },
  {
    image: '/images/joojeh-kebab.webp',
    name: 'Joojeh Kebab',
    description:
      'Succulent chicken breast marinated with saffron, charcoal-grilled to order',
    tag: 'Grill Favourite',
  },
  {
    image: '/images/zereshk-polo-ba-morgh.webp',
    name: 'Zereshk Polo Ba Morgh',
    description: 'Saffron infused chicken thigh with barberry and saffron rice',
    tag: 'House Special',
  },
];

function DishCard({ dish }: { dish: Dish }) {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion) {
    return (
      <motion.article
        variants={staggerItem}
        className="group relative overflow-hidden border-b-2 border-transparent bg-baba-charcoal transition-colors duration-300 hover:border-baba-gold"
      >
        <div className="relative aspect-4/3 overflow-hidden">
          <Image
            src={dish.image}
            alt={dish.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover grayscale-20 transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
          />
          <span className="absolute left-3 top-3 bg-baba-gold px-3 py-1 font-inter text-xs uppercase tracking-widest text-baba-black">
            {dish.tag}
          </span>
        </div>
        <div className="p-5">
          <h3 className="font-cormorant text-xl italic text-baba-cream">
            {dish.name}
          </h3>
          <p className="mt-1 font-inter text-sm text-baba-cream/60">
            {dish.description}
          </p>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      variants={staggerItem}
      className="relative"
      style={{ perspective: '800px' }}
    >
      <motion.div
        className="relative transform-3d will-change-transform"
        whileHover={{ rotateY: 180 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      >
        {/* Front face */}
        <div className="overflow-hidden border-b-2 border-baba-gold bg-baba-charcoal backface-hidden">
          <div className="relative aspect-4/3 overflow-hidden">
            <Image
              src={dish.image}
              alt={dish.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover grayscale-20"
            />
            <span className="absolute left-3 top-3 bg-baba-gold px-3 py-1 font-inter text-xs uppercase tracking-widest text-baba-black">
              {dish.tag}
            </span>
          </div>
          <div className="p-5">
            <h3 className="font-cormorant text-xl italic text-baba-cream">
              {dish.name}
            </h3>
            <p className="mt-1 font-inter text-sm text-baba-cream/60">
              {dish.description}
            </p>
          </div>
        </div>

        {/* Back face */}
        <div
          className={[
            'absolute inset-0 flex flex-col items-center justify-center',
            'border-t-2 border-baba-gold bg-baba-charcoal p-6 text-center',
            'backface-hidden transform-[rotateY(180deg)]',
          ].join(' ')}
        >
          <span className="mb-4 rounded-full border border-baba-gold/40 bg-baba-gold/10 px-3 py-1 font-inter text-xs uppercase tracking-widest text-baba-gold">
            {dish.tag}
          </span>
          <h3 className="font-cormorant text-2xl italic text-baba-cream">
            {dish.name}
          </h3>
          <p className="mt-3 font-inter text-sm leading-relaxed text-baba-cream/70">
            {dish.description}
          </p>
        </div>
      </motion.div>
    </motion.article>
  );
}

export default function FeaturedDishes() {
  return (
    <section className="bg-baba-black py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader
          persian="غذاهای محبوب"
          title="Signature Dishes"
          subtitle="A curated selection of our most beloved Persian classics."
        />

        <StaggerContainer className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {dishes.map((dish) => (
            <DishCard key={dish.name} dish={dish} />
          ))}
        </StaggerContainer>

        <div className="mt-12 flex justify-center">
          <Button href="/menu" variant="outline">
            View Full Menu
          </Button>
        </div>
      </div>
    </section>
  );
}
