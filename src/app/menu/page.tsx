import type { Metadata } from 'next';
import MenuPage from '@/components/menu/MenuPage';

export const metadata: Metadata = {
  title: 'Menu | Baba Cafe & Grill',
  description:
    'Explore our menu of authentic Persian starters, charcoal grills, slow-cooked stews, saffron rice dishes, traditional drinks and desserts.',
};

export default function Page() {
  return <MenuPage />;
}
