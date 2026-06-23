/** Scroll distance while the section is pinned (GSAP ScrollTrigger `end`) */
export const PIN_SCROLL_END = '+=300%';

/** Minimum height per content-pair row (shorter on mobile to expose the golden path) */
export const STORY_ROW_MIN_H = 'min-h-[58vh] md:min-h-[80vh]';

export const STORY_COPY = {
  eyebrow: 'داستان ما',
  title: 'Our Story',
  beatA:
    'The word Baba means father—a symbol of family, tradition, and generosity. Inspired by the warmth of Persian hospitality, Baba was created to bring people together over great food and memorable experiences.',
  beatB:
    'Our journey is rooted in a passion for sharing the rich flavours of Persian and Mediterranean cuisine. Drawing inspiration from recipes passed down through generations, we combine traditional ingredients, fresh produce, and modern cooking to create dishes that feel both familiar and exciting. At Baba, every guest is welcomed like family. Whether you\u2019re joining us for breakfast, brunch, lunch, or dinner, our goal is simple: to serve honest food, warm hospitality, and create a place where friends and families can gather, relax, and enjoy time together.',
  beatC: 'Welcome to Baba — where every meal is served with heart.',
  ctaLabel: 'Meet the Team',
  ctaHref: '/about',
} as const;

export type StoryPairImage = {
  src: string;
  alt: string;
  aspectRatio: string;
  maxWidth: string;
  /** Mobile-only cap — keeps images small so the golden path stays visible */
  mobileMaxWidth: string;
  rotate?: string;
};

export type StoryPair = {
  id: 1 | 2 | 3;
  image: StoryPairImage;
  imageSide: 'left' | 'right';
};

export const STORY_PAIRS: StoryPair[] = [
  {
    id: 1,
    imageSide: 'left',
    image: {
      src: '/Bottom/IMG_7524.webp',
      alt: 'Baba bar with craft beer taps and spirits',
      aspectRatio: '3 / 4',
      maxWidth: '340px',
      mobileMaxWidth: '11.5rem',
      rotate: '-2deg',
    },
  },
  {
    id: 2,
    imageSide: 'right',
    image: {
      src: '/Bottom/IMG_7541.webp',
      alt: 'Specialty coffee beans and syrups on display',
      aspectRatio: '4 / 3',
      maxWidth: '380px',
      mobileMaxWidth: '11rem',
      rotate: '1.5deg',
    },
  },
  {
    id: 3,
    imageSide: 'left',
    image: {
      src: '/Bottom/IMG_7543.webp',
      alt: 'Persian gold calligraphy wall art in the restaurant',
      aspectRatio: '5 / 4',
      maxWidth: '360px',
      mobileMaxWidth: '11.25rem',
      rotate: '-1.5deg',
    },
  },
];
