import AboutPage from '@/components/about/AboutPage';
import { buildBreadcrumbJsonLd } from '@/lib/metadata/jsonLd';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.about);

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Our Story', path: '/about' },
]);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <AboutPage />
    </>
  );
}
