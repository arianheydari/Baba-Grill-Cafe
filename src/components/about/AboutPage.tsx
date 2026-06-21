'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import PageTransition from '@/components/ui/PageTransition';
import PersianPattern from '@/components/ui/PersianPattern';
import SectionDivider from '@/components/ui/SectionDivider';
import FadeInUp from '@/components/ui/FadeInUp';
import Button from '@/components/ui/Button';
import { BeeMark } from '@/components/layout/Logo';
import { useBooking } from '@/lib/hooks/useBooking';

const team = [
  {
    name: 'Chef Reza Ahmadi',
    role: 'Head Chef & Founder',
    image:
      'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=600&q=80',
  },
  {
    name: 'Leila Hosseini',
    role: 'Pastry & Dessert Chef',
    image:
      'https://images.unsplash.com/photo-1583394293214-28a5b42a4f81?w=600&q=80',
  },
  {
    name: 'Darius Karimi',
    role: 'Restaurant Manager',
    image:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&q=80',
  },
];

export default function AboutPage() {
  const { openModal } = useBooking();

  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative flex h-64 items-center justify-center overflow-hidden bg-baba-charcoal">
        <PersianPattern opacity={0.06} />
        <div className="relative z-10 text-center">
          <p dir="rtl" lang="fa" className="font-nastaliq text-2xl text-baba-gold">
            داستان ما
          </p>
          <h1 className="mt-1 font-cormorant text-6xl italic text-baba-cream">
            Our Story
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-16">
        {/* Why Baba */}
        <FadeInUp>
          <h2 className="font-cormorant text-4xl italic text-baba-cream">
            Why &lsquo;Baba&rsquo;?
          </h2>
          <p className="mt-4 font-inter text-base leading-relaxed text-baba-cream/70">
            In Persian, <span className="text-baba-gold">baba</span> means
            father — the keeper of family recipes, the one who gathers everyone
            around the table. Our name is a tribute to that role: to the
            patience of slow cooking, the generosity of a shared meal, and the
            quiet pride of feeding the people you love. Every plate we serve is
            an attempt to recreate that feeling of being welcomed home.
          </p>
        </FadeInUp>

        <SectionDivider className="my-12" />

        {/* The Bee */}
        <FadeInUp>
          <div className="flex items-center gap-3">
            <BeeMark size={32} />
            <h2 className="font-cormorant text-4xl italic text-baba-cream">
              The Manchester Bee
            </h2>
          </div>
          <p className="mt-4 font-inter text-base leading-relaxed text-baba-cream/70">
            The worker bee has been Manchester&rsquo;s emblem for over a century
            — a symbol of industry, community and resilience. As a Persian
            kitchen rooted in Chorlton, we carry that spirit with pride. Baba is
            a meeting of two cultures: the warmth of Iranian hospitality and the
            hard-working heart of the city we now call home.
          </p>
        </FadeInUp>

        <SectionDivider className="my-12" />

        {/* Food Philosophy */}
        <FadeInUp>
          <h2 className="font-cormorant text-4xl italic text-baba-cream">
            Our Food Philosophy
          </h2>
          <p className="mt-4 font-inter text-base leading-relaxed text-baba-cream/70">
            We believe authenticity is non-negotiable. Our saffron is sourced
            from the fields of Khorasan, our herbs are picked fresh each
            morning, and our kebabs are grilled over real charcoal — never
            shortcuts. Traditional techniques passed down through generations
            guide every khoresh that simmers for hours and every grain of rice
            steamed to a delicate tahdig crust. This is Persian cooking with
            nothing lost in translation.
          </p>
        </FadeInUp>

        <SectionDivider className="my-12" />

        {/* Team */}
        <FadeInUp>
          <h2 className="text-center font-cormorant text-4xl italic text-baba-cream">
            The Team
          </h2>
        </FadeInUp>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {team.map((member, i) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
              className="text-center"
            >
              <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-full border-2 border-baba-gold/40">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="160px"
                  className="object-cover grayscale-[20%]"
                />
              </div>
              <h3 className="mt-4 font-cormorant text-xl italic text-baba-cream">
                {member.name}
              </h3>
              <p className="font-inter text-xs uppercase tracking-widest text-baba-gold/70">
                {member.role}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <section className="border-t border-baba-gold/15 bg-baba-charcoal py-16 text-center">
        <h2 className="font-cormorant text-4xl italic text-baba-cream">
          Join us at the table
        </h2>
        <div className="mt-6 flex justify-center">
          <Button onClick={openModal}>Book a Table</Button>
        </div>
      </section>
    </PageTransition>
  );
}
