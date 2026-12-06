import { useEffect, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useParams, Link, useNavigate } from '@tanstack/react-router';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  Star,
  MapPin,
  UsersRound,
  Wifi,
  PawPrint,
  Car,
  Utensils,
  ChevronDown,
  Pencil,
} from 'lucide-react';
import { getVenue, deleteVenue, type Venue } from '../../api/venues';
import { VenueModal } from '../../components/features/venues/VenueModal';
import { useVenueModal } from '../../hooks/useVenueModal';
import VenueGallery from '../../components/features/venues/VenueGallery';
import { BookingCalendar } from '../../components/features/venues/BookingCalendar';
import { createBooking } from '../../api/bookings';
import { useAuthStore } from '../../lib/authStore';
import { AuthError } from '../../lib/api';
import { isVenueAvailable, nightsBetween } from '../../lib/bookingDates';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
export default function VenuePage() {
  const { venueId } = useParams({ strict: false }) as { venueId: string };
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const [venue, setVenue] = useState<Venue | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dates, setDates] = useState<DateRange>();
  const nights =
    dates?.from && dates?.to ? nightsBetween(dates.from, dates.to) : 0;
  const totalPrice = nights * (venue?.price ?? 0);
  const [guests, setGuests] = useState('1');
  const [isBooking, setIsBooking] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const isOwnVenue = !!user && !!venue?.owner && venue.owner.name === user.name;

  // Refresh the venue after the owner saves changes in the edit modal
  const { isModalOpen, openModal, closeModal, handleSaveVenue } = useVenueModal(
    () => {
      getVenue(venueId)
        .then(setVenue)
        .catch((err: Error) => toast.error(err.message));
    },
  );

  // Deleting goes straight to the API (not through the hook) so we don't
  // try to reload a venue that no longer exists.
  const handleDeleteVenue = async () => {
    if (!venue || !user) return;
    await deleteVenue(venue.id, accessToken);
    closeModal();
    toast.success(`Deleted ${venue.name}.`);
    navigate({
      to: '/profiles/$profileName',
      params: { profileName: user.name },
    });
  };

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    getVenue(venueId)
      .then(setVenue)
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [venueId]);

  const handleBooking = async () => {
    if (!venue || !dates?.from || !dates?.to) return;

    if (!accessToken) {
      toast.error('You need to log in to book a stay.');
      navigate({ to: '/login' });
      return;
    }

    if (isOwnVenue) {
      toast.error("You can't book your own venue.");
      return;
    }

    const dateFrom = format(dates.from, 'yyyy-MM-dd');
    const dateTo = format(dates.to, 'yyyy-MM-dd');

    // Check if the selected dates overlap with existing bookings
    const bookings = (venue.bookings ?? []).map((b) => ({
      dateFrom: b.dateFrom.slice(0, 10),
      dateTo: b.dateTo.slice(0, 10),
    }));
    if (!isVenueAvailable(bookings, dateFrom, dateTo)) {
      toast.error('Some of those dates are already booked.');
      return;
    }
    const guestsCount = Number(guests);

    if (
      !Number.isInteger(guestsCount) ||
      guestsCount < 1 ||
      guestsCount > venue.maxGuests
    ) {
      toast.error(`Enter a guest count from 1 to ${venue.maxGuests}.`);
      return;
    }

    setIsBooking(true);
    try {
      await createBooking(
        { venueId: venue.id, dateFrom, dateTo, guests: guestsCount },
        accessToken,
      );
      toast.success(`Booked ${venue.name} from ${dateFrom} to ${dateTo}!`);
      setDates(undefined);
      setGuests('1');
      // Reload so the new booking shows as unavailable
      setVenue(await getVenue(venue.id));
    } catch (err) {
      if (err instanceof AuthError) {
        toast.error(err.message);
        navigate({ to: '/login' });
      } else {
        toast.error('Could not complete your booking', {
          description: err instanceof Error ? err.message : undefined,
        });
      }
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <p className="container mx-auto px-4 py-12 text-neutral-700">
        Loading venue...
      </p>
    );
  }

  if (error || !venue) {
    return (
      <p className="container mx-auto px-4 py-12 text-red-600">
        {error ?? 'Venue not found'}
      </p>
    );
  }

  const location = [
    venue.location.address,
    venue.location.city,
    venue.location.country,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        {isOwnVenue && (
          <VenueModal
            isOpen={isModalOpen}
            venue={venue}
            onClose={closeModal}
            onSubmit={handleSaveVenue}
            onDelete={handleDeleteVenue}
          />
        )}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-neutral-900">{venue.name}</h1>
          {isOwnVenue && (
            <button
              type="button"
              onClick={() => openModal(venue)}
              className="buttonPrimary my-0 flex items-center gap-2"
            >
              <Pencil className="size-4" aria-hidden="true" />
              Edit venue
            </button>
          )}
        </div>
        <Breadcrumbs
          items={[{ label: 'Venues', to: '/venues' }, { label: venue.name }]}
        />
        <VenueGallery images={venue.media} />
        <div
          className={`grid mt-6 gap-8 ${isOwnVenue ? '' : 'lg:grid-cols-[minmax(0,1fr)_360px]'}`}
        >
          <div className="min-w-0">
            {/* Location · rating with fallback text if not available */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-neutral-700">
              <span className="flex items-center gap-2">
                <MapPin size={20} className="text-accent shrink-0" />
                {location || 'Location not specified'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Star size={20} className="text-[#FFD700] fill-current" />
                {venue.rating > 0 ? `${venue.rating}/5` : 'No reviews yet'}
              </span>
            </div>

            <p
              className={`mt-6 text-neutral-700 ${isDescriptionExpanded ? '' : 'line-clamp-3'}`}
            >
              {/* Description with fallback text and expandable functionality */}
              {venue.description || 'No description available'}
            </p>
            <button
              type="button"
              aria-expanded={isDescriptionExpanded}
              aria-controls="venue-description"
              onClick={() => setIsDescriptionExpanded((expanded) => !expanded)}
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm
              text-sm font-semibold text-accent underline-offset-4 hover:underline
              focus-visible:outline-2 focus-visible:outline-offset-4
              focus-visible:outline-accent"
            >
              {isDescriptionExpanded ? 'Show less' : 'Show more'}

              <ChevronDown
                size={16}
                aria-hidden="true"
                className={`transition-transform ${isDescriptionExpanded ? 'rotate-180' : ''}`}
              />
            </button>

            {/* Guests · amenities */}
            <ul className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-stone-200 py-4 text-neutral-700">
              <li className="flex items-center gap-2">
                <UsersRound size={20} className="text-accent" />
                Up to {venue.maxGuests} guests
              </li>
              {venue.meta.wifi && (
                <li className="flex items-center gap-2">
                  <Wifi size={20} className="text-accent" />
                  Wifi
                </li>
              )}
              {venue.meta.pets && (
                <li className="flex items-center gap-2">
                  <PawPrint size={20} className="text-accent" />
                  Pets allowed
                </li>
              )}
              {venue.meta.breakfast && (
                <li className="flex items-center gap-2">
                  <Utensils size={20} className="text-accent" />
                  Breakfast included
                </li>
              )}
              {venue.meta.parking && (
                <li className="flex items-center gap-2">
                  <Car size={20} className="text-accent" />
                  Parking
                </li>
              )}
            </ul>

            {venue.owner && !isOwnVenue && (
              <div className="mt-6 rounded-xl border border-neutral-200 p-6">
                <h2 className="mb-4 text-xl font-semibold text-neutral-900">
                  Hosted by {venue.owner.name}
                </h2>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={
                        venue.owner.avatar?.url ||
                        'images/roveniq-default-avatar.webp'
                      }
                      alt={venue.owner.avatar?.alt || venue.owner.name}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (
                          !img.src.endsWith(
                            '/images/roveniq-default-avatar.webp',
                          )
                        ) {
                          img.src = '/images/roveniq-default-avatar.webp';
                        }
                      }}
                      className="size-16 rounded-full object-cover"
                    />

                    <div>
                      <p className="font-semibold text-neutral-900 hidden md:inline">
                        {venue.owner.name}
                      </p>
                      {venue.owner.bio && (
                        <p className="text-sm text-neutral-600">
                          {venue.owner.bio}
                        </p>
                      )}
                    </div>
                  </div>
                  <Link
                    to="/profiles/$profileName"
                    params={{ profileName: venue.owner.name }}
                    className="buttonSecondary whitespace-nowrap"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            )}
          </div>
          {!isOwnVenue && (
            <aside
              aria-label="Book this venue"
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:self-start"
            >
              <div>
                <p className="mb-4 text-2xl font-semibold text-neutral-900">
                  ${venue.price.toLocaleString('en-US')}
                  <span className="text-sm font-normal text-stone-600">
                    {' '}
                    / night
                  </span>
                </p>
                <h2 className="mb-2 text-lg font-semibold text-neutral-900">
                  Check-in and check-out
                </h2>
                <BookingCalendar
                  bookings={venue.bookings ?? []}
                  selected={dates}
                  onSelect={setDates}
                />
                <label className="mt-4 flex items-center gap-2 text-neutral-700">
                  Guests
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    max={venue.maxGuests}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-20 rounded-md border px-3 py-2"
                  />
                  <span className="text-sm text-neutral-500">
                    (max {venue.maxGuests})
                  </span>
                </label>
                <div className="flex justify-between items-center">
                  <div className="text-xl font-semibold text-neutral-900">
                    {/* Display total price if nights are selected */}
                    {nights > 0 && (
                      <div className="mt-4 flex flex-col gap-1 border-t border-stone-200 pt-4">
                        <span className="text-sm font-normal text-stone-600">
                          ${venue.price} * {nights}{' '}
                          {nights === 1 ? 'night' : 'nights'}
                        </span>
                        <span>Total: ${totalPrice}</span>
                      </div>
                    )}
                  </div>
                  <button
                    disabled={!dates?.from || !dates?.to || isBooking}
                    onClick={handleBooking}
                    className="buttonPrimary"
                  >
                    {isBooking ? 'Booking...' : 'Book now'}
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
