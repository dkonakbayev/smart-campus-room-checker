import { useMemo, useState } from 'react';
import { ROOMS, BOOKINGS } from './sampleData';
import { checkAvailability, type Interval } from './checkAvailability';
import { toMinutes } from './timeUtils';
import type { Room, Booking } from './types';
import AvailabilityForm from './components/AvailabilityForm';
import ResultPanel from './components/ResultPanel';
import RoomList from './components/RoomList';
import RoomFilters from './components/RoomFilters';
import BookingList from './components/BookingList';

export interface AppProps {
  rooms?: Room[];
  bookings?: Booking[];
  initialCurrentTime?: number;
}

export default function App({
  rooms: initialRooms = ROOMS,
  bookings: initialBookings = BOOKINGS,
  initialCurrentTime = 480,
}: AppProps = {}) {
  const [rooms] = useState<Room[]>(initialRooms);
  const [bookings] = useState<Booking[]>(initialBookings);
  const [selectedRoom, setSelectedRoom] = useState<string>(initialRooms[0].name);
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('10:00');
  const [currentTime, setCurrentTime] = useState<number>(initialCurrentTime);
  const [currentTimeInput, setCurrentTimeInput] = useState<string>(
    `${String(Math.floor(initialCurrentTime / 60)).padStart(2, '0')}:${String(initialCurrentTime % 60).padStart(2, '0')}`,
  );
  const [hasChecked, setHasChecked] = useState(false);
  const [query, setQuery] = useState('');

  const room = rooms.find((r) => r.name === selectedRoom) ?? rooms[0];
  const roomBookings = useMemo(
    () => bookings.filter((b) => b.roomName === selectedRoom),
    [bookings, selectedRoom],
  );

  const result = useMemo(() => {
    if (!hasChecked) return null;
    const start = toMinutes(startTime);
    const end = toMinutes(endTime);
    return checkAvailability(
      { start, end } as Interval,
      room.blocked,
      roomBookings,
      currentTime,
    );
  }, [hasChecked, startTime, endTime, room.blocked, roomBookings, currentTime]);

  function handleCheck() {
    setHasChecked(true);
  }

  function handleRoomChange(name: string) {
    setSelectedRoom(name);
    setHasChecked(false);
  }

  function handleCurrentTimeChange(v: string) {
    setCurrentTimeInput(v);
    const min = toMinutes(v);
    if (min >= 0) setCurrentTime(min);
    setHasChecked(false);
  }

  function handleStartTimeChange(v: string) {
    setStartTime(v);
    setHasChecked(false);
  }

  function handleEndTimeChange(v: string) {
    setEndTime(v);
    setHasChecked(false);
  }

  return (
    <div className="page">
      <header className="app-header">
        <div className="logo">🏫</div>
        <div>
          <h1>Smart Campus</h1>
          <p className="subtitle">Room Availability Checker</p>
        </div>
      </header>

      <main className="container">
        <AvailabilityForm
          rooms={rooms}
          selectedRoom={selectedRoom}
          onRoomChange={handleRoomChange}
          startTime={startTime}
          onStartTimeChange={handleStartTimeChange}
          endTime={endTime}
          onEndTimeChange={handleEndTimeChange}
          currentTimeInput={currentTimeInput}
          onCurrentTimeChange={handleCurrentTimeChange}
          onCheck={handleCheck}
        />

        <ResultPanel
          result={result}
          roomName={room.name}
          startTime={startTime}
          endTime={endTime}
        />

        <section className="card room-list-card">
          <h2>Rooms</h2>
          <RoomFilters query={query} onQueryChange={setQuery} />
          <RoomList
            rooms={rooms}
            selectedRoom={selectedRoom}
            onSelect={handleRoomChange}
            query={query}
          />
        </section>

        <BookingList
          roomName={room.name}
          roomBlocked={room.blocked}
          bookings={roomBookings}
        />
      </main>

      <footer className="app-footer">
        <p>Prototype — checks availability only, does not save or confirm bookings. Fictional sample data.</p>
      </footer>
    </div>
  );
}
