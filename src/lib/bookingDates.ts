import { differenceInCalendarDays, startOfDay } from 'date-fns';
import type { BookingDates } from '../api/types';

// Bookings that haven't ended yet (a stay checking out today still counts),
// soonest check-in first.
export function upcomingBookings<T extends BookingDates>(bookings: T[]): T[] {
    const today = startOfDay(new Date());
    return bookings
        .filter((booking) => new Date(booking.dateTo) >= today)
        .sort((a, b) => a.dateFrom.localeCompare(b.dateFrom));
}

export function nightsBetween(dateFrom: string | Date, dateTo: string | Date): number {
    return differenceInCalendarDays(new Date(dateTo), new Date(dateFrom));
}

export function isVenueAvailable(
    booking: BookingDates[],
    checkIn:string,
    checkOut: string
): boolean {
    return booking.every((booking) => {
        return (
            checkOut <= booking.dateFrom ||
            checkIn >= booking.dateTo
        )
    })
    
}