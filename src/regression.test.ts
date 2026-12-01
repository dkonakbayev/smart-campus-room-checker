import { describe, it, expect } from 'vitest';
import { checkAvailability } from './checkAvailability';
import { ROOMS, BOOKINGS } from './sampleData';
import type { Booking } from './types';

const CT = 480; // 08:00
const NO_BOOKINGS: Booking[] = [];

// ---------------------------------------------------------------------------
// Regression: past time
// AC1 — start must be after currentTime; requests in the past are rejected.
// ---------------------------------------------------------------------------
describe('Regression: past time (AC1)', () => {
  it('rejects a request entirely in the past', () => {
    const result = checkAvailability(
      { start: 300, end: 360 }, // 05:00–06:00, both before CT 08:00
      false,
      NO_BOOKINGS,
      CT,
    );
    // AC1: start (300) <= currentTime (480), so the request is in the past.
    expect(result.available).toBe(false);
    expect(result.reasons.some((r) => r.toLowerCase().includes('current time'))).toBe(true);
  });

  it('rejects a request that starts exactly at currentTime', () => {
    const result = checkAvailability(
      { start: 480, end: 540 }, // 08:00–09:00, start == CT
      false,
      NO_BOOKINGS,
      CT,
    );
    // AC1: start (480) <= currentTime (480) — "now" is not in the future.
    expect(result.available).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Regression: reversed interval
// AC1 — start must be strictly before end; start >= end is rejected.
// ---------------------------------------------------------------------------
describe('Regression: reversed interval (AC1)', () => {
  it('rejects when start is after end', () => {
    const result = checkAvailability(
      { start: 660, end: 540 }, // 11:00 before 09:00
      false,
      NO_BOOKINGS,
      CT,
    );
    // AC1: start (660) < end (540) is false, so the interval is invalid.
    expect(result.available).toBe(false);
  });

  it('rejects when start equals end', () => {
    const result = checkAvailability(
      { start: 540, end: 540 }, // 09:00–09:00, zero-length
      false,
      NO_BOOKINGS,
      CT,
    );
    // AC1: start < end is required; start == end is a reversed/empty interval.
    expect(result.available).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Regression: 121-minute duration
// AC2 — booking duration must not exceed 120 minutes.
// ---------------------------------------------------------------------------
describe('Regression: 121-minute duration (AC2)', () => {
  it('rejects a booking of exactly 121 minutes', () => {
    const result = checkAvailability(
      { start: 540, end: 661 }, // 09:00–11:01 = 121 min
      false,
      NO_BOOKINGS,
      CT,
    );
    // AC2: 661 - 540 = 121 > 120, so the booking exceeds the max duration.
    expect(result.available).toBe(false);
    expect(result.reasons.some((r) => r.toLowerCase().includes('120'))).toBe(true);
  });

  it('allows a booking of exactly 120 minutes', () => {
    const result = checkAvailability(
      { start: 540, end: 660 }, // 09:00–11:00 = 120 min
      false,
      NO_BOOKINGS,
      CT,
    );
    // AC2: 660 - 540 = 120, which is the boundary — not strictly greater, so allowed.
    expect(result.available).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Regression: blocked room
// AC3 — a blocked room cannot be booked regardless of time validity.
// ---------------------------------------------------------------------------
describe('Regression: blocked room (AC3)', () => {
  it('rejects any booking when the room is blocked', () => {
    const result = checkAvailability(
      { start: 540, end: 600 },
      true,
      NO_BOOKINGS,
      CT,
    );
    // AC3: roomBlocked is true, so the result must be unavailable
    // even though the interval itself is valid.
    expect(result.available).toBe(false);
    expect(result.reasons.some((r) => r.toLowerCase().includes('blocked'))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Regression: overlap
// AC4 — intervals that truly overlap an existing booking are rejected.
// ---------------------------------------------------------------------------
describe('Regression: overlap (AC4)', () => {
  const existing: Booking[] = [
    { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' }, // 10:00–11:00
  ];

  it('rejects an exact duplicate of an existing booking', () => {
    const result = checkAvailability(
      { start: 600, end: 660 }, // identical
      false,
      existing,
      CT,
    );
    // AC4: 600 < 660 && 600 < 660 — full overlap.
    expect(result.available).toBe(false);
    expect(result.reasons.some((r) => r.toLowerCase().includes('overlap'))).toBe(true);
  });

  it('rejects a partial overlap contained within an existing booking', () => {
    const result = checkAvailability(
      { start: 610, end: 650 }, // 10:10–10:50 inside 10:00–11:00
      false,
      existing,
      CT,
    );
    // AC4: 610 < 660 && 600 < 650 — the request is entirely inside the existing booking.
    expect(result.available).toBe(false);
  });

  it('rejects an overlap that starts before and ends inside an existing booking', () => {
    const result = checkAvailability(
      { start: 570, end: 630 }, // 09:30–10:30 overlaps 10:00–11:00
      false,
      existing,
      CT,
    );
    // AC4: 570 < 660 && 600 < 630 — straddles the start of the existing booking.
    expect(result.available).toBe(false);
  });

  it('rejects an overlap that starts inside and ends after an existing booking', () => {
    const result = checkAvailability(
      { start: 630, end: 720 }, // 10:30–12:00 overlaps 10:00–11:00
      false,
      existing,
      CT,
    );
    // AC4: 630 < 660 && 600 < 720 — straddles the end of the existing booking.
    expect(result.available).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Regression: touching endpoints allowed
// AC4 — intervals that touch only at an endpoint do NOT overlap and are allowed.
// ---------------------------------------------------------------------------
describe('Regression: touching endpoints allowed (AC4)', () => {
  const existing: Booking[] = [
    { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' }, // 10:00–11:00
  ];

  it('allows starting exactly when an existing booking ends', () => {
    const result = checkAvailability(
      { start: 660, end: 720 }, // 11:00–12:00, touches at 11:00
      false,
      existing,
      CT,
    );
    // AC4: 660 < 660 is false — the overlap check fails, so no overlap is detected.
    expect(result.available).toBe(true);
  });

  it('allows ending exactly when an existing booking starts', () => {
    const result = checkAvailability(
      { start: 540, end: 600 }, // 09:00–10:00, touches at 10:00
      false,
      existing,
      CT,
    );
    // AC4: 600 < 600 is false — endpoint-only contact is not an overlap.
    expect(result.available).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Regression: non-mutation
// AC5 — the function must not mutate the existingBookings array or its elements.
// ---------------------------------------------------------------------------
describe('Regression: non-mutation (AC5)', () => {
  it('does not mutate bookings on an available result', () => {
    const existing: Booking[] = [
      { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' },
    ];
    const snapshot = structuredClone(existing);

    checkAvailability(
      { start: 720, end: 780 }, // 12:00–13:00, no overlap
      false,
      existing,
      CT,
    );

    // AC5: the array and every element must be byte-for-byte identical.
    expect(existing).toEqual(snapshot);
  });

  it('does not mutate bookings on an unavailable result', () => {
    const existing: Booking[] = [
      { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' },
    ];
    const snapshot = structuredClone(existing);

    checkAvailability(
      { start: 610, end: 650 }, // overlaps
      false,
      existing,
      CT,
    );

    // AC5: mutation must not happen even on the conflict path.
    expect(existing).toEqual(snapshot);
  });
});

// ---------------------------------------------------------------------------
// Regression: fixture data unchanged
// AGENTS.md forbids changes to fixture data. These snapshots guard against
// accidental edits to ROOMS and BOOKINGS.
// ---------------------------------------------------------------------------
describe('Regression: fixture data unchanged', () => {
  it('ROOMS array matches expected snapshot', () => {
    expect(ROOMS).toEqual([
      { name: 'A-101', building: 'Engineering Block', capacity: 40, blocked: false },
      { name: 'A-102', building: 'Engineering Block', capacity: 30, blocked: false },
      { name: 'B-201', building: 'Science Block', capacity: 25, blocked: true },
      { name: 'B-202', building: 'Science Block', capacity: 50, blocked: false },
      { name: 'C-301', building: 'Library Wing', capacity: 20, blocked: false },
    ]);
  });

  it('BOOKINGS array matches expected snapshot', () => {
    expect(BOOKINGS).toEqual([
      { id: 'b1', roomName: 'A-101', start: 540, end: 600, bookedBy: 'Dr. Smith' },
      { id: 'b2', roomName: 'A-101', start: 780, end: 840, bookedBy: 'Prof. Lee' },
      { id: 'b3', roomName: 'A-102', start: 600, end: 660, bookedBy: 'Dr. Patel' },
      { id: 'b4', roomName: 'B-202', start: 720, end: 780, bookedBy: 'Prof. Garcia' },
      { id: 'b5', roomName: 'C-301', start: 480, end: 540, bookedBy: 'Dr. Chen' },
    ]);
  });
});
