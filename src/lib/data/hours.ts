export interface HoursRow {
  label: string;
  hours: string;
  // JS day indices (0 = Sunday) covered by this row, used for "Today" detection.
  days: number[];
}

export const hours: HoursRow[] = [
  { label: 'Monday – Thursday', hours: '11am – 10:30 pm', days: [1, 2, 3, 4] },
  { label: 'Friday – Sunday', hours: '11am – 11 pm', days: [5, 6, 0] },
];

export const januaryClosure = {
  from: '2027-01-04',
  through: '2027-01-05',
};

export const contactInfo = {
  address: '579 Barlow Moor Rd, Chorlton-cum-Hardy, Manchester M21 8AE',
  shortAddress: '579 Barlow Moor Rd, Manchester M21 8AE',
  phone: '0161 526 3557',
  email: 'food@dayarestaurant.com',
  instagramUrl:
    'https://www.instagram.com/babamcr?igsh=MW91M3hrdTk5MDl3Yw==',
  mapsUrl:
    'https://www.google.com/maps/place/Baba+Restaurant/@53.4419955,-2.2770233,17z/data=!4m6!3m5!1s0x487bad0052462247:0xfd34c53d39969dab!8m2!3d53.4419955!4d-2.2770233!16s%2Fg%2F11zbt_3gyg',
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d2376.480550067582!2d-2.2770233!3d53.4419955!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x487bad0052462247%3A0xfd34c53d39969dab!2sBaba%20Restaurant!5e0!3m2!1sen!2suk!4v1782290403238!5m2!1sen!2suk',
};
