export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  label: string;
  rating: number;
}

export const testimonials: Testimonial[] = [
  {
    id: 'sarah-m',
    quote:
      'Baba has completely changed how I think about Persian food. The Koobideh was unlike anything I’ve had outside of Tehran. A genuine gem in Manchester.',
    name: 'Sarah M.',
    label: 'Google Review',
    rating: 5,
  },
  {
    id: 'james-t',
    quote:
      'The atmosphere is moody and beautiful, the food is extraordinary. Ghormeh Sabzi that actually tastes like my grandmother made it. We’ll be back every month.',
    name: 'James T.',
    label: 'TripAdvisor',
    rating: 5,
  },
  {
    id: 'priya-k',
    quote:
      'Took clients here for dinner and it was a brilliant choice. The saffron chicken is exceptional and the service is warm and attentive. Highly recommend.',
    name: 'Priya K.',
    label: 'Google Review',
    rating: 5,
  },
];
