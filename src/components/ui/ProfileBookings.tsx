import { Link } from '@tanstack/react-router';
import { CalendarDays, ChevronDown, Moon, UsersRound } from 'lucide-react';
import { getProfileBookings } from '../../api/profiles';
import type { Booking } from '../../api/types';
import { useProfileData } from '../../hooks/useProfileData';
import { nightsBetween, upcomingBookings } from '../../lib/bookingDates';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function BookingItem({ booking }: { booking: Booking }) {
  const venue = booking.venue;
  const image = venue?.media[0];
  const nights = nightsBetween(booking.dateFrom, booking.dateTo);

  return (
    <li className="relative flex gap-4 rounded-md bg-muted-background p-3">
      <img
        src={image?.url ?? '/images/roveniq-no-media-green-blue.webp'}
        alt=""
        className="h-20 w-28 shrink-0 rounded object-cover"
      />
      <div className="flex min-w-0 flex-col gap-1 text-sm text-neutral-900">
        {venue ? (
          // Stretched link: the ::after overlay makes the whole booking clickable
          <Link
            to="/venues/$venueId"
            params={{ venueId: venue.id }}
            className="truncate font-semibold hover:underline after:absolute after:inset-0 after:content-['']"
          >
            {venue.name}
          </Link>
        ) : (
          <p className="font-semibold">Venue no longer available</p>
        )}
        <p className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
          {dateFormat.format(new Date(booking.dateFrom))} –{' '}
          {dateFormat.format(new Date(booking.dateTo))}
        </p>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-neutral-700">
          <span className="flex items-center gap-1">
            <Moon className="size-4" aria-hidden="true" />
            {plural(nights, 'night')}
          </span>
          <span className="flex items-center gap-1">
            <UsersRound className="size-4" aria-hidden="true" />
            {plural(booking.guests, 'guest')}
          </span>
          {venue && (
            <span className="font-semibold text-neutral-900">
              ${venue.price * nights} total
            </span>
          )}
        </p>
      </div>
    </li>
  );
}

export default function ProfileBookings() {
  const {
    items: bookings,
    isLoading,
    error,
  } = useProfileData(getProfileBookings);

  if (isLoading) return <p className="text-neutral-700">Loading bookings...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const upcoming = upcomingBookings(bookings);
  // Everything else has ended. Show the most recent stay first.
  const past = bookings
    .filter((booking) => !upcoming.includes(booking))
    .sort((a, b) => b.dateFrom.localeCompare(a.dateFrom));

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="my-upcoming-bookings-title"
        className="flex flex-col gap-4"
      >
        <h2
          id="my-upcoming-bookings-title"
          className="text-xl font-semibold text-neutral-900"
        >
          Upcoming bookings{upcoming.length > 0 && ` (${upcoming.length})`}
        </h2>
        {upcoming.length === 0 ? (
          <p className="text-neutral-700">
            You have no upcoming bookings.{' '}
            <Link to="/venues" className="font-semibold underline">
              Find a place to stay
            </Link>
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {upcoming.map((booking) => (
              <BookingItem key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border-b border-neutral-300 py-2 font-semibold text-neutral-900 [&::-webkit-details-marker]:hidden">
            Past stays ({past.length})
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="shrink-0 group-open:rotate-180"
            />
          </summary>
          <ul className="mt-4 flex flex-col gap-4 opacity-80">
            {past.map((booking) => (
              <BookingItem key={booking.id} booking={booking} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
