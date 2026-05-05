# Poker App

Offline-first poker tournament screen and organizer panel foundation.

## What is included now

This repository currently contains the TypeScript core model for the planned application:

- tournament aggregate;
- blind levels;
- countdown timers;
- players and player statuses;
- tournament statistics;
- organizer accounts and authentication service;
- repository and synchronization abstractions.

See [`docs/architecture.md`](docs/architecture.md) for the proposed product architecture and class list.

## Commands

```bash
npm run build
npm test
```

## Planned stack

The recommended implementation stack is Electron + React + TypeScript + SQLite + WebSocket/Socket.IO, which allows the app to work offline, on the same machine, and over a local network.
