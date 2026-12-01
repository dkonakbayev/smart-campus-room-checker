# Room Booking System — Refactored & Extended (Assignment #04)

**Author:** Konakbayev Daulet  
**Student ID:** 24B032154  
**Tool:** Bolt.new (Standard)  

---

## 📌 Project Overview
This project is a refactored and extended implementation of the Room Booking System. Originally built as a single monolithic module (`App.tsx`), it has been modernized into a clean, modular TypeScript architecture with pure domain rules, automated test coverage, multi-room support, and interactive filters.

### Key Capabilities & Requirements Preserved:
* **AC1:** Valid time parsing and verification.
* **AC2:** Maximum duration limit of ≤ 120 minutes.
* **AC3:** Blocked rooms remain unavailable for booking.
* **AC4:** Overlap check algorithm (touching intervals allowed).
* **AC5:** Immutable booking data runtime enforcement (`deepFreeze`).
* **AC6:** Clear, responsive user interface and feedback.

### New Features (Task 02 & Task 03):
* **F1 Capacity Filter:** Room capacity must be ≥ requested attendees.
* **F2 Equipment Filter:** Room must contain **ALL** selected equipment items (AND logic).
* **F3 Blocked Status:** Blocked rooms remain visible with a clear badge, but cannot be booked.
* **F4 Empty State:** Responsive feedback displayed when no rooms match the active filters.
* **F5 Dynamic Recomputation:** Switching rooms automatically recomputes availability based on the target room's schedule without stale state.

---

## 🛠️ Project Structure Layout

```text
project/
├─ legacy/
│  └─ OriginalApp.tsx             # Preserved original UI for baseline characterization tests
├─ src/
│  ├─ domain/                     # Pure TypeScript domain logic (No React / No UI dependencies)
│  │  ├─ types.ts                 # Core data contracts (Room, Booking, Verdict)
│  │  ├─ config.ts                # Constants & time utilities (NOW = 540, toClock)
│  │  ├─ rooms.ts                 # Catalog of 5 deep-frozen fictional rooms
│  │  ├─ availability.ts          # Pure domain rules (checkAvailability, overlaps)
│  │  └─ filters.ts               # Filter matchers (matchesCapacity, matchesEquipment)
│  ├─ components/                 # Isolated presentation-only UI components
│  │  ├─ RoomFilters.tsx          # Capacity input & equipment toggle chips
│  │  ├─ RoomList.tsx             # Interactive room selection list & empty state
│  │  ├─ BookingList.tsx          # Current bookings display for the selected room
│  │  ├─ AvailabilityForm.tsx     # Time selection inputs (TimeField)
│  │  └─ ResultPanel.tsx          # Structured availability verdict panel
│  ├─ App.tsx                     # Top-level composition & state coordination only (105 LOC)
│  └─ main.tsx                    # React entry point
├─ tests/                         # Vitest + React Testing Library suite (39 tests)
│  ├─ availability.test.ts        # Unit tests for core validation rules (AC1–AC5)
│  ├─ filters.test.ts             # Unit tests for capacity and equipment filtering (F1–F4)
│  ├─ app.test.tsx                # UI integration tests for workflows (F1–F5)
│  └─ legacy/
│     └─ original-behavior.test.tsx # Characterization tests against original baseline
├─ package.json                   # Scripts & cleaned dependencies (removed @supabase/supabase-js)
└─ README.md                      # Project setup & documentation