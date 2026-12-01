import type { Room } from '../types';

interface RoomListProps {
  rooms: Room[];
  selectedRoom: string;
  onSelect: (room: string) => void;
  query: string;
}

export default function RoomList({ rooms, selectedRoom, onSelect, query }: RoomListProps) {
  const filtered = rooms.filter((r) =>
    r.name.toLowerCase().includes(query.toLowerCase()) ||
    r.building.toLowerCase().includes(query.toLowerCase()),
  );

  if (filtered.length === 0) {
    return <p className="placeholder">No rooms match your search.</p>;
  }

  return (
    <ul className="room-list" role="listbox" aria-label="Rooms">
      {filtered.map((r) => {
        const isActive = r.name === selectedRoom;
        return (
          <li
            key={r.name}
            role="option"
            aria-selected={isActive}
            className={`room-item${isActive ? ' room-item-active' : ''}`}
            onClick={() => onSelect(r.name)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(r.name);
              }
            }}
          >
            <span className="room-item-name">{r.name}</span>
            <span className="room-item-building">{r.building} · cap. {r.capacity}</span>
            {r.blocked && <span className="badge badge-blocked">Blocked</span>}
          </li>
        );
      })}
    </ul>
  );
}
