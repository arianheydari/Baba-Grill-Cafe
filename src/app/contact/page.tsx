import ContactPage from '@/components/contact/ContactPage';
import { buildPageMetadata, PAGE_METADATA } from '@/lib/metadata/pages';

export const metadata = buildPageMetadata(PAGE_METADATA.contact);

export default function Page() {
  return <ContactPage />;
}
