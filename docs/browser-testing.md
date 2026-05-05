# Browser testing guide

The repository now includes a dependency-free browser prototype. It uses the compiled TypeScript domain classes from `dist/` and serves a static organizer panel plus audience screen from `public/`.

## Run locally

```bash
npm run dev
```

Open the printed URL in a browser:

```text
http://localhost:4173
```

The page contains both parts of the prototype:

- the audience screen on the left;
- the organizer panel on the right.

## Test on another computer in the same local network

1. Start the app on the organizer computer:

   ```bash
   npm run dev
   ```

2. Find the organizer computer IP address.

   Windows:

   ```powershell
   ipconfig
   ```

   macOS/Linux:

   ```bash
   ifconfig
   ```

3. Open the app on another computer using the organizer computer IP:

   ```text
   http://<organizer-computer-ip>:4173
   ```

   Example:

   ```text
   http://192.168.1.25:4173
   ```

4. If the page does not open, allow Node.js through the operating system firewall for the private/local network.

## What to check

- Start, pause, resume, finish, and advance-level controls.
- Late registration, break, and level countdowns.
- Player add, delete, eliminate, return, and points editing.
- Total participants, active participants, average stack, and total pool recalculation.
- Tournament title editing.
- Background CSS editing.

## Current limitation

This is still a browser prototype. Browser state is stored in memory and resets after page reload.
