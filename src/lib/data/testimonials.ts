export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  label: string;
  rating: number;
}

export const testimonials: Testimonial[] = [
  {
    id: 'foad-seyedi',
    quote:
      'An exceptional dining experience. Impeccable service, outstanding food, and a warm, inviting atmosphere. Every dish was beautifully crafted and bursting with flavour. Baba Restaurant is a fantastic addition to Chorlton and is highly recommended.',
    name: 'Foad Seyedi',
    label: 'Google Review',
    rating: 5,
  },
  {
    id: 'aruna',
    quote:
      'Delicious, well-presented dessert with fresh fruit. Incredibly friendly and efficient staff and a wonderful atmosphere.',
    name: 'Aruna',
    label: 'Google Review',
    rating: 5,
  },
  {
    id: 'pouyan-nikkhah',
    quote:
      'Food is immaculate. The drinks are the cherry on top. Definitely recommend.',
    name: 'Pouyan Nikkhah',
    label: 'Google Review',
    rating: 5,
  },
  {
    id: 'fatemeh',
    quote:
      'I had an amazing experience at this restaurant — the food was absolutely delicious, the service was excellent, and the atmosphere was warm and welcoming.',
    name: 'Fatemeh',
    label: 'Google Review',
    rating: 5,
  },
];
