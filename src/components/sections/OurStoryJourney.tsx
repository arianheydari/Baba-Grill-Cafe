'use client';

import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  PIN_SCROLL_END,
  STORY_COPY,
  STORY_PAIRS,
  STORY_ROW_MIN_H,
  type StoryPair,
} from '@/lib/data/ourStory';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PATH_D =
  'M118.5 0.5H701.5V266.5L0.5 273.5V564.5H797.5V845.5';
const VIEWBOX_W = 798;
const VIEWBOX_H = 846;

const HIDDEN = {
  opacity: 0,
  y: 30,
  filter: 'blur(10px)',
};

const VISIBLE = {
  opacity: 1,
  y: 0,
  filter: 'blur(0px)',
};

/** Text follows image within each beat */
const TEXT_REVEAL_LAG = 0.1;

/** Focus a row inside the pinned viewport — mobile sits higher so the SVG path stays visible */
function getRowFocusY(row: HTMLElement, viewportH: number) {
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const focusRatio = isMobile ? 0.36 : 0.5;
  const rowCenter = row.offsetTop + row.offsetHeight / 2;
  return viewportH * focusRatio - rowCenter;
}

function StoryPhotoFrame({
  image,
  priority = false,
}: {
  image: StoryPair['image'];
  priority?: boolean;
}) {
  const rotate = image.rotate ?? '0deg';

  return (
    <div
      className="relative w-[92vw] md:w-full md:max-w-[var(--story-img-max-desktop)]"
      style={{
        maxWidth: image.mobileMaxWidth,
        aspectRatio: image.aspectRatio,
        ['--story-img-max-desktop' as string]: image.maxWidth,
      }}
    >
      <div
        className="story-photo-shadow absolute inset-0 rounded-sm bg-baba-charcoal/90"
        style={{
          transform: `${rotate} translate(7px, 11px)`,
        }}
        aria-hidden
      />
      <div
        className="story-photo-frame relative h-full w-full overflow-hidden rounded-sm ring-1 ring-baba-gold/25"
        style={{ transform: rotate }}
      >
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority={priority}
          loading={priority ? undefined : 'lazy'}
          sizes="(max-width: 767px) 92vw, 56vw"
          className="object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-sm bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(9,8,10,0.5)_100%)]"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 border-l border-t border-baba-gold/55"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 border-r border-t border-baba-gold/55"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b border-l border-baba-gold/55"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b border-r border-baba-gold/55"
          aria-hidden
        />
      </div>
    </div>
  );
}

