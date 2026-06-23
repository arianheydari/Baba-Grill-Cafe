import MenuPage from '@/components/menu/MenuPage';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.menu);

export default function Page() {
  return <MenuPage />;
}
