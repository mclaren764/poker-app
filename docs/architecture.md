# Poker tournament application architecture

## Recommended stack

The application should be built as an offline-first local desktop/web hybrid:

- Electron + React + TypeScript + Vite for the desktop shell and UI.
- SQLite for local persistence of tournaments, players, blind structures, backgrounds, and organizer accounts.
- WebSocket or Socket.IO for live synchronization between the organizer panel and the audience screen over localhost or LAN.
- Framer Motion or CSS animations for future transitions, level-change effects, and visual polish.

## Runtime screens

### Audience screen

The audience screen renders the current tournament snapshot in fullscreen mode:

- tournament title;
- current level label;
- current blinds and ante;
- next blind level;
- level countdown;
- late registration countdown;
- break countdown;
- active players table;
- total participants, remaining participants, average stack, and total pool;
- configurable background image.

### Organizer panel

The organizer panel is the control surface for staff:

- embedded organizer login;
- tournament title editing;
- blind structure editing;
- late registration and break timer editing;
- start, pause, resume, advance level, and finish controls;
- player add, remove, eliminate, return, and points editing;
- total pool editing;
- background image selection.

## Core classes added in this repository

### Domain layer

- `Player` describes a participant, their points, and whether they are active or eliminated.
- `BlindLevel` describes one step in the blind structure.
- `CountdownTimer` encapsulates countdown start, pause, reset, finish, and snapshot behavior.
- `TournamentStats` calculates participants, remaining players, average stack, and total pool.
- `Tournament` is the aggregate root that owns blind levels, timers, players, pool, background, and status.
- `OrganizerAccount` describes a built-in organizer account with a hashed password and role.

### Application layer

- `AuthService` checks organizer credentials against embedded or persisted accounts.
- `TournamentRepository` defines persistence operations for tournaments.
- `TournamentService` exposes use cases that the organizer panel can call.

### Infrastructure layer

- `InMemoryTournamentRepository` is a temporary repository for tests and prototypes before SQLite is wired in.
- `EventBus` is a small pub/sub helper for decoupled state-change notifications.
- `LocalNetworkSyncService` broadcasts tournament snapshots to connected audience-screen clients.

## Future implementation path

1. Build the React audience screen from `TournamentSnapshot`.
2. Build the React organizer panel forms and controls.
3. Replace `InMemoryTournamentRepository` with SQLite persistence.
4. Add a local WebSocket server and connect it to `LocalNetworkSyncService`.
5. Package the application with Electron and enable fullscreen audience display.
