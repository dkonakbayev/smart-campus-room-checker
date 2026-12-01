import type { Booking } from './types';
import { fmt } from './timeUtils';

export interface Interval {
  start: number;
  end: number;
}

export interface CheckResult {
  available: boolean;
  reasons: string[];
}

/**
 * AC1: valid interval — 0 ≤ start < end ≤ 1440, and start must be after currentTime.
 * AC2: booking must not exceed 120 minutes.
 * AC3: room must not be blocked.
 * AC4: must not overlap existing bookings; touching endpoints are allowed.
 * AC5: does not mutate existingBookings.
 */
export function checkAvailability(
  interval: Interval,
  roomBlocked: boolean,
  existingBookings: Booking[],
  currentTime: number,
): CheckResult {
  const reasons: string[] = [];

  // AC1 — interval validity
  if (
    !(interval.start >= 0 && interval.end <= 1440 && interval.start < interval.end)
  ) {
    reasons.push('Time interval is invalid. Start must be before end, and both within 00:00–24:00.');
  } else if (interval.start <= currentTime) {
    reasons.push('Start time must be after the current time.');
  }

  // AC2 — duration
  if (interval.end - interval.start > 120) {
    reasons.push('Booking duration exceeds the 120-minute limit. Please choose a shorter time slot.');
  }

  // AC3 — blocked room
  if (roomBlocked) {
    reasons.push('This room is currently blocked and cannot be booked.');
  }

  // AC4 — overlap (touching endpoints allowed)
  for (const b of existingBookings) {
    if (interval.start < b.end && b.start < interval.end) {
      reasons.push(`Overlaps an existing booking (${fmt(b.start)}–${fmt(b.end)} by ${b.bookedBy}).`);
      break;
    }
  }

  return { available: reasons.length === 0, reasons };
}
