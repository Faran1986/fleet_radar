# Fleet Radar

A small web-based prototype for monitoring a fleet of remote EVs in real time. Built to demonstrate full-stack capability, event-driven design, real-time state handling, and operator-focused UX.

## How to run locally

**Prerequisites:** Node.js 18+ and npm.

### Quick Start (Recommended)

From the root directory:

```bash
npm install
npm run dev
```

This will:
- Install all dependencies for both backend and frontend
- Start the backend server at `http://localhost:3001`
- Start the frontend dev server at `http://localhost:5173`

Open `http://localhost:5173` in your browser. The Vite dev server proxies `/api` and `/socket.io` to the backend.

### Alternative: Run projects separately

You can also run the backend and frontend separately:

**Backend only:**
```bash
npm run dev:backend
```

**Frontend only:**
```bash
npm run dev:frontend
```

## Architecture and data flow

- **Simulated event source:** The backend runs an in-process “Kafka simulator” that periodically emits:
  - **Telemetry events:** `{ type: 'telemetry', vehicleId, lat, lng, heading, batteryPct, status }` for a random subset of ~100 vehicles (every ~600 ms).
  - **Route events:** `{ type: 'route', vehicleId, coordinates }` and `{ type: 'route_clear', vehicleId }` so that about 10 vehicles are EN_ROUTE with a polyline at any time.
- **Backend:** Events are consumed by a single consumer that updates an **in-memory store** (vehicles Map + routes Map). No real Kafka is used; the consumer has the same interface as if events came from Kafka. A **Socket.io** server broadcasts a snapshot of the store to all connected clients every 150 ms. Optional REST: `GET /api/state` and `GET /api/vehicles` return the current snapshot for initial load or debugging.
- **Frontend:** React app with **Leaflet**. It connects to the backend via Socket.io; on `vehicle-update` it replaces local state so the map and sidebar re-render. Vehicles are shown as circle markers (color by status); EN_ROUTE vehicles have a polyline. Operator UX: legend, status filter, click-to-select vehicle in a sidebar, “stale” indicator when a vehicle has not been updated in 10+ seconds, and a summary of low-battery vehicles.

## Key tradeoffs (within the timebox)

- **Simulated Kafka:** No real Kafka; event payloads and the “consumer → store → broadcast” flow are structured so that swapping in a real Kafka consumer is straightforward.
- **In-memory store:** Acceptable per assignment; scaling to ~1000 vehicles would require a shared store (e.g. Redis) and possibly multiple backend instances with a Socket.io Redis adapter.
- **Broadcast:** Full state is sent every 150 ms instead of deltas; simpler and fine for ~100 vehicles; for scale, sending diffs and batching would be better.
- **Stale indicator:** Client-side only (time since `lastEventAt`); no server-side TTL.
- **Map:** Leaflet with circle markers; sufficient for 100 vehicles; for 1000+, clustering or a canvas layer would be preferable.
- **No auth, no persistence:** As required; run locally only.

