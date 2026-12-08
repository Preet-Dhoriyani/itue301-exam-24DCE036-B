# MediSlot — Clinic Appointment Booking System (ITUE301 · Set B)

A full-stack clinic appointment booking and visit-management platform built for **ITUE301: Advanced Web Development Frameworks** (Open-Book Practical Examination, Set B).

| Field | Details |
| :--- | :--- |
| **Student Roll Number** | `24DCE036` |
| **Batch** | `B` |
| **GitHub Repository** | https://github.com/Preet-Dhoriyani/itue301-exam-24DCE036-B |
| **Tech Stack** | React (Vite), Express.js, MongoDB + Mongoose, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter` |

---

## Full Project Structure

```text
itue301-exam-24DCE036-B/
├── backend/
│   ├── controllers/
│   │   ├── appointmentController.js   # Booking, clash check, fee rule, cancel, forward-only status & events
│   │   ├── authController.js          # Patient/doctor registration (bcrypt) & JWT login (1h expiry)
│   │   └── doctorController.js        # Doctor list (node-cache) & availability toggle (cache invalidation)
│   ├── events/
│   │   └── appointmentEvents.js       # Custom EventEmitter class exporting shared singleton instance
│   ├── listeners/
│   │   └── reminderListener.js        # Async 2s simulated SMS reminder listener ([REMINDER] start/done)
│   ├── middleware/
│   │   ├── authGuard.js               # Bearer JWT verification (401 on missing/invalid/expired token)
│   │   ├── authorize.js               # Role-based access control (403 on unauthorized role)
│   │   ├── errorHandler.js            # Global error handler mapping ValidationError, 11000, CastError
│   │   ├── notFoundHandler.js         # Structured JSON 404 handler for unknown routes
│   │   ├── requestLogger.js           # Global logger: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
│   │   └── validateAppointment.js     # Pre-DB validation for doctorId, non-past date, slot & visitType
│   ├── models/
│   │   ├── Appointment.js             # Appointment schema + compound indexes
│   │   ├── Doctor.js                  # Doctor schema + consultationFee range (100–5000)
│   │   └── User.js                    # User schema + 10-digit phone regex + select: false password
│   ├── routes/
│   │   ├── appointmentRoutes.js       # /api/v1/appointments endpoints
│   │   ├── authRoutes.js              # /api/v1/auth endpoints
│   │   └── doctorRoutes.js            # /api/v1/doctors endpoints
│   ├── utils/
│   │   └── cache.js                   # node-cache instance (60s TTL) and 'doctors:all' key
│   ├── .env.example                   # Environment template (PORT, MONGO_URI, JWT_SECRET)
│   ├── package.json
│   ├── seed.js                        # Seeds 4 doctors + patient, doctor & admin accounts
│   └── server.js                      # Express app entry point, MongoDB connection & listener registration
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── config.js              # Reads VITE_API_URL from environment
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx    # Presentational card (DD/MM/YYYY, status pill, VIDEO tag, Cancel)
│   │   │   ├── NavBar.jsx             # SPA navigation using React Router Link
│   │   │   └── ProtectedRoute.jsx     # Token & role guard redirecting unauthorized users
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # Global { user, token, role, login(), logout() } state
│   │   ├── pages/
│   │   │   ├── AdminPanel.jsx         # Clinic-wide doctor availability & appointments overview
│   │   │   ├── BookAppointmentPage.jsx# Controlled booking form + render-derived Payable Fee
│   │   │   ├── DoctorPanel.jsx        # Lazy-loaded doctor queue + status transitions + availability
│   │   │   ├── LoginPage.jsx          # Login & Patient/Doctor registration
│   │   │   └── MyAppointmentsPage.jsx # Patient appointments, client-side filters & cancel action
│   │   ├── App.jsx                    # Routes + React.lazy/Suspense for DoctorPanel
│   │   ├── index.css                  # Healthcare UI styling
│   │   └── main.jsx                   # React root with BrowserRouter & AuthProvider
│   ├── .env.example                   # Frontend template (VITE_API_URL)
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## MongoDB Setup (MongoDB Compass)

1. Start your local MongoDB server (`mongod`) and connect **MongoDB Compass** to `mongodb://127.0.0.1:27017`.
2. Copy `backend/.env.example` to `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_jwt_secret_key
   ```
3. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
4. Seed initial doctors and test accounts into the `medislot` database:
   ```bash
   cd backend
   npm install
   npm run seed
   ```