function StoryPairRow({
  pair,
  priority = false,
}: {
  pair: StoryPair;
  priority?: boolean;
}) {
  const { image } = pair;
  const imageFirst = pair.imageSide === 'left';

  return (
    <article
      data-story-row={pair.id}
      className={`${STORY_ROW_MIN_H} flex flex-col items-center justify-center px-4 py-6 md:gap-14 md:px-10 md:py-12 ${
        imageFirst ? 'md:flex-row' : 'md:flex-row-reverse'
      }`}
    >
      <div
        className={`flex w-full max-w-[min(100%,44rem)] flex-col items-center gap-3 md:max-w-none md:gap-14 ${
          imageFirst ? 'md:flex-row' : 'md:flex-row-reverse'
        }`}
      >
        <div
          data-story-pic={pair.id}
          className="flex w-full shrink-0 justify-center md:w-[56%]"
        >
          <StoryPhotoFrame image={image} priority={priority} />
        </div>

        <div
          data-story-text={pair.id}
          className="w-full md:w-[45%]"
        >
          <div className="story-reveal-card rounded-sm bg-baba-black/55 px-4 py-3 backdrop-blur-sm md:px-6 md:py-5">
            {pair.id === 1 && (
              <p className="font-cormorant text-base italic leading-relaxed text-baba-cream md:text-xl md:leading-relaxed">
                The word{' '}
                <span className="text-baba-gold not-italic">Baba</span> means
                father—a symbol of family, tradition, and generosity. Inspired
                by the warmth of Persian hospitality, Baba was created to bring
                people together over great food and memorable experiences.
              </p>
            )}

            {pair.id === 2 && (
              <div className="space-y-4 font-inter text-sm leading-6 text-baba-cream/85 md:space-y-5 md:text-lg md:leading-7">
                <p>{STORY_COPY.beatB1}</p>
                <p>{STORY_COPY.beatB2}</p>
              </div>
            )}

            {pair.id === 3 && (
              <div className="border-t border-baba-gold/45 pt-4 text-center md:pt-6">
                <p className="font-cormorant text-2xl italic leading-snug text-baba-gold-light md:text-3xl md:leading-tight lg:text-4xl">
                  {STORY_COPY.beatC}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function OurStoryJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const pin = pinRef.current;
      const track = trackRef.current;
      const path = pathRef.current;
      if (!section || !pin || !track || !path) return;

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;

      const length = path.getTotalLength();
      const intro = section.querySelector<HTMLElement>('[data-story-intro]');
      const rows = gsap.utils.toArray<HTMLElement>(
        section.querySelectorAll('[data-story-row]'),
      );
      const pics = gsap.utils.toArray<HTMLElement>(
        section.querySelectorAll('[data-story-pic]'),
      );
      const texts = gsap.utils.toArray<HTMLElement>(
        section.querySelectorAll('[data-story-text]'),
      );

      const pathAt = (progress: number) => length * (1 - progress);

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener('resize', refresh);
      document.fonts?.ready?.then(refresh);

      if (prefersReducedMotion) {
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: 0 });
        gsap.set([intro, ...pics, ...texts], VISIBLE);
        return () => window.removeEventListener('resize', refresh);
      }

      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.set(intro, HIDDEN);
      gsap.set(pics, HIDDEN);
      gsap.set(texts, HIDDEN);

      const focusRow = (index: number) =>
        getRowFocusY(rows[index], window.innerHeight);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          pin,
          start: 'top top',
          end: PIN_SCROLL_END,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      const segmentDuration = 0.32;

      const revealBeat = (index: number) => {
        tl.to(
          pics[index],
          { ...VISIBLE, ease: 'power2.out', duration: segmentDuration },
          '<',
        );
        tl.to(
          texts[index],
          {
            ...VISIBLE,
            ease: 'power2.out',
            duration: segmentDuration - TEXT_REVEAL_LAG,
          },
          `<+=${TEXT_REVEAL_LAG}`,
        );
      };

      tl.to(intro, {
        ...VISIBLE,
        ease: 'power2.out',
        duration: 0.22,
      });

      tl.to(
        track,
        {
          y: () => focusRow(0),
          ease: 'none',
          duration: segmentDuration,
        },
        '>',
      );
      tl.to(
        path,
        {
          strokeDashoffset: pathAt(1 / 3),
          ease: 'none',
          duration: segmentDuration,
        },
        '<',
      );
      revealBeat(0);

      tl.to(
        track,
        {
          y: () => focusRow(1),
          ease: 'none',
          duration: segmentDuration,
        },
        '>',
      );
      tl.to(
        path,
        {
          strokeDashoffset: pathAt(2 / 3),
          ease: 'none',
          duration: segmentDuration,
        },
        '<',
      );
      revealBeat(1);

      tl.to(
        track,
        {
          y: () => focusRow(2),
          ease: 'none',
          duration: segmentDuration,
        },
        '>',
      );
      tl.to(
        path,
        { strokeDashoffset: 0, ease: 'none', duration: segmentDuration },
        '<',
      );
      revealBeat(2);

      tl.to({}, { duration: 0.14 }, '>');

      return () => window.removeEventListener('resize', refresh);
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="our-story"
      ref={sectionRef}
      aria-label="Our story"
      className="relative scroll-mt-28 bg-baba-black md:scroll-mt-32"
    >
        <div
          ref={pinRef}
          className="relative h-screen w-full overflow-hidden motion-reduce:h-auto motion-reduce:overflow-visible"
        >
        <Image
          src="/Bottom/IMG_7544.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="z-0 object-cover object-center"
          aria-hidden
        />
        <div
          className="absolute inset-0 z-0 bg-gradient-to-b from-baba-black/40 via-baba-burgundy/10 to-baba-black/60"
          aria-hidden
        />
        <div
          className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_85%_55%_at_50%_38%,rgba(196,151,58,0.14),transparent_68%)]"
          aria-hidden
        />
        <div
          className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_45%_35%_at_15%_75%,rgba(196,151,58,0.08),transparent_60%)]"
          aria-hidden
        />
        <div
          className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_40%_30%_at_88%_22%,rgba(232,200,122,0.06),transparent_55%)]"
          aria-hidden
        />

        <div
          ref={trackRef}
          className="relative z-20 flex w-full flex-col will-change-transform"
        >
          <div className="pointer-events-none absolute inset-0 z-10 h-full w-full">
            <svg
              className="h-full w-full"
              viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
              preserveAspectRatio="xMidYMid meet"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <defs>
                <filter
                  id="story-line-glow"
                  x="-50%"
                  y="-50%"
                  width="200%"
                  height="200%"
                  filterUnits="objectBoundingBox"
                >
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                ref={pathRef}
                d={PATH_D}
                stroke="#C4973A"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#story-line-glow)"
                className="drop-shadow-[0_0_16px_rgba(196,151,58,0.75)]"
              />
            </svg>
          </div>

          <div className="relative z-20 flex flex-col">
            <header
              data-story-intro
              className="flex min-h-[22vh] flex-col items-center justify-center px-6 text-center md:min-h-[35vh]"
            >
              <p
                dir="rtl"
                lang="fa"
                className="font-nastaliq text-xl text-baba-gold md:text-2xl"
              >
                {STORY_COPY.eyebrow}
              </p>
              <h2 className="mt-2 font-cormorant text-4xl italic text-baba-cream md:text-5xl">
                {STORY_COPY.title}
              </h2>
              <hr className="mx-auto mt-5 w-16 border-baba-gold/40" />
            </header>

            {STORY_PAIRS.map((pair, index) => (
              <StoryPairRow
                key={pair.id}
                pair={pair}
                priority={index === 0}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
