import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import type { Room, Booking } from './types';

const testRooms: Room[] = [
  { name: 'A-101', building: 'Engineering Block', capacity: 40, blocked: false },
  { name: 'A-102', building: 'Engineering Block', capacity: 30, blocked: false },
  { name: 'B-201', building: 'Science Block', capacity: 25, blocked: true },
  { name: 'B-202', building: 'Science Block', capacity: 50, blocked: false },
  { name: 'C-301', building: 'Library Wing', capacity: 20, blocked: false },
];

const testBookings: Booking[] = [
  { id: 'b1', roomName: 'A-101', start: 540, end: 600, bookedBy: 'Dr. Smith' },   // 09:00–10:00
  { id: 'b2', roomName: 'A-101', start: 780, end: 840, bookedBy: 'Prof. Lee' },    // 13:00–14:00
  { id: 'b3', roomName: 'A-102', start: 600, end: 660, bookedBy: 'Dr. Patel' },    // 10:00–11:00
  { id: 'b4', roomName: 'B-202', start: 720, end: 780, bookedBy: 'Prof. Garcia' }, // 12:00–13:00
  { id: 'b5', roomName: 'C-301', start: 480, end: 540, bookedBy: 'Dr. Chen' },     // 08:00–09:00
];

function renderApp(overrides?: { rooms?: Room[]; bookings?: Booking[]; initialCurrentTime?: number }) {
  return render(
    <App
      rooms={overrides?.rooms ?? testRooms}
      bookings={overrides?.bookings ?? testBookings}
      initialCurrentTime={overrides?.initialCurrentTime ?? 480}
    />,
  );
}

