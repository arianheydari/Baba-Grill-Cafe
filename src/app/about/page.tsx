import AboutPage from '@/components/about/AboutPage';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.about);

export default function Page() {
  return <AboutPage />;
}
