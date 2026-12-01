import { getProfileVenues } from '../../api/profiles';
import { useProfileData } from '../../hooks/useProfileData';
import { useVenueModal } from '../../hooks/useVenueModal';
import { Link } from '@tanstack/react-router';
import type { Venue } from '../../api/venues';
import { VenueModal } from '../features/venues/VenueModal';
import { UpcomingVenueBookings } from '../features/venues/UpcomingVenueBookings';
import { MapPin, Pencil, PlusIcon, Star, UsersRound } from 'lucide-react';

export function ProfileVenues() {
  const {
    items: venues,
    isLoading,
    error,
    reload,
  } = useProfileData(getProfileVenues);
  const {
    isModalOpen,
    openModal,
    closeModal,
    editingVenue,
    handleSaveVenue,
    handleDeleteVenue,
  } = useVenueModal(reload);

  if (isLoading)
    return <p className="text-neutral-700">Loading your venues...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="flex flex-col gap-6">
      <VenueModal
        isOpen={isModalOpen}
        venue={editingVenue}
        onClose={closeModal}
        onSubmit={handleSaveVenue}
        onDelete={handleDeleteVenue}
      />

      {venues.length > 0 && <UpcomingVenueBookings venues={venues} />}

      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-neutral-900">Your venues</h2>
        <button
          type="button"
          onClick={() => openModal()}
          className="buttonTertiary my-0 flex items-center gap-2"
        >
          <PlusIcon className="size-4" aria-hidden="true" />
          Add venue
        </button>
      </div>
      {venues.length === 0 ? (
        <p className="text-neutral-700">You haven't listed any venues yet.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {venues.map((venue) => (
            <VenueItem
              key={venue.id}
              venue={venue}
              onEdit={() => openModal(venue)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function formatLocation(location: Venue['location']) {
  const parts = [location.city, location.country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Location not specified';
}

// Same layout as the booking items in ProfileBookings, plus an edit button
function VenueItem({ venue, onEdit }: { venue: Venue; onEdit: () => void }) {
  const image = venue.media[0];

  return (
    <li className="relative flex items-center gap-4 rounded-md bg-muted-background p-3">
      <img
        src={image?.url ?? '/images/roveniq-no-media-green-blue.webp'}
        alt=""
        className="h-20 w-28 shrink-0 rounded object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-neutral-900">
        {/* Stretched link: the ::after overlay makes the whole item clickable */}
        <Link
          to="/venues/$venueId"
          params={{ venueId: venue.id }}
          className="truncate font-semibold hover:underline after:absolute after:inset-0 after:content-['']"
        >
          {venue.name}
        </Link>
        <p className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{formatLocation(venue.location)}</span>
        </p>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-neutral-700">
          <span className="flex items-center gap-1">
            <UsersRound className="size-4" aria-hidden="true" />
            {plural(venue.maxGuests, 'guest')}
          </span>
          <span className="flex items-center gap-1">
            <Star className="size-4" aria-hidden="true" />
            {venue.rating}/5
          </span>
          <span className="font-semibold text-neutral-900">
            ${venue.price} / night
          </span>
        </p>
      </div>
      {/* z-10 keeps the button above the stretched link overlay */}
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit ${venue.name}`}
        className="buttonPrimary relative z-10 my-0 flex shrink-0 items-center gap-2 whitespace-nowrap"
      >
        <Pencil className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Edit</span>
      </button>
    </li>
  );
}
