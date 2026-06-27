export interface BookingClientPayload {
  date: string;
  time: string;
  partySize: number;
  occasions: string[];
  name: string;
  email: string;
  phone: string;
  notes: string;
  /** Honeypot — must stay empty for real submissions */
  website?: string;
}

export interface BookingN8nPayload {
  date: string;
  time: string;
  dateFormatted: string;
  partySize: number;
  partySizeLabel: string;
  occasions: string[];
  occasionLabels: string[];
  name: string;
  email: string;
  phone: string;
  notes: string;
  submittedAt: string;
  source: string;
}
