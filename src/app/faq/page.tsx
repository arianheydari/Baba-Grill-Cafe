import Link from 'next/link';
import PageTransition from '@/components/ui/PageTransition';
import PersianPattern from '@/components/ui/PersianPattern';
import SectionDivider from '@/components/ui/SectionDivider';
import Button from '@/components/ui/Button';
import ClosureNotice from '@/components/ui/ClosureNotice';
import { faqs } from '@/lib/data/faq';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/metadata/jsonLd';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.faq);

const faqJsonLd = buildFaqJsonLd(faqs);
const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'FAQ', path: '/faq' },
]);

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd),
        }}
      />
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
              پرسش های رایج
            </p>
            <h1 className="mt-1 font-cormorant text-5xl italic text-baba-cream sm:text-6xl">
              Frequently Asked Questions
            </h1>
            <p className="mx-auto mt-3 max-w-2xl font-inter text-sm leading-relaxed text-baba-cream/60">
              Answers about booking, walk-ins, opening hours, location, dietary
              options and visiting Baba Cafe & Grill in Chorlton.
            </p>
          </div>
        </section>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="space-y-7">
          {faqs.map((faq, index) => (
            <article
              key={faq.id}
              id={faq.id}
              className="scroll-mt-28 border border-baba-gold/15 bg-baba-charcoal/35 p-6"
            >
              <p className="font-inter text-xs uppercase tracking-[0.22em] text-baba-gold/70">
                Question {String(index + 1).padStart(2, '0')}
              </p>
              <h2 className="mt-3 font-cormorant text-3xl italic text-baba-cream">
                {faq.question}
              </h2>
              <p className="mt-3 font-inter text-sm leading-relaxed text-baba-cream/70">
                {faq.answer}
              </p>
              {faq.id === 'opening-hours' && <ClosureNotice />}
            </article>
          ))}
        </div>
      </section>

      <SectionDivider />

      <section className="mx-auto max-w-4xl px-6 py-16 text-center">
        <h2 className="font-cormorant text-4xl italic text-baba-cream">
          Still have a question?
        </h2>
        <p className="mx-auto mt-3 max-w-2xl font-inter text-sm leading-relaxed text-baba-cream/60">
          Visit our contact page for directions, phone, email and the latest
          opening hours, or browse the menu before booking your table.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button href="/contact">Contact Baba</Button>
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
