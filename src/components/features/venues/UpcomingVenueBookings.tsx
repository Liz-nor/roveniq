import { Link } from '@tanstack/react-router';
import { CalendarDays, Moon, UsersRound } from 'lucide-react';
import type { Venue } from '../../../api/venues';
import { nightsBetween, upcomingBookings } from '../../../lib/bookingDates';
import { Avatar } from '../../ui/Avatar';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

// Upcoming bookings on the manager's venues, grouped by venue.
export function UpcomingVenueBookings({ venues }: { venues: Venue[] }) {
  const groups = venues
    .map((venue) => ({
      venue,
      bookings: upcomingBookings(venue.bookings ?? []),
    }))
    .filter((group) => group.bookings.length > 0)
    .sort((a, b) =>
      a.bookings[0].dateFrom.localeCompare(b.bookings[0].dateFrom),
    );

  const total = groups.reduce((sum, group) => sum + group.bookings.length, 0);

  return (
    <section
      aria-labelledby="upcoming-bookings-title"
      className="flex flex-col gap-4"
    >
      <h2
        id="upcoming-bookings-title"
        className="text-xl font-semibold text-neutral-900"
      >
        Upcoming bookings{total > 0 && ` (${total})`}
      </h2>

      {groups.length === 0 ? (
        <p className="text-neutral-700">
          No upcoming bookings on your venues yet.
        </p>
      ) : (
        groups.map(({ venue, bookings }) => {
          const image = venue.media[0];
          return (
            <article
              key={venue.id}
              className="rounded-md bg-muted-background p-3"
            >
              <h3 className="mb-3 flex items-center gap-3 font-semibold text-neutral-900">
                <img
                  src={image?.url ?? '/images/roveniq-no-media-green-blue.webp'}
                  alt=""
                  className="h-10 w-14 shrink-0 rounded object-cover"
                />
                <Link
                  to="/venues/$venueId"
                  params={{ venueId: venue.id }}
                  className="min-w-0 truncate hover:underline"
                >
                  {venue.name}
                </Link>
                <span className="ml-auto shrink-0 text-sm font-normal text-neutral-600">
                  {plural(bookings.length, 'booking')}
                </span>
              </h3>

              <ul className="flex flex-col divide-y divide-neutral-200 rounded bg-white">
                {bookings.map((booking) => {
                  const nights = nightsBetween(
                    booking.dateFrom,
                    booking.dateTo,
                  );
                  return (
                    <li
                      key={booking.id}
                      className="flex flex-col gap-2 p-3 text-sm text-neutral-900 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <div className="flex min-w-0 items-center gap-2 sm:w-40">
                        <Avatar
                          src={booking.customer?.avatar?.url}
                          alt=""
                          className="size-8 shrink-0"
                        />
                        {booking.customer ? (
                          <Link
                            to="/profiles/$profileName"
                            params={{ profileName: booking.customer.name }}
                            className="truncate font-medium hover:underline"
                          >
                            {booking.customer.name}
                          </Link>
                        ) : (
                          <span className="font-medium">Guest</span>
                        )}
                      </div>
                      <p className="flex items-center gap-2">
                        <CalendarDays
                          className="size-4 shrink-0"
                          aria-hidden="true"
                        />
                        {dateFormat.format(new Date(booking.dateFrom))} –{' '}
                        {dateFormat.format(new Date(booking.dateTo))}
                      </p>
                      <p className="flex items-center gap-4 text-neutral-700 sm:ml-auto">
                        <span className="flex items-center gap-1">
                          <Moon className="size-4" aria-hidden="true" />
                          {plural(nights, 'night')}
                        </span>
                        {booking.guests != null && (
                          <span className="flex items-center gap-1">
                            <UsersRound className="size-4" aria-hidden="true" />
                            {plural(booking.guests, 'guest')}
                          </span>
                        )}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })
      )}
    </section>
  );
}
