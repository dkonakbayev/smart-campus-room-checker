interface RoomFiltersProps {
  query: string;
  onQueryChange: (q: string) => void;
}

export default function RoomFilters({ query, onQueryChange }: RoomFiltersProps) {
  return (
    <div className="field">
      <label htmlFor="roomSearch">Search rooms</label>
      <input
        id="roomSearch"
        type="text"
        placeholder="Room name or building…"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
    </div>
  );
}
