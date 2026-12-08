# SwiftParcel Courier Booking & Tracking System

**ITUE301: Advanced Web Development Frameworks — Set A**  
**Roll Number:** `24CE075` | **Batch:** `D1`

SwiftParcel is a full-stack courier booking and parcel tracking platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**, featuring JWT authentication, role-based access control, `node-cache` hub caching, and non-blocking `EventEmitter` background notifications.

---

## 1. Project Structure

- `/backend` — Express.js + Mongoose REST API (`/api/v1/`), custom middlewares, `node-cache`, and `EventEmitter` listener
- `/frontend` — React (Vite) + React Router UI with `AuthContext`, Light/Dark/System theme toggle, `ParcelCard`, and lazy-loaded `AgentPanel`
- `backend/.env.example` & `frontend/.env.example` — Environment variable templates

---

## 2. MongoDB & Environment Setup

1. Ensure **MongoDB Server** is installed and running locally on `mongodb://127.0.0.1:27017` (or provide a MongoDB Atlas URI).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_super_secret_jwt_key
   ```
3. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
4. Seed initial hubs (4 hubs, including 1 non-operational hub) and the delivery agent account (`agent@swiftparcel.in` / `Agent@123`):
   ```bash
   cd backend
   npm install
   node seed.js
   ```

---

## 3. Run Instructions

### Backend (`/backend`)
```bash
cd backend
npm install
node server.js
# or: npm start
```
The API runs at `http://localhost:5000/api/v1`.

### Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```
The React app runs at `http://localhost:5173`.

---

## 4. API Architecture & Richardson Maturity Model (Task 3)

**Richardson Maturity Model Level:** **Level 2 — HTTP Verbs and Status Codes over Resource URIs**  
The API exposes resource-oriented plural endpoints (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia links in responses, which keeps it at Level 2 rather than Level 3.

---

## 5. Lazy Loading Bundle-Size Evidence (Task 2)

Measured from `npm run build` (`vite build`) before and after switching `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzip Size | Separate `AgentPanel` Chunk |
| :--- | :---: | :---: | :---: |
| **Before lazy loading** | `183.86 kB` | `59.09 kB` | None (bundled in main JS) |
| **After lazy loading (`React.lazy`)** | `181.60 kB` | `58.77 kB` | `3.55 kB` (`1.51 kB` gzip) |

---

## 6. Hub Cache Response-Time Evidence (Task 5)

Measured for `GET /api/v1/hubs` (`60s` TTL via `node-cache`, invalidated between misses via `PATCH /api/v1/hubs/:id`):

| Request # | Cache MISS (`X-Cache: MISS`) | Cache HIT (`X-Cache: HIT`) |
| :---: | :---: | :---: |
| **Run 1** | `4.73 ms` | `3.07 ms` |
| **Run 2** | `3.68 ms` | `1.74 ms` |
| **Run 3** | `5.59 ms` | `1.81 ms` |
| **Average** | **`4.67 ms`** | **`2.21 ms`** |

Serving hubs from in-memory `node-cache` cuts average response time more than in half (`4.67 ms` down to `2.21 ms`) by skipping MongoDB query execution and deserialization on cache hits.

---

## 7. Scaling Analysis (Task 5)

If SwiftParcel runs **3 backend instances behind a load balancer**, in-process `node-cache` breaks cache consistency because `PATCH /api/v1/hubs/:id` on one instance only invalidates that instance's local memory while the other two instances continue serving stale hub data; similarly, an in-process `EventEmitter` only executes listeners inside the single Node process that emitted the event and loses pending 2-second tasks if that instance crashes. Replace `node-cache` with a shared external cache like **Redis**, and replace the local `EventEmitter` with a distributed message queue/broker like **BullMQ (Redis)** or **RabbitMQ**. Externalizing both cache and background job state keeps every Express instance **stateless**, allowing the load balancer to route any request to any instance safely.
