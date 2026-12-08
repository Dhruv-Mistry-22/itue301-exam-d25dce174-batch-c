# SwiftParcel Courier Booking and Tracking

SwiftParcel is a React/Vite client and Express/Mongoose API for customer parcel bookings and agent shipment processing. MongoDB stores customers, hubs, and parcels; passwords are hashed with bcrypt and protected API routes use JWT bearer tokens.

## Final report

- [Editable report with screenshot placeholders](./report/SwiftParcel_Final_Report.docx)
- [PDF report](./report/SwiftParcel_Final_Report.pdf)

The screenshot panels are intentionally blank and ready for the submission screenshots.

## Requirements

- Node.js 18.18 or later and npm
- Docker Desktop for the included local MongoDB service, or a MongoDB connection string

## Run locally

1. Install the project dependencies from the repository root:

   ```sh
   npm run setup
   ```

2. Start a local MongoDB (skip this if using MongoDB Atlas or another server):

   ```sh
   docker compose up -d mongo
   ```

3. Copy `backend/.env.example` to `backend/.env`. Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` with a random secret. Generate one with:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   The example URI targets the local Docker service. Never commit `.env` files or real credentials.

4. (Optional) To create an agent account, set `AGENT_EMAIL` and `AGENT_PASSWORD` in `backend/.env`. Use a unique email and a password of at least 12 characters. The seed process does not overwrite existing accounts or promote an existing customer.

5. Seed the initial operational hubs and, if configured, the agent account:

   ```sh
   npm run seed
   ```

6. Start the API and frontend in separate terminals:

   ```sh
   npm run dev:api
   ```

   ```sh
   npm run dev:web
   ```

   Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). Create a customer account in the UI to book parcels. Use the configured agent email/password to access Agent tools.

The API listens on port 5000 by default. To change it, set `PORT` in `backend/.env`. To point the frontend at another API, copy `frontend/.env.example` to `frontend/.env.local` and set `VITE_API_URL`.

## Features and API

Customer features: account registration/sign-in, parcel booking, charge estimate, shipment list with status filter, and cancellation while a parcel is still booked. Agent features: list shipments and advance each parcel through its allowed delivery steps. The agent panel is route-protected and lazy-loaded.

All API routes use the `/api/v1` prefix:

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a customer account |
| POST | `/auth/login` | Public | Authenticate and return a JWT |
| GET | `/hubs` | Public | List hubs (cached for 60 seconds) |
| PATCH | `/hubs/:id` | Agent | Toggle a hub's operational status and invalidate cache |
| POST | `/parcels` | Customer | Book a parcel |
| GET | `/parcels/my` | Customer | List the signed-in customer's parcels |
| GET | `/parcels/agent` | Agent | List parcels for processing |
| PATCH | `/parcels/:id/cancel` | Owner/customer | Cancel a parcel only while `booked` |
| PATCH | `/parcels/:id/status` | Agent | Advance one step: booked → in-transit → out-for-delivery → delivered |

Parcel charges are `round((₹50 + ₹20 × weightKg) × serviceMultiplier)`, where the multiplier is 1 for standard and 1.5 for express. Valid parcel weights are 0.1–30 kg. The API validates input, enforces parcel ownership and role access, logs requests, and returns structured errors.

## Architecture notes and assignment evidence

### Richardson Maturity Model

The API is at **Level 2**: it exposes resource-oriented URLs, uses HTTP methods according to operations, and returns meaningful HTTP status codes. It does not implement Level 3 hypermedia controls (HATEOAS), so clients use the documented routes rather than discovering transitions from response links.

### Lazy-loading evidence

`/agent` imports `AgentPanel` with `React.lazy` and renders it inside `Suspense`. Run `npm run build` and inspect the Vite output: the agent panel is emitted as a separate JavaScript chunk rather than included in the initial application entry chunk. Save the build output and the browser Network panel showing the chunk loaded after navigating to `/agent` as submission evidence.

Latest local production build: the `AgentPanel` chunk is **1.79 kB (0.87 kB gzip)**; the main JavaScript entry is **178.69 kB (58.17 kB gzip)**.

### Hub cache timing evidence

Hub responses are cached in process for 60 seconds. A hub status update clears the cached result immediately. For reproducible measurements, start the API and run the following PowerShell commands twice; the first request after cache expiry is a miss and the next is a hit:

```powershell
Measure-Command { Invoke-RestMethod http://localhost:5000/api/v1/hubs | Out-Null }
Measure-Command { Invoke-RestMethod http://localhost:5000/api/v1/hubs | Out-Null }
```

Record the actual elapsed times from your environment in the submission rather than treating one run as a universal benchmark. Network and database latency affect both measurements.

Sample measurement from this local Windows run: cache miss **110.40 ms**, then cache hit **4.83 ms**. These include local HTTP overhead and are illustrative, not a production performance guarantee.

### Event processing evidence

After a successful booking, the API emits `parcelBooked`. The in-process `EventEmitter` schedules the notification demonstration asynchronously; the API terminal logs a line such as:

```text
[notification] Booking notification processed for parcel SP...
```

Capture the actual API terminal output after making a test booking for the assignment evidence. This demonstration logs processing only; connecting an email/SMS provider or durable queue is outside the project scope.

Verified during the local integration run: `[notification] Booking notification processed for parcel SP17967216363574529.`

### Scaling analysis

MongoDB stores persistent state and parcel customer/date queries use an index. The current hub cache and booking event emitter are process-local: multiple API instances would have separate caches and could process/replay events inconsistently. For horizontal production scaling, use a shared cache such as Redis with coordinated invalidation, a durable queue/outbox for booking notifications, and stateless API instances behind a load balancer. Add pagination and rate limiting before exposing high-volume list and authentication endpoints publicly.

### Evidence checklist

- Run `npm test` and `npm run build`; retain their output.
- Capture the frontend's agent-panel lazy chunk from the build and browser Network panel.
- Record the measured first and second hub request durations using the commands above.
- Capture the actual `[notification]` log after a successful test booking.
- Add screenshots of customer booking, parcel status filtering, and agent status processing to the submission report.

## Development commands

- `npm run test` — focused API utility tests
- `npm run build` — production frontend build
- `npm run seed` — insert initial hubs and optionally create the configured agent
- `docker compose down` — stop the local MongoDB container (its named data volume is preserved)