### Seeded Test Accounts (Password for all: `Password@123`)

| Role | Email | Notes |
| :--- | :--- | :--- |
| `patient` | `patient@medislot.com` | Books, views, filters, and cancels appointments |
| `doctor` | `doctor@medislot.com` | Dr. Ananya Mehta (Cardiology, ₹500) |
| `doctor` | `rohan.shah@medislot.com` | Dr. Rohan Shah (Dermatology, ₹450) |
| `doctor` | `vikram.nair@medislot.com` | Dr. Vikram Nair (Pediatrics, ₹400) |
| `doctor` | `kavita.desai@medislot.com` | Dr. Kavita Desai (Orthopedics, ₹600, initially unavailable) |
| `admin` | `admin@medislot.com` | Clinic-wide doctor availability & appointment overview |

---

## Run Instructions

### Backend
```bash
cd backend
npm install
node server.js
# or: npm start
```
Server runs on `http://localhost:5000`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`. To verify production bundle splitting:
```bash
cd frontend
npm run build
```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/register-doctor` | Public | Register a doctor account + `Doctor` profile |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue `1h` JWT (`{ id, role }`) |
| `GET` | `/api/v1/doctors` | Public | List all doctors (`node-cache` 60s TTL + `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor / Admin | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Book slot (404 unavailable, 409 clash, server fee, `appointment:booked` event) |
| `GET` | `/api/v1/appointments` | Doctor / Admin | List appointments (scoped to logged-in doctor when role is `doctor`) |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (newest first, populated doctor) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if not owner, `400` if not `booked`) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Forward-only status transition (`booked → checked-in → in-consultation → completed`) |

---

## Task 2: Lazy Loading Bundle Size Measurement

| Build Stage | Main JS Bundle File | Main JS Bundle Size | DoctorPanel Chunk Size |
| :--- | :--- | :--- | :--- |
| Before `React.lazy` | `dist/assets/index-BkYdUh97.js` | 174.99 kB (56.46 kB gzip) | — (bundled in main) |
| After `React.lazy` | `dist/assets/index-CN89qceu.js` | 178.59 kB (57.57 kB gzip) | `dist/assets/DoctorPanel-CRjEx_Lb.js` — 0.53 kB (0.31 kB gzip) |

> `DoctorPanel` was split into a separate on-demand chunk (`DoctorPanel-CRjEx_Lb.js`) loaded only when navigating to `/doctor`; the main bundle reflects the additional Task 2 API fetch and client-side filter code added alongside lazy loading.

---

## Task 3: Richardson Maturity Model Level

The MediSlot REST API reaches **Level 2 (HTTP Verbs and Status Codes)** of the Richardson Maturity Model: it organizes endpoints around distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) and applies proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia control links.

---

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

---

## PDF Report Checklist (`24DCE036_SetB_Report.pdf`)

Include the following screenshots in `24DCE036_SetB_Report.pdf` before uploading to the submission Google Form:

| # | Required Screenshot | How to Capture |
| :--- | :--- | :--- |
| 1 | **MyAppointmentsPage** (`AppointmentCard`s + status badges + both filters) | Log in as `patient@medislot.com` on `http://localhost:5173/my-appointments` (cancel one booking so both `Booked` and `Cancelled` badges appear). |
| 2 | **Postman `201 Created`** (`POST /api/v1/appointments`) | Send a valid booking request with patient Bearer token and available `doctorId`. |
| 3 | **Postman `409 Conflict`** (double-booked slot) | Re-send the exact same `POST /api/v1/appointments` request (also capture a `400` Mongoose `ValidationError` / `CastError` for Task 4). |
| 4 | **Vite Build Output + Slow 3G Network Tab** | Screenshot `npm run build` showing `DoctorPanel-*.js` chunk + Chrome DevTools **Network** tab on **Slow 3G** showing the `DoctorPanel` chunk downloads only when opening `/doctor`. |
| 5 | **Postman `X-Cache: MISS` then `HIT`** | Screenshot the bottom **Response Headers** tab for `GET /api/v1/doctors` showing `X-Cache: MISS` (first call) and `X-Cache: HIT` (second call). |
| 6 | **Backend Console Log (Async Reminder)** | Screenshot the terminal running `node server.js` showing `[POST] /api/v1/appointments 201 ... ms` logged **before** `[REMINDER] done`. |
| 7 | **MongoDB Compass Saved Appointment** | Screenshot `medislot` → `appointments` in MongoDB Compass showing a saved `Appointment` document. |
