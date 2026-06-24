import type { MetadataRoute } from 'next';
import { articles } from '@/lib/data/articles';
import { SITE_URL } from '@/lib/metadata/site';

const STATIC_PAGES = [
  {
    path: '/',
    lastModified: '2026-06-24',
    changeFrequency: 'weekly',
    priority: 1,
  },
  {
    path: '/menu',
    lastModified: '2026-06-24',
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  {
    path: '/contact',
    lastModified: '2026-06-24',
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: '/faq',
    lastModified: '2026-06-24',
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: '/about',
    lastModified: '2026-06-24',
    changeFrequency: 'monthly',
    priority: 0.7,
  },
  {
    path: '/articles',
    lastModified: '2026-06-24',
    changeFrequency: 'monthly',
    priority: 0.7,
  },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries = STATIC_PAGES.map((page) => ({
    url: page.path === '/' ? SITE_URL : `${SITE_URL}${page.path}`,
    lastModified: new Date(page.lastModified),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));

  const articleEntries = articles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: new Date(article.lastModified),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...articleEntries];
}
