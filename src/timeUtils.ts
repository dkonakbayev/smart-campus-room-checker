/**
 * Pure time-conversion helpers shared by the availability rules and the UI.
 * No UI or fixture dependencies belong here.
 */

export function toMinutes(timeStr: string): number {
  if (!timeStr) return -1;
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return -1;
  return h * 60 + m;
}

export function fmt(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
