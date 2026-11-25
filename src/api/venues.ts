import { BASE_URL } from '../lib/config';
import { authFetch } from '../lib/api';
import type { BookingDates, Media, Profile } from './types';

export interface Venue {
  id: string;
  name: string;
  description: string;
  media: Media[];
  price: number;
  maxGuests: number;
  rating: number;
  owner?: Profile;
  bookings?: (BookingDates & {
    id: string;
    guests?: number;
    // The guest who made the booking. Included with _bookings=true.
    customer?: {
      name: string;
      avatar: Media | null;
    };
  })[];
  meta: {
    wifi: boolean;
    parking: boolean;
    breakfast: boolean;
    pets: boolean;
  };
  location: {
    address: string | null;
    city: string | null;
    zip: string | null;
    country: string | null;
    continent: string | null;
    lat: number;
    lng: number;
  };
}

export interface PageMeta {
  currentPage: number;
  pageCount: number;
  totalCount: number;
  isLastPage: boolean;
}

export interface VenueListOptions {
  page?: number;
  limit?: number;
  sort?: keyof Venue | 'created';
  sortOrder?: 'asc' | 'desc';
}

// The API returns at most 100 venues per request.
const MAX_LIMIT = 100;

// Fetch one page of venues. The meta object says how many pages there are.
export async function getVenues({
  page = 1,
  limit = MAX_LIMIT,
  sort,
  sortOrder,
}: VenueListOptions = {}): Promise<{ data: Venue[]; meta: PageMeta }> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    _owner: 'true',
  });
  if (sort) params.set('sort', sort);
  if (sortOrder) params.set('sortOrder', sortOrder);

  const response = await fetch(`${BASE_URL}/venues?${params}`);

  if (!response.ok) {
    throw new Error('Failed to fetch venues');
  }
  return response.json();
}

// Every venue, fetched once and kept for the rest of the visit.
// Used by search so it covers all venues, not just the first page.
let allVenuesRequest: Promise<Venue[]> | null = null;

export function getAllVenues(): Promise<Venue[]> {
  allVenuesRequest ??= (async () => {
    const first = await getVenues({ page: 1 });
    const rest = await Promise.all(
      Array.from({ length: first.meta.pageCount - 1 }, (_, index) =>
        getVenues({ page: index + 2 }),
      ),
    );
    return [first, ...rest].flatMap((result) => result.data);
  })().catch((error) => {
    // Let the next search try again instead of reusing the failure.
    allVenuesRequest = null;
    throw error;
  });
  return allVenuesRequest;
}
// Fetch a single venue by ID, including owner and bookings information
export async function getVenue(id: string): Promise<Venue> {
  const response = await fetch(
    `${BASE_URL}/venues/${id}?_owner=true&_bookings=true`,
  );

  if (!response.ok) {
    throw new Error('Failed to fetch venue');
  }
  const json = await response.json();
  return json.data;
}
// Create a new venue
// Requires an access token for authentication
export async function createVenue(
  venue: Partial<Venue>,
  accessToken: string | null,
): Promise<Venue> {
  const response = await authFetch('/venues', accessToken, {
    method: 'POST',
    body: JSON.stringify(venue),
  });

  if (!response.ok) {
    throw new Error('Failed to create venue');
  }
  // The cached venue list used by search is now out of date.
  allVenuesRequest = null;
  const json = await response.json();
  return json.data;
}
// Update an existing venue
// Requires an access token for authentication
export async function updateVenue(
  id: string,
  venue: Partial<Venue>,
  accessToken: string | null,
): Promise<Venue> {
  const response = await authFetch(`/venues/${id}`, accessToken, {
    method: 'PUT',
    body: JSON.stringify(venue),
  });

  if (!response.ok) {
    throw new Error('Failed to update venue');
  }
  allVenuesRequest = null;
  const json = await response.json();
  return json.data;
}

// Delete an existing venue
// Requires an access token for authentication
export async function deleteVenue(
  id: string,
  accessToken: string | null,
): Promise<void> {
  const response = await authFetch(`/venues/${id}`, accessToken, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete venue');
  }
  allVenuesRequest = null;
}
