import type { Venue } from '../api/venues';

export interface SearchFilters {
    query: string;
    guests: number;
}

// The venue list keeps its page and search in the URL (?page=2&q=oslo&guests=3),
// so going back from a venue returns to the same page.
export interface VenueListSearch {
    page?: number;
    q?: string;
    guests?: number;
}

function positiveInt(value: unknown) {
    const number = Math.floor(Number(value));
    return number > 0 ? number : undefined;
}

// Cleans up whatever is in the URL. Used as the route's validateSearch.
export function parseVenueListSearch(search: Record<string, unknown>): VenueListSearch {
    const page = positiveInt(search.page);
    // The router turns "123" into a number, so convert back to text.
    const q = search.q == null ? '' : String(search.q).trim();
    return {
        page: page && page > 1 ? page : undefined,
        q: q || undefined,
        guests: positiveInt(search.guests),
    };
}

export function filtersFromSearch(search: VenueListSearch): SearchFilters {
    return { query: search.q ?? '', guests: search.guests ?? 0 };
}

// A new search starts again from page 1.
export function searchFromFilters(filters: SearchFilters): VenueListSearch {
    return parseVenueListSearch({ q: filters.query, guests: filters.guests });
}

export function hasActiveFilters(filters: SearchFilters) {
    return filters.query.trim() !== '' || filters.guests > 0;
}

// Matches the query against name, description and location, and keeps venues big enough for the guest count.
export function filterVenues(venues: Venue[], filters: SearchFilters) {
    const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);

    return venues.filter((venue) => {
        if (filters.guests > 0 && venue.maxGuests < filters.guests) {
            return false;
        }

        const searchable = [
            venue.name,
            venue.description,
            venue.location.city,
            venue.location.country,
            venue.location.continent,
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

        return words.every((word) => searchable.includes(word));
    });
}
