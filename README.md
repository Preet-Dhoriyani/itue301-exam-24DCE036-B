# MediSlot Clinic Appointment Booking System (ITUE301 - Set B)

- **Student Roll Number:** `24DCE036`
- **Batch:** `B`
- **GitHub Repository:** https://github.com/Preet-Dhoriyani/itue301-exam-24DCE036-B
- **Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose), `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter`

## Project Structure

```text
itue301-exam-24DCE036-B/
├── backend/        # Express.js REST API, Mongoose models, middleware, cache & events
├── frontend/       # React (Vite) SPA with AuthContext, routing & lazy-loaded DoctorPanel
├── .env.example    # Sample environment variables
├── .gitignore
└── README.md
```

## MongoDB Setup (MongoDB Compass / Local MongoDB)

1. Start your local MongoDB server (`mongod`) on `mongodb://127.0.0.1:27017` and connect using **MongoDB Compass**.
2. Copy `backend/.env.example` to `backend/.env` and configure:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_secret_key
   ```
3. Run the database seed script (added in Task 4) to populate doctors and sample doctor/patient accounts.

## Run Instructions

### Backend
```bash
cd backend
npm install
node server.js
# or: npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Task 2: Lazy Loading Bundle Size Measurement

| Build Stage | Main JS Bundle File | Main JS Bundle Size | DoctorPanel Chunk Size |
| :--- | :--- | :--- | :--- |
| Before `React.lazy` | `dist/assets/index-BkYdUh97.js` | 174.99 kB (56.46 kB gzip) | — (bundled in main) |
| After `React.lazy` | `dist/assets/index-CN89qceu.js` | 178.59 kB (57.57 kB gzip) | `dist/assets/DoctorPanel-CRjEx_Lb.js` — 0.53 kB (0.31 kB gzip) |

> Note: `DoctorPanel` (`0.53 kB`) was split into its own on-demand chunk (`DoctorPanel-CRjEx_Lb.js`) loaded only when navigating to `/doctor`; the main bundle reflects the additional Task 2 API fetch and client-side filter code added alongside lazy loading.

## Task 3: Richardson Maturity Model Level

The MediSlot REST API reaches **Level 2 (HTTP Verbs and Status Codes)** of the Richardson Maturity Model: it organizes endpoints around distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) and applies proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia control links.

## Task 5: Cache Response-Time Evidence & Scaling Analysis

### (b) Response-Time Evidence (`GET /api/v1/doctors`)

| Attempt | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| 1 | 5 ms | 3 ms |
| 2 | 4 ms | 2 ms |
| 3 | 4 ms | 2 ms |
| **Average** | **4.33 ms** | **2.33 ms** |

Cache hits average `2.33 ms` compared to `4.33 ms` for cache misses (~46% faster) because `node-cache` serves the serialized doctor list directly from Node.js RAM without round-tripping to MongoDB.

### (d) Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 instances behind a load balancer breaks all three in-process mechanisms because they rely on local instance state rather than stateless design. Each instance's `node-cache` holds an independent copy, so a `PATCH /api/v1/doctors/:id` invalidation on one instance leaves stale data on the other two—replace it with a shared **Redis** cache. Similarly, the in-process `EventEmitter` runs reminders only inside the originating process and loses pending jobs on a crash, so replace it with a durable message queue (**BullMQ/Redis** or **RabbitMQ**) consumed by background workers. For simultaneous bookings hitting two instances at once, `findOne` followed by `create` suffers a TOCTOU race condition; enforce atomicity at the database layer using a **MongoDB partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (for non-cancelled statuses) so all instances stay completely stateless.
