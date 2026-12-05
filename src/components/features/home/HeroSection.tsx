import SearchBar from '../../ui/SearchBar';
import type { SearchFilters } from '../../../lib/venueFilters';

export default function HeroSection({
  onSearch,
  initialFilters,
}: {
  onSearch: (filters: SearchFilters) => void;
  initialFilters?: SearchFilters;
}) {
  return (
    <section className="relative flex min-h-[70vh] items-center text-left overflow-hidden">
      <img
        src="/images/roveniq-hero-no-text.webp"
        alt=""
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover max-md:w-auto max-md:object-right"
      />
      {/* Lightens the image on small screens so the dark text stays readable */}
      <div
        className="absolute inset-0 bg-white/50 md:hidden"
        aria-hidden="true"
      />
      <div className="container relative z-10 mx-auto px-4 text-left">
        <p className="text-lg font-semibold text-terracotta-600">
          Unforgettable stays
        </p>
        <h1 className="text-4xl font-bold text-neutral-900">
          Discover unique places to stay
        </h1>
        <p className="mt-4 text-lg text-neutral-700">
          From mountain cabins to seaside villas, find the perfect stay for your
          next adventure.
        </p>
        <SearchBar onSearch={onSearch} initialFilters={initialFilters} />
      </div>
    </section>
  );
}
