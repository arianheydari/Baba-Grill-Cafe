export interface ArticleSection {
  heading: string;
  body: string[];
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  publishedDate: string;
  lastModified: string;
  readingTime: string;
  persianEyebrow: string;
  intro: string;
  sections: ArticleSection[];
}

export const articles: Article[] = [
  {
    slug: 'first-timers-guide-persian-food',
    title: "A First-Timer's Guide to Persian Food at Baba",
    description:
      'New to Persian food? Start with mezze, saffron rice, charcoal grills, slow-cooked khoresh and the warm hospitality of Baba in Chorlton.',
    publishedDate: '2026-06-24',
    lastModified: '2026-06-24',
    readingTime: '4 min read',
    persianEyebrow: 'راهنمای مزه ها',
    intro:
      'Persian food is generous by design: herbs, saffron, smoke, rice, slow cooking and dishes made for sharing. If you are visiting Baba Cafe & Grill for the first time, this guide will help you understand the flavours and build a table that feels balanced.',
    sections: [
      {
        heading: 'Start with mezze',
        body: [
          'Mezze is the easiest way to begin. Cold and warm starters let the table share herbs, dips, breads, vegetables and small plates before the main dishes arrive.',
          'For a first visit, choose a few contrasting dishes: something creamy, something fresh, and something warm. That gives you a gentle introduction to the way Persian meals move between richness, acidity and fragrance.',
        ],
      },
      {
        heading: 'Make room for saffron rice',
        body: [
          'Rice is central to Persian cooking. Saffron brings colour and aroma, while long-grain rice gives grilled meats and stews a soft, fragrant base.',
          'If you see rice served with a stew or kebab, treat it as part of the dish rather than a side note. It carries the sauces, juices and spices that make the meal complete.',
        ],
      },
      {
        heading: 'Choose between grill and khoresh',
        body: [
          'Charcoal-grilled kebabs are a natural first choice if you want smoke, tenderness and a direct expression of the grill. They pair well with rice, herbs and fresh salad.',
          'Khoresh is the slower route: a Persian stew built through time, aromatics and careful seasoning. It is ideal if you want comfort, depth and something spooned generously over rice.',
        ],
      },
      {
        heading: 'Ask the team',
        body: [
          'The best Persian meal is often guided by conversation. If you are unsure what to order, ask what balances well for the size of your table and whether any dishes are especially popular that day.',
          'For allergies, intolerances or dietary requirements, speak to the team before ordering so they can guide you through the current menu safely.',
        ],
      },
    ],
  },
  {
    slug: 'persian-cooking-in-chorlton',
    title: 'Our Story: Persian Cooking in Chorlton',
    description:
      'Baba brings Persian cooking, family hospitality and Manchester warmth together on Barlow Moor Road in Chorlton-cum-Hardy.',
    publishedDate: '2026-06-24',
    lastModified: '2026-06-24',
    readingTime: '3 min read',
    persianEyebrow: 'داستان بابا',
    intro:
      'Baba Cafe & Grill is rooted in the idea that food should feel like welcome. In Persian, baba means father: a word tied to family, patience, care and the table everyone gathers around.',
    sections: [
      {
        heading: 'A Persian kitchen in Manchester',
        body: [
          'Chorlton is a neighbourhood shaped by independent places, regular customers and food with a point of view. Baba brings Persian cooking into that setting with dishes built around herbs, rice, saffron, charcoal and slow-cooked stews.',
          'The restaurant connects Iranian hospitality with Manchester community: generous plates, familiar faces and the simple ritual of making time for a proper meal.',
        ],
      },
      {
        heading: 'Why the name Baba matters',
        body: [
          'The name Baba is a tribute to the person who gathers people around the table. It speaks to recipes passed down, cooking done with patience and the pride of feeding guests well.',
          'That idea shapes the menu: food that is warm, recognisable, fragrant and meant to be shared.',
        ],
      },
      {
        heading: 'Chorlton as home',
        body: [
          'Located on Barlow Moor Road in Chorlton-cum-Hardy, Baba sits in a part of Manchester where local restaurants matter. The goal is not only to serve Persian dishes, but to become part of the rhythm of the neighbourhood.',
          'For guests searching for Persian food in Manchester, Baba offers a local table with a clear sense of place.',
        ],
      },
    ],
  },
  {
    slug: 'saffron-kebabs-slow-cooked-khoresh',
    title: "What's on the Grill: Saffron Kebabs and Slow-Cooked Khoresh",
    description:
      'Explore two pillars of Persian cooking at Baba: charcoal-grilled saffron kebabs and slow-cooked khoresh served with fragrant rice.',
    publishedDate: '2026-06-24',
    lastModified: '2026-06-24',
    readingTime: '4 min read',
    persianEyebrow: 'کباب و خورش',
    intro:
      'Two ideas sit close to the heart of the Baba menu: the immediacy of the charcoal grill and the patience of slow-cooked khoresh. Together they show how Persian cooking balances smoke, fragrance, comfort and depth.',
    sections: [
      {
        heading: 'The role of saffron',
        body: [
          'Saffron is one of the signature aromas of Persian cooking. Used carefully, it brings colour, perfume and warmth without overpowering the dish.',
          'At the table, saffron often appears with rice, grilled dishes and marinades, helping connect the richer parts of the meal with lighter, fragrant notes.',
        ],
      },
      {
        heading: 'Why charcoal grilling matters',
        body: [
          'Charcoal gives kebabs their direct character: heat, smoke and a slight char around tender meat or vegetables. The result is simple on the plate, but depends on timing and attention.',
          'Grilled dishes work especially well with rice, herbs, salad and mezze because each part of the table balances the others.',
        ],
      },
      {
        heading: 'Khoresh takes the slower path',
        body: [
          'Khoresh is a Persian stew that develops through time. Ingredients soften, sauces deepen and the final dish is built for spooning over rice.',
          'For guests who want something comforting rather than smoky, khoresh is often the best introduction to the slower side of Persian cooking.',
        ],
      },
      {
        heading: 'How to order both',
        body: [
          'For a table of two or more, ordering one grilled dish and one stew creates a useful contrast: smoke and tenderness from the grill, depth and sauce from the khoresh.',
          'Add mezze and rice, then share everything in the centre of the table. That is often the most rewarding way to experience the menu.',
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}
