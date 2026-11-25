import { authFetch } from '../lib/api';
import type { Booking } from './types';

export interface BookingInput {
    dateFrom: string;
    dateTo: string;
    guests: number;
    venueId: string;
}

export async function createBooking(
    booking: BookingInput,
    accessToken: string | null,
): Promise<Booking> {
    const response = await authFetch('/bookings', accessToken, {
        method: 'POST',
        body: JSON.stringify(booking),
    });

    if (!response.ok) {
        const json = await response.json().catch(() => null);
        throw new Error(json?.errors?.[0]?.message ?? 'Failed to create booking');
    }
    const json = await response.json();
    return json.data;
}
