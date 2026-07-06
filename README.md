# Counter — Queue Management System

A full-stack queue / token management application. A manager logs in,
creates named queues, adds people/tokens to a queue, reorders the waiting
list, calls the next token for service, and tracks wait-time analytics on
a dashboard.

## Tech stack

- **Frontend:** React (Vite), React Router, Tailwind CSS, Recharts, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT, bcrypt-hashed passwords

## Features

| Requirement | Where it lives |
|---|---|
| Manager login / account creation | `/login`, `/register` — JWT-based auth |
| Create named queues | Queues page — "Create queue" form |
| Add tokens to a queue | Queue detail page — "Add a new token" form |
| View list of waiting tokens | Queue detail page — waiting list |
| Move tokens up / down | Up/down arrows on each waiting-list row |
| Assign top token for service | "Serve next token" button |
| Cancel a token | Cancel (×) button, available while waiting or being served |
| Analytics dashboard | `/dashboard` — wait times, 7-day trend, per-queue breakdown |

## Project structure

```
queue-management-system/
├── backend/     Express API + MongoDB models
└── frontend/    React (Vite) client
```

---

## Running this project

This app has **three moving parts** that all need to be running at the same
time: a database (MongoDB), a backend server (Express, port 5000), and a
frontend (React, port 5173). Set them up in that order — the backend will
crash on startup if it can't reach a database, so get MongoDB working first.

### Prerequisites

- [Node.js](https://nodejs.org) 18 or newer (includes npm) — check with `node -v`
- A MongoDB database (see Step 1 — takes about 5 minutes either way)
- Git, to clone the repo

### Step 1 — Get a MongoDB database running

Pick **one** of these two options.

#### Option A: MongoDB Atlas (recommended — free, no local install, works on any OS)

1. Sign up at [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) (free tier, no credit card required).
2. Create a new project, then create a free **M0** cluster (any cloud provider/region is fine).
3. In the left sidebar, go to **Database Access** → **Add New Database User**. Set a username and password (use a simple password with no `@`, `:`, or `/` characters — those break the connection string). Save it somewhere.
4. Go to **Network Access** → **Add IP Address** → click **Allow Access from Anywhere** (`0.0.0.0/0`). This is fine for an assignment/demo project.
5. Go to **Database** → click **Connect** on your cluster → **Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<username>` and `<password>` with what you created in step 3, and add a database name (`queue_management`) right before the `?`. You'll paste this full string into `backend/.env` as `MONGO_URI` in Step 2 below.

#### Option B: Install MongoDB locally

**macOS (with [Homebrew](https://brew.sh)):**
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```
Check it's running: `brew services list` should show `mongodb-community` as `started`.

**Windows:**
Download and run the installer from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) — choose "Install as a Service" during setup so it starts automatically. No further steps needed.

**Linux (Ubuntu/Debian):**
Follow the official steps at [mongodb.com/docs/manual/administration/install-on-linux](https://www.mongodb.com/docs/manual/administration/install-on-linux/), then:
```bash
sudo systemctl start mongod
sudo systemctl enable mongod
```

With this option, your connection string in Step 2 will simply be:
```
mongodb://127.0.0.1:27017/queue_management
```

### Step 2 — Backend setup

```bash
git clone <this-repo-url>
cd queue-management-system/backend
npm install
cp .env.example .env
```

Open `backend/.env` in any text editor and fill in:

```
PORT=5000
MONGO_URI=<your connection string from Step 1>
JWT_SECRET=any_long_random_string_you_make_up
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

Start the API:

```bash
npm run dev
```

**Confirm it worked** — you should see both of these lines, with no crash after:
```
MongoDB connected: ...
Server running on port 5000
```
If you see `MongoDB connection failed`, go back to Step 1 — the database isn't reachable yet (see Troubleshooting below).

You can also sanity-check it in a browser: open `http://localhost:5000/api/health` — it should show `{"status":"ok",...}`.

### Step 3 — Frontend setup

Open a **new, second terminal window** (leave the backend running in the first one):

```bash
cd queue-management-system/frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser. Register a manager account, then log in.

### Step 4 — Using the app

1. Register / log in.
2. Create a queue (e.g. "General Consultation").
3. Add a few tokens (people) to it.
4. Use the ↑ / ↓ buttons to reorder the waiting list.
5. Click **Serve next token** to pull the front token into service, then **Mark as served** (or **Cancel**) to clear it.
6. Open the **Dashboard** to see wait-time analytics update in real time.

---

## Troubleshooting

**"Could not create account. Please try again." / "Could not log in." on every attempt**
This is the frontend's generic message for when it can't reach the backend at all — meaning the backend probably isn't running or already crashed. Check the backend terminal.

**Backend log shows `MongoDB connection failed: connect ECONNREFUSED 127.0.0.1:27017`**
MongoDB isn't running (or `MONGO_URI` is wrong). If you're on Option B (local install), the database service isn't started — see the commands in Step 1. If you're on Option A (Atlas), double-check you copied the full connection string correctly into `backend/.env`, including your actual username/password. Then restart the backend with `Ctrl+C` and `npm run dev` again — nodemon doesn't recover from a crash on its own.

**Backend log shows `bad auth` or `authentication failed`**
Your Atlas username/password in `MONGO_URI` is wrong, or a special character in the password (like `@` or `/`) needs to be URL-encoded. Easiest fix: create a new database user in Atlas with a simple alphanumeric password.

**Frontend loads but every request fails with a CORS error in the browser console**
`CLIENT_ORIGIN` in `backend/.env` must exactly match the URL the frontend is running on (`http://localhost:5173` by default). Restart the backend after changing it.

**Port already in use**
Something else is already using port 5000 or 5173. Either stop that process, or change `PORT` in `backend/.env` (and `VITE_API_URL` in `frontend/.env` to match), or run Vite on a different port with `npm run dev -- --port 5174`.

---

## Building for production

```bash
# backend
cd backend && npm start

# frontend
cd frontend && npm run build   # outputs static files to frontend/dist
```

Deploy `backend/` to any Node host (Render, Railway, Fly.io, etc.) and
`frontend/dist` to any static host (Vercel, Netlify, etc.), pointing
`VITE_API_URL` at your deployed backend URL and `CLIENT_ORIGIN` at your
deployed frontend URL.

## API reference (backend)

All routes except `/api/auth/register` and `/api/auth/login` require an
`Authorization: Bearer <token>` header.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create a manager account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get the logged-in manager |
| GET | `/api/queues` | List the manager's queues with live counts |
| POST | `/api/queues` | Create a queue |
| GET | `/api/queues/:id` | Get one queue |
| PATCH | `/api/queues/:id` | Rename / activate / pause a queue |
| DELETE | `/api/queues/:id` | Delete a queue and its tokens |
| GET | `/api/queues/:queueId/tokens` | List waiting/serving tokens + recent history |
| POST | `/api/queues/:queueId/tokens` | Add a new token |
| PATCH | `/api/queues/:queueId/serve-next` | Call the token at the front of the line |
| PATCH | `/api/tokens/:id/move-up` | Move a waiting token forward |
| PATCH | `/api/tokens/:id/move-down` | Move a waiting token back |
| PATCH | `/api/tokens/:id/complete` | Mark the serving token as done |
| PATCH | `/api/tokens/:id/cancel` | Cancel a waiting or serving token |
| GET | `/api/dashboard/analytics` | Wait-time and trend analytics |
