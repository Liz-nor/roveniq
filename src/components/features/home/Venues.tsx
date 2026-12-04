import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import {
  Star,
  MapPin,
  UsersRound,
  Wifi,
  Heart,
  PawPrint,
  Car,
  Utensils,
} from 'lucide-react';
import { getAllVenues, getVenues, type Venue } from '../../../api/venues';
import {
  filterVenues,
  hasActiveFilters,
  type SearchFilters,
  type VenueListSearch,
} from '../../../lib/venueFilters';
import Pagination from '../../ui/Pagination';
import { useFavoritesStore } from '../../../store/favoritesStore';
import { useAuthStore } from '../../../lib/authStore';

const VENUES_PER_PAGE = 11;

function formatLocation(location: Venue['location']) {
  const parts = [location.city, location.country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Location not specified';
}

export function VenueCard({
  venue,
  hideFavorite,
  onEdit,
}: {
  venue: Venue;
  hideFavorite?: boolean;
  onEdit?: () => void;
}) {
  const image = venue.media[0];
  const isFavorite = useFavoritesStore((state) =>
    state.favorites.includes(venue.id),
  );

  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  function handleFavoriteClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate({ to: '/login' });
      return;
    }

    toggleFavorite(venue.id);
  }
  const isOwnVenue = Boolean(user?.name && venue?.owner?.name === user.name);
  return (
    <div className="bg-white p-4 shadow rounded relative flex flex-col h-full">
      <img
        src={image?.url ?? '/images/roveniq-no-media-green-blue.webp'}
        alt={image?.alt || venue.name}
        className="w-full h-48 object-cover rounded mb-4"
        onClick={() => (window.location.href = `/venues/${venue.id}`)}
      />
      {/* Favorite button is hidden for own venues or when hideFavorite is true */}
      {!hideFavorite && !isOwnVenue && (
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={
            isFavorite ? 'Remove from favourites' : 'Save to favourites'
          }
          aria-pressed={isFavorite}
          className="absolute top-6 right-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow"
        >
          <Heart
            size={20}
            aria-hidden="true"
            className={
              isFavorite ? 'fill-red-500 text-red-500' : 'text-neutral-700'
            }
          />
        </button>
      )}
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-xl font-bold text-neutral-900 truncate">
          {/* Stretched link: the ::after overlay makes the whole card clickable */}
          <Link
            to="/venues/$venueId"
            params={{ venueId: venue.id }}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {venue.name}
          </Link>
        </h3>
        <div className="flex items-center gap-1">
          <Star size={20} className="text-[#FFD700] fill-current" />
          <span className="text-sm text-neutral-700">{venue.rating}/5</span>
        </div>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <MapPin size={20} className="text-icon" />
        <p className="text-neutral-700">{formatLocation(venue.location)}</p>
      </div>
      <p className="text-neutral-700 mb-4 line-clamp-2">{venue.description}</p>
      <div className="mt-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UsersRound size={20} className="text-icon" />
          <p className="text-neutral-700">Guests {venue.maxGuests}</p>
        </div>
        <div className="flex items-center gap-2">
          {venue.meta.wifi && <Wifi size={20} className="text-icon" />}
          {venue.meta.pets && <PawPrint size={20} className="text-icon" />}
          {venue.meta.breakfast && <Utensils size={20} className="text-icon" />}
          {venue.meta.parking && <Car size={20} className="text-icon" />}
        </div>
      </div>
      <div className="flex justify-between items-center mt-4">
        <p className="text-lg font-semibold text-neutral-900">
          ${venue.price} / night
        </p>
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="buttonPrimary relative z-10 whitespace-nowrap shrink-0"
          >
            Edit Venue
          </button>
        ) : (
          <Link
            to="/venues/$venueId"
            params={{ venueId: venue.id }}
            className="buttonPrimary relative z-10 whitespace-nowrap shrink-0"
          >
            Book Now
          </Link>
        )}
      </div>
    </div>
  );
}
// When you search, the API's own search is not sufficient, so the code gathers all venues, filters them, and then picks the page to display.
interface VenueListResult {
  key: string;
  venues: Venue[];
  totalPages: number;
  totalCount: number;
  error: string | null;
}

// Browsing asks the API for one page at a time. Searching filters every venue,
// because the API's own search only looks at name and description, not location.
async function loadVenues(filters: SearchFilters, page: number) {
  if (hasActiveFilters(filters)) {
    const matches = filterVenues(await getAllVenues(), filters);
    return {
      venues: matches.slice(
        (page - 1) * VENUES_PER_PAGE,
        page * VENUES_PER_PAGE,
      ),
      totalPages: Math.ceil(matches.length / VENUES_PER_PAGE),
      totalCount: matches.length,
    };
  }

  const { data, meta } = await getVenues({
    page,
    limit: VENUES_PER_PAGE,
    sort: 'created',
    sortOrder: 'desc',
  });
  return {
    venues: data,
    totalPages: meta.pageCount,
    totalCount: meta.totalCount,
  };
}

// ShowcaseVenues component displays a list of venues with search and pagination functionality.
// The page and search come from the URL, so they survive going to a venue and back.
export default function ShowcaseVenues() {
  const search = useSearch({ strict: false }) as VenueListSearch;
  const navigate = useNavigate();
  const [result, setResult] = useState<VenueListResult | null>(null);

  const page = search.page ?? 1;
  const query = search.q ?? '';
  const guests = search.guests ?? 0;
  const isSearching = hasActiveFilters({ query, guests });
  // Identifies the request, so we know when the shown result is out of date.
  const requestKey = `${query}|${guests}|${page}`;

  useEffect(() => {
    let ignore = false;
    loadVenues({ query, guests }, page)
      .then((loaded) => {
        if (!ignore) setResult({ ...loaded, key: requestKey, error: null });
      })
      .catch((err: Error) => {
        if (!ignore) {
          setResult({
            key: requestKey,
            venues: [],
            totalPages: 0,
            totalCount: 0,
            error: err.message,
          });
        }
      });
    return () => {
      ignore = true;
    };
  }, [query, guests, page, requestKey]);

  const isLoading = result?.key !== requestKey;
  const error = isLoading ? null : result.error;
  const shownVenues = result?.venues ?? [];
  const totalPages = result?.totalPages ?? 0;
  const matchCount = result?.totalCount ?? 0;

  function handlePageChange(nextPage: number) {
    // replace: paging doesn't fill up the history, but the URL still holds the
    // page, so the back button from a venue lands here again.
    navigate({
      to: '.',
      search: (prev: VenueListSearch) => ({
        ...prev,
        page: nextPage > 1 ? nextPage : undefined,
      }),
      replace: true,
      resetScroll: false,
    });
    document.getElementById('venues')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section id="venues" className="py-12 scroll-mt-20">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold text-neutral-900 mb-6">
          {isSearching
            ? `Search results${isLoading ? '' : ` (${matchCount})`}`
            : 'Explore Venues'}
        </h2>
        {isLoading && <p className="text-neutral-700">Loading venues...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {isSearching && !isLoading && shownVenues.length === 0 && (
          <p className="text-neutral-700">
            No venues match your search. Try different words or fewer guests.
          </p>
        )}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {shownVenues.map((venue) => (
            <VenueCard key={venue.id} venue={venue} />
          ))}
        </div>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </section>
  );
}
