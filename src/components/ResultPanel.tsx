import type { CheckResult } from '../checkAvailability';
import { fmt, toMinutes } from '../timeUtils';

interface ResultPanelProps {
  result: CheckResult | null;
  roomName: string;
  startTime: string;
  endTime: string;
}

export default function ResultPanel({ result, roomName, startTime, endTime }: ResultPanelProps) {
  return (
    <section className="card result-card">
      <h2>Result</h2>
      {result === null ? (
        <p className="placeholder">
          Select a room and time interval, then press <strong>Check Availability</strong>.
        </p>
      ) : result.available ? (
        <div className="verdict verdict-available">
          <span className="verdict-icon">✓</span>
          <div>
            <h3>Available</h3>
            <p>
              {roomName} is free for {fmt(toMinutes(startTime))}–{fmt(toMinutes(endTime))}.
            </p>
          </div>
        </div>
      ) : (
        <div className="verdict verdict-unavailable">
          <span className="verdict-icon">✕</span>
          <div>
            <h3>Unavailable</h3>
            <ul className="reasons">
              {result.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
