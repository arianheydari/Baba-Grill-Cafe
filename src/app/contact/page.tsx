import ContactPage from '@/components/contact/ContactPage';
import { buildBreadcrumbJsonLd } from '@/lib/metadata/jsonLd';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.contact);

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Contact & Location', path: '/contact' },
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
      <ContactPage />
    </>
  );
}
