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
*(To be populated after implementing and building Task 2)*

| Build Stage | Main JS Bundle File | Main JS Bundle Size | DoctorPanel Chunk Size |
| :--- | :--- | :--- | :--- |
| Before `React.lazy` | — | — | — |
| After `React.lazy` | — | — | — |

## Task 3: Richardson Maturity Model Level
*(To be completed in Task 3)*

## Task 5: Cache Response-Time Evidence & Scaling Analysis
*(To be completed in Task 5)*