// ---------------------------------------------------------------------------
// F1 — Room selection: user can pick a room and see its bookings update.
// ---------------------------------------------------------------------------
describe('F1: room selection', () => {
  it('shows the default room as active in the room list', () => {
    renderApp();
    const listbox = screen.getByRole('listbox', { name: 'Rooms' });
    const activeItem = within(listbox).getByRole('option', { selected: true });
    expect(activeItem).toHaveTextContent('A-101');
  });

  it('updates bookings table when a different room is selected', async () => {
    const user = userEvent.setup();
    renderApp();

    // A-101 is selected by default — should show Dr. Smith
    expect(screen.getByText('Dr. Smith')).toBeInTheDocument();

    // Switch to A-102 via the room list
    const listbox = screen.getByRole('listbox', { name: 'Rooms' });
    const a102 = within(listbox).getByText('A-102');
    await user.click(a102.closest('li')!);

    // Now should show Dr. Patel, not Dr. Smith
    expect(screen.getByText('Dr. Patel')).toBeInTheDocument();
    expect(screen.queryByText('Dr. Smith')).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// F2 — Slot checking: user can check availability and see a clear verdict.
// ---------------------------------------------------------------------------
describe('F2: slot checking', () => {
  it('shows a placeholder before checking', () => {
    renderApp();
    expect(screen.getByText(/Check Availability/i)).toBeInTheDocument();
  });

  it('shows "Available" for a free slot', async () => {
    const user = userEvent.setup();
    renderApp();
    // Default: A-101, 09:00–10:00, current time 08:00
    // A-101 has a booking 09:00–10:00 (Dr. Smith), so 09:00–10:00 overlaps.
    // Let's pick a free slot: 11:00–12:00
    await user.clear(screen.getByLabelText('Start time'));
    await user.type(screen.getByLabelText('Start time'), '11:00');
    await user.clear(screen.getByLabelText('End time'));
    await user.type(screen.getByLabelText('End time'), '12:00');

    await user.click(screen.getByRole('button', { name: /Check Availability/i }));

    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  it('shows "Unavailable" with reasons for a conflicting slot', async () => {
    const user = userEvent.setup();
    renderApp();
    // A-101 09:00–10:00 overlaps Dr. Smith's 09:00–10:00 booking
    await user.click(screen.getByRole('button', { name: /Check Availability/i }));

    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/overlap/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// F3 — Blocked rooms stay visible with a "Blocked" badge.
// ---------------------------------------------------------------------------
describe('F3: blocked room badge', () => {
  it('renders blocked rooms in the list with a Blocked badge', () => {
    renderApp();
    const listbox = screen.getByRole('listbox', { name: 'Rooms' });
    const b201 = within(listbox).getByText('B-201');
    const li = b201.closest('li')!;
    expect(within(li).getByText('Blocked')).toBeInTheDocument();
  });

  it('shows blocked tag in the bookings section when a blocked room is selected', async () => {
    const user = userEvent.setup();
    renderApp();
    const listbox = screen.getByRole('listbox', { name: 'Rooms' });
    await user.click(within(listbox).getByText('B-201').closest('li')!);
    expect(screen.getByText('This room is blocked.')).toBeInTheDocument();
  });

  it('rejects availability for a blocked room even with a valid time', async () => {
    const user = userEvent.setup();
    renderApp();
    const listbox = screen.getByRole('listbox', { name: 'Rooms' });
    await user.click(within(listbox).getByText('B-201').closest('li')!);

    await user.click(screen.getByRole('button', { name: /Check Availability/i }));

    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/blocked/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// F4 — Empty state: searching for a non-matching room shows a clear message.
// ---------------------------------------------------------------------------
describe('F4: empty state', () => {
  it('shows "No rooms match" for a search with no results', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.type(screen.getByPlaceholderText(/Room name or building/i), 'ZZZZ');
    expect(screen.getByText('No rooms match your search.')).toBeInTheDocument();
  });

  it('filters rooms by building name', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.type(screen.getByPlaceholderText(/Room name or building/i), 'Science');
    const listbox = screen.getByRole('listbox', { name: 'Rooms' });
    const items = within(listbox).getAllByRole('option');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('B-201');
    expect(items[1]).toHaveTextContent('B-202');
  });
});

// ---------------------------------------------------------------------------
// F5 — Room switching recomputes availability using the new room's bookings.
// ---------------------------------------------------------------------------
describe('F5: room switching recomputes', () => {
  it('clears the previous verdict when switching rooms', async () => {
    const user = userEvent.setup();
    renderApp();

    // Check A-101 09:00–10:00 → unavailable (overlap with Dr. Smith)
    await user.click(screen.getByRole('button', { name: /Check Availability/i }));
    expect(screen.getByText('Unavailable')).toBeInTheDocument();

    // Switch to B-202
    const listbox = screen.getByRole('listbox', { name: 'Rooms' });
    await user.click(within(listbox).getByText('B-202').closest('li')!);

    // Verdict should be cleared back to placeholder
    expect(screen.queryByText('Unavailable')).not.toBeInTheDocument();
    expect(screen.queryByText('Available')).not.toBeInTheDocument();
  });

  it('recomputes with new room bookings after switching and re-checking', async () => {
    const user = userEvent.setup();
    renderApp();

    // A-101, 09:00–10:00 → unavailable (overlaps Dr. Smith 09:00–10:00)
    await user.click(screen.getByRole('button', { name: /Check Availability/i }));
    expect(screen.getByText('Unavailable')).toBeInTheDocument();

    // Switch to B-202 (has booking 12:00–13:00 only, so 09:00–10:00 is free)
    const listbox = screen.getByRole('listbox', { name: 'Rooms' });
    await user.click(within(listbox).getByText('B-202').closest('li')!);

    // Re-check — B-202 09:00–10:00 should be available
    await user.click(screen.getByRole('button', { name: /Check Availability/i }));
    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  it('derives verdict from state without stale results', async () => {
    const user = userEvent.setup();
    renderApp();

    // Check availability for A-101 09:00–10:00 → unavailable
    await user.click(screen.getByRole('button', { name: /Check Availability/i }));
    expect(screen.getByText('Unavailable')).toBeInTheDocument();

    // Change the time — verdict should reset to placeholder (derived from hasChecked=false)
    await user.clear(screen.getByLabelText('Start time'));
    await user.type(screen.getByLabelText('Start time'), '11:00');

    expect(screen.queryByText('Unavailable')).not.toBeInTheDocument();
    expect(screen.queryByText('Available')).not.toBeInTheDocument();
  });
});
