import { useNavigate, useSearch } from '@tanstack/react-router';
import ShowcaseVenues from '../../components/features/home/Venues';
import SearchBar from '../../components/ui/SearchBar';
import {
  filtersFromSearch,
  searchFromFilters,
  type SearchFilters,
  type VenueListSearch,
} from '../../lib/venueFilters';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
export default function VenuesPage() {
  const search = useSearch({ strict: false }) as VenueListSearch;
  const navigate = useNavigate();

  // The search goes in the URL so it is still there after visiting a venue.
  function handleSearch(next: SearchFilters) {
    navigate({ to: '.', search: searchFromFilters(next), resetScroll: false });
  }

  return (
    <>
      <section className="container mx-auto px-4 pt-12">
        <Breadcrumbs items={[{ label: 'Venues' }]} />
        <h1 className="text-3xl font-bold text-neutral-900">All venues</h1>
        <p className="mt-2 text-neutral-700">
          Search by place, venue name or description, and how many guests you
          are.
        </p>
        <SearchBar
          onSearch={handleSearch}
          initialFilters={filtersFromSearch(search)}
        />
      </section>
      <ShowcaseVenues />
    </>
  );
}
