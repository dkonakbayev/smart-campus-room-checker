# AGENTS.md

## Project
Smart Campus room availability checker (Practice 9). One room, fictional bookings, fixed "current" time. The app only returns a Boolean availability decision (available / not available) with a clear message.

## Structure
- src/App.tsx: UI (form, result panel, bookings schedule table)
- src/availability.ts: booking-rule function (availability check)
- src/sampleData.ts: fixture data (fictional bookings, blocked room flag)
- src/availability.test.ts: existing tests
- AGENTS.md: this file

## Accepted rules (AC1-AC6)
- AC1: reject start >= end and requests in the past
- AC2: reject durations longer than 120 minutes
- AC3: reject a blocked room
- AC4: reject overlaps; bookings that touch only at endpoints are allowed
- AC5: do not mutate booking data
- AC6: keep clear feedback on desktop and mobile

## Constraints (forbidden scope changes)
- No backend, login, database or saved booking creation
- No new features, no UI redesign, no changes to fixture data
- No new dependencies unless strictly necessary
- Never weaken or delete existing test assertions

## Engineering rules
- Prefer pure functions and minimal changes
- Separate pure booking rules from UI and fixtures (small module boundary)
- Use at most 2 patterns, each with a written justification (problem -> pattern -> benefit)
- Avoid Singleton, Factory and unnecessary class hierarchies
- Strategy only if there are multiple real availability policies
- Adapter only if fixtures truly have inconsistent data shapes

## Commands
- Run tests: npm test or npx vitest run
- Dev server: npm run dev

## Verification
- Run existing tests before and after changes
- Add focused regression tests for: past time, reversed interval, 121-minute duration, blocked room, overlap, touching endpoints, unchanged fixtures
- Report changed files, rationale, test command and results, and remaining limitations