# Poker App

Offline-first poker tournament screen and organizer panel foundation.

## What is included now

This repository contains the TypeScript core model and a dependency-free browser prototype for local testing:

- tournament aggregate;
- blind levels;
- countdown timers;
- players and player statuses;
- tournament statistics;
- organizer accounts and authentication service;
- repository and synchronization abstractions;
- static browser prototype with an audience screen and organizer panel.

See [`docs/architecture.md`](docs/architecture.md) for the proposed product architecture and class list.

## Commands

```bash
npm run build
npm run dev
npm test
```

## Run in a browser

```bash
npm run dev
```

Then open:

```text
http://localhost:4173
```

The browser prototype renders the audience screen and the organizer panel on one page for local testing. See [`docs/browser-testing.md`](docs/browser-testing.md) for LAN testing steps.

## Planned stack

The recommended implementation stack for the current direction is React + TypeScript + SQLite + WebSocket/Socket.IO as a local browser app, which allows the app to work offline, on the same machine, and over a local network.
