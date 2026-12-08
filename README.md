# SwiftParcel — Courier Booking & Tracking

SwiftParcel is a React/Vite frontend and Express/Mongoose API for customer parcel bookings and agent updates.

## Requirements

- Node.js 18 or newer and npm
- MongoDB Community Server or a MongoDB Atlas database

## MongoDB setup

- For local development, install MongoDB Community Server and ensure its service is running on `127.0.0.1:27017`.
- Alternatively, create an Atlas cluster, database user, and allowed network entry, then put its connection URI in `backend/.env`.
- Mongoose creates the `swiftparcel` database and collections when the application first writes data. Run `npm run seed` from `backend` to create or refresh the three sample hubs.

## Configure and run

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.
2. In a terminal, run `cd backend`, `npm install`, `npm run seed`, then `npm start`. The API listens on port 5000 by default.
3. In another terminal, run `cd frontend`, `npm install`, then `npm run dev`. Open the URL printed by Vite.
4. Register an account through the login page. For agent access, create a customer then update its `role` to `agent` directly in MongoDB. Never allow the public register endpoint to set roles.

The backend can also be started with `node server.js`. Configure `VITE_API_URL` in `frontend/.env` if the API is not at `http://localhost:5000`.

## API

All API routes are under `/api/v1`.

| Method | Path | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/hubs` | Public |
| PATCH | `/hubs/:id` | Agent |
| POST | `/parcels` | Customer |
| GET | `/parcels/my` | Customer |
| PATCH | `/parcels/:id/cancel` | Owner |
| PATCH | `/parcels/:id/status` | Agent |

The API reaches **Richardson Maturity Model Level 2**: resources have distinct URLs, and operations use HTTP methods and status codes.
It does not implement hypermedia controls, so it does not reach Level 3.

## Performance and measurement evidence

The following measurements were recorded against the local MongoDB/API during verification. Cache request times were measured with a local Node.js fetch client; repeat them in Postman or Thunder Client and capture screenshots for the report. Bundle values are the Vite build outputs.

### Vite bundle sizes

Record the main JavaScript entry chunk from `npm run build` before and after enabling the lazy `/agent` route. Keep the two build outputs (or screenshots) with the submission.

| Build | Main JS entry size |
|---|---|
| Before lazy loading | 181.04 kB |
| After lazy loading | 180.09 kB; `AgentPanel` separate chunk: 2.25 kB |

The final build's main entry was 180.09 kB (58.70 kB gzip); the separate AgentPanel chunk was 2.25 kB (0.99 kB gzip).

### Hub response times

Use the browser Network panel or an API client to record three sequential requests of each type. Verify the `X-Cache` header (`MISS` then `HIT`); calculate averages from your actual timings.

| Request | `X-Cache` | Time (ms) |
|---|---|---:|
| MISS 1 | MISS | 26.55 |
| MISS 2 (after expiry/invalidation) | MISS | 23.66 |
| MISS 3 (after expiry/invalidation) | MISS | 19.25 |
| HIT 1 | HIT | 12.32 |
| HIT 2 | HIT | 10.62 |
| HIT 3 | HIT | 7.61 |
| Average MISS | — | 23.16 |
| Average HIT | — | 10.18 |

On this local run, cache hits averaged 10.18 ms versus 23.16 ms for misses, about 56% lower; timings vary by machine and load.

The `parcel-booked` listener simulates a two-second notification. Captured local log ordering for one booking:

```text
[POST] [/api/v1/parcels] [201] [72.68 ms]
[NOTIFY] done 2026-12-08T08:22:30.581Z trackingId=SP17967181485335183 destination=Audit
```

### Scaling analysis

With three backend instances, each process has a separate `node-cache`; a hub update routed to one instance does not invalidate the other instances' cache. Replace it with a shared cache such as Redis and publish invalidation across instances. Each instance also has its own EventEmitter, so events are not durable and listeners on other instances do not receive them. Replace it with a shared message broker/queue (for example, RabbitMQ or a managed queue) and independent workers. Keeping HTTP instances stateless lets any instance handle any request without relying on process-local state.

## Report evidence checklist

Still capture screenshots for the Vite separate chunk, browser Network tab with Slow 3G showing the chunk download only on `/agent`, cache timings, and asynchronous notification logs. Include at least one API validation/error response in the PDF report. The API behavior and local measurements were verified, but these screenshots and the PDF have not been produced.

Build the PDF as `[RollNo]_SetA_Report.pdf` and submit it together with your public repository link and final commit SHA using the faculty Google Form. Name the public repository `itue301-exam-[roll-number]-[batch]`.

## Scripts

- Frontend: `npm run dev`, `npm run build`, `npm run preview`
- Backend: `npm start`, `npm run seed`
