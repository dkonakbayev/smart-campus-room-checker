import type { Room } from '../types';
import TimeField from './TimeField';

interface AvailabilityFormProps {
  rooms: Room[];
  selectedRoom: string;
  onRoomChange: (room: string) => void;
  startTime: string;
  onStartTimeChange: (time: string) => void;
  endTime: string;
  onEndTimeChange: (time: string) => void;
  currentTimeInput: string;
  onCurrentTimeChange: (time: string) => void;
  onCheck: () => void;
}

export default function AvailabilityForm({
  rooms,
  selectedRoom,
  onRoomChange,
  startTime,
  onStartTimeChange,
  endTime,
  onEndTimeChange,
  currentTimeInput,
  onCurrentTimeChange,
  onCheck,
}: AvailabilityFormProps) {
  return (
    <section className="card form-card">
      <h2>Check a Room</h2>

      <TimeField
        id="currentTime"
        label="Current time"
        value={currentTimeInput}
        onChange={onCurrentTimeChange}
        hint="Used to validate that the booking starts in the future."
      />

      <div className="field">
        <label htmlFor="room">Room</label>
        <select
          id="room"
          value={selectedRoom}
          onChange={(e) => onRoomChange(e.target.value)}
        >
          {rooms.map((r) => (
            <option key={r.name} value={r.name}>
              {r.name} — {r.building} (cap. {r.capacity}){r.blocked ? ' [Blocked]' : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="field-row">
        <TimeField id="start" label="Start time" value={startTime} onChange={onStartTimeChange} />
        <TimeField id="end" label="End time" value={endTime} onChange={onEndTimeChange} />
      </div>

      <button className="btn-primary" onClick={onCheck}>
        Check Availability
      </button>
    </section>
  );
}
