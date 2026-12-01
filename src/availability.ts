export function validateInterval(i: Interval, currentTime: number): string[] {
  const r: string[] = [];
  if (!(i.start >= 0 && i.end <= 1440 && i.start < i.end))
    r.push('Time interval is invalid. Start must be before end, and both within 00:00–24:00.');
  else if (i.start <= currentTime) r.push('Start time must be after the current time.');
  if (i.end - i.start > 120) r.push('Booking cannot be longer than 120 minutes.');
  return r;
}

export function findOverlap(i: Interval, bookings: Booking[]): Booking | undefined {
  return bookings.find(b => i.start < b.end && b.start < i.end);
}

export function checkAvailability(i, roomBlocked, bookings, currentTime): CheckResult {
  const reasons = validateInterval(i, currentTime);
  if (roomBlocked) reasons.push('This room is currently blocked and cannot be booked.');
  const o = findOverlap(i, bookings);
  if (o) reasons.push(`Overlaps an existing booking (${fmt(o.start)}–${fmt(o.end)} by ${o.bookedBy}).`);
  return { available: reasons.length === 0, reasons };
}