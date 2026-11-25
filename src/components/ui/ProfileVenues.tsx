import { getProfileVenues } from '../../api/profiles';
import { useProfileData } from '../../hooks/useProfileData';
import { useVenueModal } from '../../hooks/useVenueModal';
import { VenueCard } from '../features/home/Venues';
import { VenueModal } from '../features/venues/VenueModal';
import { UpcomingVenueBookings } from '../features/venues/UpcomingVenueBookings';
import { PlusIcon } from 'lucide-react';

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
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {venues.map((venue) => (
            <VenueCard
              key={venue.id}
              venue={venue}
              hideFavorite
              onEdit={() => openModal(venue)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
