import { describe, it, expect } from 'vitest'
import { checkAvailability } from './availability'
import type { Booking } from './types'

const NO_BOOKINGS: Booking[] = []
const CT = 480 // 08:00

describe('BUG-A: touching endpoints should not count as overlap', () => {
  it('returns available=true when requested interval touches but does not overlap an existing booking', () => {
    const existingBookings: Booking[] = [
      { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' },
    ]
    const result = checkAvailability(
      { start: 660, end: 720 }, // 11:00–12:00
      false,
      existingBookings,
      CT,
    )
    expect(result.available).toBe(true)
  })
})

describe('BUG-B: checkAvailability must not mutate existingBookings', () => {
  it('returns available=true and leaves existingBookings unchanged after the call', () => {
    const existingBookings: Booking[] = [
      { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' },
    ]
    const snapshot = structuredClone(existingBookings)

    const result = checkAvailability(
      { start: 720, end: 780 }, // 12:00–13:00
      false,
      existingBookings,
      CT,
    )

    expect(result.available).toBe(true)
    expect(existingBookings).toEqual(snapshot)
  })
})

describe('AC1: interval validity', () => {
  it('rejects start >= end', () => {
    const result = checkAvailability(
      { start: 600, end: 600 },
      false,
      NO_BOOKINGS,
      CT,
    )
    expect(result.available).toBe(false)
  })

  it('rejects start time equal to currentTime', () => {
    const result = checkAvailability(
      { start: 480, end: 540 }, // 08:00–09:00, start == currentTime
      false,
      NO_BOOKINGS,
      CT,
    )
    expect(result.available).toBe(false)
  })

  it('rejects start time earlier than currentTime', () => {
    const result = checkAvailability(
      { start: 420, end: 540 }, // 07:00–09:00, start < currentTime
      false,
      NO_BOOKINGS,
      CT,
    )
    expect(result.available).toBe(false)
  })

  it('rejects start below the 0–1440 minute range', () => {
    const result = checkAvailability(
      { start: -30, end: 60 },
      false,
      NO_BOOKINGS,
      CT,
    )
    expect(result.available).toBe(false)
  })

  it('rejects end above the 0–1440 minute range', () => {
    const result = checkAvailability(
      { start: 1380, end: 1500 },
      false,
      NO_BOOKINGS,
      CT,
    )
    expect(result.available).toBe(false)
  })
})

describe('AC2: booking duration', () => {
  it('rejects a booking longer than 120 minutes', () => {
    const result = checkAvailability(
      { start: 540, end: 690 }, // 09:00–11:30 = 150 min
      false,
      NO_BOOKINGS,
      CT,
    )
    expect(result.available).toBe(false)
  })

  it('allows a booking of exactly 120 minutes', () => {
    const result = checkAvailability(
      { start: 540, end: 660 }, // 09:00–11:00 = 120 min
      false,
      NO_BOOKINGS,
      CT,
    )
    expect(result.available).toBe(true)
  })
})

describe('AC3: blocked room', () => {
  it('rejects a blocked room', () => {
    const result = checkAvailability(
      { start: 540, end: 600 },
      true,
      NO_BOOKINGS,
      CT,
    )
    expect(result.available).toBe(false)
  })
})

describe('AC4: overlap and touching endpoints', () => {
  const existing: Booking[] = [
    { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' }, // 10:00–11:00
  ]

  it('rejects a genuine overlap contained within an existing booking', () => {
    const result = checkAvailability(
      { start: 610, end: 650 }, // 10:10–10:50 inside 10:00–11:00
      false,
      existing,
      CT,
    )
    expect(result.available).toBe(false)
  })

  it('rejects an overlap that starts before and ends inside an existing booking', () => {
    const result = checkAvailability(
      { start: 570, end: 630 }, // 09:30–10:30 overlaps 10:00–11:00
      false,
      existing,
      CT,
    )
    expect(result.available).toBe(false)
  })

  it('rejects an overlap that starts inside and ends after an existing booking', () => {
    const result = checkAvailability(
      { start: 630, end: 720 }, // 10:30–12:00 overlaps 10:00–11:00
      false,
      existing,
      CT,
    )
    expect(result.available).toBe(false)
  })

  it('allows an interval that touches the start endpoint of an existing booking', () => {
    const result = checkAvailability(
      { start: 540, end: 600 }, // 09:00–10:00 touches 10:00
      false,
      existing,
      CT,
    )
    expect(result.available).toBe(true)
  })

  it('allows an interval that touches the end endpoint of an existing booking', () => {
    const result = checkAvailability(
      { start: 660, end: 720 }, // 11:00–12:00 touches 11:00
      false,
      existing,
      CT,
    )
    expect(result.available).toBe(true)
  })
})

describe('AC5: non-mutation and unavailable results', () => {
  it('does not mutate the original bookings array on a conflicting (unavailable) result', () => {
    const existing: Booking[] = [
      { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' },
    ]
    const snapshot = structuredClone(existing)

    const result = checkAvailability(
      { start: 610, end: 650 }, // overlaps
      false,
      existing,
      CT,
    )

    expect(result.available).toBe(false)
    expect(result.reasons.length).toBeGreaterThan(0)
    expect(existing).toEqual(snapshot)
  })

  it('does not mutate the original bookings array on an available result', () => {
    const existing: Booking[] = [
      { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' },
    ]
    const snapshot = structuredClone(existing)

    const result = checkAvailability(
      { start: 720, end: 780 }, // 12:00–13:00, no overlap
      false,
      existing,
      CT,
    )

    expect(result.available).toBe(true)
    expect(existing).toEqual(snapshot)
  })

  it('returns an unavailable result with reasons when a booking conflicts', () => {
    const existing: Booking[] = [
      { id: 'b1', roomName: 'A-101', start: 600, end: 660, bookedBy: 'Alice' },
    ]

    const result = checkAvailability(
      { start: 610, end: 650 },
      false,
      existing,
      CT,
    )

    expect(result.available).toBe(false)
    expect(result.reasons.length).toBeGreaterThan(0)
    expect(result.reasons.some((r) => r.toLowerCase().includes('overlap'))).toBe(true)
  })
})
