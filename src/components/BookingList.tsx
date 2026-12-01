import type { Booking } from '../types';
import { fmt } from '../timeUtils';

interface BookingListProps {
  roomName: string;
  roomBlocked: boolean;
  bookings: Booking[];
}

export default function BookingList({ roomName, roomBlocked, bookings }: BookingListProps) {
  return (
    <section className="card schedule-card">
      <h2>Existing bookings — {roomName}</h2>
      {roomBlocked && <p className="blocked-tag">This room is blocked.</p>}
      {bookings.length === 0 ? (
        <p className="placeholder">No existing bookings for this room.</p>
      ) : (
        <table className="bookings-table">
          <thead>
            <tr>
              <th>Start</th>
              <th>End</th>
              <th>Booked by</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{fmt(b.start)}</td>
                <td>{fmt(b.end)}</td>
                <td>{b.bookedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
