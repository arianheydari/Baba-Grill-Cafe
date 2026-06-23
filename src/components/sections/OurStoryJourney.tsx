'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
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

/** Focus a row inside the pinned viewport — mobile sits higher so the SVG path stays visible */
function getRowFocusY(row: HTMLElement, viewportH: number) {
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const focusRatio = isMobile ? 0.36 : 0.5;
  const rowCenter = row.offsetTop + row.offsetHeight / 2;
  return viewportH * focusRatio - rowCenter;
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
      {/* Mobile: image + text stay grouped; desktop: alternating zig-zag */}
      <div
        className={`flex w-full max-w-[min(100%,22rem)] flex-col items-center gap-3 md:max-w-none md:gap-14 ${
          imageFirst ? 'md:flex-row' : 'md:flex-row-reverse'
        }`}
      >
        <div
          data-story-pic={pair.id}
          className="flex w-full shrink-0 justify-center md:w-[42%]"
        >
          <div
            className="story-reveal-card relative w-[46vw] overflow-hidden rounded-sm shadow-[0_16px_40px_rgba(0,0,0,0.45)] ring-1 ring-baba-gold/20 md:w-full md:max-w-[var(--story-img-max-desktop)] md:shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
            style={{
              maxWidth: image.mobileMaxWidth,
              aspectRatio: image.aspectRatio,
              transform: image.rotate ? `rotate(${image.rotate})` : undefined,
              ['--story-img-max-desktop' as string]: image.maxWidth,
            }}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={priority}
              loading={priority ? undefined : 'lazy'}
              sizes="(max-width: 767px) 46vw, 42vw"
              className="object-cover"
            />
          </div>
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
              <p className="font-inter text-sm leading-6 text-baba-cream/85 md:text-lg md:leading-7">
                {STORY_COPY.beatB}
              </p>
            )}

            {pair.id === 3 && (
              <>
                <p className="border-t border-baba-gold/20 pt-3 font-cormorant text-lg italic leading-relaxed text-baba-gold-light md:pt-4 md:text-2xl">
                  {STORY_COPY.beatC}
                </p>
                <div data-story-cta className="mt-4 md:mt-6">
                  <Link
                    href={STORY_COPY.ctaHref}
                    className="group inline-flex items-center gap-2 rounded-sm font-inter text-xs uppercase tracking-widest text-baba-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-baba-gold md:text-sm"
                  >
                    <span className="relative">
                      {STORY_COPY.ctaLabel}
                      <span className="absolute -bottom-1 left-0 h-px w-0 bg-baba-gold transition-all duration-300 group-hover:w-full" />
                    </span>
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </>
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

      const pathAt = (progress: number) => length * (1 - progress);

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener('resize', refresh);
      document.fonts?.ready?.then(refresh);

      if (prefersReducedMotion) {
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: 0 });
        gsap.set([intro, ...rows], VISIBLE);
        return () => window.removeEventListener('resize', refresh);
      }

      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.set(intro, HIDDEN);
      gsap.set(rows, HIDDEN);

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

      // Intro header
      tl.to(intro, {
        ...VISIBLE,
        ease: 'power2.out',
        duration: 0.22,
      });

      // ── Sequence 1: line segment 1 + pair 1 ──────────────────────────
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
      tl.to(
        rows[0],
        { ...VISIBLE, ease: 'power2.out', duration: segmentDuration },
        '<',
      );

      // ── Sequence 2: line segment 2 + pair 2 ──────────────────────────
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
      tl.to(
        rows[1],
        { ...VISIBLE, ease: 'power2.out', duration: segmentDuration },
        '<',
      );

      // ── Sequence 3: line segment 3 + pair 3 ──────────────────────────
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
      tl.to(
        rows[2],
        { ...VISIBLE, ease: 'power2.out', duration: segmentDuration },
        '<',
      );

      // Hold finale before unpin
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
        className="relative h-screen w-full overflow-hidden"
      >
        {/* Layer 0 — pinned textured background */}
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
          className="absolute inset-0 z-0 bg-gradient-to-b from-baba-black/35 via-baba-black/15 to-baba-black/55"
          aria-hidden
        />

        {/* Layer 20 — tall vertical track (rows scroll through the pin window) */}
        <div
          ref={trackRef}
          className="relative z-20 flex w-full flex-col will-change-transform"
        >
          {/* Layer 10 — golden path spans the full track height */}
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

          {/* Content rows — flex column, each pair in its own band */}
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
