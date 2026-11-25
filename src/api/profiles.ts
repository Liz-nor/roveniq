import { authFetch } from '../lib/api';
import type { Venue } from './venues';
import type { Booking, Media, Profile } from './types';

async function getProfileData<T>(
  path: string,
  accessToken: string | null,
  errorMessage: string,
): Promise<T> {
  const response = await authFetch(path, accessToken);
  if (!response.ok) {
    throw new Error(errorMessage);
  }
  const json = await response.json();
  return json.data as T;
}

// The Noroff API requires a token and API key even for viewing other profiles.
export function getPublicProfile(name: string, accessToken: string | null) {
  return getProfileData<Profile>(
    `/profiles/${encodeURIComponent(name)}`,
    accessToken,
    'Profile not found',
  );
}

export function getPublicProfileVenues(
  name: string,
  accessToken: string | null,
) {
  return getProfileData<Venue[]>(
    `/profiles/${encodeURIComponent(name)}/venues`,
    accessToken,
    'Could not fetch profile venues',
  );
}

export function getProfileBookings(name: string, accessToken: string) {
  return getProfileData<Booking[]>(
    `/profiles/${encodeURIComponent(name)}/bookings?_venue=true&sort=dateFrom&sortOrder=asc`,
    accessToken,
    'Failed to fetch bookings',
  );
}

// Includes each venue's bookings (with the guest), so managers can see who is coming.
export function getProfileVenues(name: string, accessToken: string) {
  return getProfileData<Venue[]>(
    `/profiles/${encodeURIComponent(name)}/venues?_bookings=true`,
    accessToken,
    'Failed to fetch your venues',
  );
}

export interface ProfileUpdate {
  bio?: string;
  avatar?: Media;
  banner?: Media;
  venueManager?: boolean;
}

// Name and email cannot be changed through the Noroff API; only bio, avatar,
// banner and venueManager are accepted.
export async function updateProfile(
  name: string,
  accessToken: string,
  update: ProfileUpdate,
  fallbackError = 'Failed to update profile',
): Promise<Profile> {
  const response = await authFetch(
    `/profiles/${encodeURIComponent(name)}`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify(update),
    },
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.errors?.[0]?.message || fallbackError);
  }

  const json = await response.json();
  return json.data as Profile;
}

export async function becomeVenueManager(
  name: string,
  accessToken: string,
): Promise<boolean> {
  const profile = await updateProfile(
    name,
    accessToken,
    { venueManager: true },
    'Failed to become venue manager',
  );
  return profile.venueManager;
}
