import Link from 'next/link';
import PageTransition from '@/components/ui/PageTransition';
import PersianPattern from '@/components/ui/PersianPattern';
import Button from '@/components/ui/Button';
import { articles } from '@/lib/data/articles';
import { buildBreadcrumbJsonLd } from '@/lib/metadata/jsonLd';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.articles);

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Articles', path: '/articles' },
]);

export default function ArticlesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <PageTransition>
        <section className="relative flex h-64 items-center justify-center overflow-hidden bg-baba-charcoal">
          <PersianPattern opacity={0.06} />
          <div className="relative z-10 px-6 text-center">
            <p dir="rtl" lang="fa" className="font-nastaliq text-2xl text-baba-gold">
              نوشته ها
            </p>
            <h1 className="mt-1 font-cormorant text-6xl italic text-baba-cream">
              Articles
            </h1>
            <p className="mx-auto mt-3 max-w-2xl font-inter text-sm leading-relaxed text-baba-cream/60">
              Guides to Persian food, Baba&apos;s story in Chorlton, and the
              dishes that shape our table.
            </p>
          </div>
        </section>

      <section className="mx-auto grid max-w-6xl gap-7 px-6 py-16 md:grid-cols-3">
        {articles.map((article) => (
          <article
            key={article.slug}
            className="flex min-h-full flex-col border border-baba-gold/15 bg-baba-charcoal/35 p-6"
          >
            <p
              dir="rtl"
              lang="fa"
              className="font-nastaliq text-xl text-baba-gold"
            >
              {article.persianEyebrow}
            </p>
            <h2 className="mt-3 font-cormorant text-3xl italic leading-tight text-baba-cream">
              <Link
                href={`/articles/${article.slug}`}
                className="transition-colors hover:text-baba-gold"
              >
                {article.title}
              </Link>
            </h2>
            <p className="mt-3 font-inter text-sm leading-relaxed text-baba-cream/65">
              {article.description}
            </p>
            <p className="mt-5 font-inter text-xs uppercase tracking-widest text-baba-cream/35">
              {article.readingTime}
            </p>
            <div className="mt-auto pt-6">
              <Link
                href={`/articles/${article.slug}`}
                className="font-inter text-xs uppercase tracking-widest text-baba-gold transition-colors hover:text-baba-gold-light"
              >
                Read article
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="border-t border-baba-gold/15 bg-baba-charcoal py-16 text-center">
        <h2 className="font-cormorant text-4xl italic text-baba-cream">
          Ready to explore the menu?
        </h2>
        <p className="mx-auto mt-3 max-w-2xl px-6 font-inter text-sm leading-relaxed text-baba-cream/60">
          Pair the stories with the dishes themselves, from mezze and saffron
          rice to charcoal grills and slow-cooked khoresh.
        </p>
        <div className="mt-6 flex justify-center">
          <Button href="/menu">View the Menu</Button>
        </div>
      </section>
      </PageTransition>
    </>
  );
}
