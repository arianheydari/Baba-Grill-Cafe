import type { Metadata } from 'next';
import ContactPage from '@/components/contact/ContactPage';

export const metadata: Metadata = {
  title: 'Contact | Baba Cafe & Grill',
  description:
    'Get in touch with Baba Cafe & Grill in Chorlton, Manchester. Find our address, opening hours, phone, email and send us a message.',
};

export default function Page() {
  return <ContactPage />;
}
