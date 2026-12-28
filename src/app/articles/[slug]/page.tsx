import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import PageTransition from '@/components/ui/PageTransition';
import PersianPattern from '@/components/ui/PersianPattern';
import SectionDivider from '@/components/ui/SectionDivider';
import Button from '@/components/ui/Button';
import { articles, getArticleBySlug } from '@/lib/data/articles';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
} from '@/lib/metadata/jsonLd';
import { buildPageMetadata } from '@/lib/metadata/pages';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return {};
  }

  return buildPageMetadata({
    title: article.title,
    description: article.description,
    path: `/articles/${article.slug}`,
    openGraphTitle: article.title,
    openGraphDescription: article.description,
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const articleJsonLd = buildArticleJsonLd(article);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Articles', path: '/articles' },
    { name: article.title, path: `/articles/${article.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <PageTransition>
        <article>
          <section className="relative flex min-h-80 items-center justify-center overflow-hidden bg-baba-charcoal px-6 py-24 text-center">
            <PersianPattern opacity={0.06} />
            <div className="relative z-10 mx-auto max-w-4xl">
              <p
                dir="rtl"
                lang="fa"
                className="font-nastaliq text-2xl text-baba-gold"
              >
                {article.persianEyebrow}
              </p>
              <h1 className="mt-2 font-cormorant text-5xl italic leading-tight text-baba-cream sm:text-6xl">
                {article.title}
              </h1>
              <p className="mx-auto mt-4 max-w-2xl font-inter text-sm leading-relaxed text-baba-cream/65">
                {article.description}
              </p>
              <p className="mt-5 font-inter text-xs uppercase tracking-widest text-baba-cream/35">
                {article.readingTime}
              </p>
            </div>
          </section>

        <section className="mx-auto max-w-3xl px-6 py-16">
          <p className="font-inter text-lg leading-relaxed text-baba-cream/75">
            {article.intro}
          </p>

          {article.sections.map((section, index) => (
            <div key={section.heading}>
              <SectionDivider className="my-10" />
              <section>
                <p className="font-inter text-xs uppercase tracking-[0.22em] text-baba-gold/70">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h2 className="mt-3 font-cormorant text-4xl italic text-baba-cream">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4">
                  {section.body.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="font-inter text-base leading-relaxed text-baba-cream/70"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            </div>
          ))}
        </section>
      </article>

      <section className="border-t border-baba-gold/15 bg-baba-charcoal py-16 text-center">
        <h2 className="font-cormorant text-4xl italic text-baba-cream">
          Keep reading
        </h2>
        <p className="mx-auto mt-3 max-w-2xl px-6 font-inter text-sm leading-relaxed text-baba-cream/60">
          Explore more Persian food guides or browse the menu before your visit.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button href="/articles">All Articles</Button>
          <Link
            href="/menu"
            className="font-inter text-xs uppercase tracking-widest text-baba-gold transition-colors hover:text-baba-gold-light"
          >
            View the Menu
          </Link>
        </div>
        </section>
      </PageTransition>
    </>
  );
}
