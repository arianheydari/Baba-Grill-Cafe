import MenuPage from '@/components/menu/MenuPage';
import { menu } from '@/lib/data/menu';
import { buildBreadcrumbJsonLd, buildMenuJsonLd } from '@/lib/metadata/jsonLd';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.menu);

const menuJsonLd = buildMenuJsonLd(menu);
const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Menu', path: '/menu' },
]);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(menuJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <MenuPage />
    </>
  );
}
