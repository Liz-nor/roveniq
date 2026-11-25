import type { Venue } from './venues';

// Shared shapes returned by the Noroff Holidaze API.

export interface Media {
  url: string;
  alt: string;
}

export interface Profile {
  name: string;
  email: string;
  bio: string | null;
  avatar: Media | null;
  banner: Media | null;
  venueManager: boolean;
}

// The minimum needed to work with booking dates (calendar, availability).
export interface BookingDates {
  dateFrom: string;
  dateTo: string;
}

export interface Booking extends BookingDates {
  id: string;
  guests: number;
  created?: string;
  updated?: string;
  // Included with _venue=true.
  venue?: Venue;
}
