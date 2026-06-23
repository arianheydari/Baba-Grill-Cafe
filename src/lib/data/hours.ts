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
    'https://www.google.com/maps/place/Baba+Restaurant/@53.4419955,-2.2770233,17z/data=!4m6!3m5!1s0x487bad0052462247:0xfd34c53d39969dab!8m2!3d53.4419955!4d-2.2770233!16s%2Fg%2F11zbt_3gyg',
};
