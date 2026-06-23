'use client';

import { useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { menu, type MenuCategory } from '@/lib/data/menu';
import styles from './Menu3DScrollShowcase.module.css';

const PREFERRED_CATEGORY_IDS = [
  'cold-mezze',
  'hot-mezze',
  'kebabs',
  'stews',
  'drinks',
  'desserts',
] as const;

const WATERMARK_BY_ID: Record<string, string> = {
  'cold-mezze': 'MEZZE',
  'hot-mezze': 'MEZZE',
  kebabs: 'KEBABS',
  stews: 'STEWS',
  drinks: 'DRINKS',
  desserts: 'DESSERTS',
};

function getWatermarkWord(category: MenuCategory) {
  return (
    WATERMARK_BY_ID[category.id] ??
    category.name.split(' ').pop()?.toUpperCase() ??
    category.name.toUpperCase()
  );
}

function getHeroImage(category: MenuCategory) {
  return (
    category.heroImage ??
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&q=80'
  );
}

export default function Menu3DScrollShowcase() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const contentRefs = useRef<Array<HTMLDivElement | null>>([]);
  const visualRefs = useRef<Array<HTMLDivElement | null>>([]);
  const watermarkRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const ctxRef = useRef<gsap.Context | null>(null);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const categories = useMemo(() => {
    const picked = PREFERRED_CATEGORY_IDS.map((id) =>
      menu.find((c) => c.id === id),
    ).filter(Boolean);

    return (picked.length ? picked : menu.slice(0, 6)) as MenuCategory[];
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    const contentChapters = contentRefs.current.filter(
      Boolean,
    ) as HTMLDivElement[];
    const visualChapters = visualRefs.current.filter(
      Boolean,
    ) as HTMLDivElement[];
    const watermarkEls = watermarkRefs.current.filter(
      Boolean,
    ) as HTMLParagraphElement[];

    if (
      !trackEl ||
      !stageEl ||
      !contentChapters ||
      contentChapters.length === 0 ||
      contentChapters.length !== categories.length ||
      visualChapters.length !== categories.length ||
      watermarkEls.length !== categories.length
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    if (ctxRef.current) {
      ctxRef.current.revert();
      ctxRef.current = null;
    }

    ctxRef.current = gsap.context(() => {
      const total = categories.length;
      const chapterSpan = 1 / total;

      gsap.set(stageEl, { transformPerspective: 2000 });

      contentChapters.forEach((chapter, index) => {
        const textGroup = chapter.querySelector(`.${styles.textGroup}`);
        gsap.set(chapter, {
          opacity: index === 0 ? 0 : 0,
          y: 0,
          z: -100,
          pointerEvents: 'none',
        });
        if (textGroup) {
          gsap.set(textGroup, { filter: 'blur(15px)' });
        }
      });

      visualChapters.forEach((visual, index) => {
        gsap.set(visual, {
          opacity: index === 0 ? 0 : 0,
          y: index === 0 ? '15vh' : '100vh',
          scale: index === 0 ? 1.08 : 1.12,
        });
      });

      watermarkEls.forEach((word, index) => {
        gsap.set(word, {
          opacity: 0,
          y: index === 0 ? '10vh' : '40vh',
          scale: 1,
        });
      });

      const master = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: trackEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.5,
        },
      });

      categories.forEach((_, index) => {
        const content = contentChapters[index];
        const visual = visualChapters[index];
        const watermark = watermarkEls[index];
        const textGroup = content.querySelector(`.${styles.textGroup}`);
        const segmentStart = index * chapterSpan;
        const enterAt = segmentStart;
        const holdAt = segmentStart + chapterSpan * 0.38;
        const exitAt = segmentStart + chapterSpan * 0.58;
        const isLast = index === total - 1;

        master.to(
          content,
          {
            opacity: 1,
            z: 0,
            y: 0,
            pointerEvents: 'auto',
            duration: chapterSpan * 0.38,
            ease: 'power2.out',
          },
          enterAt,
        );

        if (textGroup) {
          master.to(
            textGroup,
            {
              filter: 'blur(0px)',
              duration: chapterSpan * 0.38,
              ease: 'power2.out',
            },
            enterAt,
          );
        }

        master.to(
          visual,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: chapterSpan * 0.42,
            ease: 'power2.out',
          },
          enterAt,
        );

        master.to(
          watermark,
          {
            opacity: 0.04,
            y: 0,
            duration: chapterSpan * 0.35,
            ease: 'power2.out',
          },
          enterAt + chapterSpan * 0.05,
        );

        if (!isLast) {
          const nextContent = contentChapters[index + 1];
          const nextVisual = visualChapters[index + 1];
          const nextWatermark = watermarkEls[index + 1];
          const nextTextGroup = nextContent.querySelector(
            `.${styles.textGroup}`,
          );

          master.to(
            content,
            {
              opacity: 0,
              y: '-120vh',
              z: 40,
              pointerEvents: 'none',
              duration: chapterSpan * 0.38,
              ease: 'power2.in',
            },
            exitAt,
          );

          if (textGroup) {
            master.to(
              textGroup,
              {
                filter: 'blur(10px)',
                duration: chapterSpan * 0.32,
                ease: 'power2.in',
              },
              exitAt,
            );
          }

          master.to(
            visual,
            {
              opacity: 0,
              y: '-120vh',
              scale: 1.12,
              duration: chapterSpan * 0.4,
              ease: 'power2.in',
            },
            exitAt,
          );

          master.to(
            watermark,
            {
              opacity: 0,
              y: '-80vh',
              duration: chapterSpan * 0.34,
              ease: 'power2.in',
            },
            exitAt,
          );

          master.fromTo(
            nextVisual,
            { opacity: 0, y: '100vh', scale: 1.1 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: chapterSpan * 0.42,
              ease: 'power2.out',
            },
            exitAt + chapterSpan * 0.12,
          );

          master.fromTo(
            nextContent,
            {
              opacity: 0,
              y: 0,
              z: -100,
              pointerEvents: 'none',
            },
            {
              opacity: 1,
              z: 0,
              pointerEvents: 'auto',
              duration: chapterSpan * 0.4,
              ease: 'power2.out',
            },
            exitAt + chapterSpan * 0.14,
          );

          if (nextTextGroup) {
            master.fromTo(
              nextTextGroup,
              { filter: 'blur(15px)' },
              {
                filter: 'blur(0px)',
                duration: chapterSpan * 0.4,
                ease: 'power2.out',
              },
              exitAt + chapterSpan * 0.14,
            );
          }

          master.fromTo(
            nextWatermark,
            { opacity: 0, y: '35vh' },
            {
              opacity: 0.04,
              y: 0,
              duration: chapterSpan * 0.36,
              ease: 'power2.out',
            },
            exitAt + chapterSpan * 0.16,
          );
        } else {
          master.to(
            content,
            { opacity: 1, duration: chapterSpan * 0.2 },
            holdAt,
          );
          master.to(
            visual,
            { opacity: 1, duration: chapterSpan * 0.2 },
            holdAt,
          );
        }
      });
    }, trackEl);

    return () => {
      if (ctxRef.current) {
        ctxRef.current.revert();
        ctxRef.current = null;
      }
    };
  }, [categories, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/menu#${cat.id}`}
            className="group relative overflow-hidden border border-baba-gold/20 bg-baba-charcoal p-6 transition-colors hover:border-baba-gold/40"
          >
            <p className="font-inter text-[11px] uppercase tracking-[0.32em] text-baba-cream/60">
              Category
            </p>
            <h3 className="mt-2 font-cormorant text-3xl italic text-baba-cream">
              {cat.name}
            </h3>
            <p
              dir="rtl"
              lang="fa"
              className="mt-1 font-nastaliq text-xl text-baba-gold/80"
            >
              {cat.persianName}
            </p>
            <p className="mt-5 font-inter text-sm text-baba-cream/60">
              Explore highlights →
            </p>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      className={styles['immersive-showcase-track']}
      aria-label="Immersive menu showcase"
    >
      <div
        ref={stageRef}
        className={styles['immersive-viewport-stage']}
      >
        <div className={styles.watermarkLayer} aria-hidden>
          {categories.map((cat, idx) => (
            <p
              key={`wm-${cat.id}`}
              ref={(el) => {
                watermarkRefs.current[idx] = el;
              }}
              className={styles.watermarkWord}
            >
              {getWatermarkWord(cat)}
            </p>
          ))}
        </div>

        <div className={styles['showcase-content-side']}>
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              ref={(el) => {
                contentRefs.current[idx] = el;
              }}
              className={styles.contentChapter}
            >
              <div className={styles.textGroup}>
                <p className={styles.chapterEyebrow}>Explore</p>
                <h3 className={styles.chapterTitle}>{cat.name}</h3>
                <p
                  dir="rtl"
                  lang="fa"
                  className={styles.chapterPersian}
                >
                  {cat.persianName}
                </p>
                <Link
                  href={`/menu#${cat.id}`}
                  className={styles.chapterCta}
                  aria-label={`View ${cat.name} on the full menu`}
                >
                  View →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className={styles['showcase-visual-side']}>
          {categories.map((cat, idx) => {
            const heroImage = getHeroImage(cat);
            const isLocal = heroImage.startsWith('/');

            return (
              <div
                key={`visual-${cat.id}`}
                ref={(el) => {
                  visualRefs.current[idx] = el;
                }}
                className={`${styles.visualChapter} ${
                  isLocal ? styles.visualChapterPhoto : ''
                }`}
              >
                <div className={styles.visualImageWrap}>
                  <Image
                    src={heroImage}
                    alt=""
                    fill
                    unoptimized={isLocal}
                    sizes="50vw"
                    className={styles.visualImage}
                    aria-hidden
                  />
                </div>
                <div className={styles.visualGoldVeil} aria-hidden />
                {isLocal ? (
                  <div className={styles.visualPhotoFrame} aria-hidden />
                ) : null}
                <div className={styles.visualEmberGlow} aria-hidden />
              </div>
            );
          })}
        </div>

        <div className={styles.stageVignette} aria-hidden />
        <p className={styles.scrollHint}>Scroll to explore</p>
      </div>
    </div>
  );
}
