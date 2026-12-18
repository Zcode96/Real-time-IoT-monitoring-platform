# Real-Time IoT Monitoring Platform

A dashboard for watching IoT sensor readings as they arrive. The server streams new readings to the browser with Server-Sent Events, and the dashboard shows live charts, sensor status cards, threshold alerts and a history view.

**Live demo:** https://v0-real-time-iot-monitoring-platfor.vercel.app

## Features

- Live readings pushed over Server-Sent Events (`/api/stream`), no polling
- Sensor cards with current values and status
- Real-time chart and a history chart for any sensor and time range
- Threshold alerts panel
- Table of recent readings with filters
- REST endpoints for sensors, readings, history and summary stats

## Tech stack

Next.js (App Router) · TypeScript · React · Recharts · Tailwind CSS · shadcn/ui · MongoDB driver

## How it works

The API routes under `app/api/` serve sensor data. By default the app generates realistic mock sensor data in memory (`lib/mock-data.ts`), so it runs with no database. `lib/mongodb.ts` holds the MongoDB connection and index setup for storing readings in a real database.

| Endpoint | Purpose |
|---|---|
| `GET /api/sensors` | List sensors |
| `GET /api/readings` | Readings, filtered by sensor and time |
| `GET /api/history` | Readings over a time range for charts |
| `GET /api/stats` | Summary statistics |
| `GET /api/stream` | Server-Sent Events stream of new readings |

## Run it locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. To use MongoDB, set `MONGODB_URI` and `MONGODB_DB` in a `.env.local` file.
