export interface HoursRow {
  label: string;
  hours: string;
  // JS day indices (0 = Sunday) covered by this row, used for "Today" detection.
  days: number[];
}

export const hours: HoursRow[] = [
  { label: 'Monday – Thursday', hours: '8am – 10:30 pm', days: [1, 2, 3, 4] },
  { label: 'Friday – Sunday', hours: '8am – 11 pm', days: [5, 6, 0] },
];

export const contactInfo = {
  address: '579 Barlow Moor Rd, Chorlton-cum-Hardy, Manchester M21 8AE',
  shortAddress: '579 Barlow Moor Rd, Manchester M21 8AE',
  phone: '+44 161 000 0000',
  email: 'hello@babamcr.co.uk',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('579 Barlow Moor Rd, Chorlton-cum-Hardy, Manchester M21 8AE'),
};
